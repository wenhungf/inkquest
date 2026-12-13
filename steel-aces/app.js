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
  zh: { vsAI: '對戰電腦', resume: '繼續上一場對戰', net: '連線對戰', netSub: '一人一台', netRole: '房間', create: '建立房間', join: '加入房間', myName: '你的名字', code: '房間號碼', codeHint: '輸入對方畫面上的 4 位數號碼', waitJoin: '請對方打開「連線對戰」，選「加入房間」，輸入這個號碼。', connecting: '連線中…', noRoom: '找不到這個房間，請確認號碼，或請對方重新建立房間。', netFail: '連不上配對伺服器，請檢查網路再試一次。', lost: '連線中斷了', retrying: '正在重新連線…', waitBack: '等 {p} 重新連上…', oppLeft: '{p} 離開了這場對戰。', oppPicking: '{p} 正在選數值…', oppPicked: '{p} 選了「{s}」', waitHost: '等房主開下一局…', cancel: '取消', leave: '離開', retry: '再試一次', reconnect: '重新連線', turnRule: '誰來選數值', ruleW: '贏的人繼續選', ruleA: '兩人輪流選', hot: '雙人對戰', hotSub: '同一台輪流玩', gallery: '卡片圖鑑', settings: '設定', chooseDeck: '選擇牌組', diff: '電腦難度', d0: '新兵', d1: '士官', d2: '將軍', names: '玩家名稱', length: '對戰長度', l10: '10 回合', l20: '20 回合', l0: '收完全部', start: '開戰！',
    rules: '玩法：雙方各翻開最上面那張牌，輪到的人選一項數值來比大小（標「低者勝」的比誰小）。贏的人把兩張牌都收走，下一回合由誰選數值，可以在「誰來選數值」設定。平手時兩張牌放進底池，下一回合的贏家一起拿走。時間到或有人牌收光，牌多的人獲勝。',
    round: '第 {n} 回合', roundOf: '第 {n}/{m} 回合', pot: '底池 {n}', yourPick: '輪到你了，選一項數值來挑戰！', aiThink: '電腦思考中…', aiPicked: '電腦選了「{s}」', pickFor: '{p}，選一項數值！', next: '下一回合', seeResult: '看結果',
    winRound: '{p} 贏了這回合！', tieRound: '平手！兩張牌進底池', handTo: '請把裝置交給', ready: '我準備好了', hideNote: '另一位玩家不可以偷看喔！', gameWin: 'VICTORY', gameLose: 'DEFEAT', gameTie: 'DRAW', champ: '{p} 獲勝！', drawTxt: '雙方平分秋色', again: '再玩一次', menu: '回主選單', quitQ: '要離開這場對戰嗎？', yes: '離開', no: '繼續玩',
    lowWins: '低者勝', fav: '☆ 收藏', faved: '★ 已收藏', favTab: '★ 收藏', download: '下載圖片', making: '製作中…', longPress: '長按圖片就能存到相簿', info: '小知識', sort1: '依編號', sort2: '依星等', sortBy: '依{s}', credit: '照片', filePage: '原圖與作者', close: '關閉',
    music: '音樂', sfx: '音效', vol: '音量', lang: '語言', on: '開', off: '關', offline: '下載全部照片（離線也能看）', offProg: '已下載 {a}/{b} 張', offDone: '全部照片都存好了，沒網路也能玩。', offFail: '有 {n} 張照片沒下載到，連上網路再試一次。',
    installTip: '用 Safari 的「分享 → 加入主畫面」安裝這個遊戲，收藏、戰績和對戰進度才會一直保存，沒網路也能玩。', musicS: '音樂', sfxS: '音效', recAI: '對電腦：{w} 勝 {l} 敗 {t} 和', recNet: '連線對戰：{w} 勝 {l} 敗 {t} 和',
    note: '數值整理自公開資料，經過四捨五入；現代戰車裝甲這類機密數據是估計值。', photos: '照片來自 Wikimedia Commons，作者與授權請在圖鑑中點「原圖與作者」查看。', resetRec: '清除戰績', rec: '戰績：{w} 勝 {l} 敗 {t} 和', p1: '玩家一', p2: '玩家二', cpu: '電腦', me: '你',
    empty: '還沒有收藏的卡片。在圖鑑點開卡片，按「收藏」就會出現在這裡。', origin: '國家', side: '陣營', year: '年份', ace: '王牌', inService: '服役', since: '年起', cards: '張', vs: 'VS' },
  en: { vsAI: 'Play the computer', resume: 'Continue last battle', net: 'Two devices', netSub: 'One device each', netRole: 'Room', create: 'Create a room', join: 'Join a room', myName: 'Your name', code: 'Room code', codeHint: 'Enter the 4-digit code shown on the other screen', waitJoin: 'Ask the other player to open Two devices, choose Join a room and enter this code.', connecting: 'Connecting…', noRoom: "Couldn't find that room. Check the code, or ask the other player to create a new room.", netFail: "Can't reach the matchmaking server. Check the internet connection and try again.", lost: 'Connection lost', retrying: 'Reconnecting…', waitBack: 'Waiting for {p} to reconnect…', oppLeft: '{p} left the battle.', oppPicking: '{p} is picking a stat…', oppPicked: '{p} picked "{s}"', waitHost: 'Waiting for the host to start the next game…', cancel: 'Cancel', leave: 'Leave', retry: 'Try again', reconnect: 'Reconnect', turnRule: 'Who picks the stat', ruleW: 'Winner picks again', ruleA: 'Take turns', hot: 'Two players', hotSub: 'Take turns on one device', gallery: 'Card gallery', settings: 'Settings', chooseDeck: 'Choose a deck', diff: 'Computer level', d0: 'Recruit', d1: 'Sergeant', d2: 'General', names: 'Player names', length: 'Game length', l10: '10 rounds', l20: '20 rounds', l0: 'Winner takes all', start: 'Battle!',
    rules: 'How to play: both players turn over their top card. Whoever has the turn picks a stat, and the higher number wins (for stats marked "low wins," the lower number wins). The winner takes both cards. Who picks next round depends on the "Who picks the stat" setting. On a draw, both cards go into the pot for the next winner. When time runs out or someone runs out of cards, the player with more cards wins.',
    round: 'Round {n}', roundOf: 'Round {n}/{m}', pot: 'Pot {n}', yourPick: 'Your turn! Pick a stat to battle.', aiThink: 'Computer is thinking…', aiPicked: 'Computer picked "{s}"', pickFor: '{p}, pick a stat!', next: 'Next round', seeResult: 'See result',
    winRound: '{p} wins the round!', tieRound: 'Draw! Both cards go to the pot', handTo: 'Pass the device to', ready: "I'm ready", hideNote: 'No peeking, other player!', gameWin: 'VICTORY', gameLose: 'DEFEAT', gameTie: 'DRAW', champ: '{p} wins!', drawTxt: 'Evenly matched', again: 'Play again', menu: 'Main menu', quitQ: 'Leave this battle?', yes: 'Leave', no: 'Keep playing',
    lowWins: 'low wins', fav: '☆ Favorite', faved: '★ Favorited', favTab: '★ Favorites', download: 'Save image', making: 'Making…', longPress: 'Press and hold the image to save it', info: 'Did you know?', sort1: 'By number', sort2: 'By stars', sortBy: 'By {s}', credit: 'Photo', filePage: 'original and author', close: 'Close',
    music: 'Music', sfx: 'Sound effects', vol: 'Volume', lang: 'Language', on: 'On', off: 'Off', offline: 'Download all photos for offline play', offProg: 'Downloaded {a}/{b}', offDone: 'All photos saved. You can play without the internet.', offFail: '{n} photos could not be saved. Try again when online.',
    installTip: "Install the game with Safari's Share → Add to Home Screen. Favorites, records and saved battles then stay put, and it works offline.", musicS: 'Music', sfxS: 'Sound', recAI: 'vs computer: {w} W · {l} L · {t} D', recNet: 'Two devices: {w} W · {l} L · {t} D',
    note: 'Stats are rounded from public sources. Classified figures, such as modern tank armor, are estimates.', photos: 'Photos come from Wikimedia Commons. Open a card in the gallery and tap "original and author" for credits and licenses.', resetRec: 'Clear record', rec: 'Record: {w} W · {l} L · {t} D', p1: 'Player 1', p2: 'Player 2', cpu: 'Computer', me: 'You',
    empty: 'No favorites yet. Open a card in the gallery and tap Favorite.', origin: 'Country', side: 'Side', year: 'Year', ace: 'ACE', inService: 'In service', since: '', cards: 'cards', vs: 'VS' }
};

// ---------- settings ----------
const KEY = 'steelAces.v1';
let S = { recNet: { w: 0, l: 0, t: 0 }, lang: 'zh', music: true, sfx: true, vol: 0.8, favs: [], n1: '', n2: '', myName: '', alt: false, diff: 1, len: 20, deck: 't', rec: { w: 0, l: 0, t: 0 } };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
if (['玩家一', 'Player 1'].includes(S.myName)) S.myName = ''; // build 3 saved the default as if it were typed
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
  $('#tLang').innerHTML = ICON.globe + (S.lang === 'zh' ? 'EN' : '中文');
  $('#tSet').innerHTML = ICON.gear + t('settings');
  syncToggles();
}
function syncToggles() {
  const struck = svg => svg.replace('</svg>', ICON.off + '</svg>');
  $('#tMusic').innerHTML = (S.music ? ICON.note : struck(ICON.note)) + t('musicS');
  $('#tMusic').classList.toggle('off', !S.music);
  $('#tSfx').innerHTML = (S.sfx ? ICON.spk : struck(ICON.spk)) + t('sfxS');
  $('#tSfx').classList.toggle('off', !S.sfx);
  $('#gMusic').innerHTML = S.music ? ICON.note : struck(ICON.note);
  renderRec();
  segSet('#langSeg', S.lang); segSet('#musSeg', S.music ? '1' : '0'); segSet('#sfxSeg', S.sfx ? '1' : '0');
  $('#vol').value = S.vol;
}
function renderRec() { $('#rec').innerHTML = esc(t('recAI', S.rec)) + '<br>' + esc(t('recNet', S.recNet)); }
function segSet(sel, v) { $$(sel + ' button').forEach(b => b.classList.toggle('on', b.dataset.v == v)); }
function setMusic(on) { S.music = on; SFX.setMusic(on); save(); syncToggles(); }
function setSfx(on) { S.sfx = on; SFX.setSfx(on); save(); syncToggles(); }
SFX.setMusic(S.music); SFX.setSfx(S.sfx); SFX.setVol(S.vol);

// ---------- home ----------
let FANPICK = null;
function renderHome(newPick) {
  renderRec();
  const g = loadGame();
  $('#resume').hidden = !g;
  if (g) $('#resumeSub').textContent = `${deckName(g.d)} · ${g.max ? t('roundOf', { n: Math.min(g.round, g.max), m: g.max }) : t('round', { n: g.round })} · ${g.hands[0].length} : ${g.hands[1].length}`;
  if (!FANPICK || newPick !== false) FANPICK = ORDER.slice().sort(() => Math.random() - .5).slice(0, 3).map(d => { const l = BYD[d]; return l[Math.floor(Math.random() * l.length)]; });
  fitFan();
}
// Draw the three cards at a fixed size, measure the tilted group, then scale it to fit the space left for it.
function fitFan() {
  const fan = $('#fan'), W = fan.clientWidth, H = fan.clientHeight;
  if (H < 90 || !$('#home').classList.contains('on')) { fan.innerHTML = ''; return; }
  const w = 200;
  fan.innerHTML = `<div class="fin">${FANPICK.map((c, i) => `<div class="cw" style="width:${w}px;margin-left:${-w / 2}px;transform:translateX(${(i - 1) * w * 0.62}px) rotate(${(i - 1) * 11}deg) translateY(${i === 1 ? -8 : 6}px);z-index:${i === 1 ? 2 : 1}">${cardHTML(c)}</div>`).join('')}</div>`;
  const fin = fan.firstElementChild, fr = fan.getBoundingClientRect();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  fin.querySelectorAll('.cw').forEach(el => { const r = el.getBoundingClientRect(); x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); });
  // Side cards may run past the screen edges (as in the original look); height never exceeds the space between title and buttons.
  const vw = document.documentElement.clientWidth, bw = x1 - x0, bh = y1 - y0, s = Math.min(vw * 1.22 / bw, H / bh) * 0.97;
  const ox = (x0 - fr.left), oy = (y0 - fr.top);
  fin.style.transform = `translate(${(W - bw * s) / 2 - ox * s}px,${(H - bh * s) / 2 - oy * s}px) scale(${s})`;
}
$('#resume').onclick = () => { SFX.play('click'); resumeGame(); };

// ---------- setup ----------
let MODE = 'ai', ROLE = 'host';
function openSetup(mode) {
  MODE = mode;
  $('#setupTtl').textContent = t(mode === 'ai' ? 'vsAI' : 'net');
  $('#myName').value = S.myName || '';
  $('#code').value = '';
  $('#deckPick').innerHTML = ORDER.map(d => `<button class="dk${S.deck === d ? ' on' : ''}" data-d="${d}" style="--dc:${DECKS[d].col}">${svgSil(d, '')}<b>${DECKS[d][S.lang]}</b><i>${S.lang === 'zh' ? DECKS[d].en : DECKS[d].zh} · 30 ${t('cards')}</i></button>`).join('');
  $('#diffSeg').innerHTML = [0, 1, 2].map(i => `<button data-v="${i}">${t('d' + i)}</button>`).join('');
  $('#lenSeg').innerHTML = [10, 20, 0].map(i => `<button data-v="${i}">${t('l' + i)}</button>`).join('');
  $('#ruleSeg').innerHTML = `<button data-v="0">${t('ruleW')}</button><button data-v="1">${t('ruleA')}</button>`;
  segSet('#diffSeg', S.diff); segSet('#lenSeg', S.len); segSet('#ruleSeg', S.alt ? 1 : 0); segSet('#roleSeg', ROLE);
  setupVis();
  show('setup');
}
function setupVis() {
  const net = MODE === 'net', join = net && ROLE === 'join';
  $('#roleBox').hidden = !net;
  $('#myNameBox').hidden = !net;
  $('#codeBox').hidden = !join;
  $('#deckBox').hidden = join;
  $('#ruleBox').hidden = join;
  $('#lenBox').hidden = join;
  $('#diffBox').hidden = MODE !== 'ai';
  $('#goBattle').textContent = !net ? t('start') : join ? t('join') : t('create');
  $('#myName').placeholder = join ? t('p2') : t('p1');
}
$('#deckPick').addEventListener('click', e => { const b = e.target.closest('.dk'); if (!b) return; S.deck = b.dataset.d; save(); $$('.dk').forEach(x => x.classList.toggle('on', x === b)); SFX.play(b.dataset.d); });
$('#diffSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.diff = +b.dataset.v; save(); segSet('#diffSeg', S.diff); SFX.play('click'); });
$('#lenSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.len = +b.dataset.v; save(); segSet('#lenSeg', S.len); SFX.play('click'); });
$('#ruleSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.alt = b.dataset.v === '1'; save(); segSet('#ruleSeg', S.alt ? 1 : 0); SFX.play('click'); });
$('#roleSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ROLE = b.dataset.v; segSet('#roleSeg', ROLE); setupVis(); SFX.play('click'); });
$('#code').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });

// ---------- game ----------
let G = null, aiTimer = null;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function newDeal(d, mode, names, max, alt) {
  const deck = shuffle(BYD[d].slice());
  const g = { d, mode, hands: [[], []], pot: [], chooser: 0, round: 1, max, alt: !!alt, phase: 'pick', viewer: -1, names };
  deck.forEach((c, i) => g.hands[i % 2].push(c));
  return g;
}
function enterGame() {
  show('game'); SFX.play('deal');
  $$('.pl').forEach(p => p.style.setProperty('--dc', DECKS[G.d].col));
  nextTurn();
}
function startGame() {
  if (MODE === 'net') return ROLE === 'join' ? netJoin() : netHost();
  G = newDeal(S.deck, 'ai', [t('me'), t('cpu')], S.len, S.alt);
  saveGame();
  enterGame();
}
const pack = g => ({ d: g.d, mode: g.mode, hands: g.hands.map(h => h.map(c => c.id)), pot: g.pot.map(c => c.id), chooser: g.chooser, round: g.round, max: g.max, alt: g.alt, names: g.names });
const unpack = p => ({ d: p.d, mode: p.mode, hands: p.hands.map(h => h.map(id => BYID[id])), pot: p.pot.map(id => BYID[id]), chooser: p.chooser, round: p.round, max: p.max, alt: !!p.alt, phase: 'pick', viewer: -1, names: p.names });
function validPack(p) {
  if (!p || !p.hands || !DECKS[p.d] || (p.mode !== 'ai' && p.mode !== 'net')) return false;
  const ids = [...p.hands[0], ...p.hands[1], ...p.pot];
  return ids.length === 30 && new Set(ids).size === 30 && ids.every(id => BYID[id] && id[0] === p.d);
}
const GKEY = 'steelAces.game';
function saveGame() {
  if (!G) return;
  const p = pack(G); p.diff = S.diff;
  if (G.mode === 'net') { p.me = G.me; p.code = NET.code; }
  try { localStorage.setItem(GKEY, JSON.stringify(p)); } catch (e) {}
}
function clearGame() { try { localStorage.removeItem(GKEY); } catch (e) {} }
function loadGame() {
  try { const g = JSON.parse(localStorage.getItem(GKEY) || 'null'); return validPack(g) ? g : null; } catch (e) { return null; }
}
function resumeGame() {
  const g = loadGame(); if (!g) return;
  MODE = g.mode; S.diff = g.diff ?? S.diff;
  G = unpack(g);
  if (g.mode === 'net') {
    G.me = g.me;
    enterGame();
    if (g.me === 0) { netHost(g.code); netModal(t('lost'), '', t('waitBack', { p: G.names[1] }), t('menu'), () => netHost(g.code), t('reconnect')); }
    else { netJoin(g.code); netModal(t('lost'), '', t('retrying'), t('menu'), () => netJoin(g.code), t('reconnect')); }
    return;
  }
  enterGame();
}
function over() { return !G.hands[0].length || !G.hands[1].length || (G.max && G.round > G.max); }
const humanIdx = () => G.mode === 'ai' ? 0 : G.mode === 'net' ? G.me : -1;
function nextTurn() {
  clearTimeout(aiTimer);
  $('#cmp').classList.remove('on');
  if (over()) return endGame();
  G.phase = 'pick';
  renderBoard();
  if (G.mode === 'ai' && G.chooser === 1) {
    G.phase = 'ai';
    setPrompt(t('aiThink'));
    aiTimer = setTimeout(aiChoose, 1100 + Math.random() * 600);
  }
  if (G.mode === 'net' && G.chooser !== G.me) {
    G.phase = 'wait';
    if (NET.pending) { const m = NET.pending; NET.pending = null; remotePick(m); }
  }
}
function viewIdx() { return G.mode === 'net' ? G.me : 0; }
function renderBoard(hidden) {
  const me = viewIdx();
  [0, 1].forEach(i => {
    const p = $('#pl' + i);
    p.querySelector('.nmx').textContent = G.names[i];
    p.querySelector('.cnt').textContent = G.hands[i].length;
    p.classList.toggle('turn', G.chooser === i);
  });
  $('#mid').innerHTML = `<b>${esc(G.max ? t('roundOf', { n: Math.min(G.round, G.max), m: G.max }) : t('round', { n: G.round }))}</b>${G.pot.length ? esc(t('pot', { n: G.pot.length })) : ''}`;
  const humanPick = G.chooser === humanIdx();
  const cA = G.hands[me][0];
  $('#slotA').innerHTML = hidden ? `<div class="cw">${backHTML(G.d)}</div>` : `<div class="cw">${cardHTML(cA, { pick: humanPick && G.phase === 'pick' })}</div>`;
  $('#slotB').innerHTML = `<div class="cw"><div class="flip"><div class="face">${backHTML(G.d)}</div><div class="face front"></div></div></div>`;
  let pr = '';
  if (!hidden) {
    if (G.chooser === humanIdx()) pr = t('yourPick');
    else pr = G.mode === 'ai' ? t('aiThink') : t('oppPicking', { p: G.names[G.chooser] });
  }
  setPrompt(pr);
  layout();
}
function setPrompt(s) { $('#prompt').textContent = s; }
$('#slotA').addEventListener('click', e => {
  const r = e.target.closest('.row'); if (!r || !G || G.phase !== 'pick') return;
  if (G.chooser !== humanIdx()) return;
  const k = +r.dataset.k;
  if (G.mode === 'net') netSend({ t: 'pick', k, r: G.round });
  choose(k);
});

function showPicked(k, txt) {
  setPrompt(txt);
  const row = $('#slotA .row[data-k="' + k + '"]'); if (row) row.classList.add('hl');
  SFX.play('click');
  G.phase = 'shown';
  aiTimer = setTimeout(() => choose(k), 1100);
}
function aiChoose() {
  if (!G || G.phase !== 'ai') return;
  const c = G.hands[1][0];
  const ranked = [0, 1, 2, 3, 4].sort((a, b) => c.p[b] - c.p[a]);
  let k;
  if (S.diff === 0) k = Math.floor(Math.random() * 5);
  else if (S.diff === 1) k = Math.random() < .55 ? ranked[0] : ranked[Math.floor(Math.random() * 3)];
  else k = ranked[0];
  showPicked(k, t('aiPicked', { s: statName(G.d, k) }));
}

function choose(k) {
  if (G.phase === 'reveal') return;
  G.phase = 'reveal';
  const me = viewIdx(), op = 1 - me;
  const a = G.hands[0][0], b = G.hands[1][0];
  const low = !!DECKS[G.d].stats[k][4];
  const w = a.s[k] === b.s[k] ? -1 : ((a.s[k] > b.s[k]) !== low ? 0 : 1);
  const resFor = i => w === -1 ? 'tie' : (w === i ? 'win' : 'lose');
  SFX.play('flip');
  $('#slotA .cw').innerHTML = cardHTML(G.hands[me][0], { hl: k, res: resFor(me) });
  $('#slotB .front').innerHTML = cardHTML(G.hands[op][0], { hl: k, res: resFor(op) });
  layout();
  requestAnimationFrame(() => requestAnimationFrame(() => $('#slotB .flip').classList.add('on')));
  setTimeout(() => SFX.play(DECKS[G.d].sfx), 250);
  // resolve
  const picker = G.chooser;
  const ca = G.hands[0].shift(), cb = G.hands[1].shift();
  if (w === -1) { G.pot.push(ca, cb); }
  else { const mine = w === 0 ? [ca, cb] : [cb, ca]; G.hands[w].push(...mine, ...G.pot); G.pot = []; G.chooser = w; }
  if (G.alt) G.chooser = 1 - picker;
  G.round++;
  saveGame();
  const human = humanIdx();
  setTimeout(() => {
    const ban = $('#ban');
    const lost = human >= 0 && w === 1 - human;
    ban.textContent = w === -1 ? 'DRAW' : lost ? 'LOSE' : 'WIN!';
    ban.style.color = w === -1 ? '#dfe6e8' : lost ? '#ff8a7a' : '';
    ban.classList.remove('go'); void ban.offsetWidth; ban.classList.add('go');
    if (DECKS[G.d].sfx === 't' || DECKS[G.d].sfx === 'n') { $('#arena').classList.remove('shake'); void $('#arena').offsetWidth; $('#arena').classList.add('shake'); }
    SFX.play(w === -1 ? 'tie' : lost ? 'lose' : 'win');
    [0, 1].forEach(i => { $('#pl' + i + ' .cnt').textContent = G.hands[i].length; $('#pl' + i).classList.toggle('turn', G.chooser === i); });
    $('#mid').innerHTML = `<b>${esc(G.max ? t('roundOf', { n: Math.min(G.round - 1, G.max), m: G.max }) : t('round', { n: G.round - 1 }))}</b>${G.pot.length ? esc(t('pot', { n: G.pot.length })) : ''}`;
    showCmp(a, b, k, w);
  }, 800);
}
function showCmp(a, b, k, w) {
  const [va] = fmt(a, k), [vb] = fmt(b, k);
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
  const human = humanIdx();
  const lost = human >= 0 && w === 1 - human;
  const big = w === -1 ? t('gameTie') : lost ? t('gameLose') : t('gameWin');
  if (G.mode === 'ai') { S.rec[w === -1 ? 't' : (w === 0 ? 'w' : 'l')]++; save(); }
  if (G.mode === 'net') { S.recNet[w === -1 ? 't' : lost ? 'l' : 'w']++; save(); }
  SFX.play(lost ? 'defeat' : 'victory');
  $('#endBig').textContent = big;
  $('#endBig').style.color = lost ? '#ff8a7a' : '';
  $('#endTxt').textContent = w === -1 ? t('drawTxt') : t('champ', { p: G.names[w] });
  $('#endSc').textContent = `${a} : ${b}`;
  $('#endm').classList.add('on');
}
function leaveGame() {
  clearTimeout(aiTimer); clearGame();
  if (G && G.mode === 'net') { netSend({ t: 'bye' }); setTimeout(netClose, 150); }
  ['#endm', '#quitm', '#netm'].forEach(s => $(s).classList.remove('on'));
  G = null; show('home');
}
$('#endAgain').onclick = () => {
  $('#endm').classList.remove('on');
  if (G && G.mode === 'net') {
    if (G.me === 0) netNewGame();
    else { netSend({ t: 'again' }); netModal(t('net'), '', t('waitHost'), t('leave')); }
    return;
  }
  startGame();
};
$('#endMenu').onclick = leaveGame;
$('#quit').onclick = () => $('#quitm').classList.add('on');
$('#quitNo').onclick = () => $('#quitm').classList.remove('on');
$('#quitYes').onclick = leaveGame;
$('#gMusic').onclick = () => setMusic(!S.music);

// ---------- two devices (WebRTC through PeerJS) ----------
// The host (player 1) keeps the authoritative game. Both sides apply each pick with the same rules,
// so only the deal and the picks travel; the host sends the full state on every (re)connect or when rounds disagree.
//
// Addresses: the host listens on one of three addresses, steelaces-tw-CODE-h1/h2/h3. The guest uses a random
// address and dials all three. A phone that was killed (quit Safari, powered off) cannot release its address, and
// the PeerJS server holds it for about a minute, so a returning host simply takes the next free one.
const NET = { role: 'host', peer: null, conn: null, dials: [], code: '', pending: null, last: 0, hb: null,
  loopT: null, lobbyT: null, gen: 0, lost: false, deaf: false };
const PREFIX = 'steelaces-tw-';
const hostId = (code, s) => `${PREFIX}${code}-h${s}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
function peerOpts() {
  const q = new URLSearchParams(location.search).get('peer'); // local test server, e.g. ?peer=127.0.0.1:9000
  const o = { debug: 1 };
  if (q) { const [host, port] = q.split(':'); Object.assign(o, { host, port: +port || 9000, path: '/', secure: false }); }
  return o;
}
let peerLoad = null;
function loadPeer() {
  if (window.Peer) return Promise.resolve();
  return peerLoad || (peerLoad = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'peerjs.min.js'; s.onload = res; s.onerror = () => { peerLoad = null; rej(); }; document.head.appendChild(s); }));
}
function netModal(title, code, msg, cancelLabel, retry, retryLabel) {
  $('#netTtl').textContent = title; $('#netCode').textContent = code || ''; $('#netMsg').textContent = msg || '';
  $('#netCancel').textContent = cancelLabel || t('cancel');
  $('#netRetry').hidden = !retry; $('#netRetry').onclick = retry || null;
  $('#netRetry').textContent = retryLabel || t('retry');
  $('#netm').classList.add('on');
}
const netHide = () => $('#netm').classList.remove('on');
// In a game, the dialog's left button only goes back to the menu: the battle stays saved for 繼續上一場對戰.
$('#netCancel').onclick = () => { const inGame = G && G.mode === 'net'; netTeardown(); netHide(); if (inGame) { G = null; show('home'); } };
function netSend(m) { if (NET.deaf) return; try { if (NET.conn && NET.conn.open) NET.conn.send(m); } catch (e) {} }
function dropConn(c) { try { c && c.close(); } catch (e) {} }
function netTeardown() {
  NET.gen++; clearInterval(NET.hb); clearTimeout(NET.loopT); clearTimeout(NET.lobbyT);
  NET.hb = NET.loopT = NET.lobbyT = null;
  const old = [NET.conn, ...NET.dials]; NET.conn = null; NET.dials = [];
  old.forEach(dropConn);
  try { NET.peer && NET.peer.destroy(); } catch (e) {}
  NET.peer = null; NET.pending = null; NET.lost = false;
}
const netClose = netTeardown;
function typedName() { const v = ($('#myName').value || '').trim().slice(0, 8); S.myName = v; save(); return v; }
const hostName = () => S.myName || t('p1');
const guestName = () => S.myName || t('p2');
function startHeartbeat() {
  clearInterval(NET.hb); NET.last = Date.now();
  NET.hb = setInterval(() => {
    netSend({ t: 'ping' });
    // A frozen iPhone page leaves the data channel saying "open" while nothing arrives, so go by silence, not by the flag.
    if (G && G.mode === 'net' && !NET.lost && NET.conn && Date.now() - NET.last > 7000) netLost();
  }, 2000);
}
// Try one address. Resolves 'ok' (we hold it), 'taken' (someone, or our own dead session, still holds it) or 'net'.
function claim(id, gen) {
  return new Promise(res => {
    let done = false;
    const p = new Peer(id, peerOpts());
    const end = r => { if (done) return; done = true; if (r !== 'ok' || gen !== NET.gen) { try { p.destroy(); } catch (e) {} } res(gen !== NET.gen ? 'stale' : r); };
    p.on('open', () => { if (gen !== NET.gen) return end('stale'); NET.peer = p; wireHostPeer(p); end('ok'); });
    p.on('error', e => end(e.type === 'unavailable-id' ? 'taken' : 'net'));
    setTimeout(() => end('net'), 10000);
  });
}
// Host: hold one of the room's three addresses, trying again every few seconds until one is free.
async function hostRegister(gen) {
  if (NET.registering === gen) return false;
  NET.registering = gen;
  try { return await hostRegisterLoop(gen); } finally { if (NET.registering === gen) NET.registering = null; }
}
async function hostRegisterLoop(gen) {
  for (let round = 0; gen === NET.gen; round++) {
    for (let s = 1; s <= 3 && gen === NET.gen; s++) {
      const r = await claim(hostId(NET.code, s), gen);
      if (r === 'ok') return true;
      if (r === 'stale') return false;
    }
    await sleep(4000);
  }
  return false;
}
function wireHostPeer(p) {
  p.on('connection', c => {
    c.on('open', () => {
      if (NET.peer !== p) return dropConn(c);
      if (NET.conn && NET.conn !== c) dropConn(NET.conn); // the guest came back on a new connection
      NET.conn = c; startHeartbeat();
      netSend({ t: 'hi', name: hostName() });
      if (G && G.mode === 'net') sendState();
    });
    wireData(c);
  });
  p.on('disconnected', () => { if (NET.peer === p && !p.destroyed) setTimeout(() => { if (NET.peer === p && !p.destroyed) try { p.reconnect(); } catch (e) {} }, 1500); });
  p.on('error', e => {
    if (NET.peer !== p) return;
    // Lost our address while reconnecting to the server: take a free one again.
    if (e.type === 'unavailable-id' || e.type === 'server-error') { try { p.destroy(); } catch (x) {} NET.peer = null; if (G && G.mode === 'net') hostRegister(NET.gen); }
  });
}
function wireData(c) {
  c.on('data', m => {
    if (NET.deaf) return;
    if (NET.role === 'join' && c !== NET.conn && m && (m.t === 'hi' || m.t === 'state')) adoptHost(c);
    if (c === NET.conn) onNet(m);
  });
  c.on('close', () => {
    if (c === NET.conn) { NET.conn = null; if (G && G.mode === 'net' && G.phase !== 'over') netLost(); }
  });
  c.on('error', () => {});
}
async function netHost(resumeCode) {
  try { await loadPeer(); } catch (e) { return netModal(t('net'), '', t('netFail'), t('cancel'), () => netHost(resumeCode)); }
  netTeardown(); const gen = NET.gen;
  NET.role = 'host';
  if (resumeCode) { NET.code = resumeCode; return hostRegister(gen); }
  typedName();
  netModal(t('create'), '', t('connecting'));
  for (let i = 0; i < 6 && gen === NET.gen; i++) {
    NET.code = String(1000 + Math.floor(Math.random() * 9000));
    const r = await claim(hostId(NET.code, 1), gen);
    if (r === 'ok') return netModal(t('create'), NET.code, t('waitJoin'));
    if (r === 'stale') return;
    if (r === 'net') break;
  }
  if (gen === NET.gen) netModal(t('net'), '', t('netFail'), t('cancel'), () => netHost());
}
// Guest: one random address; dial all three host addresses and keep whichever the host answers on.
async function netJoin(resumeCode) {
  const code = resumeCode || $('#code').value.trim();
  if (!/^\d{4}$/.test(code)) { $('#code').focus(); return; }
  try { await loadPeer(); } catch (e) { return netModal(t('net'), '', t('netFail'), t('cancel'), () => netJoin(resumeCode)); }
  if (!resumeCode) typedName();
  netTeardown(); const gen = NET.gen;
  NET.role = 'join'; NET.code = code;
  if (!resumeCode) {
    netModal(t('join'), code, t('connecting'));
    NET.lobbyT = setTimeout(() => { if (gen === NET.gen && !NET.conn) netModal(t('join'), code, t('noRoom'), t('cancel'), () => netJoin(code)); }, 12000);
  }
  dialLoop(gen);
}
function dialAll() {
  NET.dials.forEach(c => { if (c !== NET.conn) dropConn(c); });
  NET.dials = [];
  for (let s = 1; s <= 3; s++) {
    const c = NET.peer.connect(hostId(NET.code, s), { reliable: true, serialization: 'json' });
    NET.dials.push(c); wireData(c);
  }
}
function dialLoop(gen) {
  if (gen !== NET.gen) return;
  if (!NET.conn) {
    if (!NET.peer || NET.peer.destroyed) {
      const p = NET.peer = new Peer(peerOpts());
      p.on('open', () => { if (NET.peer === p && !NET.conn) dialAll(); });
      p.on('disconnected', () => { if (NET.peer === p && !p.destroyed) setTimeout(() => { try { p.reconnect(); } catch (e) {} }, 1500); });
      p.on('error', e => { if (NET.peer === p && ['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) { try { p.destroy(); } catch (x) {} } });
    } else if (NET.peer.open) dialAll();
  }
  clearTimeout(NET.loopT);
  NET.loopT = setTimeout(() => dialLoop(gen), 7000);
}
function adoptHost(c) {
  if (NET.conn && NET.conn !== c) dropConn(NET.conn);
  NET.conn = c; clearTimeout(NET.lobbyT);
  NET.dials.forEach(d => { if (d !== c) dropConn(d); });
  NET.dials = [c];
  startHeartbeat();
  netSend({ t: 'hello', name: G && G.mode === 'net' ? G.names[1] : guestName() });
}
function netLost() {
  if (!G || G.mode !== 'net') return;
  NET.lost = true;
  const old = NET.conn; NET.conn = null; dropConn(old); // drop the dead link even if it still says "open"
  if (G.me === 0) {
    netModal(t('lost'), '', t('waitBack', { p: G.names[1] }), t('menu'), () => netHost(NET.code), t('reconnect'));
    if (!NET.peer || NET.peer.destroyed) hostRegister(NET.gen);
    else if (NET.peer.disconnected) { try { NET.peer.reconnect(); } catch (e) {} }
  } else {
    netModal(t('lost'), '', t('retrying'), t('menu'), () => netJoin(NET.code), t('reconnect'));
    dialLoop(NET.gen);
  }
}
function netBack() { NET.lost = false; netHide(); }
function sendState() { netSend({ t: 'state', g: pack(G) }); }
function netNewGame() {
  G = newDeal(G.d, 'net', G.names, G.max, G.alt); G.me = 0;
  saveGame(); sendState(); netHide(); $('#endm').classList.remove('on'); enterGame();
}
function onNet(m) {
  if (NET.deaf) return;
  NET.last = Date.now();
  if (!m || typeof m !== 'object') return;
  if (m.t === 'ping' || m.t === 'hi') return;
  if (m.t === 'hello' && NET.role === 'host') {
    let name = String(m.name || t('p2')).slice(0, 8);
    if (!G || G.mode !== 'net') {
      if (name === hostName()) name = name.slice(0, 7) + '2';
      G = newDeal(S.deck, 'net', [hostName(), name], S.len, S.alt); G.me = 0;
      saveGame(); sendState(); netBack(); enterGame();
    } else {
      if (name !== G.names[0]) G.names[1] = name;
      sendState(); netBack();
      renderAfterSync();
    }
    return;
  }
  if (m.t === 'state' && NET.role === 'join') {
    if (!validPack(m.g)) return;
    const fresh = !G || G.mode !== 'net' || m.g.round < G.round || G.phase === 'over';
    clearTimeout(aiTimer);
    G = unpack(m.g); G.me = 1; NET.pending = null;
    saveGame(); netBack(); $('#endm').classList.remove('on');
    if (fresh || !$('#game').classList.contains('on')) enterGame(); else renderAfterSync();
    return;
  }
  if (m.t === 'pick') {
    if (!G || G.mode !== 'net') return;
    if (G.phase === 'reveal') { NET.pending = m; return; } // still looking at the last result
    remotePick(m);
    return;
  }
  if (m.t === 'sync' && G && G.me === 0) { sendState(); return; }
  if (m.t === 'again' && G && G.me === 0) { netNewGame(); return; }
  if (m.t === 'bye' && G && G.mode === 'net') {
    const who = G.names[1 - G.me];
    clearGame(); netTeardown(); G = null;
    ['#endm', '#quitm'].forEach(s => $(s).classList.remove('on'));
    netModal(t('net'), '', t('oppLeft', { p: who }), t('menu'));
  }
}
function renderAfterSync() { $('#endm').classList.remove('on'); if (over()) return endGame(); nextTurn(); }
function remotePick(m) {
  const k = +m.k;
  if (!(k >= 0 && k < 5) || m.r !== G.round || G.chooser === G.me) {
    if (G.me === 0) sendState(); else netSend({ t: 'sync' });
    return;
  }
  if (G.phase !== 'wait' && G.phase !== 'pick') { NET.pending = m; return; }
  showPicked(k, t('oppPicked', { p: G.names[G.chooser], s: statName(G.d, k) }));
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !G || G.mode !== 'net') return;
  NET.last = Date.now();
  if (G.me === 0 && (!NET.peer || NET.peer.destroyed)) { hostRegister(NET.gen); return netLost(); }
  if (NET.peer && NET.peer.disconnected && !NET.peer.destroyed) { try { NET.peer.reconnect(); } catch (e) {} }
  if (!(NET.conn && NET.conn.open)) return netLost();
  // The link may only look open after the phone was locked: ask for a sign of life and give up on it after 3 seconds.
  const probe = Date.now(); netSend({ t: 'ping' });
  setTimeout(() => { if (G && G.mode === 'net' && !NET.lost && NET.last < probe) netLost(); }, 3000);
});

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
addEventListener('resize', () => { layout(); if ($('#home').classList.contains('on')) renderHome(false); });
try { document.fonts.ready.then(() => { if ($('#home').classList.contains('on')) renderHome(false); }); } catch (e) {}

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
$('#setClose').onclick = () => { $('#setm').classList.remove('on'); renderHome(false); };
$('#resetRec').onclick = () => { S.rec = { w: 0, l: 0, t: 0 }; S.recNet = { w: 0, l: 0, t: 0 }; save(); syncToggles(); };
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
$('#code').addEventListener('keydown', e => { if (e.key === 'Enter') startGame(); });
$('#tLang').onclick = () => { S.lang = S.lang === 'zh' ? 'en' : 'zh'; save(); applyLang(); renderHome(false); SFX.play('click'); };
$('#tMusic').onclick = () => setMusic(!S.music);
$('#tSfx').onclick = () => { setSfx(!S.sfx); SFX.play('click'); };
const standalone = () => { try { return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; } catch (e) { return false; } };
$('#tSet').onclick = () => { SFX.play('click'); syncToggles(); $('#installTip').hidden = standalone(); $('#setm').classList.add('on'); };
document.addEventListener('visibilitychange', () => document.hidden ? SFX.pause() : SFX.resume());
addEventListener('pagehide', () => { if (G && G.mode === 'net') { try { NET.peer && NET.peer.destroy(); } catch (e) {} } });

applyLang();
show('home');
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
window.__SA = { NET, G: () => G, CARDS, BYD, choose: k => choose(k), drawCard, S };
}
