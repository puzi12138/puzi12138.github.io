'use strict';

const $ = id => document.getElementById(id);
const root = document.documentElement;
const query = new URLSearchParams(location.search);
const gentle = matchMedia('(prefers-reduced-motion: reduce)');
const choices = ['auto','dawn','day','dusk','night'];
const windows = [...document.querySelectorAll('.door')];
let zh = ['zh','zh-CN'].includes(query.get('lang'));
let lighting = choices.includes(query.get('time')) ? query.get('time') : 'auto';
let paused = gentle.matches;
let period, data, version = 0, heart;
const t = (en, cn) => zh ? cn : en;
const site = 'https://github.com/puzi12138';
const labels = {
  stats: ['GitHub activity','贡献日历'],
  proof: ['Mathematics','数学研究'], oss: ['Recent pull requests','最近的开源贡献'],
  puzzle: ['A letter with a puzzle','信里的一道题'], projects: ['Projects','项目目录']
};
const icons = { proof: 'book', oss: 'code', puzzle: 'letter', projects: 'projects', stats: 'star' };
const walk = $('walk');
const street = $('shops');
const modal = $('shelf');
const contents = $('contents');
const positions = { proof: .18, stats: .5, oss: .77, puzzle: .92 };
const initial = query.get('shop') === 'book' ? 'proof' : query.get('shop');
let center = Object.hasOwn(positions, initial) ? positions[initial] : .5;
const tag = (name, text, cls) => {
  const el = document.createElement(name);
  if (text != null) el.textContent = text;
  if (cls) el.className = cls;
  return el;
};
function label(el, text) {
  el.title = text;
  el.setAttribute('aria-label', text);
}
function link(url, text, cls) {
  const a = tag('a', text, cls);
  if (new URL(url).origin === 'https://github.com') a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}
function setIcon(el, icon) { el.setAttribute('href', 'icons.svg#' + icon); }
function timeNow() {
  const hour = new Date().getHours();
  return hour < 5 ? 'night' : hour < 8 ? 'dawn' : hour < 17 ? 'day' : hour < 20 ? 'dusk' : 'night';
}
function updateRoute() {
  const url = new URL(location.href);
  for (const [key, value] of [['lang', zh && 'zh'], ['time', lighting !== 'auto' && lighting]]) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  history.replaceState(null, '', url);
}
function words() {
  root.lang = zh ? 'zh-CN' : 'en';
  document.title = $('title').textContent = t('Moon Bay Street', '月湾街');
  $('tag').textContent = t('I write proofs and code.', '写证明，也写代码。');
  $('language').lang = zh ? 'en' : 'zh-CN';
  $('language').textContent = t('中文', 'EN');
  label($('language'), t('切换到简体中文', 'Switch to English'));
  $('shops').setAttribute('aria-label', t('Riverside shops','河畔商店'));
  $('projects').querySelector('span').textContent = t(...labels.projects);
  $('time').value = lighting;
  const times = t(['Auto','Dawn','Day','Dusk','Night'], ['自动','清晨','白天','黄昏','夜晚']);
  Array.from($('time').options).forEach((opt,i) => opt.textContent = i ? times[i] : t('Local time','跟随当地时间'));
  $('period').textContent = times[choices.indexOf(lighting)];
  label($('time'), t('Time of day · ','选择时段 · ') + times[choices.indexOf(period)]);
  setIcon($('skyicon'), ['day','dawn'].includes(period) ? 'sun' : 'moon');
  label($('motion'), paused ? t('Play animations','播放动画') : t('Pause animations','暂停动画'));
  setIcon($('motion').querySelector('use'), paused ? 'play' : 'stop');
  $('motion').setAttribute('aria-pressed',String(paused));
  label($('secret'), t('Pet the cat','摸摸橘猫'));
  label($('left'),t('Walk left','向左走'));
  label($('right'),t('Walk right','向右走'));
  label($('close'), t('Return to the street','回到街上'));
  for (const win of windows) {
    const title = t(...labels[win.dataset.shop]);
    win.setAttribute('aria-label', title);
    win.querySelector('span').textContent = title;
  }
  const stats = data?.stats;
  $('activity').querySelector('span').textContent = stats
    ? t(stats.contributions.toLocaleString('en-US')+' contributions', '近一年 '+stats.contributions+' 次贡献')
    : t('Activity','贡献日历');
  label($('activity'), t(...labels.stats));
  $('whisper').textContent = t('Explore the glowing windows', '点一点发光的橱窗');
}
// Never insert remote SVG markup into the document. Only the local image
// needs a static variant when the visitor pauses the contribution snake.
const variants = new Map();
async function source(file, freeze) {
  const base = 'assets/' + file;
  if ((!freeze && !gentle.matches) || !file.endsWith('.svg')) return base;
  const key = base + (freeze ? ':still' : ':play');
  if (!variants.has(key)) {
    const res = await fetch(base);
    if (!res.ok) throw Error(file);
    let svg = await res.text();
    if (freeze) svg = svg.replace(/<svg\b[^>]*>/, '$&<style>*{animation:none!important}</style>');
    else svg = svg.replaceAll('@media(prefers-reduced-motion:reduce)', '@media not all');
    if (!variants.has(key)) variants.set(key, URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml'})));
  }
  return variants.get(key);
}
function scene() {
  const v = ++version;
  period = lighting === 'auto' ? timeNow() : lighting;
  const tone = ['day','dawn'].includes(period) ? 'day' : 'night';
  root.dataset.time = period;
  document.body.dataset.paused = String(paused);
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--sky').trim();
  words();
  const current = $('front').firstChild;
  const img = current?.dataset.tone === tone ? current : new Image();
  img.alt = t('A riverside promenade with a telescope above the bookshop, a steaming soup pot, a ginger cat, an old computer and a red mailbox.',
    '河边的石板路串起书屋、夜食小摊和一家摆着旧电脑的小店。橘猫坐在锅旁，街角有个红信箱。');
  img.fetchPriority = 'high';
  img.dataset.tone = tone;
  if (!img.src) img.src = 'assets/panorama-'+tone+'.webp';
  img.decode().then(() => {
    if (v !== version) return;
    if (img !== current) $('front').replaceChildren(img);
    document.body.dataset.ready = [period,root.lang,paused?'still':'live'].join('-');
  }).catch(() => {
    if (v !== version) return;
    const error = tag('a', t('Visit my GitHub profile','访问 GitHub 主页'),'error');
    error.href = site;
    $('front').replaceChildren(error);
  });
  if (modal.open && $('calendar')) refreshCalendar();
}
function change() { updateRoute(); scene(); }
$('time').onchange = e => { lighting = e.target.value; change(); };
$('language').onclick = () => { zh = !zh; change(); };
$('motion').onclick = () => { paused = !paused; scene(); };
$('secret').onclick = () => {
  clearTimeout(heart);
  $('secret').classList.remove('pet');
  void $('secret').offsetWidth;
  $('secret').classList.add('pet');
  heart = setTimeout(() => $('secret').classList.remove('pet'), 1500);
};
gentle.addEventListener('change',() => { paused = gentle.matches; scene(); });
function clock() { if (lighting === 'auto' && timeNow() !== period) scene(); }
setInterval(clock, 60000);
document.addEventListener('visibilitychange', clock);

function directory(category) {
  const groups = {all: t('All','全部'), math: t('Math','数学'), tools: t('Tools','工具'), games: t('Games & art','游戏与像素画'), other: t('Other','其他')};
  const bar = tag('div', null, 'toolbar');
  const search = tag('input');
  search.type = 'search';
  search.placeholder = t('Search projects…','搜索项目…');
  search.setAttribute('aria-label', search.placeholder);
  const count = tag('span', null, 'meta');
  count.setAttribute('aria-live', 'polite');
  bar.append(search, count);
  const tabs = tag('div', null, 'groups');
  const results = tag('div', null, 'results');
  function filter() {
    const q = search.value.trim().toLowerCase();
    const rows = data.projects.filter(p => (category === 'all' || category === p.group) &&
      [p.name,p.en,p.zh,p.language].join(' ').toLowerCase().includes(q));
    for (const b of tabs.children) b.setAttribute('aria-pressed', String(b.dataset.group === category));
    count.textContent = t(rows.length+' of '+data.projects.length+' projects', '显示 '+rows.length+' / '+data.projects.length+' 个项目');
    results.replaceChildren();
    for (const p of rows) {
      const entry = link(t(p.url,p.url_zh));
      const row = tag('div', null, 'row');
      row.append(tag('span',p.name,'name'), tag('span', [p.language, '★ '+p.stars].filter(Boolean).join(' · '), 'meta'));
      entry.append(row, tag('span', t(p.en,p.zh), 'blurb'));
      results.append(entry);
    }
    if (!rows.length) results.append(tag('p', t('No matching projects.','没有匹配的项目。')));
  }
  for (const [key, text] of Object.entries(groups)) {
    if (key !== 'all' && !data.projects.some(p => p.group === key)) continue;
    const b = tag('button',text);
    b.dataset.group = key;
    b.onclick = () => { category = key; filter(); };
    tabs.append(b);
  }
  search.oninput = filter;
  filter();
  contents.append(bar,tabs,results);
}
function activity() {
  const stats = data.stats;
  const states = {open:t('Open','进行中'),merged:t('Merged','已合并'),closed:t('Closed','已关闭')};
  contents.append(tag('p', t('As of '+stats.as_of+', '+stats.merged_prs+' of my '+stats.prs+' pull requests have been merged.',
    '截至 '+stats.as_of+'，我的 '+stats.prs+' 个 PR 中有 '+stats.merged_prs+' 个已合并。')));
  const list = tag('div',null,'results');
  for (const pr of data.prs) {
    const entry = link(pr.url);
    const row = tag('div',null,'row');
    row.append(tag('span',pr.repo+' #'+pr.number,'name'),tag('span',states[pr.state],'meta'));
    entry.append(row, tag('span',pr.title,'blurb'));
    list.append(entry);
  }
  contents.append(link('https://github.com/pulls?q=is%3Apr+author%3Apuzi12138+is%3Apublic+sort%3Aupdated-desc', t('All public pull requests ↗','全部公开 PR ↗'),'inline'), list);
}
function puzzle() {
  const url = site+'/alternating-cycle-clocks';
  const details = tag('details', null, 'letter');
  details.append(tag('summary', t('Unfold the answer','展开答案')),
    tag('div', t('Alternate fast and slow clocks all the way around the circle.', '将快钟与慢钟沿圆环交替排列。')));
  contents.append(tag('p', t('Place equal numbers of fast and slow clocks around a circle. Their first ringing times are independent and exponentially distributed. When a clock rings for the first time, select it if neither neighbor has been selected.',
    '把数量相等的快钟和慢钟摆成一圈。各只钟首次响铃的时间相互独立，服从各自速率的指数分布。每只钟第一次响时，如果左右邻居都还没被选中，就选中它。')),
    tag('p',t('How should you arrange the clocks to maximize the expected number selected?', '怎样排列快慢钟，才能让最终选中数量的期望最大？')), details,
    link(url + t('','/blob/main/README.zh-CN.md'),t('Read the proof ↗','阅读完整证明 ↗'),'inline'));
}
async function refreshCalendar() {
  const calendar = $('calendar');
  if (!calendar) return;
  const tone = ['day','dawn'].includes(period) ? 'day' : 'night';
  const file = 'metrics-'+tone+'-mobile'+(zh ? '-zh-CN' : '')+'.svg';
  const img = new Image();
  img.alt = t('Contributions, streaks and pull requests','贡献日历、连续贡献和 PR 统计');
  try {
    img.src = await source(file,paused);
    await img.decode();
    calendar.replaceChildren(img);
  } catch { calendar.hidden = true; }
}
function calendar() {
  const stats = data.stats;
  const holder = tag('div');
  holder.id = 'calendar';
  const facts = tag('div',null,'facts');
  facts.append(tag('span', t(stats.current_streak+' day streak', '已连续贡献 '+stats.current_streak+' 天')),
    tag('span',t('Best streak · '+stats.longest_streak+' days','最长连续 '+stats.longest_streak+' 天')),
    tag('span',t(data.stars+' stars','获得 '+data.stars+' 颗星')));
  const browse = tag('button',t('Recent pull requests →','浏览最近的 PR →'),'action');
  browse.onclick = () => openShelf('oss');
  contents.append(holder, facts, tag('p', t(
    stats.contributions.toLocaleString('en-US')+' contributions in the year ending '+stats.as_of+'.',
    '截至 '+stats.as_of+'，近一年共有 '+stats.contributions+' 次贡献。'),'meta'), browse);
  refreshCalendar();
}
function openShelf(kind) {
  contents.replaceChildren();
  $('heading').textContent = t(...labels[kind]);
  setIcon($('shelfIcon'),icons[kind]);
  if (kind === 'puzzle') puzzle();
  else if (data) {
    if (kind === 'stats') calendar();
    else if (kind === 'oss') activity();
    else directory(kind === 'proof' ? 'math' : 'all');
  } else {
    const file = {stats:'README',oss:'PATCHES',projects:'PROJECTS',proof:'NOTES'}[kind];
    contents.append(link(site+'/blob/main/'+file+t('.md','.zh-CN.md'),t('Open on GitHub ↗','在 GitHub 上打开 ↗'),'inline'));
  }
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
$('projects').onclick = () => openShelf('projects');
$('activity').onclick = () => openShelf('stats');
$('close').onclick = () => modal.close();
modal.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    event.preventDefault();
    modal.close();
  }
});
modal.onclick = event => {
  if (event.target !== modal) return;
  const box = modal.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) modal.close();
};
// Phones are a moving window onto exactly the same street as a large display.
function limits() {
  const max = walk.scrollWidth - walk.clientWidth;
  walk.dataset.pan = String(max > 2);
  $('left').hidden = walk.scrollLeft <= 2;
  $('right').hidden = walk.scrollLeft >= max - 2;
}
function pan(x,smooth = true) {
  center = Math.max(0, Math.min(1,x));
  walk.scrollTo({left: center * street.offsetWidth - walk.clientWidth / 2,
    behavior: smooth && !paused ? 'smooth' : 'instant'});
  limits();
}
function step(delta) {
  const here = (walk.scrollLeft + walk.clientWidth / 2) / street.offsetWidth;
  const stops = Object.values(positions);
  const target = delta > 0 ? stops.find(x => x > here + .035) ?? 1 :
    stops.reverse().find(x => x < here - .035) ?? 0;
  window.MoonWalker?.go(target);
  pan(target);
}
$('left').onclick = () => step(-1);
$('right').onclick = () => step(1);
walk.addEventListener('scroll', () => {
  if (walk.scrollWidth > walk.clientWidth + 2) center = (walk.scrollLeft + walk.clientWidth / 2) / street.offsetWidth;
  limits();
}, {passive:true});
window.addEventListener('resize', () => pan(center,false));
let press = null, suppressUntil = 0;
walk.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button) return;
  press = {x:e.clientX, y:e.clientY, id:e.pointerId, left:walk.scrollLeft, dragging:false};
});
window.addEventListener('pointermove', e => {
  if (!press || press.id !== e.pointerId) return;
  if (Math.hypot(e.clientX - press.x, e.clientY - press.y) >= 8) {
    press.dragging = true;
    walk.classList.add('dragging');
  }
  if (!press.dragging || e.pointerType === 'touch') return;
  walk.scrollLeft = press.left + press.x - e.clientX;
});
function release(e) {
  if (!press || press.id !== e.pointerId) return;
  if (press.dragging || Math.hypot(e.clientX - press.x,e.clientY - press.y) >= 8) suppressUntil = e.timeStamp+250;
  press = null;
  walk.classList.remove('dragging');
}
window.addEventListener('pointerup',release);
window.addEventListener('pointercancel',release);
walk.addEventListener('click', e => {
  if (e.detail && e.timeStamp <= suppressUntil) {
    e.preventDefault();
    e.stopPropagation();
  }
}, true);
for (const win of windows) {
  win.onmouseenter = e => { if (matchMedia('(hover:hover)').matches && !e.buttons) win.classList.add('lit'); };
  win.onmouseleave = win.onblur = () => win.classList.remove('lit');
  win.onfocus = () => {
    if (win.matches(':focus-visible')) {
      const x = positions[win.dataset.shop];
      window.MoonWalker?.go(x);
      pan(x);
    }
  };
  win.onclick = () => openShelf(win.dataset.shop);
}
window.addEventListener('keydown', e => {
  if (modal.open || e.target === $('time') || !['ArrowLeft','ArrowRight'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  const i = windows.indexOf(document.activeElement);
  const dir = e.key === 'ArrowRight' ? 1 : -1;
  if (i < 0 && walk.dataset.pan === 'true') step(dir);
  else windows[i < 0 ? (dir > 0 ? 0 : windows.length - 1) : (i+dir+windows.length)%windows.length].focus({preventScroll:true});
});
pan(center,false);
scene();
fetch('data/github.json').then(res => {
  if (!res.ok) throw Error('Unavailable snapshot');
  return res.json();
}).then(snapshot => {
  data = snapshot;
  words();
  if (modal.open && contents.firstChild?.tagName === 'A') {
    const kind = Object.keys(labels).find(k => t(...labels[k]) === $('heading').textContent);
    if (kind) openShelf(kind);
  }
}).catch(() => { /* Keep the public profile links available when offline. */ });
