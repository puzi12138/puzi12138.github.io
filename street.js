'use strict';

const $ = id => document.getElementById(id);
const root = document.documentElement;
const query = new URLSearchParams(location.search);
const narrow = matchMedia('(max-width: 700px)');
const gentle = matchMedia('(prefers-reduced-motion: reduce)');
const choices = ['auto','dawn','day','dusk','night'];
const destinations = [...document.querySelectorAll('nav [data-place]')];
const windows = [...document.querySelectorAll('.door')];
let zh = ['zh','zh-CN'].includes(query.get('lang'));
let place = query.get('shop') === 'book' ? 'book' : 'stall';
let lighting = choices.includes(query.get('time')) ? query.get('time') : 'auto';
let paused = gentle.matches;
let period, data, version = 0, heart;
const t = (en, cn) => zh ? cn : en;
const site = 'https://github.com/puzi12138';
const labels = {
  proof: ['Mathematics','数学研究'], oss: ['Recent pull requests','最近的开源贡献'],
  puzzle: ['A letter with a puzzle','信里的一道题'], projects: ['Projects','项目目录']
};
const hints = {
  proof: ['Look through the telescope for a counterexample.', '在望远镜旁找一个小小的反例。'],
  oss: ['See what changed in the latest patches.', '看看最近提交的代码。'],
  puzzle: ['There’s a puzzle in the red mailbox.', '红信箱里藏着一道题。'],
  default: ['Pick a window to look inside.', '点一点橱窗，看看里面有什么。']
};
const icons = { proof: 'book', oss: 'code', puzzle: 'letter', projects: 'projects', default: 'star' };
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
  for (const [key, value] of [['lang', zh && 'zh'], ['shop', place !== 'stall' && place], ['time', lighting !== 'auto' && lighting]]) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  history.replaceState(null, '', url);
}
function whisper(id = 'default') {
  $('whisper').textContent = t(...hints[id]);
  setIcon($('hinticon'), icons[id]);
}
function words() {
  root.lang = zh ? 'zh-CN' : 'en';
  document.title = $('title').textContent = t('Moon Bay Street', '月湾街');
  $('tag').textContent = t('I write proofs and code.', '写证明，也写代码。');
  $('language').lang = zh ? 'en' : 'zh-CN';
  $('language').textContent = t('中文', 'EN');
  label($('language'), t('切换到简体中文', 'Switch to English'));
  const shops = {stall: t('Food stall','夜食小摊'), book: t('Bookshop','星河书屋')};
  for (const button of destinations) {
    button.querySelector('span').textContent = shops[button.dataset.place];
    button.setAttribute('aria-pressed', String(button.dataset.place === place));
  }
  $('destinations').setAttribute('aria-label', t('Destinations','逛街'));
  $('hero').setAttribute('aria-label', shops[place]);
  $('shops').setAttribute('aria-label', t('Three windows along the waterfront','河畔三扇橱窗'));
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
  label($('secret'), place === 'stall' ? t('Pet the cat','摸摸橘猫') : t('Browse the shelves','翻翻书架'));
  label(document.querySelector('.heroLink'), t('Walk to the other shops','沿河逛逛'));
  for (const win of windows) win.setAttribute('aria-label', t(...labels[win.dataset.shop]));
  $('back').textContent = t('Back to top ↑', '回到街口 ↑');
  label($('close'), t('Return to the street', '回到街上'));
  whisper();
  const stats = data?.stats;
  $('calendar').setAttribute('aria-label', stats ? t(
    stats.contributions + ' contributions in one year, ' + stats.current_streak + ' day streak, longest ' + stats.longest_streak + ' days. ' + stats.merged_prs + ' of ' + stats.prs + ' PRs merged. View recent pull requests.',
    '近一年贡献 ' + stats.contributions + ' 次，连续 ' + stats.current_streak + ' 天，最长 ' + stats.longest_streak + ' 天。' + stats.prs + ' 个 PR 中已合并 ' + stats.merged_prs + ' 个。浏览最近的 PR。'
  ) : t(...labels.oss));
  $('stars').textContent = data ? t(data.projects.length+' projects · '+data.stars+' stars', data.projects.length+' 个项目 · '+data.stars+' 颗星') : t(...labels.projects);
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
async function draw(id, files, v, alt, freeze = false) {
  const layer = $(id);
  const key = files.join(':') + ':' + freeze;
  if (layer.dataset.key === key) {
    layer.firstChild.alt = alt;
    return;
  }
  const result = await Promise.all(files.map(async (file,i) => {
    const img = new Image();
    img.alt = i ? '' : alt;
    img.decoding = 'async';
    if (id === 'front' && !i) img.fetchPriority = 'high';
    img.src = await source(file,freeze);
    await img.decode();
    return img;
  }));
  if (v !== version) return;
  layer.replaceChildren(...result);
  layer.dataset.key = key;
}
function scene() {
  const v = ++version;
  period = lighting === 'auto' ? timeNow() : lighting;
  const tone = ['day','dawn'].includes(period) ? 'day' : 'night';
  root.dataset.time = period;
  root.dataset.place = place;
  document.body.dataset.paused = String(paused);
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--sky').trim();
  words();
  const art = name => {
    const stem = name + '-' + tone;
    return paused ? [stem+'.webp'] : [stem+'.webp', stem+'-fx.svg'];
  };
  const cal = 'metrics-'+tone+(narrow.matches ? '-mobile' : '')+(zh ? '-zh-CN' : '')+'.svg';
  const mainAlt = place === 'stall' ? t('A ginger cat beside a pot of soup at the riverside stall.', '河边小摊前，橘猫守着一锅热汤。') :
    t('A bookshop with a telescope by the river.', '临河的书屋与望远镜。');
  Promise.all([
    draw('front', art(place), v, mainAlt),
    draw('calendar', [cal], v, '', paused),
    draw('lane', art('lane'), v, t('A telescope, a bank of computers and a red mailbox.', '望远镜、电脑和红色信箱。'))
  ]).then(() => {
    if (v === version) document.body.dataset.ready = [place,period,root.lang,paused?'still':'live'].join('-');
  }).catch(() => {
    if (v === version) $('whisper').textContent = t('Part of the street failed to load. Please refresh.', '街景未完全载入，请刷新。');
  });
}
function change() { updateRoute(); scene(); }
$('time').onchange = e => { lighting = e.target.value; change(); };
$('language').onclick = () => { zh = !zh; change(); };
$('motion').onclick = () => { paused = !paused; scene(); };
for (const b of destinations) b.onclick = () => {
  $('secret').classList.remove('pet');
  place = b.dataset.place;
  change();
};
$('secret').onclick = () => {
  if (place === 'book') return openShelf('proof');
  clearTimeout(heart);
  $('secret').classList.remove('pet');
  void $('secret').offsetWidth;
  $('secret').classList.add('pet');
  heart = setTimeout(() => $('secret').classList.remove('pet'), 1500);
};
narrow.addEventListener('change',scene);
gentle.addEventListener('change',() => { paused = gentle.matches; scene(); });
function clock() { if (lighting === 'auto' && timeNow() !== period) scene(); }
setInterval(clock, 60000);
document.addEventListener('visibilitychange', clock);

const modal = $('shelf');
const contents = $('contents');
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
function openShelf(kind) {
  contents.replaceChildren();
  $('heading').textContent = t(...labels[kind]);
  setIcon($('shelfIcon'),icons[kind]);
  if (kind === 'puzzle') puzzle();
  else if (data) {
    if (kind === 'oss') activity();
    else directory(kind === 'proof' ? 'math' : 'all');
  } else {
    const file = {oss:'PATCHES',projects:'PROJECTS',proof:'NOTES'}[kind];
    contents.append(link(site+'/blob/main/'+file+t('.md','.zh-CN.md'),t('Open on GitHub ↗','在 GitHub 上打开 ↗'),'inline'));
  }
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
$('projects').onclick = $('stars').onclick = () => openShelf('projects');
$('calendar').onclick = () => openShelf('oss');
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
for (const [i, win] of windows.entries()) {
  const light = () => { win.classList.add('lit'); whisper(win.dataset.shop); };
  const dim = () => { win.classList.remove('lit'); whisper(); };
  win.onmouseenter = light;
  win.onmouseleave = dim;
  win.onfocus = () => { light(); window.MoonWalker?.go((i+.5)/3); };
  win.onblur = dim;
  win.onclick = () => openShelf(win.dataset.shop);
  win.onkeydown = e => {
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    windows[(i+(e.key==='ArrowLeft'?2:1))%3].focus();
  };
}
for (const bank of $('banks').children) {
  for (let i = 0; i < 35; i++) {
    const bit = tag('i', null, i < 3 ? 'mist' : i < 17 ? 'reflection' : '');
    const height = i < 3 ? 25+i*6 : i < 17 ? 68+Math.random()*15 : 17+Math.random()*55;
    bit.style.top = height + '%';
    bit.style[bank.className === 'west' ? 'left' : 'right'] = (Math.random()*38) + '%';
    bit.style.animationDelay = -Math.random()*(i < 3 ? 48 : 6)+'s';
    bank.append(bit);
  }
}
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
