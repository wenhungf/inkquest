/* The novel reader, shared by Out of This World and The Leisure Project (leisure-project/build.py copies it). BOOK comes from book.js; each chapter file calls BOOK.add(chapter) when it loads. */
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const UI = {
  en: { listen: 'Read with music', quiet: 'Read quietly', on: 'Keep reading', list: 'Contents', chapter: n => `Chapter ${n}`, settings: 'Settings', lang: 'Language', both: 'Both', size: 'Text size', sizes: ['Small', 'Medium', 'Large'], page: 'Page color', pages: ['Follow the story', 'Light', 'Dark'], done: 'Done', next: 'Next chapter', cover: 'Back to the cover', tbc: 'To be continued', music: 'Music', swap: 'Read in Chinese', fail: "This chapter didn't load. Check your connection and try again.", again: 'Try again',
    whole: 'Show the paragraph in Chinese', help: 'Word help', helps: ['More', 'Less', 'None'], app: 'Read it full screen', get: 'Install the app', ios: 'Open this page in Safari, tap Share, then Add to Home Screen. The book gets its own icon, opens without the browser, and works offline.', pc: 'Open the browser menu and choose Install app (or Add to Home screen). The book gets its own icon, opens without the browser, and works offline.',
    map: 'The map', new: 'new places', found: (n, m) => `${n} of ${m} places found`, none: 'Nothing here yet. Places light up as you read.', notes: 'Notes by Trevor. Tap a place to read one.', here: 'They are here', near: 'Zoom in', far: 'Zoom out', close: 'Close', goto: n => `Go to Chapter ${n}`,
    hint: 'Tap a dotted word to see what it means. Tap a paragraph or the title to see it in Chinese.', credit: 'Story, pictures and music by <a href="https://inkquestenglish.com">Wen-Hung Fang</a>' },
  zh: { listen: '開音樂，開始看', quiet: '不開音樂', on: '接著看', list: '目錄', chapter: n => `第${['', '十', '二十'][n / 10 | 0].replace(/^$/, '')}${n % 10 ? '一二三四五六七八九'[n % 10 - 1] : ''}章`, settings: '設定', lang: '語言', both: '中英對照', size: '字的大小', sizes: ['小', '中', '大'], page: '頁面顏色', pages: ['跟著故事變', '淺色', '深色'], done: '好了', next: '下一章', cover: '回封面', tbc: '待續', music: '音樂', swap: '換成英文', fail: '這一章沒有載入成功，請檢查網路，再試一次。', again: '再試一次',
    whole: '整段中文', help: '英文單字說明', helps: ['多一點', '少一點', '不用'], app: '全螢幕看書', get: '安裝到裝置上', ios: '用Safari打開這一頁，點「分享」，再點「加入主畫面」。以後點圖示就能看，沒有瀏覽器的工具列，沒有網路也能看。', pc: '打開瀏覽器選單，選「安裝應用程式」或「加到主畫面」。以後點圖示就能看，沒有瀏覽器的工具列，沒有網路也能看。',
    map: '地圖', new: '有新地點', found: (n, m) => `找到${n}個地點，一共${m}個`, none: '這裡還沒有東西。故事走到哪裡，地圖就亮到哪裡。', notes: '崔佛的筆記。點一個地點看看。', here: '他們在這裡', near: '放大', far: '縮小', close: '關閉', goto: n => `到${UI.zh.chapter(n)}`,
    hint: '點一下段落或標題，就會出現英文。', credit: '故事、插畫、音樂：<a href="https://inkquestenglish.com">方文鴻</a>' } };
const KEY = BOOK.key || 'inkquest_ootw_v1'; // each book remembers its own place
const S = Object.assign({ lang: /^zh/i.test(navigator.language) ? 'zh' : 'en', both: false, size: 1, page: 0, help: 0, music: false, at: null, far: null, seen: 0 }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private window: the place is forgotten */ } };
const t = k => UI[S.lang][k], T = o => o[S.lang], ready = BOOK.chapters, main = $('#main');
let open = null; // the chapter on screen
const loaded = {};
BOOK.add = c => loaded[c.id] = c;

/* ---- music: one loop at a time, faded into the next ---- */
const Music = (() => {
  let ctx, now = null, want = null; const buf = {};
  const get = name => buf[name] ??= fetch(`music/${name}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).catch(() => (delete buf[name], null));
  const fade = (g, to, s) => { const n = ctx.currentTime; g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.linearRampToValueAtTime(to, n + s); };
  function stop(s = 1.6) { if (!now) return; const o = now; now = null; fade(o.g, 0, s); o.src.stop(ctx.currentTime + s + .1); }
  async function play(name) { want = name; if (!S.music || !ctx) return; if (now?.name === name) return; if (!name) return stop(.5);
    const b = await get(name); if (!b || want !== name || !S.music || now?.name === name) return; stop();
    const src = ctx.createBufferSource(), g = ctx.createGain(), k = BOOK.tracks[name]; g.gain.value = 0; src.buffer = b; src.loop = true; src.loopStart = k.start; src.loopEnd = k.start + k.length; src.connect(g).connect(ctx.destination); src.start(0, k.start); now = { name, src, g }; fade(g, .85, 1.6); }
  function set(on) { S.music = on; save(); if (on) { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); play(want); } else if (ctx) stop(.6); draw(); }
  const draw = () => { const b = $('#tune'); b.setAttribute('aria-pressed', S.music && !!ctx); b.setAttribute('aria-label', t('music')); };
  document.addEventListener('visibilitychange', () => ctx && (document.hidden ? ctx.suspend() : ctx.resume()));
  // music was on last time: browsers only allow it to start again from a tap
  document.addEventListener('pointerup', () => S.music && !ctx && set(true), { once: true });
  return { play, set, draw, state: () => ({ now: now?.name || null, want }) };
})();

/* ---- text ---- */
const esc = s => s.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]));
const rich = (s, words) => esc(s).replace(/(?<![[|\w])[A-Z][a-z]*-[a-z]+/g, '<span class="nb">$&</span>').replace(/\[([^\]|]+)(?:\|([^\]]+))?\]/g, (_, a, k) => words && S.help < 2 && !(S.help === 1 && open.words[k || a][2]) ? `<span class="w" role="button" tabindex="0" data-w="${k || a}">${a}</span>` : a).replace(/\*([^*]+)\*/g, '<em>$1</em>');
const BRK = '<svg class="brk" viewBox="0 0 74 22" aria-hidden="true"><circle cx="37" cy="11" r="9" fill="currentColor"/><circle cx="61" cy="6" r="3" fill="currentColor"/><circle cx="13" cy="14" r="2" fill="currentColor"/></svg>';
const pic = (p, cls = '', eager) => `<img ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} class="${cls}" src="art/${p.id}.webp" width="${p.w}" height="${p.h}" alt="${T(p).replace(/"/g, '&quot;')}">`;
const listHTML = app => `<div class="list"><h2>${t('list')}</h2>${Atlas.card()}${BOOK.parts.map((p, i) => { const c = ready.filter(c => c.part === i + 1); return c.length ? `<h3>${T(p)}</h3>`.repeat(T(p) ? 1 : 0) + c.map(c => `<a href="#${c.id}"${c.id === (open?.id ?? S.at?.ch) ? ' aria-current="true"' : ''}><img src="art/${c.thumb}.webp" alt="" width="112" height="84"><span><b>${T(c.title)}</b>${t('chapter')(c.n)}</span></a>`).join('') : ''; }).join('')}${app ? App.html() : ''}</div>`;

/* ---- the installed app: only on our own site, never inside a preview ---- */
const App = (() => {
  const site = /(^|\.)inkquestenglish\.com$|^localhost$|^127\.0\.0\.1$/.test(location.hostname) && 'serviceWorker' in navigator, on = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); let ask = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (!open && $('#panel').hidden) cover(scrollY); });
  addEventListener('appinstalled', () => { ask = null; $$('.app').forEach(e => e.remove()); });
  if (site) { const had = !!navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => on && r.active.postMessage('all')).catch(() => {}); let once = 0; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !open && !once++) location.reload(); }); }
  return { html: () => !site || on ? '' : `<div class="app"><h3>${t('app')}</h3>${ask ? `<button class="cta" data-install>${t('get')}</button>` : `<p>${t(ios ? 'ios' : 'pc')}</p>`}</div>`, install: async () => { const a = ask; ask = null; a.prompt(); await a.userChoice.catch(() => {}); $$('.app').forEach(e => e.outerHTML = App.html()); } };
})();

/* ---- the map: the land in the dark, and every place the story has reached drawn over it in full color. Data: BOOK.map ---- */
const Atlas = !BOOK.map ? { show() {}, shut() {}, dot() {}, card: () => '', found: () => [], reach() {} } : (() => { // a book without a map leaves this out
  const M = BOOK.map, el = $('#map'), W = M.w, H = M.h, after = (a, b) => a[0] > b[0] || a[0] === b[0] && a[1] >= b[1], num = id => ready.findIndex(c => c.id === id);
  const now = () => S.at ? [num(S.at.ch), S.at.m ?? S.at.i] : [0, -1], far = () => { const n = now(), f = S.far; return f && after(f, n) ? f : n; };
  const found = () => { const f = far(); return M.places.filter(p => after(f, p.open)); };
  let z = 1, X = 0, Y = 0, min = .2, box, pics, drawn = '', back;
  const load = () => pics ??= Promise.all(['land', 'found'].map(n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `art/map/${n}.webp`; }))).catch(e => { pics = null; throw e; });
  const curve = p => p.flatMap((b, i) => { const c = p[i + 1]; if (!c) return [b]; const a = p[i - 1] || b, d = p[i + 2] || c, o = []; for (let k = 0; k < 12; k++) { const t = k / 12, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); o.push([f(0), f(1)]); } return o; });
  async function paint() { const list = found(), f = far(), path = M.route.filter(s => after(f, s.open)).map(s => curve(s.line)), id = list.length + '/' + path.length; if (drawn === id) return;
    const [land, full] = await load(), c = $('canvas', el), w = c.width = land.naturalWidth, h = c.height = land.naturalHeight, k = w / W, g = c.getContext('2d'); g.drawImage(land, 0, 0); drawn = id; if (!list.length) return;
    const m = document.createElement('canvas'), q = .125; m.width = W * q; m.height = H * q; const a = m.getContext('2d'), lamp = (x, y, r) => { const s = a.createRadialGradient(x * q, y * q, r * q * .55, x * q, y * q, r * q); s.addColorStop(0, '#000'); s.addColorStop(1, '#0000'); a.fillStyle = s; a.fillRect(0, 0, m.width, m.height); };
    path.flat().forEach(([x, y], i) => i % 3 || lamp(x, y, 130)); list.forEach(p => lamp(p.x, p.y - 60, p.id === 'capital' ? 290 : p.id === 'sage' ? 280 : 215));
    a.globalCompositeOperation = 'destination-out'; M.places.filter(p => !list.includes(p)).forEach(p => lamp(p.x, p.y - 50, 165)); a.globalCompositeOperation = 'source-over'; // nothing peeks out early
    if (list.length === M.all) [[1250, 900], [1700, 960], [2200, 1000], [2650, 1200], [2750, 1700], [2250, 1650], [1750, 1500], [1280, 1450], [1350, 1950], [1900, 1950], [2500, 1980]].forEach(([x, y]) => lamp(x, y, 520)); // the whole kingdom, once every place is found
    const o = document.createElement('canvas'); o.width = w; o.height = h; const b = o.getContext('2d'); b.drawImage(m, 0, 0, w, h); b.globalCompositeOperation = 'source-in'; b.drawImage(full, 0, 0); g.drawImage(o, 0, 0); o.width = m.width = 0;
    g.lineCap = g.lineJoin = 'round'; g.scale(k, k); for (const [col, lw] of [['#2a2158', 13], ['#fff3d0', 8]]) for (const l of path) { g.strokeStyle = col; g.lineWidth = lw; g.setLineDash([1, 25]); g.beginPath(); l.forEach(p => g.lineTo(...p)); g.stroke(); } }
  /* names that would sit on top of each other wait until the reader zooms in */
  function names() { const got = $$('header h2,header p', el).map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }); for (const e of $$('.at', el).sort((a, b) => a.dataset.t - b.dataset.t)) { e.classList.remove('off'); const r = $('b', e).getBoundingClientRect(), c = [r.left - 3, r.top - 1, r.right + 3, r.bottom + 1]; got.some(g => c[0] < g[2] && c[2] > g[0] && c[1] < g[3] && c[3] > g[1]) ? e.classList.add('off') : got.push(c); } }
  let later; const put = () => { const lim = (v, size, room) => size <= room ? (room - size) / 2 : Math.min(0, Math.max(room - size, v)); X = lim(X, W * z, box.width); Y = lim(Y, H * z, box.height); const w = $('.world', el); w.style.transform = `translate(${X}px,${Y}px) scale(${z})`; w.style.setProperty('--u', 1 / z); clearTimeout(later); later = setTimeout(names, 90); };
  const zoom = (f, x = box.width / 2, y = box.height / 2) => { const n = Math.min(1.5, Math.max(min, z * f)); X = x - (x - X) * n / z; Y = y - (y - Y) * n / z; z = n; put(); };
  const size = () => { box = $('.view', el).getBoundingClientRect(); min = Math.min(box.width / W, box.height / H); };
  const here = () => { const n = now(); return M.stops.filter(s => after(n, s.open)).at(-1)?.place; };
  async function show() { back = document.activeElement; const list = found(), on = here(), spot = M.places.find(p => p.id === on), tag = (o, c, t, x = '') => `<div class="at ${c}" data-t="${t}" style="left:${o.x}px;top:${o.y}px"${x}>`;
    el.innerHTML = `<div class="view"><div class="world" style="width:${W}px;height:${H}px"><canvas></canvas>${tag(M.title, 'name', 0)}<b>${T(M.title)}</b></div>${M.regions.map(r => tag(r, r.far ? 'realm' : 'land', r.far ? 6 : 5) + `<b>${T(r)}</b></div>`).join('')}${list.map(p => tag(p, 'spot', p === spot ? 0 : p.tier) + `<button data-p="${p.id}" aria-label="${T(p)}"></button><b>${T(p)}</b>${p === spot ? `<svg class="cap" viewBox="0 0 40 46" role="img" aria-label="${t('here')}"><path d="M20 45 11 31h18z" fill="#fff6e6"/><circle cx="20" cy="19" r="18" fill="#fff6e6"/><path d="M7 23Q6 8 20 8t13 15q-6-3-13-3T7 23z" fill="#e08a3c"/><path d="M20 20q12 0 18 7-9 0-18-2t-13-2q5-3 13-3z" fill="#b8642c"/></svg>` : ''}</div>`).join('')}</div></div>
      <header><div><h2>${t('map')}</h2><p>${list.length ? t('found')(list.length, M.places.length) : t('none')}</p></div><button class="ic" data-close aria-label="${t('close')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
      <div class="zoom"><button class="ic" data-z="1.5" aria-label="${t('near')}"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button><button class="ic" data-z=".667" aria-label="${t('far')}"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button></div><div class="note" role="status" aria-live="polite">${list.length ? `<p>${t('notes')}</p>` : ''}</div>`;
    el.hidden = false; document.body.style.overflow = 'hidden'; $('#shade').hidden = true; drawn = ''; size(); z = Math.max(min, Math.min(box.height / H, .62), spot ? .3 : 0); const c = spot || { x: W / 2, y: H / 2 }; X = box.width / 2 - c.x * z; Y = box.height / 2 - c.y * z; put(); el.focus(); S.seen = Math.max(S.seen, list.length); save(); dot();
    try { await paint(); } catch { const n = $('.note', el); if (n) n.innerHTML = `<p>${t('fail').replace('This chapter', 'The map').replace('這一章', '地圖')}</p>`; } }
  function shut() { if (el.hidden) return; el.hidden = true; el.innerHTML = ''; document.body.style.overflow = ''; back?.isConnected && back.focus({ preventScroll: true }); }
  const hush = () => { $$('.at', el).forEach(e => e.classList.remove('on')); $('.note', el).innerHTML = ''; };
  function tell(id) { const p = M.places.find(p => p.id === id), o = other(); $$('.at', el).forEach(e => e.classList.toggle('on', $('button', e)?.dataset.p === id)); $('.note', el).innerHTML = `<button class="ic" data-hush aria-label="${t('close')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h3>${T(p)}<i lang="${code(o)}">${p[o]}</i></h3><p>${T(p.note)}</p>${S.both ? `<p lang="${code(o)}">${p.note[o]}</p>` : ''}<button data-to="${p.n}">${t('goto')(p.n)}</button>`; }
  /* one finger moves it, two fingers or the wheel zoom */
  const hold = new Map(); let moved = 0;
  el.addEventListener('pointerdown', e => { if (!e.target.closest('.view')) return; hold.set(e.pointerId, [e.clientX, e.clientY]); if (hold.size === 1) moved = 0; });
  addEventListener('pointermove', e => { const a = hold.get(e.pointerId); if (!a) return; const b = [e.clientX, e.clientY], q = [...hold].find(([k]) => k !== e.pointerId)?.[1]; moved += Math.hypot(b[0] - a[0], b[1] - a[1]); if (moved > 6 || q) { X += (b[0] - a[0]) / hold.size; Y += (b[1] - a[1]) / hold.size; q ? zoom(Math.hypot(b[0] - q[0], b[1] - q[1]) / (Math.hypot(a[0] - q[0], a[1] - q[1]) || 1), (b[0] + q[0]) / 2, (b[1] + q[1]) / 2) : put(); } hold.set(e.pointerId, b); });
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => hold.delete(e.pointerId));
  el.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.clientX, e.clientY); }, { passive: false });
  el.addEventListener('click', e => { e.stopPropagation(); const q = s => e.target.closest(s); let b; if (q('[data-close]')) return shut(); if (b = q('[data-z]')) return zoom(+b.dataset.z); if (b = q('[data-to]')) { const c = ready.find(c => c.n === +b.dataset.to); shut(); return go(c.id); } if (q('.note')) { const on = $('.on button', el); hush(); return (on || el).focus({ preventScroll: true }); } if (moved < 9 && q('.view')) (b = q('.spot')) && !b.classList.contains('on') ? tell($('button', b).dataset.p) : hush(); }); // the same place again, the note itself or the empty map puts the note away
  el.addEventListener('keydown', e => { const d = { ArrowLeft: [70, 0], ArrowRight: [-70, 0], ArrowUp: [0, 70], ArrowDown: [0, -70] }[e.key]; if (d) { X += d[0]; Y += d[1]; put(); e.preventDefault(); } if (e.key === '+' || e.key === '=') zoom(1.3); if (e.key === '-') zoom(1 / 1.3); if (e.key === 'Tab') { const f = $$('button', el); if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === el)) { f.at(-1).focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { f[0].focus(); e.preventDefault(); } } });
  addEventListener('resize', () => { if (el.hidden) return; const cx = (box.width / 2 - X) / z, cy = (box.height / 2 - Y) / z; size(); z = Math.max(z, min); X = box.width / 2 - cx * z; Y = box.height / 2 - cy * z; put(); });
  const dot = () => { const b = $('#toMap'), n = found().length > S.seen; b.classList.toggle('new', n); b.setAttribute('aria-label', t('map') + (n ? ', ' + t('new') : '')); };
  const card = () => `<button class="chart" data-map><svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/></svg><span><b>${t('map')}</b>${found().length ? t('found')(found().length, M.places.length) : t('none')}</span></button>`;
  return { show, shut, dot, card, found, reach: p => { const f = far(); S.far = after(p, f) ? p : f; } };
})();

function cover(keep = 0) {
  open = null; document.documentElement.lang = S.lang === 'zh' ? 'zh-Hant-TW' : 'en'; document.body.dataset.light = 'cover'; $('#bar').hidden = true; const go = S.at && ready.some(c => c.id === S.at.ch);
  main.innerHTML = `<section class="cover" lang="${S.lang}"><picture>${pic(BOOK.cover, '', 1)}</picture><div class="top"><h1>${T(BOOK.title)}</h1><p class="sub">${T(BOOK.subtitle)}</p></div>
    <div class="go"><button class="cta" data-go="1">${go ? t('on') : t('listen')}</button>${go ? '' : `<button class="cta two" data-go="0">${t('quiet')}</button>`}<div class="seg" role="group" aria-label="${t('lang')}"><button data-l="en" lang="en" aria-pressed="${S.lang === 'en'}">English</button><button data-l="zh" lang="zh" aria-pressed="${S.lang === 'zh'}">中文</button></div><p class="by">© ${BOOK.year} <a href="https://inkquestenglish.com">${T(BOOK.author)}</a></p></div></section>${listHTML(1)}`;
  Music.play(BOOK.coverMusic); document.title = T(BOOK.title); scrollTo(0, keep);
}
const other = () => S.lang === 'en' ? 'zh' : 'en', code = l => l === 'zh' ? 'zh' : 'en';
function paraHTML(p, i) { const c = open, l = S.lang, o = other(), first = i === c.first && p.en.length > 130 ? ' class="first"' : '';
  return `<div class="p" id="p${i}" data-i="${i}" lang="${l}"><p${l === 'en' ? first : ''}>${rich(p[l], l === 'en')}</p>${S.both || c.shown.has(i) ? `<p class="other ${o}" lang="${code(o)}">${rich(p[o], o === 'en')}</p>` : ''}</div>`; }
const altTitle = c => S.both || c.shownTitle ? `<p class="alt" lang="${code(other())}">${c.title[other()]}</p>` : '';
function story(c, at) {
  open = c; c.shown ??= new Set(); document.documentElement.lang = S.lang === 'zh' ? 'zh-Hant-TW' : 'en'; c.paras = c.items.filter(x => x.en && !x.pic); c.first = 0; let i = 0; $('#bar').hidden = false; $('#bar').classList.remove('up');
  const k = ready.findIndex(r => r.id === c.id), next = ready[k + 1];
  main.innerHTML = `<article class="ch"><header><p>${t('chapter')(c.n)}</p><h1>${T(c.title)}</h1>${altTitle(c)}${S.both ? '' : `<p class="hint">${t('hint')}</p>`}</header>${c.items.map(x => x.pic ? `<figure>${pic(x)}</figure>` : x.brk ? BRK : paraHTML(x, i++)).join('')}
    <footer class="end"><h2>${next ? '' : BOOK.end ? T(BOOK.end) : t('tbc')}</h2>${next ? `<button class="cta" data-ch="${next.id}">${t('next')}</button>` : ''}<button class="cta two" data-cover>${t('cover')}</button><small>${BOOK.credit ? T(BOOK.credit) : t('credit')}</small></footer></article>`;
  document.title = `${T(c.title)} | ${T(BOOK.title)}`; bar(); at ? jump(at) : scrollTo(0, 0); follow();
}
function jump({ i, y = 90 }) { const e = $('#p' + i); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY - y); }
function bar() { if (!open) return; $('#where').textContent = `${t('chapter')(open.n)} ${T(open.title)}`; const l = $('#lang'); l.textContent = S.lang === 'en' ? '中' : 'EN'; l.setAttribute('aria-label', t('swap')); $('#toList').setAttribute('aria-label', t('list')); $('#look').setAttribute('aria-label', t('settings')); Atlas.dot(); Music.draw(); }

/* where the reader is: the paragraph crossing the upper middle of the screen */
function here(f = .42) { const all = $$('.p'); if (!all.length) return null; const y = innerHeight * f; let a = 0, b = all.length - 1; while (a < b) { const m = (a + b + 1) >> 1; all[m].getBoundingClientRect().top <= y ? a = m : b = m - 1; } return { i: a, y: all[a].getBoundingClientRect().top }; }
let last = 0, tick = 0, timer;
function follow() { tick = 0; if (!open) return; const h = here(); if (!h) return; const p = open.paras[h.i]; if (document.body.dataset.light !== p.light) { document.body.dataset.light = p.light; }
  Music.play(p.music); const max = document.documentElement.scrollHeight - innerHeight; $('#line').style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  if (Math.abs(scrollY - last) > 12) { $('#bar').classList.toggle('up', scrollY > last && scrollY > 200); last = scrollY; }
  clearTimeout(timer); timer = setTimeout(() => { if (!open) return; const a = here(.2), n = scrollY >= max - 4 && max > 0 ? open.paras.length - 1 : here(.6).i; S.at = { ch: open.id, i: a.i, m: n }; Atlas.reach([ready.findIndex(c => c.id === open.id), n]); save(); Atlas.dot(); }, 250); }
addEventListener('scroll', () => tick ||= requestAnimationFrame(follow), { passive: true });
addEventListener('resize', () => tick ||= requestAnimationFrame(follow));
const redraw = () => { look(); if (open) story(open, here(.3)); else cover(); };
const look = () => { document.documentElement.style.setProperty('--fs', ['1.02rem', '1.16rem', '1.34rem'][S.size]); document.body.dataset.page = ['', 'light', 'dark'][S.page]; };

/* ---- going places: #ch01 opens a chapter, no hash is the cover ---- */
let from = null;
function load(id) { return loaded[id] ? Promise.resolve(loaded[id]) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = `chapters/${id}.js`; s.onload = () => loaded[id] ? ok(loaded[id]) : no(); s.onerror = () => { s.remove(); no(); }; document.body.append(s); }); }
async function route() { shut(); Atlas.shut(); const id = location.hash.slice(1), m = ready.find(c => c.id === id); if (!m) return cover(); const at = from; from = null;
  try { const c = await load(id); if (location.hash.slice(1) === id) story(c, at); } catch { open = null; $('#bar').hidden = true; main.innerHTML = `<div class="end"><h2>${t('fail')}</h2><button class="cta" data-again>${t('again')}</button></div>`; } }
const go = id => location.hash === '#' + id ? route() : location.hash = id;
addEventListener('hashchange', route);

/* ---- panels ---- */
let back;
function show(html) { back = document.activeElement; const p = $('#panel'); p.innerHTML = html; p.hidden = $('#shade').hidden = false; document.body.style.overflow = 'hidden'; p.focus(); }
function shut() { $('#word').hidden = true; if ($('#panel').hidden) return; $('#panel').hidden = $('#shade').hidden = true; document.body.style.overflow = ''; $('#look').setAttribute('aria-expanded', false); back?.isConnected && back.focus({ preventScroll: true }); }
const seg = (name, labels, v) => `<div class="seg" role="group">${labels.map((l, i) => `<button data-${name}="${i}" aria-pressed="${i === v}">${l}</button>`).join('')}</div>`;
const settings = () => { show(`<h2 id="ph">${t('settings')}</h2><h3>${t('lang')}</h3>${seg('v', ['English', '中文', t('both')], S.both ? 2 : S.lang === 'en' ? 0 : 1)}<h3>${t('size')}</h3>${seg('size', t('sizes'), S.size)}<h3>${t('help')}</h3>${seg('help', t('helps'), S.help)}<h3>${t('page')}</h3>${seg('page', t('pages'), S.page)}${App.html()}<button class="cta" data-shut>${t('done')}</button>`); $('#look').setAttribute('aria-expanded', true); };

document.addEventListener('click', e => { const q = s => e.target.closest(s); let b;
  if (b = q('.w')) { const w = open.words[b.dataset.w]; $('#word').innerHTML = `<b>${esc(b.dataset.w)}</b><i lang="zh">${esc(w[1])}</i><p>${esc(w[0])}</p>${S.lang === 'en' && !S.both && !open.shown.has(+b.closest('.p').dataset.i) ? `<button data-whole="${b.closest('.p').dataset.i}">${t('whole')}</button>` : ''}`; $('#word').hidden = false; return; }
  if (b = q('[data-whole]')) { const i = +b.dataset.whole; $('#word').hidden = true; open.shown.add(i); $('#p' + i).outerHTML = paraHTML(open.paras[i], i); return; }
  $('#word').hidden = true;
  if (b = q('[data-go]')) { if (b.dataset.go === '1' && !(S.at && !S.music)) Music.set(true); const a = S.at && ready.find(c => c.id === S.at.ch); from = a ? { i: S.at.i } : null; return go(a ? a.id : ready[0].id); }
  if (b = q('[data-l]')) { S.lang = b.dataset.l; save(); return cover(); }
  if (b = q('[data-ch]')) return go(b.dataset.ch);
  if (q('[data-map]') || q('#toMap')) { shut(); return Atlas.show(); }
  if (q('[data-cover]')) return location.hash ? location.hash = '' : cover();
  if (q('[data-again]')) return route();
  if (q('[data-install]')) return App.install();
  if (q('#toList')) { show(listHTML() + `<button class="cta" data-cover>${t('cover')}</button>`); const a = $('#panel [aria-current]'), p = $('#panel'); if (a) p.scrollTop += a.getBoundingClientRect().top - p.getBoundingClientRect().top - (p.clientHeight - a.offsetHeight) / 2; return; }
  if (q('#look')) return settings();
  if (q('#tune')) return Music.set($('#tune').getAttribute('aria-pressed') !== 'true');
  if (q('#lang')) { S.lang = other(); save(); return redraw(); }
  if (q('#shade') || q('[data-shut]')) return shut();
  if (b = q('button[data-v],button[data-size],button[data-page],button[data-help]')) { const d = b.dataset, a = open && here(.3); if (d.v) { S.both = d.v === '2'; if (d.v !== '2') S.lang = ['en', 'zh'][d.v]; } if (d.size) S.size = +d.size; if (d.page) S.page = +d.page; if (d.help) S.help = +d.help; save(); const k = Object.keys(d)[0], v = d[k]; look(); open ? story(open, a) : cover(); settings(); $(`#panel [data-${k}="${v}"]`)?.focus(); return; }
  if ((b = q('.ch h1')) && !S.both && !String(getSelection())) { open.shownTitle = !open.shownTitle; b.parentNode.querySelector('.alt')?.remove(); b.insertAdjacentHTML('afterend', altTitle(open)); return; }
  if ((b = q('.p')) && !String(getSelection())) { const i = +b.dataset.i; if (S.both) return; open.shown.has(i) ? open.shown.delete(i) : open.shown.add(i); b.outerHTML = paraHTML(open.paras[i], i); } });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.w')) { e.preventDefault(); return e.target.click(); } if (e.key === 'Escape') { shut(); Atlas.shut(); } if (e.key === 'Tab' && !$('#panel').hidden) { const f = $$('button,a', $('#panel')); if (!f.length) return; if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === $('#panel'))) { f.at(-1).focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { f[0].focus(); e.preventDefault(); } } });
look(); route();
