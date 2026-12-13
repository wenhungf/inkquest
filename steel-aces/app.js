// Steel Aces — game logic and UI
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const CARDS = window.CARDS;

// ---------- static data ----------
const SIL = {
  t: 'M6 38h88l-8 14H14z M28 24h34l7 13H24z M62 28h34v4H62z',
  j: 'M50 4 56 26 94 40v4L56 38l-2 12 10 6v2l-14-3-14 3v-2l10-6-2-12L6 44v-4l38-14z',
  s: 'M4 38h92l-10 14H14z M30 28h30v10H30z M38 18h12v10H38z M62 32h18v6H62z M18 32h10v6H18z M44 8h2v10h-2z',
  c: 'M10 40c2-8 10-12 22-13l12-9c6-3 22-3 30 2l10 8c6 1 10 4 10 10v6H10z M17 46a7 7 0 1 0 14 0a7 7 0 1 0-14 0z M69 46a7 7 0 1 0 14 0a7 7 0 1 0-14 0z',
  n: 'M50 4 56.5 23.1 76.6 23.3 60.5 35.4 66.5 54.7 50 43 33.5 54.7 39.5 35.4 23.4 23.3 43.5 23.1z'
};
const DECKS = {
  t: { zh: '戰車', en: 'Tanks', col: '#5a6b2c', sfx: 't', stats: [['最高速度', 'Top speed', 'km/h', 'km/h'], ['最厚裝甲', 'Max armor', 'mm', 'mm'], ['主砲口徑', 'Main gun', 'mm', 'mm'], ['引擎馬力', 'Engine power', '匹', 'hp'], ['生產數量', 'Units built', '輛', '']] },
  j: { zh: '噴射戰機', en: 'Jets', col: '#2d5f8f', sfx: 'j', stats: [['最高速度', 'Top speed', 'km/h', 'km/h'], ['升限', 'Ceiling', 'm', 'm'], ['航程', 'Range', 'km', 'km'], ['武器酬載', 'Weapons load', 'kg', 'kg'], ['生產數量', 'Units built', '架', '']] },
  s: { zh: '軍艦', en: 'Warships', col: '#1d6670', sfx: 's', stats: [['排水量', 'Displacement', '噸', 't'], ['全長', 'Length', 'm', 'm'], ['航速', 'Speed', '節', 'kn'], ['乘員', 'Crew', '人', ''], ['主砲口徑', 'Main gun', 'mm', 'mm']] },
  c: { zh: '跑車', en: 'Sports cars', col: '#b8242c', sfx: 'c', stats: [['極速', 'Top speed', 'km/h', 'km/h'], ['馬力', 'Power', '匹', 'PS'], ['扭力', 'Torque', 'Nm', 'Nm'], ['0–100 加速', '0–100 km/h', '秒', 's', 1], ['車重', 'Weight', 'kg', 'kg', 1]] },
  n: { zh: '二戰國家', en: 'WWII nations', col: '#8a5a26', sfx: 'n', stats: [['人口', 'Population', '萬人', ''], ['國土面積', 'Area', '萬km²', ''], ['動員兵力', 'Troops', '萬人', ''], ['戰機產量', 'Aircraft built', '架', ''], ['戰車產量', 'Tanks built', '輛', '']] }
};
const ORDER = ['t', 'j', 's', 'c', 'n'];
const ORG = { DE: ['德國', 'Germany'], US: ['美國', 'USA'], SU: ['蘇聯', 'USSR'], RU: ['俄羅斯', 'Russia'], UK: ['英國', 'UK'], JP: ['日本', 'Japan'], FR: ['法國', 'France'], IT: ['義大利', 'Italy'], SE: ['瑞典', 'Sweden'], TW: ['台灣', 'Taiwan'], IL: ['以色列', 'Israel'], KR: ['韓國', 'S. Korea'], HR: ['克羅埃西亞', 'Croatia'], EU: ['歐洲多國', 'Europe'], AL: ['同盟國', 'Allies'], AX: ['軸心國', 'Axis'], OT: ['其他', 'Other'] };

const T = {
  zh: { vsAI: '對戰電腦', resume: '繼續上一場對戰', hot: '雙人對戰', hotSub: '同一台輪流玩', gallery: '卡片圖鑑', settings: '設定', chooseDeck: '選擇牌組', diff: '電腦難度', d0: '新兵', d1: '士官', d2: '將軍', names: '玩家名稱', length: '對戰長度', l10: '10 回合', l20: '20 回合', l0: '收完全部', start: '開戰！',
    rules: '玩法：雙方各翻開最上面那張牌，輪到的人選一項數值來比大小（標「低者勝」的比誰小）。贏的人把兩張牌都收走，並且下一回合繼續選。平手時兩張牌放進底池，下一回合的贏家一起拿走。時間到或有人牌收光，牌多的人獲勝。',
    round: '第 {n} 回合', roundOf: '第 {n}/{m} 回合', pot: '底池 {n}', yourPick: '輪到你了，選一項數值來挑戰！', aiThink: '電腦思考中…', aiPicked: '電腦選了「{s}」', pickFor: '{p}，選一項數值！', next: '下一回合', seeResult: '看結果',
    winRound: '{p} 贏了這回合！', tieRound: '平手！兩張牌進底池', handTo: '請把裝置交給', ready: '我準備好了', hideNote: '另一位玩家不可以偷看喔！', gameWin: 'VICTORY', gameLose: 'DEFEAT', gameTie: 'DRAW', champ: '{p} 獲勝！', drawTxt: '雙方平分秋色', again: '再玩一次', menu: '回主選單', quitQ: '要離開這場對戰嗎？', yes: '離開', no: '繼續玩',
    lowWins: '低者勝', fav: '☆ 收藏', faved: '★ 已收藏', favTab: '★ 收藏', download: '下載圖片', making: '製作中…', longPress: '長按圖片就能存到相簿', info: '小知識', sort1: '依編號', sort2: '依星等', sortBy: '依{s}', credit: '照片', filePage: '原圖與作者', close: '關閉',
    music: '音樂', sfx: '音效', vol: '音量', lang: '語言', on: '開', off: '關', offline: '下載全部照片（離線也能看）', offProg: '已下載 {a}/{b} 張', offDone: '全部照片都存好了，沒網路也能玩。', offFail: '有 {n} 張照片沒下載到，連上網路再試一次。',
    note: '數值整理自公開資料，經過四捨五入；現代戰車裝甲這類機密數據是估計值。', photos: '照片來自 Wikimedia Commons，作者與授權請在圖鑑中點「原圖與作者」查看。', resetRec: '清除戰績', rec: '戰績：{w} 勝 {l} 敗 {t} 和', p1: '玩家一', p2: '玩家二', cpu: '電腦', me: '你',
    empty: '還沒有收藏的卡片。在圖鑑點開卡片，按「收藏」就會出現在這裡。', origin: '國家', side: '陣營', year: '年份', ace: '王牌', inService: '服役', since: '年起', cards: '張', vs: 'VS' },
  en: { vsAI: 'Play the computer', resume: 'Continue last battle', hot: 'Two players', hotSub: 'Take turns on one device', gallery: 'Card gallery', settings: 'Settings', chooseDeck: 'Choose a deck', diff: 'Computer level', d0: 'Recruit', d1: 'Sergeant', d2: 'General', names: 'Player names', length: 'Game length', l10: '10 rounds', l20: '20 rounds', l0: 'Winner takes all', start: 'Battle!',
    rules: 'How to play: both players turn over their top card. Whoever has the turn picks a stat, and the higher number wins (for stats marked "low wins," the lower number wins). The winner takes both cards and picks again next round. On a draw, both cards go into the pot for the next winner. When time runs out or someone runs out of cards, the player with more cards wins.',
    round: 'Round {n}', roundOf: 'Round {n}/{m}', pot: 'Pot {n}', yourPick: 'Your turn! Pick a stat to battle.', aiThink: 'Computer is thinking…', aiPicked: 'Computer picked "{s}"', pickFor: '{p}, pick a stat!', next: 'Next round', seeResult: 'See result',
    winRound: '{p} wins the round!', tieRound: 'Draw! Both cards go to the pot', handTo: 'Pass the device to', ready: "I'm ready", hideNote: 'No peeking, other player!', gameWin: 'VICTORY', gameLose: 'DEFEAT', gameTie: 'DRAW', champ: '{p} wins!', drawTxt: 'Evenly matched', again: 'Play again', menu: 'Main menu', quitQ: 'Leave this battle?', yes: 'Leave', no: 'Keep playing',
    lowWins: 'low wins', fav: '☆ Favorite', faved: '★ Favorited', favTab: '★ Favorites', download: 'Save image', making: 'Making…', longPress: 'Press and hold the image to save it', info: 'Did you know?', sort1: 'By number', sort2: 'By stars', sortBy: 'By {s}', credit: 'Photo', filePage: 'original and author', close: 'Close',
    music: 'Music', sfx: 'Sound effects', vol: 'Volume', lang: 'Language', on: 'On', off: 'Off', offline: 'Download all photos for offline play', offProg: 'Downloaded {a}/{b}', offDone: 'All photos saved. You can play without the internet.', offFail: '{n} photos could not be saved. Try again when online.',
    note: 'Stats are rounded from public sources. Classified figures, such as modern tank armor, are estimates.', photos: 'Photos come from Wikimedia Commons. Open a card in the gallery and tap "original and author" for credits and licenses.', resetRec: 'Clear record', rec: 'Record: {w} W · {l} L · {t} D', p1: 'Player 1', p2: 'Player 2', cpu: 'Computer', me: 'You',
    empty: 'No favorites yet. Open a card in the gallery and tap Favorite.', origin: 'Country', side: 'Side', year: 'Year', ace: 'ACE', inService: 'In service', since: '', cards: 'cards', vs: 'VS' }
};

// ---------- settings ----------
const KEY = 'steelAces.v1';
let S = { lang: 'zh', music: true, sfx: true, vol: 0.8, favs: [], n1: '', n2: '', diff: 1, len: 20, deck: 't', rec: { w: 0, l: 0, t: 0 } };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const t = (k, o) => { let s = (T[S.lang][k] ?? k); if (o) for (const x in o) s = s.replace('{' + x + '}', o[x]); return s; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- derived card info ----------
const BYD = {}; ORDER.forEach(d => BYD[d] = CARDS.filter(c => c.id[0] === d));
CARDS.forEach(c => { c.d = c.id[0]; c.no = +c.id.slice(1); });
ORDER.forEach(d => {
  const list = BYD[d], n = list.length;
  for (let k = 0; k < 5; k++) {
    const low = !!DECKS[d].stats[k][4];
    list.forEach(c => {
      const v = c.s[k];
      let lt = 0, eq = 0; list.forEach(o => { if (o.s[k] < v) lt++; else if (o.s[k] === v) eq++; });
      let p = (lt + (eq - 1) / 2) / (n - 1);
      if (low) p = 1 - p;
      (c.p = c.p || [])[k] = p;
    });
  }
  list.forEach(c => { c.avg = c.p.reduce((a, b) => a + b, 0) / 5; c.star = c.avg >= .72 ? 5 : c.avg >= .58 ? 4 : c.avg >= .42 ? 3 : c.avg >= .28 ? 2 : 1; });
  [...list].sort((a, b) => b.avg - a.avg).slice(0, 3).forEach(c => c.ace = true);
});
const BYID = Object.fromEntries(CARDS.map(c => [c.id, c]));

// ---------- images ----------
const UP = 'https://upload.wikimedia.org/wikipedia/commons/';
const enc = f => encodeURIComponent(f);
const thumbURL = c => UP + 'thumb/' + c.img[0] + '/' + enc(c.img[1]) + '/500px-' + enc(c.img[1]) + (/\.svg$/i.test(c.img[1]) ? '.png' : '');
const origURL = c => UP + c.img[0] + '/' + enc(c.img[1]);
const filePage = c => 'https://commons.wikimedia.org/wiki/File:' + enc(c.img[1]);
const GOOD = {}; // id -> url that loaded
window.imgErr = (el) => {
  const c = BYID[el.dataset.id];
  if (!el.dataset.tried) { el.dataset.tried = 1; el.src = origURL(c); }
  else el.remove();
};
window.imgOk = (el) => { GOOD[el.dataset.id] = el.src; };
const imgSrc = c => GOOD[c.id] || thumbURL(c);

// ---------- formatting ----------
const comma = v => Number.isInteger(v) ? v.toLocaleString('en-US') : v.toFixed(1);
function fmt(c, k) {
  const v = c.s[k], d = c.d, st = DECKS[d].stats[k], zh = S.lang === 'zh';
  if (d === 'n' && k < 3) {
    if (zh) return [comma(k === 1 ? v : Math.round(v * (k === 0 ? 100 : 1) * 10) / 10), st[2]];
    if (k === 0) return [v >= 1 ? comma(v) : v.toFixed(1), 'M'];
    if (k === 1) return v >= 100 ? [(v / 100).toFixed(1), 'M km²'] : [comma(Math.round(v * 10)), 'k km²'];
    return v >= 100 ? [(v / 100).toFixed(1), 'M'] : [comma(Math.round(v * 10)), 'k'];
  }
  return [comma(v), zh ? st[2] : st[3]];
}
const statName = (d, k) => DECKS[d].stats[k][S.lang === 'zh' ? 0 : 1];
const deckName = d => DECKS[d][S.lang];
const nameOf = c => S.lang === 'zh' ? c.z : c.e;
const subOf = c => S.lang === 'zh' ? c.e : c.z;
const orgOf = c => ORG[c.o] ? ORG[c.o][S.lang === 'zh' ? 0 : 1] : c.o;
const svgSil = (d, cls = 'sil') => `<svg class="${cls}" viewBox="0 0 100 60" preserveAspectRatio="xMidYMid meet"><path d="${SIL[d]}" fill-rule="evenodd"/></svg>`;

// ---------- card HTML ----------
function cardHTML(c, o = {}) {
  const dk = DECKS[c.d];
  const rows = dk.stats.map((st, k) => {
    const [v, u] = fmt(c, k);
    const cls = ['row', o.hl === k ? 'hl' : '', o.hl === k && o.res ? o.res : ''].join(' ');
    const tag = o.pick ? 'button' : 'div';
    return `<${tag} class="${cls}" data-k="${k}"><span class="l">${esc(statName(c.d, k))}${st[4] ? `<em>${t('lowWins')}</em>` : ''}</span><span class="v">${v}${u ? `<small>${esc(u)}</small>` : ''}</span><span class="bar"><i style="width:${Math.round(8 + c.p[k] * 92)}%"></i></span></${tag}>`;
  }).join('');
  return `<div class="card${o.pick ? ' pick' : ''}" style="--dc:${dk.col}">
<div class="ch"><div><b>${esc(nameOf(c))}</b><i>${esc(subOf(c))}</i></div><div class="no">${esc(deckName(c.d))}<br>${String(c.no).padStart(2, '0')}/30</div></div>
<div class="ci">${svgSil(c.d)}<img data-id="${c.id}" src="${imgSrc(c)}" crossorigin="anonymous" alt="" draggable="false" onerror="imgErr(this)" onload="imgOk(this)" ${o.lazy ? 'loading="lazy"' : ''}><span class="stars">${'★'.repeat(c.star)}${'☆'.repeat(5 - c.star)}</span>${c.ace ? `<span class="leg">${t('ace')}</span>` : ''}<span class="chip org">${esc(orgOf(c))}</span><span class="chip yr">${c.y}</span></div>
<div class="cs">${rows}</div>
<div class="cf">${t('credit')}: Wikimedia Commons · ${esc(c.img[2])}</div></div>`;
}
const backHTML = d => `<div class="card back" style="--dc:${DECKS[d].col}"><div class="emb">${svgSil(d, '')}</div><div class="bt">STEEL ACES<small>鋼鐵王牌</small></div></div>`;

// ---------- screens ----------
function show(id) {
  $$('.scr').forEach(s => s.classList.toggle('on', s.id === id));
  SFX.track(id === 'game' ? 'battle' : 'menu');
  if (id === 'home') renderHome();
}
let lastTap = 0;
document.addEventListener('pointerdown', () => { SFX.unlock(); }, { passive: true });

// ---------- i18n apply ----------
const ICON = {
  note: '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" stroke="currentColor" stroke-width="2.4" fill="none"/><circle cx="6" cy="18" r="3" fill="currentColor"/><circle cx="17" cy="16" r="3" fill="currentColor"/></svg>',
  spk: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8c2 2 2 6 0 8M19 5c4 4 4 10 0 14" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" stroke="currentColor" stroke-width="2" fill="none"/></svg>',
  off: '<path d="M3 3l18 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'
};
function applyLang() {
  document.documentElement.lang = S.lang === 'zh' ? 'zh-Hant-TW' : 'en';
  $$('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
  $('#tLang').innerHTML = ICON.globe + (S.lang === 'zh' ? 'English' : '中文');
  $('#tSet').innerHTML = ICON.gear + t('settings');
  syncToggles();
}
function syncToggles() {
  $('#tMusic').innerHTML = ICON.note + t('music') + ' ' + t(S.music ? 'on' : 'off');
  $('#tMusic').classList.toggle('on', S.music);
  $('#tSfx').innerHTML = ICON.spk + t('sfx') + ' ' + t(S.sfx ? 'on' : 'off');
  $('#tSfx').classList.toggle('on', S.sfx);
  $('#gMusic').innerHTML = S.music ? ICON.note : ICON.note.replace('</svg>', ICON.off + '</svg>');
  $('#rec').textContent = t('rec', S.rec);
  segSet('#langSeg', S.lang); segSet('#musSeg', S.music ? '1' : '0'); segSet('#sfxSeg', S.sfx ? '1' : '0');
  $('#vol').value = S.vol;
}
function segSet(sel, v) { $$(sel + ' button').forEach(b => b.classList.toggle('on', b.dataset.v == v)); }
function setMusic(on) { S.music = on; SFX.setMusic(on); save(); syncToggles(); }
function setSfx(on) { S.sfx = on; SFX.setSfx(on); save(); syncToggles(); }
SFX.setMusic(S.music); SFX.setSfx(S.sfx); SFX.setVol(S.vol);

// ---------- home ----------
function renderHome() {
  const fan = $('#fan'), h = fan.clientHeight, w = Math.min(h / 1.44, fan.clientWidth / 2.2);
  const pick = ORDER.slice().sort(() => Math.random() - .5).slice(0, 3).map(d => { const l = BYD[d]; return l[Math.floor(Math.random() * l.length)]; });
  fan.innerHTML = pick.map((c, i) => `<div class="cw" style="width:${w}px;margin-left:${-w / 2}px;transform:translateX(${(i - 1) * w * 0.62}px) rotate(${(i - 1) * 11}deg) translateY(${i === 1 ? -8 : 6}px);z-index:${i === 1 ? 2 : 1}">${cardHTML(c)}</div>`).join('');
  $('#rec').textContent = t('rec', S.rec);
  const g = loadGame();
  $('#resume').hidden = !g;
  if (g) $('#resumeSub').textContent = `${deckName(g.d)} · ${g.max ? t('roundOf', { n: Math.min(g.round, g.max), m: g.max }) : t('round', { n: g.round })} · ${g.hands[0].length} : ${g.hands[1].length}`;
}
$('#resume').onclick = () => { SFX.play('click'); resumeGame(); };

// ---------- setup ----------
let MODE = 'ai';
function openSetup(mode) {
  MODE = mode;
  $('#setupTtl').textContent = t(mode === 'ai' ? 'vsAI' : 'hot');
  $('#diffBox').hidden = mode !== 'ai';
  $('#nameBox').hidden = mode !== 'hot';
  $('#n1').value = S.n1 || t('p1'); $('#n2').value = S.n2 || t('p2');
  $('#deckPick').innerHTML = ORDER.map(d => `<button class="dk${S.deck === d ? ' on' : ''}" data-d="${d}" style="--dc:${DECKS[d].col}">${svgSil(d, '')}<b>${DECKS[d][S.lang]}</b><i>${S.lang === 'zh' ? DECKS[d].en : DECKS[d].zh} · 30 ${t('cards')}</i></button>`).join('');
  $('#diffSeg').innerHTML = [0, 1, 2].map(i => `<button data-v="${i}">${t('d' + i)}</button>`).join('');
  $('#lenSeg').innerHTML = [10, 20, 0].map(i => `<button data-v="${i}">${t('l' + i)}</button>`).join('');
  segSet('#diffSeg', S.diff); segSet('#lenSeg', S.len);
  show('setup');
}
$('#deckPick').addEventListener('click', e => { const b = e.target.closest('.dk'); if (!b) return; S.deck = b.dataset.d; save(); $$('.dk').forEach(x => x.classList.toggle('on', x === b)); SFX.play(b.dataset.d); });
$('#diffSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.diff = +b.dataset.v; save(); segSet('#diffSeg', S.diff); SFX.play('click'); });
$('#lenSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.len = +b.dataset.v; save(); segSet('#lenSeg', S.len); SFX.play('click'); });

// ---------- game ----------
let G = null, aiTimer = null;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function startGame() {
  if (MODE === 'hot') { S.n1 = $('#n1').value.trim() || t('p1'); S.n2 = $('#n2').value.trim() || t('p2'); save(); }
  const deck = shuffle(BYD[S.deck].slice());
  G = { d: S.deck, mode: MODE, hands: [[], []], pot: [], chooser: 0, round: 1, max: S.len, phase: 'pick', viewer: -1,
    names: MODE === 'ai' ? [t('me'), t('cpu')] : [S.n1, S.n2] };
  deck.forEach((c, i) => G.hands[i % 2].push(c));
  saveGame();
  show('game'); SFX.play('deal');
  $$('.pl').forEach(p => p.style.setProperty('--dc', DECKS[G.d].col));
  nextTurn();
}
const GKEY = 'steelAces.game';
function saveGame() {
  if (!G) return;
  try { localStorage.setItem(GKEY, JSON.stringify({ d: G.d, mode: G.mode, hands: G.hands.map(h => h.map(c => c.id)), pot: G.pot.map(c => c.id), chooser: G.chooser, round: G.round, max: G.max, names: G.names, diff: S.diff })); } catch (e) {}
}
function clearGame() { try { localStorage.removeItem(GKEY); } catch (e) {} }
function loadGame() {
  try {
    const g = JSON.parse(localStorage.getItem(GKEY) || 'null');
    if (!g || !g.hands || !DECKS[g.d]) return null;
    const ids = [...g.hands[0], ...g.hands[1], ...g.pot];
    if (ids.length !== 30 || ids.some(id => !BYID[id] || id[0] !== g.d)) return null;
    return g;
  } catch (e) { return null; }
}
function resumeGame() {
  const g = loadGame(); if (!g) return;
  MODE = g.mode; S.diff = g.diff ?? S.diff;
  G = { d: g.d, mode: g.mode, hands: g.hands.map(h => h.map(id => BYID[id])), pot: g.pot.map(id => BYID[id]), chooser: g.chooser, round: g.round, max: g.max, phase: 'pick', viewer: -1, names: g.names };
  show('game'); SFX.play('deal');
  $$('.pl').forEach(p => p.style.setProperty('--dc', DECKS[G.d].col));
  nextTurn();
}
function over() { return !G.hands[0].length || !G.hands[1].length || (G.max && G.round > G.max); }
function nextTurn() {
  clearTimeout(aiTimer);
  $('#cmp').classList.remove('on');
  if (over()) return endGame();
  G.phase = 'pick';
  if (G.mode === 'hot' && G.viewer !== G.chooser) {
    $('#cover').style.setProperty('--dc', DECKS[G.d].col);
    $('#coverName').textContent = G.names[G.chooser];
    renderBoard(true);
    $('#cover').classList.add('on');
    return;
  }
  renderBoard();
  if (G.mode === 'ai' && G.chooser === 1) {
    G.phase = 'ai';
    setPrompt(t('aiThink'));
    aiTimer = setTimeout(aiChoose, 1100 + Math.random() * 600);
  }
}
function viewIdx() { return G.mode === 'ai' ? 0 : G.chooser; }
function renderBoard(hidden) {
  const me = viewIdx(), op = 1 - me;
  [0, 1].forEach(i => {
    const p = $('#pl' + i);
    p.querySelector('.nmx').textContent = G.names[i];
    p.querySelector('.cnt').textContent = G.hands[i].length;
    p.classList.toggle('turn', G.chooser === i);
  });
  $('#mid').innerHTML = `<b>${esc(G.max ? t('roundOf', { n: Math.min(G.round, G.max), m: G.max }) : t('round', { n: G.round }))}</b>${G.pot.length ? esc(t('pot', { n: G.pot.length })) : ''}`;
  const humanPick = G.mode === 'hot' || G.chooser === 0;
  const cA = G.hands[me][0];
  $('#slotA').innerHTML = hidden ? `<div class="cw">${backHTML(G.d)}</div>` : `<div class="cw">${cardHTML(cA, { pick: humanPick && G.phase === 'pick' })}</div>`;
  $('#slotB').innerHTML = `<div class="cw"><div class="flip"><div class="face">${backHTML(G.d)}</div><div class="face front"></div></div></div>`;
  setPrompt(hidden ? '' : G.mode === 'ai' ? (G.chooser === 0 ? t('yourPick') : t('aiThink')) : t('pickFor', { p: G.names[G.chooser] }));
  layout();
}
function setPrompt(s) { $('#prompt').textContent = s; }
$('#slotA').addEventListener('click', e => {
  const r = e.target.closest('.row'); if (!r || !G || G.phase !== 'pick') return;
  if (G.mode === 'ai' && G.chooser !== 0) return;
  choose(+r.dataset.k);
});
$('#coverOk').onclick = () => { $('#cover').classList.remove('on'); G.viewer = G.chooser; SFX.play('flip'); nextTurn(); };

function aiChoose() {
  if (!G || G.phase !== 'ai') return;
  const c = G.hands[1][0];
  const ranked = [0, 1, 2, 3, 4].sort((a, b) => c.p[b] - c.p[a]);
  let k;
  if (S.diff === 0) k = Math.floor(Math.random() * 5);
  else if (S.diff === 1) k = Math.random() < .55 ? ranked[0] : ranked[Math.floor(Math.random() * 3)];
  else k = ranked[0];
  setPrompt(t('aiPicked', { s: statName(G.d, k) }));
  const row = $('#slotA .row[data-k="' + k + '"]'); if (row) row.classList.add('hl');
  SFX.play('click');
  G.phase = 'aiShown';
  aiTimer = setTimeout(() => choose(k, true), 1100);
}

function choose(k) {
  if (G.phase === 'reveal') return;
  G.phase = 'reveal';
  const me = viewIdx(), op = 1 - me;
  const a = G.hands[0][0], b = G.hands[1][0];
  const low = !!DECKS[G.d].stats[k][4];
  let w = a.s[k] === b.s[k] ? -1 : ((a.s[k] > b.s[k]) !== low ? 0 : 1);
  const resFor = i => w === -1 ? 'tie' : (w === i ? 'win' : 'lose');
  SFX.play('flip');
  $('#slotA .cw').innerHTML = cardHTML(G.hands[me][0], { hl: k, res: resFor(me) });
  $('#slotB .front').innerHTML = cardHTML(G.hands[op][0], { hl: k, res: resFor(op) });
  layout();
  requestAnimationFrame(() => requestAnimationFrame(() => $('#slotB .flip').classList.add('on')));
  setTimeout(() => SFX.play(DECKS[G.d].sfx), 250);
  // resolve
  const ca = G.hands[0].shift(), cb = G.hands[1].shift();
  if (w === -1) { G.pot.push(ca, cb); }
  else { const mine = w === 0 ? [ca, cb] : [cb, ca]; G.hands[w].push(...mine, ...G.pot); G.pot = []; G.chooser = w; }
  G.round++;
  saveGame();
  const human = G.mode === 'ai' ? 0 : -1;
  setTimeout(() => {
    const ban = $('#ban');
    ban.textContent = w === -1 ? 'DRAW' : (G.mode === 'ai' ? (w === 0 ? 'WIN!' : 'LOSE') : 'WIN!');
    ban.style.color = w === -1 ? '#dfe6e8' : (G.mode === 'ai' && w === 1 ? '#ff8a7a' : '');
    ban.classList.remove('go'); void ban.offsetWidth; ban.classList.add('go');
    if (DECKS[G.d].sfx === 't' || DECKS[G.d].sfx === 'n') { $('#arena').classList.remove('shake'); void $('#arena').offsetWidth; $('#arena').classList.add('shake'); }
    SFX.play(w === -1 ? 'tie' : (human === 0 && w === 1 ? 'lose' : 'win'));
    [0, 1].forEach(i => { $('#pl' + i + ' .cnt').textContent = G.hands[i].length; $('#pl' + i).classList.toggle('turn', G.chooser === i); });
    $('#mid').innerHTML = `<b>${esc(G.max ? t('roundOf', { n: Math.min(G.round - 1, G.max), m: G.max }) : t('round', { n: G.round - 1 }))}</b>${G.pot.length ? esc(t('pot', { n: G.pot.length })) : ''}`;
    showCmp(a, b, k, w);
  }, 800);
}
function showCmp(a, b, k, w) {
  const [va, ua] = fmt(a, k), [vb, ub] = fmt(b, k);
  const low = DECKS[G.d].stats[k][4];
  const res = w === -1 ? t('tieRound') : t('winRound', { p: G.names[w] });
  $('#cmp').innerHTML = `<div class="ttl">${esc(statName(G.d, k))}${low ? ' · ' + t('lowWins') : ''}</div>
<div class="vs"><div class="${w === 0 ? 'w' : ''}">${va}<small>${esc(G.names[0])} · ${esc(nameOf(a))}</small></div><span>VS</span><div class="${w === 1 ? 'w' : ''}">${vb}<small>${esc(G.names[1])} · ${esc(nameOf(b))}</small></div></div>
<div class="res">${esc(res)}</div><button class="btn pri" id="nextBtn">${over() ? t('seeResult') : t('next')} ›</button>`;
  $('#cmp').classList.add('on');
  setPrompt('');
  layout();
  $('#nextBtn').onclick = () => { SFX.play('click'); nextTurn(); };
}
function endGame() {
  G.phase = 'over'; clearGame();
  const a = G.hands[0].length, b = G.hands[1].length;
  const w = a === b ? -1 : (a > b ? 0 : 1);
  let big, txt;
  if (G.mode === 'ai') {
    big = w === -1 ? t('gameTie') : (w === 0 ? t('gameWin') : t('gameLose'));
    S.rec[w === -1 ? 't' : (w === 0 ? 'w' : 'l')]++; save();
    SFX.play(w === 1 ? 'defeat' : 'victory');
  } else {
    big = w === -1 ? t('gameTie') : t('gameWin');
    SFX.play('victory');
  }
  txt = w === -1 ? t('drawTxt') : t('champ', { p: G.names[w] });
  $('#endBig').textContent = big;
  $('#endBig').style.color = G.mode === 'ai' && w === 1 ? '#ff8a7a' : '';
  $('#endTxt').textContent = txt;
  $('#endSc').textContent = `${a} : ${b}`;
  $('#endm').classList.add('on');
}
$('#endAgain').onclick = () => { $('#endm').classList.remove('on'); startGame(); };
$('#endMenu').onclick = () => { $('#endm').classList.remove('on'); G = null; show('home'); };
$('#quit').onclick = () => $('#quitm').classList.add('on');
$('#quitNo').onclick = () => $('#quitm').classList.remove('on');
$('#quitYes').onclick = () => { clearTimeout(aiTimer); clearGame(); $('#quitm').classList.remove('on'); $('#cover').classList.remove('on'); G = null; show('home'); };
$('#gMusic').onclick = () => setMusic(!S.music);

function layout() {
  if (!G) return;
  const ar = $('#arena'), r = ar.getBoundingClientRect();
  const rev = G.phase === 'reveal';
  const cmpH = rev ? ($('#cmp').offsetHeight || 190) + 14 : 0;
  const W = r.width, H = r.height - cmpH - 6, ratio = 1.44, phone = W < 640;
  const both = Math.max(60, Math.min((W * 0.96) / 2, H / ratio));
  let wa, wb;
  if (rev || !phone) { wa = wb = both; }
  else { wa = Math.min(W * 0.96, H / ratio, 460); wb = 0; }
  $('#slotA').style.width = wa + 'px'; $('#slotB').style.width = wb + 'px';
  $('#slotB').style.opacity = wb ? 1 : 0;
  ar.style.paddingBottom = cmpH + 'px';
  ar.style.gap = wb ? '3%' : '0';
}
addEventListener('resize', () => { layout(); if ($('#home').classList.contains('on')) renderHome(); });

// ---------- gallery ----------
let GTAB = 't', GSORT = 'no', GLIST = [];
function openGallery() { renderTabs(); renderGrid(); show('gal'); }
function renderTabs() {
  $('#tabs').innerHTML = ORDER.map(d => `<button data-d="${d}" style="--dc:${DECKS[d].col}" class="${GTAB === d ? 'on' : ''}">${DECKS[d][S.lang]}</button>`).join('') + `<button data-d="fav" style="--dc:#9a7a12" class="${GTAB === 'fav' ? 'on' : ''}">${t('favTab')}</button>`;
  const opts = [['no', t('sort1')], ['star', t('sort2')]];
  if (GTAB !== 'fav') DECKS[GTAB].stats.forEach((s, k) => opts.push(['s' + k, t('sortBy', { s: statName(GTAB, k) })]));
  if (!opts.some(o => o[0] === GSORT)) GSORT = 'no';
  $('#sort').innerHTML = opts.map(o => `<option value="${o[0]}"${o[0] === GSORT ? ' selected' : ''}>${esc(o[1])}</option>`).join('');
}
function renderGrid() {
  let list = GTAB === 'fav' ? CARDS.filter(c => S.favs.includes(c.id)) : BYD[GTAB].slice();
  if (GSORT === 'star') list.sort((a, b) => b.avg - a.avg);
  else if (GSORT[0] === 's') { const k = +GSORT[1]; list.sort((a, b) => b.p[k] - a.p[k]); }
  GLIST = list;
  $('#grid').innerHTML = list.length ? list.map((c, i) => `<div class="cw" data-i="${i}" role="button" tabindex="0">${S.favs.includes(c.id) ? '<span class="fav">★</span>' : ''}${cardHTML(c, { lazy: 1 })}</div>`).join('') : `<div class="empty">${t('empty')}</div>`;
}
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; GTAB = b.dataset.d; SFX.play('flip'); renderTabs(); renderGrid(); $('#grid').scrollTop = 0; });
$('#sort').onchange = e => { GSORT = e.target.value; renderGrid(); };
$('#grid').addEventListener('click', e => { const c = e.target.closest('.cw'); if (c) openViewer(+c.dataset.i); });
$('#grid').addEventListener('keydown', e => { if (e.key === 'Enter') { const c = e.target.closest('.cw'); if (c) openViewer(+c.dataset.i); } });

let VI = 0;
function openViewer(i) { VI = i; renderViewer(); $('#viewer').classList.add('on'); SFX.play('flip'); }
function renderViewer() {
  const c = GLIST[VI]; if (!c) return;
  const vw = Math.min(innerWidth - 176, 400, (innerHeight - (innerWidth < 700 ? 360 : 120)) / 1.44);
  $('#vSlot').innerHTML = `<div class="cw" style="width:${Math.max(180, vw)}px">${cardHTML(c)}</div>`;
  $('#vFact').innerHTML = `<b>${t('info')}</b>${esc(S.lang === 'zh' ? c.fz : c.fe)}`;
  const side = c.d === 'n' ? t('side') : t('origin');
  $('#vMeta').innerHTML = `${esc(side)}：${esc(orgOf(c))}　${esc(t('year'))}：${c.y}<br>${t('credit')}：Wikimedia Commons（${esc(c.img[2])}）· <a href="${filePage(c)}" target="_blank" rel="noopener">${t('filePage')}</a>`;
  $('#vFav').textContent = S.favs.includes(c.id) ? t('faved') : t('fav');
  $('#shot').style.display = 'none';
}
$('#vPrev').onclick = () => { VI = (VI - 1 + GLIST.length) % GLIST.length; renderViewer(); SFX.play('flip'); };
$('#vNext').onclick = () => { VI = (VI + 1) % GLIST.length; renderViewer(); SFX.play('flip'); };
$('#vClose').onclick = () => { $('#viewer').classList.remove('on'); renderGrid(); };
$('#viewer').addEventListener('click', e => { if (e.target.id === 'viewer') $('#vClose').onclick(); });
$('#vFav').onclick = () => {
  const id = GLIST[VI].id, i = S.favs.indexOf(id);
  if (i < 0) { S.favs.push(id); SFX.play('win'); } else { S.favs.splice(i, 1); SFX.play('click'); }
  save(); renderViewer();
};
let sx = null;
$('#vSlot').addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
$('#vSlot').addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) (dx < 0 ? $('#vNext') : $('#vPrev')).onclick(); });
addEventListener('keydown', e => {
  if (!$('#viewer').classList.contains('on')) return;
  if (e.key === 'ArrowLeft') $('#vPrev').onclick(); else if (e.key === 'ArrowRight') $('#vNext').onclick(); else if (e.key === 'Escape') $('#vClose').onclick();
});

// ---------- card image export ----------
function loadImg(src) {
  return new Promise(res => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
}
function rr(x, ctx, X, Y, W, H, R) { ctx.beginPath(); ctx.moveTo(X + R, Y); ctx.arcTo(X + W, Y, X + W, Y + H, R); ctx.arcTo(X + W, Y + H, X, Y + H, R); ctx.arcTo(X, Y + H, X, Y, R); ctx.arcTo(X, Y, X + W, Y, R); ctx.closePath(); }
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; const m = f > 0 ? 255 : 0, a = Math.abs(f); r = Math.round(r + (m - r) * a); g = Math.round(g + (m - g) * a); b = Math.round(b + (m - b) * a); return `rgb(${r},${g},${b})`; }
async function drawCard(c) {
  try { await document.fonts.ready; } catch (e) {}
  const W = 750, H = 1080, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d'), col = DECKS[c.d].col, u = W / 100;
  const zh = "'Noto Sans TC', sans-serif", num = "'Oswald', 'Noto Sans TC', sans-serif";
  x.fillStyle = '#14181b'; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, W * .6, H); g.addColorStop(0, shade(col, .22)); g.addColorStop(.3, col); g.addColorStop(1, shade(col, -.3));
  rr(0, x, 0, 0, W, H, 5.5 * u); x.fillStyle = g; x.fill();
  const P = 2.8 * u;
  // header
  x.fillStyle = '#fff'; x.textBaseline = 'top';
  x.font = `900 ${7.4 * u}px ${zh}`; x.fillText(nameOf(c), P + 1.4 * u, P + 1 * u, W * .7);
  x.globalAlpha = .88; x.font = `500 ${3.7 * u}px ${num}`; x.fillText(subOf(c), P + 1.4 * u, P + 9.4 * u, W * .7);
  x.textAlign = 'right'; x.font = `700 ${3.2 * u}px ${num}`; x.fillText(deckName(c.d), W - P - 1.4 * u, P + 1 * u); x.fillText(String(c.no).padStart(2, '0') + '/30', W - P - 1.4 * u, P + 5 * u);
  x.globalAlpha = 1; x.textAlign = 'left';
  // image
  const iy = 0.165 * H, ih = 0.405 * H, iw = W - 2 * P;
  x.save(); rr(0, x, P, iy, iw, ih, 3.4 * u); x.clip(); x.fillStyle = '#00000040'; x.fillRect(P, iy, iw, ih);
  let im = await loadImg(GOOD[c.id] || thumbURL(c)); if (!im) im = await loadImg(origURL(c));
  if (im) { const s = Math.max(iw / im.width, ih / im.height), dw = im.width * s, dh = im.height * s; x.drawImage(im, P + (iw - dw) / 2, iy + (ih - dh) / 2, dw, dh); }
  else { x.save(); x.translate(P + iw * .15, iy + ih * .18); x.scale(iw * .7 / 100, ih * .64 / 60); x.fillStyle = '#ffffff40'; x.fill(new Path2D(SIL[c.d]), 'evenodd'); x.restore(); }
  x.restore();
  x.font = `900 ${4.6 * u}px ${num}`; x.fillStyle = '#ffcf40'; x.shadowColor = '#000'; x.shadowBlur = 8; x.fillText('★'.repeat(c.star) + '☆'.repeat(5 - c.star), P + 2 * u, iy + 1.8 * u); x.shadowBlur = 0;
  const chip = (txt, right, font) => { x.font = font; const tw = x.measureText(txt).width, ch = 6 * u, cw = tw + 4.8 * u, cy = iy + ih - 2 * u - ch, cx = right ? P + iw - 2 * u - cw : P + 2 * u; rr(0, x, cx, cy, cw, ch, ch / 2); x.fillStyle = '#000000b0'; x.fill(); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(txt, cx + 2.4 * u, cy + ch / 2 + 1); x.textBaseline = 'top'; };
  chip(orgOf(c), false, `700 ${3.4 * u}px ${zh}`); chip(String(c.y), true, `700 ${3.4 * u}px ${num}`);
  if (c.ace) { x.font = `900 ${3.2 * u}px ${zh}`; const tw = x.measureText(t('ace')).width; rr(0, x, P + iw - 2 * u - tw - 4 * u, iy + 1.6 * u, tw + 4 * u, 5.6 * u, 2.8 * u); x.fillStyle = '#ffcf40'; x.fill(); x.fillStyle = '#3a2600'; x.textBaseline = 'middle'; x.fillText(t('ace'), P + iw - 2 * u - tw - 2 * u, iy + 4.4 * u); x.textBaseline = 'top'; }
  // stats
  const sy = iy + ih + 1.8 * u, sh = H - sy - P - 4.4 * u, gap = 1.3 * u, rh = (sh - 4 * gap) / 5;
  DECKS[c.d].stats.forEach((st, k) => {
    const ry = sy + k * (rh + gap);
    x.save(); rr(0, x, P, ry, iw, rh, 2.6 * u); x.clip(); x.fillStyle = '#f6f1e5'; x.fillRect(P, ry, iw, rh);
    x.fillStyle = '#0000000f'; x.fillRect(P, ry + rh - u, iw, u); x.fillStyle = col; x.fillRect(P, ry + rh - u, iw * (0.08 + c.p[k] * .92), u); x.restore();
    x.fillStyle = '#1d1d1d'; x.textBaseline = 'middle'; x.font = `700 ${4.3 * u}px ${zh}`;
    const lab = statName(c.d, k); x.fillText(lab, P + 3 * u, ry + rh / 2);
    if (st[4]) { const lw = x.measureText(lab).width; x.font = `700 ${2.7 * u}px ${zh}`; x.fillStyle = '#b3261e'; x.fillText(t('lowWins'), P + 4 * u + lw, ry + rh / 2); }
    const [v, un] = fmt(c, k); x.textAlign = 'right';
    x.font = `500 ${3 * u}px ${num}`; x.fillStyle = '#555'; const uw = un ? x.measureText(un).width + .8 * u : 0; if (un) x.fillText(un, W - P - 3 * u, ry + rh / 2 + .6 * u);
    x.font = `700 ${5.6 * u}px ${num}`; x.fillStyle = '#1d1d1d'; x.fillText(v, W - P - 3 * u - uw, ry + rh / 2);
    x.textAlign = 'left';
  });
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffffb0'; x.font = `500 ${2.5 * u}px ${num}`;
  x.fillText(`STEEL ACES 鋼鐵王牌 · ${t('credit')}: Wikimedia Commons · ${c.img[2]}`, W / 2, H - P - 1.6 * u);
  return cv;
}
$('#vDl').onclick = async () => {
  const c = GLIST[VI], btn = $('#vDl'); btn.disabled = true; btn.textContent = t('making'); SFX.play('click');
  try {
    const cv = await drawCard(c);
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    const name = `steel-aces-${c.id}-${c.e.replace(/[^A-Za-z0-9]+/g, '-')}.png`;
    let shared = false;
    try {
      const file = new File([blob], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: nameOf(c) }); shared = true; }
    } catch (e) { if (e && e.name === 'AbortError') shared = true; }
    const url = URL.createObjectURL(blob);
    if (!shared) { const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
    $('#shot img').src = url; $('#shot').style.display = 'grid';
  } catch (e) { console.error(e); }
  btn.disabled = false; btn.textContent = t('download');
};

// ---------- settings ----------
$('#langSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.lang = b.dataset.v; save(); applyLang(); });
$('#musSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setMusic(b.dataset.v === '1'); });
$('#sfxSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { setSfx(b.dataset.v === '1'); SFX.play('click'); } });
$('#vol').oninput = e => { S.vol = +e.target.value; SFX.setVol(S.vol); save(); };
$('#setClose').onclick = () => { $('#setm').classList.remove('on'); renderHome(); };
$('#resetRec').onclick = () => { S.rec = { w: 0, l: 0, t: 0 }; save(); syncToggles(); };
$('#offBtn').onclick = async () => {
  if (!('caches' in window)) return;
  const cache = await caches.open('sa-img-v1'), bar = $('#offProg'), txt = $('#offTxt');
  bar.hidden = false; let done = 0, fail = 0;
  const q = CARDS.slice();
  const work = async () => {
    while (q.length) {
      const c = q.shift(); let ok = false;
      for (const u of [thumbURL(c), origURL(c)]) {
        try { if (await cache.match(u)) { ok = true; GOOD[c.id] = u; break; } const r = await fetch(u, { mode: 'cors' }); if (r.ok) { await cache.put(u, r); GOOD[c.id] = u; ok = true; break; } } catch (e) {}
      }
      if (!ok) fail++; done++;
      bar.firstElementChild.style.width = (done / CARDS.length * 100) + '%';
      txt.textContent = t('offProg', { a: done, b: CARDS.length });
    }
  };
  await Promise.all([work(), work(), work(), work()]);
  txt.textContent = fail ? t('offFail', { n: fail }) : t('offDone');
};

// ---------- wiring ----------
$$('[data-go]').forEach(b => b.onclick = () => { SFX.play('click'); const g = b.dataset.go; if (g === 'gal') openGallery(); else openSetup(g); });
$$('[data-back]').forEach(b => b.onclick = () => { SFX.play('click'); show('home'); });
$('#goBattle').onclick = () => { SFX.play('click'); startGame(); };
$('#tLang').onclick = () => { S.lang = S.lang === 'zh' ? 'en' : 'zh'; save(); applyLang(); renderHome(); SFX.play('click'); };
$('#tMusic').onclick = () => setMusic(!S.music);
$('#tSfx').onclick = () => { setSfx(!S.sfx); SFX.play('click'); };
$('#tSet').onclick = () => { SFX.play('click'); syncToggles(); $('#setm').classList.add('on'); };
document.addEventListener('visibilitychange', () => document.hidden ? SFX.pause() : SFX.resume());

applyLang();
show('home');
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
window.__SA = { G: () => G, CARDS, BYD, choose: k => choose(k), drawCard, S };
}
