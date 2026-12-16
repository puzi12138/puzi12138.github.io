"""Refresh the public project directory, recent PRs and contribution artwork."""

import json
import os
import re
import time
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timezone
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
ACCOUNT = "puzi12138"
PROFILE = f"https://github.com/{ACCOUNT}"
API = "https://api.github.com"
CARDS = [
    f"assets/metrics-{theme}{size}{locale}.svg"
    for theme in ("day", "night")
    for size in ("", "-mobile")
    for locale in ("", "-zh-CN")
]
GROUPS = {
    "Tools and applications": "tools", "工具与应用": "tools",
    "Mathematics": "math", "数学研究": "math",
    "Games and pixel art": "games", "游戏与像素画": "games",
}


def fetch(url):
    request = Request(url, headers={"User-Agent": "Moon-Bay-Street/1.0"})
    # Keep public assets anonymous and never forward the token on redirects.
    token = os.environ.get("GITHUB_TOKEN")
    if token and url.startswith(API + "/"):
        request.add_unredirected_header("Authorization", f"Bearer {token}")
    for attempt in range(3):
        try:
            with urlopen(request, timeout=20) as response:
                return response.read()
        except (URLError, TimeoutError) as exc:
            if attempt == 2 or isinstance(exc, HTTPError) and exc.code < 500:
                raise
            time.sleep(2 ** attempt)


def profile_files():
    # Pin all translations and artwork to the same public profile revision.
    sha = json.loads(fetch(f"{API}/repos/{ACCOUNT}/{ACCOUNT}/commits/main"))["sha"]
    base = f"https://raw.githubusercontent.com/{ACCOUNT}/{ACCOUNT}/{sha}/"
    paths = ["PROJECTS.md", "PROJECTS.zh-CN.md", "scripts/stats.json", *CARDS]
    with ThreadPoolExecutor(max_workers=4) as pool:
        return dict(zip(paths, pool.map(fetch, (base + path for path in paths))))


def catalog(markdown):
    rows = {}
    group = "other"
    for line in markdown.decode("utf-8").splitlines():
        if line.startswith("## "):
            group = GROUPS.get(line[3:].strip(), "other")
        match = re.fullmatch(r"\|\s*\[([^]]+)\]\(([^)]+)\)\s*\|\s*(.+?)\s*\|\s*", line)
        if match:
            name, url, text = match.groups()
            root = f"{PROFILE}/{name}"
            if name in rows or not (url == root or url.startswith(root + "/blob/")):
                raise ValueError(f"Invalid catalog entry for {name}")
            rows[name] = (group, url, text)
    if not rows:
        raise ValueError("Empty project catalog")
    return rows


def repositories():
    result = {}
    page = 1
    while True:
        query = urlencode(dict(type="owner", sort="full_name", per_page=100, page=page))
        rows = json.loads(fetch(f"{API}/users/{ACCOUNT}/repos?{query}"))
        for repo in rows:
            if (repo["owner"]["login"] == ACCOUNT and not repo["private"]
                    and not repo["fork"] and repo["visibility"] == "public"):
                result[repo["name"]] = repo
        if len(rows) < 100:
            break
        page += 1
    if ACCOUNT not in result:
        raise ValueError("Missing public profile repository")
    return result


def projects(files):
    en = catalog(files["PROJECTS.md"])
    zh = catalog(files["PROJECTS.zh-CN.md"])
    if en.keys() != zh.keys():
        raise ValueError("Project translations are out of sync")
    repos = repositories()
    result = []
    # Keep the curated order, then include new public projects using their About text.
    for name in dict.fromkeys([*en, *repos]):
        if name not in repos:
            continue
        repo = repos[name]
        url = f"{PROFILE}/{name}"
        if name in en:
            group, url, english = en[name]
            _, url_zh, chinese = zh[name]
        elif name == f"{ACCOUNT}.github.io":
            group, url_zh = "games", f"{url}/blob/main/README.zh-CN.md"
            english = "Explore Moon Bay Street, a bilingual pixel city with day and night views."
            chinese = "漫步月湾街，在白天和夜晚探索这座双语像素小城。"
        else:
            group, url_zh = "other", url
            english = chinese = repo["description"] or name
        result.append(dict(name=name, url=url, url_zh=url_zh, en=english, zh=chinese,
                           group=group, stars=repo["stargazers_count"],
                           language=repo["language"], updated_at=repo["updated_at"]))
    return result


def recent_prs():
    query = urlencode(dict(q=f"is:pr is:public author:{ACCOUNT} -user:{ACCOUNT}",
                           sort="updated", order="desc", per_page=12))
    search = json.loads(fetch(f"{API}/search/issues?{query}"))
    if search["incomplete_results"] or not search["items"]:
        raise ValueError("Missing or incomplete PR search results")
    result = []
    for item in search["items"]:
        url = item["html_url"]
        match = re.fullmatch(r"https://github\.com/([^/]+)/([^/]+)/pull/(\d+)", url)
        if (not match or match[1].lower() == ACCOUNT or item["user"]["login"] != ACCOUNT
                or int(match[3]) != item["number"]):
            raise ValueError("Unexpected PR search result")
        state = "merged" if item["pull_request"].get("merged_at") else item["state"]
        result.append(dict(repo=f"{match[1]}/{match[2]}", number=item["number"],
                           title=item["title"], url=url, state=state,
                           updated_at=item["updated_at"]))
    return result


def metrics(files):
    raw = json.loads(files["scripts/stats.json"])
    visible = ("contributions", "current_streak", "longest_streak", "prs", "merged_prs")
    counts = (*visible, "commits", "issues")
    stats = {k: raw[k] for k in ("as_of", *counts, "streak_start", "streak_end")}
    date.fromisoformat(stats["as_of"])
    if (any(type(stats[k]) is not int or stats[k] < 0 for k in counts)
            or stats["current_streak"] > stats["longest_streak"]
            or not 0 < stats["merged_prs"] <= stats["prs"]):
        raise ValueError("Invalid contribution snapshot")
    for path in CARDS:
        root = ET.fromstring(files[path])
        title = (root.findtext("{*}title") or "").replace(",", "")
        numbers = [int(n) for n in re.findall(r"\d+", title)]
        cells = root.findall('.//{*}rect[@width="12"]')
        if (root.tag != "{http://www.w3.org/2000/svg}svg" or not 364 <= len(cells) <= 378
                or numbers != [stats[k] for k in visible]):
            raise ValueError(f"Incomplete or inconsistent calendar in {path}")
    return stats


def main():
    files = profile_files()
    stats = metrics(files)
    output = ROOT / "data/github.json"
    if output.exists():
        previous = json.loads(output.read_bytes())["stats"]
        if stats["as_of"] < previous["as_of"]:
            raise ValueError("The profile returned an older contribution snapshot")
    directory = projects(files)
    data = dict(as_of=datetime.now(timezone.utc).date().isoformat(), profile=PROFILE,
                stars=sum(repo["stars"] for repo in directory), stats=stats,
                projects=directory, prs=recent_prs())

    # Never replace the last published data if any of the sources failed.
    snapshot = (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
    outputs = {ROOT / path: files[path] for path in CARDS}
    outputs[output] = snapshot
    for path, content in outputs.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        if not path.exists() or path.read_bytes() != content:
            path.write_bytes(content)
    print(f"Updated {len(directory)} projects, {len(data['prs'])} PRs and {len(CARDS)} calendars")


if __name__ == "__main__":
    main()
