/* Out of This World: the reader. BOOK comes from book.js; each chapter file calls BOOK.add(chapter) when it loads. */
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const UI = {
  en: { listen: 'Read with music', quiet: 'Read quietly', on: 'Keep reading', list: 'Contents', chapter: n => `Chapter ${n}`, settings: 'Settings', lang: 'Language', both: 'Both', size: 'Text size', sizes: ['Small', 'Medium', 'Large'], page: 'Page color', pages: ['Follow the story', 'Light', 'Dark'], done: 'Done', next: 'Next chapter', cover: 'Back to the cover', tbc: 'To be continued', music: 'Music', swap: 'Read in Chinese', fail: "This chapter didn't load. Check your connection and try again.", again: 'Try again',
    whole: 'Show the paragraph in Chinese', help: 'Word help', helps: ['More', 'Less', 'None'], app: 'Read it full screen', get: 'Install the app', ios: 'Open this page in Safari, tap Share, then Add to Home Screen. The book gets its own icon, opens without the browser, and works offline.', pc: 'Open the browser menu and choose Install app (or Add to Home screen). The book gets its own icon, opens without the browser, and works offline.',
    hint: 'Tap a dotted word to see what it means. Tap a paragraph to see it in Chinese.', credit: 'Story, pictures and music by <a href="https://inkquestenglish.com">Wen-Hung Fang / InkQuest</a>, made with Claude.' },
  zh: { listen: '開音樂，開始看', quiet: '不開音樂', on: '接著看', list: '目錄', chapter: n => `第${'一二三四五六七八九十'[n - 1] || n}章`, settings: '設定', lang: '語言', both: '中英對照', size: '字的大小', sizes: ['小', '中', '大'], page: '頁面顏色', pages: ['跟著故事變', '淺色', '深色'], done: '好了', next: '下一章', cover: '回封面', tbc: '待續', music: '音樂', swap: '換成英文', fail: '這一章沒有載入成功，請檢查網路，再試一次。', again: '再試一次',
    whole: '整段中文', help: '英文單字說明', helps: ['多一點', '少一點', '不用'], app: '全螢幕看書', get: '安裝到裝置上', ios: '用Safari打開這一頁，點「分享」，再點「加入主畫面」。以後點圖示就能看，沒有瀏覽器的工具列，沒有網路也能看。', pc: '打開瀏覽器選單，選「安裝應用程式」或「加到主畫面」。以後點圖示就能看，沒有瀏覽器的工具列，沒有網路也能看。',
    hint: '點一下段落，就會出現英文。', credit: '故事、插畫、音樂：<a href="https://inkquestenglish.com">方文鴻／InkQuest</a>，與Claude一起製作。' } };
const KEY = 'inkquest_ootw_v1';
const S = Object.assign({ lang: /^zh/i.test(navigator.language) ? 'zh' : 'en', both: false, size: 1, page: 0, help: 0, music: false, at: null }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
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
const rich = (s, words) => esc(s).replace(/\[([^\]|]+)(?:\|([^\]]+))?\]/g, (_, a, k) => words && S.help < 2 && !(S.help === 1 && open.words[k || a][2]) ? `<span class="w" role="button" tabindex="0" data-w="${k || a}">${a}</span>` : a).replace(/\*([^*]+)\*/g, '<em>$1</em>');
const BRK = '<svg class="brk" viewBox="0 0 74 22" aria-hidden="true"><circle cx="37" cy="11" r="9" fill="currentColor"/><circle cx="61" cy="6" r="3" fill="currentColor"/><circle cx="13" cy="14" r="2" fill="currentColor"/></svg>';
const pic = (p, cls = '', eager) => `<img ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} class="${cls}" src="art/${p.id}.webp" width="${p.w}" height="${p.h}" alt="${T(p).replace(/"/g, '&quot;')}">`;
const listHTML = app => `<div class="list"><h2>${t('list')}</h2>${BOOK.parts.map((p, i) => { const c = ready.filter(c => c.part === i + 1); return c.length ? `<h3>${T(p)}</h3>` + c.map(c => `<a href="#${c.id}"><img src="art/${c.thumb}.webp" alt="" width="112" height="84"><span><b>${T(c.title)}</b>${t('chapter')(c.n)}</span></a>`).join('') : ''; }).join('')}${app ? App.html() : ''}</div>`;

/* ---- the installed app: only on our own site, never inside a preview ---- */
const App = (() => {
  const site = /(^|\.)inkquestenglish\.com$|^localhost$|^127\.0\.0\.1$/.test(location.hostname) && 'serviceWorker' in navigator, on = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); let ask = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (!open && $('#panel').hidden) cover(scrollY); });
  addEventListener('appinstalled', () => { ask = null; $$('.app').forEach(e => e.remove()); });
  if (site) { const had = !!navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => on && r.active.postMessage('all')).catch(() => {}); let once = 0; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !open && !once++) location.reload(); }); }
  return { html: () => !site || on ? '' : `<div class="app"><h3>${t('app')}</h3>${ask ? `<button class="cta" data-install>${t('get')}</button>` : `<p>${t(ios ? 'ios' : 'pc')}</p>`}</div>`, install: async () => { const a = ask; ask = null; a.prompt(); await a.userChoice.catch(() => {}); $$('.app').forEach(e => e.outerHTML = App.html()); } };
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
function story(c, at) {
  open = c; c.shown ??= new Set(); document.documentElement.lang = S.lang === 'zh' ? 'zh-Hant-TW' : 'en'; c.paras = c.items.filter(x => x.en && !x.pic); c.first = 0; let i = 0; $('#bar').hidden = false; $('#bar').classList.remove('up');
  const k = ready.findIndex(r => r.id === c.id), next = ready[k + 1];
  main.innerHTML = `<article class="ch"><header><p>${t('chapter')(c.n)}</p><h1>${T(c.title)}</h1>${S.both ? '' : `<p class="hint">${t('hint')}</p>`}</header>${c.items.map(x => x.pic ? `<figure>${pic(x)}</figure>` : x.brk ? BRK : paraHTML(x, i++)).join('')}
    <footer class="end"><h2>${next ? '' : t('tbc')}</h2>${next ? `<button class="cta" data-ch="${next.id}">${t('next')}</button>` : ''}<button class="cta two" data-cover>${t('cover')}</button><small>${t('credit')}</small></footer></article>`;
  document.title = `${T(c.title)} | ${T(BOOK.title)}`; bar(); at ? jump(at) : scrollTo(0, 0); follow();
}
function jump({ i, y = 90 }) { const e = $('#p' + i); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY - y); }
function bar() { if (!open) return; $('#where').textContent = `${t('chapter')(open.n)} ${T(open.title)}`; const l = $('#lang'); l.textContent = S.lang === 'en' ? '中' : 'EN'; l.setAttribute('aria-label', t('swap')); $('#toList').setAttribute('aria-label', t('list')); $('#look').setAttribute('aria-label', t('settings')); Music.draw(); }

/* where the reader is: the paragraph crossing the upper middle of the screen */
function here(f = .42) { const all = $$('.p'); if (!all.length) return null; const y = innerHeight * f; let a = 0, b = all.length - 1; while (a < b) { const m = (a + b + 1) >> 1; all[m].getBoundingClientRect().top <= y ? a = m : b = m - 1; } return { i: a, y: all[a].getBoundingClientRect().top }; }
let last = 0, tick = 0, timer;
function follow() { tick = 0; if (!open) return; const h = here(); if (!h) return; const p = open.paras[h.i]; if (document.body.dataset.light !== p.light) { document.body.dataset.light = p.light; }
  Music.play(p.music); const max = document.documentElement.scrollHeight - innerHeight; $('#line').style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  if (Math.abs(scrollY - last) > 12) { $('#bar').classList.toggle('up', scrollY > last && scrollY > 200); last = scrollY; }
  clearTimeout(timer); timer = setTimeout(() => { if (!open) return; const a = here(.2); S.at = { ch: open.id, i: a.i }; save(); }, 250); }
addEventListener('scroll', () => tick ||= requestAnimationFrame(follow), { passive: true });
addEventListener('resize', () => tick ||= requestAnimationFrame(follow));
const redraw = () => { look(); if (open) story(open, here(.3)); else cover(); };
const look = () => { document.documentElement.style.setProperty('--fs', ['1.02rem', '1.16rem', '1.34rem'][S.size]); document.body.dataset.page = ['', 'light', 'dark'][S.page]; };

/* ---- going places: #ch01 opens a chapter, no hash is the cover ---- */
let from = null;
function load(id) { return loaded[id] ? Promise.resolve(loaded[id]) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = `chapters/${id}.js`; s.onload = () => loaded[id] ? ok(loaded[id]) : no(); s.onerror = () => { s.remove(); no(); }; document.body.append(s); }); }
async function route() { shut(); const id = location.hash.slice(1), m = ready.find(c => c.id === id); if (!m) return cover(); const at = from; from = null;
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
  if (q('[data-cover]')) return location.hash ? location.hash = '' : cover();
  if (q('[data-again]')) return route();
  if (q('[data-install]')) return App.install();
  if (q('#toList')) return show(listHTML() + `<button class="cta" data-cover>${t('cover')}</button>`);
  if (q('#look')) return settings();
  if (q('#tune')) return Music.set($('#tune').getAttribute('aria-pressed') !== 'true');
  if (q('#lang')) { S.lang = other(); save(); return redraw(); }
  if (q('#shade') || q('[data-shut]')) return shut();
  if (b = q('button[data-v],button[data-size],button[data-page],button[data-help]')) { const d = b.dataset, a = open && here(.3); if (d.v) { S.both = d.v === '2'; if (d.v !== '2') S.lang = ['en', 'zh'][d.v]; } if (d.size) S.size = +d.size; if (d.page) S.page = +d.page; if (d.help) S.help = +d.help; save(); const k = Object.keys(d)[0], v = d[k]; look(); open ? story(open, a) : cover(); settings(); $(`#panel [data-${k}="${v}"]`)?.focus(); return; }
  if ((b = q('.p')) && !String(getSelection())) { const i = +b.dataset.i; if (S.both) return; open.shown.has(i) ? open.shown.delete(i) : open.shown.add(i); b.outerHTML = paraHTML(open.paras[i], i); } });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.w')) { e.preventDefault(); return e.target.click(); } if (e.key === 'Escape') shut(); if (e.key === 'Tab' && !$('#panel').hidden) { const f = $$('button,a', $('#panel')); if (!f.length) return; if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === $('#panel'))) { f.at(-1).focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { f[0].focus(); e.preventDefault(); } } });
look(); route();
