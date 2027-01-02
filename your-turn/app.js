// Your Turn 換你說說看. Plain script, no libraries. Cards live in cards.js.
{
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const KEY = 'inkquest-your-turn';
const S = Object.assign({ lang:'both', pinyin:false, closer:false, off:[], depth:0, deck:null, card:null, past:[], seen:[], people:[{id:'p1',name:''},{id:'p2',name:''}], ans:{}, mins:5 }, load());
function load(){ try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }
let canSave = true;
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { canSave = false; } }
const T = (en, zh) => S.lang === 'zh' ? zh : en;            // interface words
const Z = t => `<span lang="zh-Hant-TW">${t}</span>`;
const CARDS = {}; DECKS.forEach(d => d.cards.forEach(c => CARDS[c[0]] = { id:c[0], en:c[1], zh:c[2], depth:c[3], pic:c[4], deck:d }));
if (!CARDS[S.card]) S.card = null;
const deckOf = id => DECKS.find(d => d.id === id);
const shown = () => DECKS.filter(d => !d.locked || S.closer);
const depthName = n => [T('Any','都可以'),T('Light','輕鬆'),T('Thoughtful','要想一下'),T('Deep','比較深')][n];
const dname = d => S.lang === 'both' ? `${d.en} ${Z(d.zh)}` : S.lang === 'zh' ? Z(d.zh) : d.en;
const pname = (p, i) => p.name || (i === 0 ? T('Me','我') : i === 1 ? T('My partner','我的語伴') : T('Person ','第') + (i+1) + T('','個人'));
const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9q2.500 3 0 6M18.500 6.500q5 5.500 0 11"/></svg>';
const talk = 'speechSynthesis' in window;
const say = (txt, zh) => talk ? `<button class="say" data-say="${esc(txt)}" data-l="${zh?'zh-TW':'en-US'}" aria-label="${zh?'朗讀中文':'Read the English aloud'}">${SPK}</button>` : '';
const py = zh => S.pinyin && PINYIN[zh] ? `<div class="py">${esc(PINYIN[zh])}</div>` : '';
// one line in the chosen language(s)
const duo = ([en, zh], tag='div') => (S.lang !== 'zh' ? `<${tag} class="en">${en}</${tag}>` : '') + (S.lang !== 'en' ? `<${tag} class="zh" lang="zh-Hant-TW">${zh}</${tag}>${py(zh)}` : '');
// figures: height in px on a full-size card, and the side on which the original is cut off
const FIG = { alex:[214,'L'], bill:[236], 'bill-wave':[206], 'bill-read':[214], jorbe:[206], 'jorbe-yay':[236], 'jorbe-alex':[232], lily:[240], 'lily-wink':[214], 'lily-red':[232], diesa:[240], 'diesa-oh':[222,'R'], tilla:[240], 'tilla-stand':[236], 'tilla-drink':[226,'R'] };
const CUT = ['o-animal','o-hero','o-petbubble','o-invisible','o-podium','o-creature','o-mountains','o-volcano'];   // drawn to stand on the card's edge
const SMALL = { 'b-moon':165, 'b-her':168, 'b-glance':184, 'b-laugh':132, 'b-heart':156, 'b-houses':170, 'b-lazy':112, 'b-wink':212, 'b-balloon':206 };   // tiny scans: shown no bigger than they can bear
const src = n => `art/${n}.webp`;
function art(pic){
  if (pic === 'w') return '';
  if (pic[0] === 'f') return `<div class="art pair">${pic.split('+').map(f => { const [h, c] = FIG[f.slice(2)]; return `<img class="${c ? 'cut' + c : ''}" style="height:${h}px" src="${src(f)}" alt="">`; }).join('')}</div>`;
  if (pic[0] === 'o') return `<div class="art object ${CUT.includes(pic) ? 'edge' : ''}"><img src="${src(pic)}" alt=""></div>`;
  return `<div class="art box"><img ${SMALL[pic] ? `style="max-height:${SMALL[pic]}px"` : ''} src="${src(pic)}" alt=""></div>`;
}
const WASH = ['w-row','w-quilt','w-ink','w-alice'], SPOT = [0, 50, 100];   // nine pieces of each picture, in order, as on the printed cards
const num = c => c.deck.cards.findIndex(x => x[0] === c.id);
const vars = (d, i = 0) => `--p:${d.paper};--a:${d.ink}` + (d.cover === 'w' ? `;--w:url(${src(WASH[(i / 9 | 0) % 4])});--x:${SPOT[i % 3]}%;--y:${SPOT[(i % 9) / 3 | 0]}%` : '');
const answered = id => S.ans[id] && Object.keys(S.ans[id].a).some(k => S.ans[id].a[k].trim());
let peek = false, three = null, fresh = false, toastT;
function toast(t){ const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }

/* ---- drawing ---- */
function pool(){
  let c = Object.values(CARDS).filter(c => S.deck ? c.deck.id === S.deck : !S.off.includes(c.deck.id));
  c = c.filter(c => !c.deck.locked || S.closer);
  return S.depth ? c.filter(c => c.depth === S.depth) : c;
}
function draw(n){
  const all = pool().filter(c => c.id !== S.card);
  let left = all.filter(c => !S.seen.includes(c.id));
  if (left.length < n) { const ids = new Set(all.map(c => c.id)); S.seen = S.seen.filter(i => !ids.has(i)); left = all; if (all.length >= n) toast(T('You have seen them all. Shuffled again!','全部抽完了，重新洗牌！')); }
  left = left.slice(); const out = [];
  if (n > 1 || S.deck) while (out.length < n && left.length) out.push(left.splice(Math.random()*left.length|0, 1)[0]);
  else { const ds = [...new Set(left.map(c => c.deck))]; const d = ds[Math.random()*ds.length|0]; const k = left.filter(c => c.deck === d); if (k.length) out.push(k[Math.random()*k.length|0]); }   // every deck gets an equal chance
  return out;
}
function put(id, back){
  if (!back && S.card) { S.past.push(S.card); S.past = S.past.slice(-40); }
  S.card = id; if (!S.seen.includes(id)) S.seen.push(id); peek = false; three = null; fresh = true; save();
}
function drawOne(){ const c = draw(1)[0]; if (!c) return toast(T('No cards match. Try another depth or deck.','沒有符合的卡片，換個深度或牌組吧。')); put(c.id); show(); }
function drawThree(){ const c = draw(3); if (c.length < 2) return toast(T('Not enough cards. Try another depth or deck.','卡片不夠，換個深度或牌組吧。')); three = c.map(x => x.id); show(); }

/* ---- timer that switches the language ---- */
let tick = null, left = 0, speak = 'en';
function beep(){ try { const a = new (window.AudioContext||window.webkitAudioContext)(); [660,880].forEach((f,i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; o.type='triangle'; g.gain.setValueAtTime(.0001,a.currentTime+i*.2); g.gain.exponentialRampToValueAtTime(.18,a.currentTime+i*.2+.02); g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+i*.2+.5); o.connect(g).connect(a.destination); o.start(a.currentTime+i*.2); o.stop(a.currentTime+i*.2+.55); }); } catch {} }
let endAt = 0;
function startClock(){ speak = S.lang === 'zh' ? 'zh' : 'en'; if (S.lang === 'both') { S.lang = speak; } endAt = Date.now() + S.mins*6e4; left = S.mins*60; clearInterval(tick); tick = setInterval(step, 500); save(); show(); }
function step(){
  left = Math.max(0, Math.round((endAt - Date.now())/1000));
  if (!left) { speak = speak === 'en' ? 'zh' : 'en'; S.lang = speak; endAt = Date.now() + S.mins*6e4; left = S.mins*60; save(); beep(); toast(speak === 'zh' ? '換成中文！ Now in Chinese!' : 'Now in English! 換成英文！'); keep(show); }
  const e = $('#left'); if (e) e.textContent = mmss(left);
}
const mmss = n => `${n/60|0}:${String(n%60).padStart(2,'0')}`;
function stopClock(){ clearInterval(tick); tick = null; show(); }
// redraw without losing the place in a text box
function keep(fn){ const a = document.activeElement, id = a && a.id, s = a && a.selectionStart; fn(); if (id) { const e = document.getElementById(id); if (e) { e.focus({preventScroll:true}); try { e.setSelectionRange(s, s); } catch {} } } }

/* ---- pages ---- */
const ROUTES = [['cards',['Draw','抽卡']],['decks',['Decks','所有牌組']],['answers',['Answers','回答']],['phrases',['Phrases','實用句']]];
function route(){ const h = location.hash.slice(1) || 'cards', d = h.startsWith('deck-') && deckOf(h.slice(5)); return d && shown().includes(d) ? ['deck', d.id] : ROUTES.some(r => r[0] === h) ? [h] : ['cards']; }
function show(){
  const [r, a] = route();
  document.documentElement.lang = S.lang === 'zh' ? 'zh-Hant-TW' : 'en';
  $('#nav').innerHTML = ROUTES.map(([k, n]) => `<a href="#${k}" ${k === r || (r === 'deck' && k === 'decks') ? 'aria-current="page"' : ''}>${T(...n)}</a>`).join('');
  $('#lang').innerHTML = [['en','English'],['zh','中文'],['both',T('Both','雙語')]].map(([k, n]) => `<button data-lang="${k}" aria-pressed="${S.lang === k}">${n}</button>`).join('');
  $('#pinyin').setAttribute('aria-pressed', S.pinyin); $('#pinyin').hidden = S.lang === 'en'; $('#pinyin').textContent = T('Pinyin','拼音');
  const pk = $('.pick'), x = pk && pk.scrollLeft;
  ({ cards:home, decks:decksPage, deck:deckPage, answers:answersPage, phrases:phrasesPage })[r](a);
  if (x != null && $('.pick')) $('.pick').scrollLeft = x;
  foot(); fresh = false;
}
function cardHTML(c, mini){
  const zhOnly = S.lang === 'zh', i = num(c), w = c.deck.cover === 'w', tag = mini ? 'button' : 'article';
  return `<${tag} class="card ${w ? 'wash' : ''} ${fresh ? 'new' : ''}" style="${vars(c.deck, i)}" ${mini ? `data-card="${c.id}"` : ''}>
    <div class="top">${mini ? `<span>${dname(c.deck)}</span>` : `<a href="#deck-${c.deck.id}">${dname(c.deck)}</a>`}<span>${depthName(c.depth)}</span></div>
    <div class="q" ${mini ? '' : 'aria-live="polite"'}>${w && !mini ? `<span class="no">${i + 1}</span>` : ''}
      ${zhOnly ? '' : `<p class="en">${c.en}${mini ? '' : say(c.en)}</p>`}
      ${S.lang === 'en' ? '' : `<div><p class="zh ${zhOnly ? 'big' : ''}" lang="zh-Hant-TW">${c.zh}${mini ? '' : say(c.zh, 1)}</p>${mini ? '' : py(c.zh)}</div>`}
      ${mini || S.lang === 'both' ? '' : peek ? `<p class="${zhOnly ? 'en' : 'zh'}" ${zhOnly ? 'lang="en" style="font-size:21px"' : 'lang="zh-Hant-TW"'}>${zhOnly ? c.en : c.zh}</p>` : `<button class="text peek" data-do="peek">${T('Show the Chinese','看英文')}</button>`}
    </div>${art(c.pic)}</${tag}>`;
}
const pick = () => `<div class="pick" role="group" aria-label="${T('Choose a deck','選牌組')}"><button class="chip" data-from="" aria-pressed="${!S.deck}">${T('All decks','全部')}</button>${shown().map(d => `<button class="chip" data-from="${d.id}" style="--p:${d.paper}" aria-pressed="${S.deck === d.id}">${T(d.en, d.zh)}</button>`).join('')}</div>`;
function home(){
  const c = CARDS[S.card], d = c.deck;
  $('#main').innerHTML = `<div class="wrap">${pick()}${three ? `<h2>${T('Which one do you want to talk about?','想聊哪一張？')}</h2><div class="three">${three.map(i => cardHTML(CARDS[i], 1)).join('')}</div><div class="row" style="padding-bottom:56px"><button class="btn" data-do="three">${T('Draw three more','再抽三張')}</button><button class="text" data-do="cancel3">${T('Go back','回上一頁')}</button></div>`
  : `<div class="table"><div>${cardHTML(c)}
      <div class="acts"><button class="btn" data-do="back" ${S.past.length ? '' : 'disabled'}>${T('Back','上一張')}</button><button class="btn main" data-do="draw">${T('Next card','下一張')}</button><button class="btn" data-do="three">${T('Draw three','抽三張')}</button></div></div>
    <div class="side">
      <div class="row"><h3>${T('How deep?','聊多深？')}</h3><div class="seg small">${[0,1,2,3].map(n => `<button data-depth="${n}" aria-pressed="${S.depth === n}">${depthName(n)}</button>`).join('')}</div></div>
      <div class="ans"><h2>${T('Your answers','你們的回答')}</h2>${S.people.map((p, i) => `<div><label for="a-${p.id}">${esc(pname(p, i))}</label><textarea id="a-${p.id}" data-ans="${p.id}" placeholder="${T('Answers, or new words to remember','寫下回答，或想記住的單字')}">${esc(S.ans[c.id]?.a[p.id] || '')}</textarea></div>`).join('')}
        <div class="row"><button class="text" data-do="addperson">${T('Add a person','多加一個人')}</button><a class="text" style="line-height:44px" href="#answers">${T('Names and past answers','改名字、看以前的回答')}</a></div>${canSave ? '' : `<p>${T('This browser is not saving. Copy your answers before you close the page.','這個瀏覽器不能儲存，關掉頁面以前記得先複製回答。')}</p>`}</div>
      <div class="help"><div><h3>${T('Start with','可以這樣開頭')}</h3><ul>${d.starters.map(x => `<li>${duo(x, 'span')}</li>`).join('')}</ul></div><div><h3>${T('Ask back','接著可以問')}</h3><ul>${d.more.map(x => `<li>${duo(x, 'span')}</li>`).join('')}</ul></div></div>
      <div class="row clock"><h3>${T('Switch languages every','每隔多久換語言')}</h3>${tick ? `<b id="left">${mmss(left)}</b><span>${speak === 'zh' ? T('Chinese now','現在說中文') : T('English now','現在說英文')}</span><button class="text" data-do="stop">${T('Stop','停止')}</button>` : `<div class="seg small">${[5,10,15].map(m => `<button data-clock="${m}">${m} ${T('min','分鐘')}</button>`).join('')}</div>`}</div>
    </div></div>`}</div>`;
}
const coverHTML = d => `<a class="cover ${d.cover === 'w' ? 'wash' : ''}" href="#deck-${d.id}" style="--p:${d.paper};--a:${d.ink}${d.cover === 'w' ? `;--w:url(${src('w-quilt')})` : ''}"><b>${S.lang === 'zh' ? '' : d.en}${S.lang === 'en' ? '' : `<span lang="zh-Hant-TW">${d.zh}</span>`}</b>${art(d.cover)}</a>`;
function decksPage(){
  $('#main').innerHTML = `<div class="wrap"><div class="head"><div><h1>${T('Decks','所有牌組')}</h1><p>${T('Open a deck to read its questions or draw from it. Untick one to keep it out of "All decks".','點進去可以看題目，或只抽那一組。取消打勾，「全部」就不會抽到它。')}</p></div></div>
  <div class="decks">${shown().map(d => `<div class="deck">${coverHTML(d)}<p>${T(...d.blurb)}</p><label><input type="checkbox" id="mix-${d.id}" data-mix="${d.id}" ${S.off.includes(d.id) ? '' : 'checked'}>${d.cards.length} ${T('cards','張')}</label></div>`).join('')}</div></div>`;
}
let find = '', bdepth = 0;
function deckPage(id){
  const d = deckOf(id);
  $('#main').innerHTML = `<div class="dh" style="${vars(d)}"><div class="wrap head"><div><h1>${S.lang === 'zh' ? d.zh : d.en}${S.lang === 'both' ? `<span lang="zh-Hant-TW">${d.zh}</span>` : ''}</h1><p>${T(...d.blurb)}</p></div><button class="btn main" data-deck="${d.id}">${T('Draw from this deck','抽這組牌')}</button></div></div>
  <div class="wrap" style="${vars(d)}"><div class="tools"><input type="search" id="find" aria-label="${T('Search these questions','搜尋題目')}" placeholder="${T('Search these questions','搜尋題目')}" value="${esc(find)}"><div class="seg small">${[0,1,2,3].map(n => `<button data-bdepth="${n}" aria-pressed="${bdepth === n}">${depthName(n)}</button>`).join('')}</div></div><ol class="list" id="grid"></ol></div>`;
  fillGrid(d);
}
function fillGrid(d){
  const f = find.trim().toLowerCase(), c = d.cards.map(x => CARDS[x[0]]).filter(x => (!bdepth || x.depth === bdepth) && (!f || (x.en + x.zh).toLowerCase().includes(f)));
  $('#grid').innerHTML = c.map(x => `<li><button data-card="${x.id}"><span class="n">${num(x) + 1}</span><span>${S.lang !== 'zh' ? `<span class="en">${x.en}</span>` : ''}${S.lang !== 'en' ? `<span class="zh" lang="zh-Hant-TW">${x.zh}</span>` : ''}</span><span class="d">${depthName(x.depth)}${answered(x.id) ? ' · ' + T('answered','回答過') : ''}</span></button></li>`).join('') || `<li style="padding:20px 0">${T('No questions match.','沒有符合的題目。')}</li>`;
}

let who = '', afind = '';
function entries(){ const f = afind.trim().toLowerCase(); return Object.keys(S.ans).filter(i => CARDS[i] && answered(i) && (!CARDS[i].deck.locked || S.closer)).map(i => ({ c:CARDS[i], ...S.ans[i] })).filter(e => (!who || (e.a[who] || '').trim()) && (!f || (e.c.en + e.c.zh + Object.values(e.a).join(' ')).toLowerCase().includes(f))).sort((a, b) => b.t - a.t); }
const people = a => S.people.map((p, i) => [p, pname(p, i)]).filter(([p]) => (a[p.id] || '').trim() && (!who || who === p.id));
function answersPage(){
  $('#main').innerHTML = `<div class="wrap"><div class="ah"><div><h1>${T('Your answers','你們的回答')}</h1><p style="color:var(--soft);margin-top:8px">${T('Saved only in this browser, on this device.','只存在這台裝置的瀏覽器裡。')}</p><button class="btn" data-do="copy">${T('Copy them all','全部複製')}</button></div><img src="${src('p-tiny')}" alt=""></div>
  <h3 style="margin-top:14px">${T('Who is talking?','誰在聊天？')}</h3><div class="people" style="padding-top:8px">${S.people.map((p, i) => `<span class="person"><input type="text" id="n-${p.id}" data-name="${p.id}" maxlength="24" value="${esc(p.name)}" placeholder="${esc(pname({name:''}, i))}" aria-label="${T('Name','名字')} ${i+1}">${S.people.length > 1 ? `<button data-rm="${p.id}" aria-label="${T('Remove','移除')} ${esc(pname(p, i))}">✕</button>` : ''}</span>`).join('')}<button class="text" data-do="addperson">${T('Add a person','多加一個人')}</button></div>
  <div class="tools"><input type="search" id="afind" placeholder="${T('Search answers','搜尋回答')}" aria-label="${T('Search answers','搜尋回答')}" value="${esc(afind)}"><select id="who" aria-label="${T('Show answers from','顯示誰的回答')}"><option value="">${T('Everyone','所有人')}</option>${S.people.map((p, i) => `<option value="${p.id}" ${who === p.id ? 'selected' : ''}>${esc(pname(p, i))}</option>`).join('')}</select></div><div id="log"></div></div>`;
  fillLog();
}
function fillLog(){
  const e = entries();
  $('#log').innerHTML = e.map(x => `<article class="entry" style="${vars(x.c.deck)}"><div>${S.lang !== 'zh' ? `<p class="en">${x.c.en}</p>` : ''}${S.lang !== 'en' ? `<p class="zh" lang="zh-Hant-TW">${x.c.zh}</p>` : ''}<dl>${people(x.a).map(([p, n]) => `<div><dt>${esc(n)}</dt><dd>${esc(x.a[p.id])}</dd></div>`).join('')}</dl><div class="row"><span>${new Date(x.t).toLocaleDateString(S.lang === 'zh' ? 'zh-TW' : 'en-US', {year:'numeric',month:'short',day:'numeric'})}</span><button class="text" data-card="${x.c.id}">${T('Open the card','打開卡片')}</button><button class="text" data-del="${x.c.id}">${T('Delete','刪除')}</button></div></div></article>`).join('')
  || `<p class="none">${afind || who ? T('Nothing matches.','找不到符合的回答。') : T('Nothing here yet. Answers you write beside a card will show up on this page.','這裡還沒有東西。在卡片旁邊寫的回答，都會出現在這一頁。')}</p>`;
}

function phrasesPage(){
  $('#main').innerHTML = `<div class="wrap"><div class="head"><div><h1>${T('Handy phrases','實用句')}</h1><p>${T('For when you need a moment, want to hear more, or would like to talk about something else.','想爭取時間、想多聽一點，或是想換話題的時候都用得到。')}</p></div></div>
  <div class="phr">${PHRASES.map(g => `<section><h2>${T(g.en, g.zh)}</h2><ul>${g.items.map(x => `<li><div><div class="en">${x[0]}</div><div class="zh" lang="zh-Hant-TW">${x[1]}</div>${S.lang === 'en' ? '' : py(x[1])}</div>${S.lang === 'zh' ? say(x[1], 1) : say(x[0])}</li>`).join('')}</ul></section>`).join('')}</div></div>`;
}

function foot(){
  $('#foot').innerHTML = `<div class="wrap"><details ${foot.open ? 'open' : ''}><summary>${T('Settings','設定')}</summary>
    <label><input type="checkbox" id="closer" ${S.closer ? 'checked' : ''}><span>${T('Show the Closer deck: 51 personal questions about love, family and feelings. Keep it off for language exchange, and turn it on for someone you want to be close to. While it is off, its cards and answers stay hidden.','顯示「靠近一點」這組牌，裡面有51題關於愛情、家人和內心的問題。語言交換的時候關著就好，想跟某個人更靠近再打開。關著的時候，這組牌的卡片和回答都不會出現。')}</span></label>
    ${SITE && !matchMedia('(display-mode: standalone)').matches && !navigator.standalone ? `<p class="inst">${ask ? `<button class="btn" data-do="install">${T('Install the app','安裝app')}</button>` : IOS ? T('To install it on an iPhone or iPad, open this page in Safari, tap Share, then Add to Home Screen. The app keeps its own answers, separate from Safari.','想裝在iPhone或iPad上，用Safari打開這一頁，點「分享」，再點「加入主畫面」。app裡的回答會另外存，跟Safari的分開。') : T('To install it, open your browser\'s menu and choose Install or Add to Home screen.','想安裝的話，打開瀏覽器選單，選「安裝」或「加到主畫面」。')}</p>` : ''}
    <button class="text" data-do="reshuffle">${T('Reshuffle all the cards','所有卡片重新洗牌')}</button></details>
  <p>${T('Alice & Bunny and the other characters are by 莉莉艾曼絲 Lily Amenz. Object drawings by InkQuest.','愛麗絲與兔子和其他角色由莉莉艾曼絲 Lily Amenz創作，物品插圖由InkQuest繪製。')} ${S.closer ? T('The Closer deck adapts the 36 questions from a 1997 study by Arthur Aron and colleagues.','「靠近一點」改寫自Arthur Aron等人1997年研究中的36個問題。') : ''}</p>
  <p>© 2014–2027 <a href="https://inkquestenglish.com">Wen-Hung Fang, InkQuest</a></p></div>`;
  $('#foot details').ontoggle = e => foot.open = e.target.open;
}

/* ---- events ---- */
function go(h){ if (location.hash === '#' + h) { show(); } else location.hash = h; }
const top0 = () => scrollTo({ top:0, behavior:'instant' });
function addPerson(){ if (S.people.length > 7) return toast(T('Eight people is the limit.','最多八個人。')); S.people.push({ id:'p' + Date.now().toString(36), name:'' }); save(); keep(show); }
async function copy(text){ try { await navigator.clipboard.writeText(text); toast(T('Copied','複製好了')); } catch { const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); toast(ok ? T('Copied','複製好了') : T('This browser blocked copying.','這個瀏覽器不能複製。')); } }
const DO = {
  async install(){ const a = ask; ask = null; if (a) { a.prompt(); await a.userChoice; } show(); },
  draw(){ drawOne(); }, three(){ drawThree(); top0(); }, cancel3(){ three = null; show(); },
  back(){ let id; while ((id = S.past.pop())) if (CARDS[id] && (!CARDS[id].deck.locked || S.closer)) break; if (id) put(id, true); show(); },
  peek(){ peek = true; show(); }, alldecks(){ S.deck = null; save(); show(); }, stop: stopClock, addperson: addPerson,
  reshuffle(){ S.seen = []; save(); toast(T('Shuffled','洗好牌了')); },
  copy(){ const e = entries(); if (!e.length) return toast(T('No answers to copy yet.','還沒有回答可以複製。')); copy(e.map(x => `${x.c.en}\n${x.c.zh}\n` + people(x.a).map(([p, n]) => `${n}: ${x.a[p.id].trim()}`).join('\n')).join('\n\n')); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.say) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(d.say); u.lang = d.l; u.rate = .9; const v = speechSynthesis.getVoices().find(v => v.lang.replace('_','-') === d.l); if (v) u.voice = v; speechSynthesis.speak(u); return; }
  if (d.lang) { S.lang = d.lang; if (tick && d.lang !== 'both') speak = d.lang; save(); return keep(show); }
  if (b.id === 'pinyin') { S.pinyin = !S.pinyin; save(); return show(); }
  if (d.do) return DO[d.do]();
  if (d.go) return go(d.go);
  if (d.depth) { S.depth = +d.depth; if (S.depth && CARDS[S.card].depth !== S.depth) { const c = draw(1)[0]; if (c) put(c.id); else toast(T('This deck has no cards at that depth.','這組牌沒有這個深度的題目。')); } save(); return show(); }
  if (d.bdepth) { bdepth = +d.bdepth; return show(); }
  if (d.clock) { S.mins = +d.clock; return startClock(); }
  if (d.from != null) { S.deck = d.from || null; three = null; if (S.deck ? CARDS[S.card].deck.id !== S.deck : S.off.includes(CARDS[S.card].deck.id)) { const c = draw(1)[0] || (S.depth = 0, draw(1)[0]); if (c) put(c.id); } save(); show(); return; }
  if (d.deck) { S.deck = d.deck; S.depth = 0; const c = draw(1)[0]; put(c.id); go('cards'); return top0(); }
  if (d.card) { put(d.card); go('cards'); return top0(); }
  if (d.rm) { const p = S.people.find(p => p.id === d.rm); const used = Object.values(S.ans).some(x => (x.a[d.rm] || '').trim()); if (used && b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = T('Delete answers too?','回答也會刪除，確定？'); return; } Object.values(S.ans).forEach(x => delete x.a[d.rm]); S.people = S.people.filter(x => x !== p); if (who === d.rm) who = ''; save(); return show(); }
  if (d.del) { const old = S.ans[d.del]; if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = T('Really delete?','確定刪除？'); return; } delete S.ans[d.del]; save(); return fillLog(); }
});
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (d.ans) { const x = S.ans[S.card] ||= { t:0, a:{} }; x.a[d.ans] = t.value; x.t = Date.now(); if (!answered(S.card)) delete S.ans[S.card]; save(); }
  else if (d.name) { S.people.find(p => p.id === d.name).name = t.value.trim(); save(); }
  else if (t.id === 'find') { find = t.value; fillGrid(deckOf(route()[1])); }
  else if (t.id === 'afind') { afind = t.value; fillLog(); }
});
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (d.mix) { S.off = t.checked ? S.off.filter(x => x !== d.mix) : [...S.off, d.mix]; S.deck = null; save(); keep(show); }
  else if (t.id === 'who') { who = t.value; fillLog(); }
  else if (d.name) answersPage();
  else if (t.id === 'closer') { S.closer = t.checked; if (!S.closer) { if (S.deck === 'closer') S.deck = null; S.past = S.past.filter(i => !CARDS[i]?.deck.locked); three = null; if (CARDS[S.card]?.deck.locked) put(draw(1)[0]?.id || 'fav1', true); } save(); keep(show); toast(S.closer ? T('The Closer deck is on','「靠近一點」打開了') : T('The Closer deck is hidden','「靠近一點」收起來了')); }
});
// the installed app: works offline once it has loaded (sw.js), and asks the browser not to clear the answers
const SITE = /(^|\.)inkquestenglish\.com$|^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let ask = null, kept = false;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (!document.activeElement?.matches('textarea,input')) foot(); });
addEventListener('appinstalled', () => { ask = null; foot(); });
if (SITE && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
document.addEventListener('change', e => { if (e.target.dataset.ans && !kept) { kept = true; navigator.storage?.persist?.().catch(() => {}); } });
let was = route().join();
addEventListener('hashchange', () => { const now = route().join(); if (now !== was) find = ''; was = now; bdepth = 0; foot.open = false; show(); top0(); });
addEventListener('visibilitychange', () => { if (tick && !document.hidden) step(); });
if (!S.card || (CARDS[S.card].deck.locked && !S.closer)) { S.deck = S.deck === 'closer' && !S.closer ? null : S.deck; S.card = null; put((draw(1)[0] || CARDS.fav1).id, true); }
fresh = false; show();
}
