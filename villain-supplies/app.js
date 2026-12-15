// Villain Supplies: solo game screen (you against three computer shops).
// The rules live in engine.js and the computer shops in bots.js; this file only draws and asks.
(function () {
  'use strict';
  const E = window.VSEngine, B = window.VSBots, D = E.data, ART = window.VSArt || {};
  const { RULES } = D;
  const $ = id => document.getElementById(id);
  const VIL = Object.fromEntries(D.VILLAINS.map(v => [v.id, v]));
  const HER = Object.fromEntries(D.HEROES.map(h => [h.id, h]));
  const BOT_POOL = ['tony', 'ledger', 'glitz', 'lou', 'dossier', 'vinnie'];
  const SAVE = 'vs-save-v1', LANGKEY = 'vs-lang';

  // ---------- words ----------
  const W = {
    zh: {
      title: '反派補給站', sub: 'Villain Supplies', tag: '地下補給目錄 · 1966 秋季號',
      newGame: '開新店', cont: '繼續上次的店', how: '怎麼玩', langBtn: 'English',
      you: '你的店', gold: '金', fame: '名聲', round: '第 {n} 回合',
      phase: { draft: '批貨', auction: '黑市拍賣', window: '櫥窗', outfit: '配裝', showdown: '對決', monologue: '反派獨白', payday: '結帳', upgrade: '升級', end: '結算' },
      slot: { lair: '基地', weapon: '武器', gadget: '道具', henchmen: '嘍囉', swagger: '氣場' },
      style: { tech: '科技', brute: '蠻力', glam: '華麗', doom: '末日' },
      M: '威脅', G: '防禦', R: '魅力', budget: '預算', hp: '體力', strike: '出手', escape: '脫逃',
      weak: '怕', resist: '抗', legend: '傳奇', villain: 'VIP 客戶', superV: '超級反派', hero: '本週英雄', item: '貨品',
      none: '沒有', regular: '老主顧',
      draftH: '批貨：五張挑一張', draftHint: '第 {p}/4 輪。挑完的牌往左傳，你會收到下家剩下的牌。',
      stock: '你的庫存', take: '就這張',
      aucH: '黑市拍賣', aucHint: '暗標，四家同時亮牌。出最高的人付錢拿走；同價時名聲較低的贏，再平手就流標。出 0 等於不標。',
      aucTwo: '有兩件，先點你想要哪一件。', bid: '出價 {n} 金', yourGold: '你有 {n} 金',
      winOther: '{who} 出 {n} 金標走了', winYou: '你出 {n} 金標到了！', noWin: '沒人標到，這件留到下回合。',
      lastRound: '最後一回合拍賣來的東西只能當場賣掉。',
      winH: '擺櫥窗', winHint: '先看城裡有哪些反派。新來的反派會挑跟自己同風格的櫥窗，沒有才看哪家櫥窗最貴。被櫥窗吸引進門的反派，如果你沒把櫥窗那件賣給他，他會殺價 2 金。',
      inTown: '城裡的新反派', regulars: '回頭客', leaveEmpty: '不擺', show: '擺這件',
      regularHint: '你的老主顧 {v} 會回來。擺一件夠貴的，免得被別家搶走。',
      roped: '天鵝絨圍繩擋住了挖角，你的櫥窗擺什麼都行。',
      winRevealH: '誰進了誰的店', poached: '{to} 把 {v} 從 {from} 挖走了！',
      outH: '幫 {v} 配裝', outHint: '每個欄位最多一件，傳奇品可以補任何空欄。總價不能超過預算。',
      cost: '花費', menaceVs: '對英雄的威脅', guardVs: '防禦 vs 出手', pauses: '魅力（戲劇性停頓）', pay: '收入',
      guardOk: '英雄打不倒他', guardBad: '英雄還站著的話，他出手後會被打進監獄',
      bait: '沒賣櫥窗那件，殺價 −2', styleBonus: '同風格加價', sell: '賣給他', overBudget: '超出預算了',
      weakNote: '英雄怕{s}，+2', resistNote: '英雄抗{s}，−1',
      sdH: '對決：{h}', sdStart: '{h} 登場，體力 {n}。', attack: '{v}（{who}）出手，造成 {d} 點傷害。',
      strikeBack: '{h} 反擊：{v} 被打倒，送進監獄！', holds: '{v} 擋住了反擊。',
      captured: '{v} 抓到了 {h}！', late: '{v} 來晚了，在背景陰森地站著（名聲 +{n}）。',
      freeH: '{h} 全身而退，這回合沒人抓到。', next: '繼續', skip: '跳過',
      monoH: '反派獨白', monoHint: '每多講一句，名聲加更多，但英雄也更可能逃走。擲到 {k} 以下英雄就逃走，6 一定安全。',
      speak: '再講一句', stop: '「帶走！」', reroll: '戲劇性停頓，重擲', line: '第 {n} 句', gained: '目前獨白名聲 +{n}',
      pauseLeft: '還有 {n} 次戲劇性停頓', escaped: '英雄逃走了！', safe: '安全！',
      escapeNow: '骰到 {r}，英雄要逃了！', banked: '收工。抓到英雄 +4，獨白 +{n}。', fled: '英雄逃走，抓捕和獨白名聲都沒了。',
      botMono: '{v}（{who}）開始獨白', payH: '結帳', fate: { cap: '抓到英雄', esc: '英雄逃走', def: '進監獄', late: '來晚了', ok: '全身而退' },
      fameRound: '名聲', goldRound: '金幣', villainCol: '反派', shopCol: '店', haggled: '被殺價',
      upgH: '升級你的店', upgHint: '每種升級每家店只能買一次。', fenceH: '銷贓：賣回一件（價錢 −1）', fenceNone: '不賣',
      upg: { neon: '櫥窗平手時你贏', rope: '別家挖不走你的老主顧', back: '庫存上限 8 → 11', fence: '每回合可以賣回一件庫存' },
      nextRound: '下一回合', finish: '結算', stockOver: '庫存超過上限，最便宜的會退回貨源。',
      endH: '最終結算', score: '總分', scoreHint: '名聲 + 每 7 金換 1 分 + 超級反派老主顧 3 分', winner: '{who} 贏了！', youWin: '你贏了！',
      again: '再開一家店', home: '回主選單', quit: '要離開嗎？店會存起來，下次可以繼續。', leave: '離開', stay: '繼續玩',
      newRound: '第 {n} 回合', heroArrives: '本週的英雄是 {h}', go: '開始批貨',
      lines: ['「哎呀呀，看看是誰終於大駕光臨了。」', '「坐得舒服嗎？好日子不長囉。」', '「在你走之前，容我說明一下我的天才計畫。」', '「其實你跟我，沒有那麼不一樣。」', '「加入我吧，我們一起統治這座城市！」'],
    },
    en: {
      title: 'Villain Supplies', sub: '反派補給站', tag: 'UNDERGROUND SUPPLY CATALOG · FALL 1966',
      newGame: 'Open a new shop', cont: 'Continue your shop', how: 'How to play', langBtn: '中文',
      you: 'Your shop', gold: 'Gold', fame: 'Fame', round: 'Round {n}',
      phase: { draft: 'Wholesale', auction: 'Black Market Auction', window: 'Shop Window', outfit: 'Outfit', showdown: 'Showdown', monologue: 'Monologue', payday: 'Payday', upgrade: 'Upgrades', end: 'Final count' },
      slot: { lair: 'Lair', weapon: 'Weapon', gadget: 'Gadget', henchmen: 'Henchmen', swagger: 'Swagger' },
      style: { tech: 'Tech', brute: 'Brute', glam: 'Glam', doom: 'Doom' },
      M: 'Menace', G: 'Guard', R: 'Rizz', budget: 'Budget', hp: 'HP', strike: 'Strike', escape: 'Escape',
      weak: 'Weak to', resist: 'Resists', legend: 'Legendary', villain: 'VIP client', superV: 'Supervillain', hero: 'Hero of the week', item: 'Item',
      none: 'none', regular: 'Regular',
      draftH: 'Wholesale: keep one of five', draftHint: 'Pick {p} of 4. The rest passes left, and you get your neighbour\'s leftovers.',
      stock: 'Your stock', take: 'Take this one',
      aucH: 'Black Market Auction', aucHint: 'Sealed bids, all shown at once. The top bid pays and takes it. On a tie, the shop with less fame wins; still tied, nobody does. Bid 0 to pass.',
      aucTwo: 'Two are up. Tap the one you want first.', bid: 'Bid {n} gold', yourGold: 'You have {n} gold',
      winOther: '{who} took it for {n} gold', winYou: 'You won it for {n} gold!', noWin: 'Nobody won. It stays up next round.',
      lastRound: 'Anything bought in the last round can only be sold this round.',
      winH: 'Dress your window', winHint: 'Check who\'s in town first. A new villain picks a window in their own style, and only then the priciest window. A villain lured by your window haggles 2 gold off if you don\'t sell them that item.',
      inTown: 'New villains in town', regulars: 'Regulars', leaveEmpty: 'Leave it empty', show: 'Show this',
      regularHint: 'Your Regular, {v}, is coming back. Show something pricey so no rival can poach them.',
      roped: 'Your Velvet Rope stops poachers, so show whatever you like.',
      winRevealH: 'Who walked into which shop', poached: '{to} poached {v} from {from}!',
      outH: 'Outfit {v}', outHint: 'One item per slot; a legendary fills any free slot. The total can\'t go over the budget.',
      cost: 'Cost', menaceVs: 'Menace vs the hero', guardVs: 'Guard vs Strike', pauses: 'Rizz (Dramatic Pauses)', pay: 'Income',
      guardOk: 'The hero can\'t knock them down', guardBad: 'If the hero is still standing after they attack, they go to Prison',
      bait: 'Window item not sold: haggles −2', styleBonus: 'Style bonus', sell: 'Sell', overBudget: 'Over budget',
      weakNote: 'hero is weak to {s}, +2', resistNote: 'hero resists {s}, −1',
      sdH: 'Showdown: {h}', sdStart: '{h} arrives with {n} HP.', attack: '{v} ({who}) attacks for {d} damage.',
      strikeBack: '{h} strikes back: {v} is defeated and goes to Prison!', holds: '{v} shrugs off the strike.',
      captured: '{v} captures {h}!', late: '{v} arrives too late and looms menacingly in the background (fame +{n}).',
      freeH: '{h} gets away. Nobody captured them this round.', next: 'Next', skip: 'Skip',
      monoH: 'The Monologue', monoHint: 'Each line pays more fame, but the hero gets likelier to escape. A roll of {k} or less frees the hero; a 6 is always safe.',
      speak: 'One more line', stop: '"Take them away!"', reroll: 'Dramatic Pause: reroll', line: 'Line {n}', gained: 'Monologue fame so far +{n}',
      pauseLeft: '{n} Dramatic Pauses left', escaped: 'The hero escaped!', safe: 'Safe!',
      escapeNow: 'Rolled {r}. The hero is breaking free!', banked: 'Banked. Capture +4, monologue +{n}.', fled: 'The hero escaped: no capture or monologue fame.',
      botMono: '{v} ({who}) begins to monologue', payH: 'Payday', fate: { cap: 'captured', esc: 'hero escaped', def: 'to Prison', late: 'too late', ok: 'walked away' },
      fameRound: 'Fame', goldRound: 'Gold', villainCol: 'Villain', shopCol: 'Shop', haggled: 'haggled',
      upgH: 'Upgrade your shop', upgHint: 'Each upgrade can be bought once per shop.', fenceH: 'Fence: sell one back (price −1)', fenceNone: 'Keep everything',
      upg: { neon: 'You win window ties', rope: 'Rivals can\'t poach your Regular', back: 'Stock limit 8 → 11', fence: 'Sell one stock item back each round' },
      nextRound: 'Next round', finish: 'Final count', stockOver: 'Over your stock limit: the cheapest items go back to the supplier.',
      endH: 'The final count', score: 'Score', scoreHint: 'Fame + 1 per 7 gold + 3 for a Supervillain Regular', winner: '{who} wins!', youWin: 'You win!',
      again: 'Open another shop', home: 'Main menu', quit: 'Leave? Your shop is saved, and you can carry on later.', leave: 'Leave', stay: 'Keep playing',
      newRound: 'Round {n}', heroArrives: 'This week\'s hero is {h}', go: 'Start the wholesale',
      lines: ['"Well, well, well. Look who finally dropped in."', '"Comfortable? You won\'t be for long."', '"Before you go, allow me to explain my brilliant plan."', '"We\'re not so different, you and I."', '"Join me, and together we will rule this city!"'],
    },
  };
  let lang = localStorage.getItem(LANGKEY) || 'zh';
  const other = () => (lang === 'zh' ? 'en' : 'zh');
  const t = (k, vars, L) => {
    let s = k.split('.').reduce((o, p) => o && o[p], W[L || lang]);
    if (s == null) return k;
    if (vars) for (const [a, b] of Object.entries(vars)) s = s.split('{' + a + '}').join(b);
    return s;
  };
  const nm = (o, L) => o[L || lang];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- game holder ----------
  let G = null; // { state, bots: [null, 'tony', ...], logAt, roundFame, roundGold, reveals: [], sel... }
  const ui = { sel: null, sel2: null, bid: 0, outfit: [], buy: [], fence: null, reveal: null, timer: null };

  function shopName(s, L) {
    if (s === 0) return t('you', null, L);
    return B.PERSONALITIES[G.bots[s]][L || lang];
  }
  function shortName(s) {
    if (s === 0) return t('you');
    const n = B.PERSONALITIES[G.bots[s]][lang];
    return lang === 'zh' ? n : n.replace(/'s .*/, '');
  }
  function save() { try { localStorage.setItem(SAVE, JSON.stringify(G)); } catch (e) { /* storage full or private */ } }
  function load() { try { const g = JSON.parse(localStorage.getItem(SAVE)); if (g && g.state && g.state.v === 1 && g.state.phase !== 'end') return g; } catch (e) { /* bad save */ } return null; }

  function newGame() {
    const pool = BOT_POOL.slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const bots = [null, ...pool.slice(0, 3)];
    const state = E.newGame({ seed: (Math.random() * 4294967295) >>> 0, names: ['you', ...bots.slice(1)] });
    G = { state, bots, logAt: 0, startFame: state.seats.map(s => s.fame), startGold: state.seats.map(s => s.gold), queue: [] };
    G.queue.push({ k: 'round' });
    G.logAt = state.log.length;
    runBots(); save(); show('game'); render();
  }

  // Let the computer shops answer every request that is theirs; stop when only you are left.
  function runBots() {
    const st = G.state;
    for (let guard = 0; guard < 500 && st.phase !== 'end'; guard++) {
      const reqs = E.requests(st);
      const bot = reqs.find(r => r.seat !== 0);
      if (!bot) break;
      E.submit(st, bot.seat, B.decide(st, bot, G.bots[bot.seat]));
    }
  }

  // After you choose: record it, let the bots finish, and queue what happened for you to watch.
  function choose(choice) {
    const st = G.state;
    const before = { round: st.round, phase: st.phase };
    E.submit(st, 0, choice);
    runBots();
    const fresh = st.log.slice(G.logAt); G.logAt = st.log.length;
    for (const e of fresh) {
      if (e.t === 'auction') G.queue.push({ k: 'auction', e });
      else if (e.t === 'window') G.queue.push({ k: 'window', e, poaches: fresh.filter(p => p.t === 'poach') });
      else if (e.t === 'showdown') G.queue.push({ k: 'showdown', e });
      else if (e.t === 'monologue' && !(before.phase === 'monologue' && e.seat === 0)) G.queue.push({ k: 'mono', e });
      else if (e.t === 'monologue') G.queue.push({ k: 'monoDone', e });
      else if (e.t === 'payday') G.queue.push({ k: 'payday', e, served: st.log.filter(x => x.t === 'window' && x.round === e.round).pop().served, mono: st.log.filter(x => x.t === 'monologue' && x.round === e.round).pop() || null, sd: st.log.filter(x => x.t === 'showdown' && x.round === e.round).pop(), fame: st.seats.map((s, i) => s.fame - G.startFame[i]), gold: st.seats.map((s, i) => s.gold - G.startGold[i]) });
      else if (e.t === 'round') { G.queue.push({ k: 'final', round: e.round - 1 }); G.queue.push({ k: 'round' }); G.startFame = st.seats.map(s => s.fame); G.startGold = st.seats.map(s => s.gold); }
    }
    // the 'final' marker is only a reset point for the round's fame; drop it
    G.queue = G.queue.filter(q => q.k !== 'final');
    if (st.phase === 'end') G.queue.push({ k: 'end' });
    // upgrades spend gold; the payday screen already captured this round's income
    ui.sel = null; ui.sel2 = null; ui.outfit = []; ui.buy = []; ui.fence = null;
    save(); render();
  }

  // ---------- cards ----------
  function itemCard(uid, opts) {
    opts = opts || {};
    const st = G.state, c = E.card(st, uid), leg = E.isLegend(st, uid);
    const head = leg ? t('legend') : t('slot.' + c.slot);
    return cardHTML({ kind: leg ? 'legend' : 'item', id: c.id, head, head2: t('style.' + c.style), name: nm(c), style: c.style, price: c.price, stats: [['M', c.m], ['G', c.g], ['R', c.r]], uid, cls: opts.cls, peek: peekItem(c, leg) });
  }
  function villainCard(v, opts) {
    opts = opts || {};
    const d = VIL[v.id], s = E.villainStats(v);
    return cardHTML({ kind: 'villain', id: v.id, head: v.super ? t('superV') : (opts.head || t('villain')), head2: t('style.' + d.style), name: nm(d), style: d.style, price: null, stats: [['M', s.m], ['G', s.g], ['R', s.r], ['budget', s.budget + 'G']], cls: opts.cls, vid: v.id, sup: v.super ? 1 : 0, peek: nm(d, other()) + '<small>' + t('style.' + d.style, null, other()) + '</small>' });
  }
  function peekItem(c, leg) { return esc(nm(c, other())) + '<small>' + (leg ? t('legend', null, other()) : t('slot.' + c.slot, null, other())) + ' · ' + t('style.' + c.style, null, other()) + '</small>'; }
  function statLabel(k) { return lang === 'zh' ? t(k).slice(0, 1) : { M: 'M', G: 'G', R: 'R', budget: '$' }[k]; }
  function cardHTML(o) {
    const art = ART[o.id];
    const pn = art
      ? `<div class="pn art-${o.kind === 'legend' ? 'item' : o.kind}"><svg viewBox="0 0 280 200" aria-hidden="true">${art}</svg></div>`
      : `<div class="pn s-${o.style}"><div class="glyph">${esc(o.head2)}</div></div>`;
    const stats = o.stats.map(([k, v]) => `<span>${statLabel(k)}<b>${v}</b></span>`).join('');
    const data = (o.uid ? ` data-uid="${o.uid}"` : '') + (o.vid ? ` data-vid="${o.vid}" data-sup="${o.sup}"` : '');
    return `<div class="card ${o.kind} ${o.cls || ''}" data-lang="${lang}" data-wintag="${t('phase.window')}"${data} data-peek="${esc(o.peek)}"><div class="hd"><span>${esc(o.head)}</span><span>${esc(o.head2)}</span></div>${pn}${o.price != null ? `<div class="price">${o.price}</div>` : ''}<div class="nm">${esc(o.name)}</div><div class="st">${stats}</div></div>`;
  }

  // the full-size card, one language at a time
  function bigCard(kind, d, extra) {
    const art = ART[d.id] || (kind === 'hero' ? ART._stage : null);
    const pnCls = kind === 'hero' ? 'art-hero' : kind === 'villain' ? 'art-villain' : 'art-item';
    const pn = art ? `<div class="pn ${pnCls}" style="${kind === 'villain' ? 'background:#f4ecd8 radial-gradient(rgba(224,165,38,.7) 2px,transparent 2.2px) 0 0/9px 9px' : kind === 'hero' ? 'background:#14110f' : 'background:#f9e7b8 radial-gradient(rgba(42,140,130,.55) 1.9px,transparent 2.1px) 0 0/9px 9px'}"><svg viewBox="0 0 280 200">${art}</svg></div>`
      : `<div class="pn" style="background:${{ tech: '#2a8c82', brute: '#d9533b', glam: '#e0a526', doom: '#2b2622' }[d.style || 'doom']}"><div class="glyph">${esc(t('style.' + (d.style || 'doom')))}</div></div>`;
    const accent = kind === 'hero' ? '#d9533b' : { tech: '#2a8c82', brute: '#d9533b', glam: '#e0a526', doom: '#d9533b' }[d.style];
    return `<div class="bigcard ${kind}" data-lang="${lang}"><div class="hd"><span>${esc(extra.head)}</span><span>${esc(extra.head2)}</span></div>${pn}<div class="nm" style="text-shadow:.9cqi .6cqi 0 ${accent}">${esc(nm(d))}</div><div class="sub">${extra.sub || ''}</div><div class="ft">${extra.foot.map(([k, v]) => `<div>${esc(k)}<b>${v}</b></div>`).join('')}</div></div>`;
  }
  function heroBig(h) {
    return bigCard('hero', h, { head: t('hero'), head2: t('round', { n: G.state.heroes.indexOf(h.id) + 1 }),
      sub: `${t('weak')} <b>${t('style.' + h.weak)}</b> · ${t('resist')} <b>${t('style.' + h.resist)}</b>`,
      foot: [[t('hp'), h.hp], [t('strike'), h.strike], [t('escape'), h.escape]] });
  }
  function openModal(html) { const m = $('modal'); m.innerHTML = html; m.hidden = false; }
  $('modal').addEventListener('click', () => { $('modal').hidden = true; });

  // long press anywhere on a card shows its name in the other language
  let pressT = null, peekEl = null, px = 0, py = 0;
  document.addEventListener('pointerdown', e => {
    const c = e.target.closest('[data-peek]'); if (!c) return;
    const x = e.clientX, y = e.clientY; px = x; py = y;
    pressT = setTimeout(() => {
      peekEl = document.createElement('div'); peekEl.className = 'peek'; peekEl.innerHTML = c.dataset.peek;
      document.body.appendChild(peekEl);
      const r = peekEl.getBoundingClientRect();
      peekEl.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, x - r.width / 2)) + 'px';
      peekEl.style.top = Math.max(8, y - r.height - 24) + 'px';
      c.dataset.peeked = '1';
    }, 420);
  });
  const endPress = () => { clearTimeout(pressT); if (peekEl) { peekEl.remove(); peekEl = null; } };
  ['pointerup', 'pointercancel', 'scroll'].forEach(ev => document.addEventListener(ev, endPress, true));
  document.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - px, e.clientY - py) > 12) endPress(); }, true);
  document.addEventListener('contextmenu', e => { if (e.target.closest('[data-peek]')) e.preventDefault(); });
  // a press that showed the peek doesn't also count as a tap
  document.addEventListener('click', e => { const c = e.target.closest('[data-peeked]'); if (c) { delete c.dataset.peeked; e.stopPropagation(); e.preventDefault(); } }, true);

  // ---------- frame ----------
  function show(which) { ['home', 'game', 'how'].forEach(id => { $(id).hidden = id !== which; }); }
  function renderTop() {
    const st = G.state, me = st.seats[0];
    const q = G.queue[0];
    const ph = q ? { round: 'draft', auction: 'auction', window: 'window', showdown: 'showdown', mono: 'monologue', monoDone: 'monologue', payday: 'payday', end: 'end' }[q.k] : st.phase;
    const rn = Math.min(st.round, RULES.rounds);
    $('g-ph').textContent = (lang === 'zh' ? t('round', { n: rn }) + ' / ' + RULES.rounds : 'R' + rn + '/' + RULES.rounds) + ' · ' + t('phase.' + ph);
    // during a replay, show the numbers as they were before this step
    const gold = q && q.k !== 'end' && G.shownGold != null ? G.shownGold : me.gold;
    const fame = q && q.k !== 'end' && G.shownFame != null ? G.shownFame : me.fame;
    $('g-me').innerHTML = `${t('gold')} <b>${gold}</b> · ${t('fame')} <b>${fame}</b>`;
    $('b-lang2').textContent = lang === 'zh' ? 'EN' : '中';
    const h = E.hero(st);
    $('g-hero').innerHTML = `<div class="thumb"><svg viewBox="0 0 280 200">${ART[h.id] || ART._stage}</svg></div><div><div class="hn" data-peek="${esc(nm(h, other()))}">${esc(nm(h))}</div><div class="hs">${t('hp')} ${h.hp} · ${t('strike')} ${h.strike} · ${t('escape')} ${h.escape} · ${t('weak')}${lang === 'en' ? ' ' : ''}${t('style.' + h.weak)} · ${t('resist')}${lang === 'en' ? ' ' : ''}${t('style.' + h.resist)}</div></div>`;
    $('g-rivals').innerHTML = [1, 2, 3].map(s => {
      const seat = st.seats[s], reg = seat.regular;
      return `<div class="rival"><div class="rn">${esc(shortName(s))}</div><div class="rr">${t('fame')} <b>${seat.fame}</b> · ${t('gold')} <b>${seat.gold}</b></div><div class="rr">${reg ? (reg.super ? '★ ' : '') + esc(nm(VIL[reg.id])) : '—'}</div></div>`;
    }).join('');
  }
  function foot(html) { $('g-foot').innerHTML = html; }
  // redraws keep the scroll position; render() scrolls to the top for each new step
  function main(html) { const m = $('g-main'), y = m.scrollTop; m.innerHTML = html; m.scrollTop = y; }

  function render() {
    if (!G) return;
    clearInterval(ui.timer);
    const st = G.state;
    if (!G.queue.length) { G.shownGold = null; G.shownFame = null; }
    renderTop();
    const q = G.queue[0];
    $('g-main').scrollTop = 0;
    if (q) return renderReveal(q);
    const req = E.requests(st).find(r => r.seat === 0);
    if (!req) return;
    G.shownGold = st.seats[0].gold; G.shownFame = st.seats[0].fame;
    ({ draft: viewDraft, bid: viewBid, window: viewWindow, outfit: viewOutfit, speak: viewMono, reroll: viewMono, upgrade: viewUpgrade })[req.type](req);
  }
  function nextReveal() { G.queue.shift(); save(); render(); }

  // ---------- your choices ----------
  function stockRow(cls) {
    const s = G.state.seats[0];
    return `<h3>${t('stock')} (${s.stock.length}/${E.stockLimit(s)})</h3><div class="grid">${s.stock.map(u => itemCard(u, { cls })).join('') || `<p class="hint">${t('none')}</p>`}</div>`;
  }

  function viewDraft(req) {
    main(`<h2>${t('draftH')}</h2><p class="hint">${t('draftHint', { p: req.pick })}</p><div class="grid">${req.hand.map(u => itemCard(u, { cls: ui.sel === u ? 'sel' : '' })).join('')}</div>${stockRow('dim')}`);
    tapCards(req.hand, u => { ui.sel = u; viewDraft(req); });
    foot(`<button class="btn go" id="act" ${ui.sel ? '' : 'disabled'}>${t('take')}</button>`);
    $('act').onclick = () => choose({ pick: ui.sel });
  }
  function tapCards(uids, fn) {
    $('g-main').querySelectorAll('.card[data-uid]').forEach(el => { if (uids.includes(el.dataset.uid)) el.onclick = () => fn(el.dataset.uid); });
  }

  function viewBid(req) {
    const st = G.state;
    if (ui.sel2 == null || !req.lot.includes(ui.sel2)) ui.sel2 = req.lot[0];
    ui.bid = Math.min(ui.bid, req.max);
    main(`<h2>${t('aucH')}</h2><p class="hint">${t('aucHint')}${st.round >= RULES.rounds ? ' ' + t('lastRound') : ''}</p>${req.lot.length > 1 ? `<p class="hint"><b>${t('aucTwo')}</b></p>` : ''}<div class="grid big">${req.lot.map(u => itemCard(u, { cls: req.lot.length > 1 && ui.sel2 === u ? 'sel' : '' })).join('')}</div>
      <div class="panel"><div class="hint" style="text-align:center">${t('yourGold', { n: req.max })}</div><div class="stepper"><button class="btn" id="m">−</button><div class="val">${ui.bid}</div><button class="btn" id="p">+</button></div></div>${stockRow('dim')}`);
    tapCards(req.lot, u => { ui.sel2 = u; viewBid(req); });
    $('m').onclick = () => { ui.bid = Math.max(0, ui.bid - 1); viewBid(req); };
    $('p').onclick = () => { ui.bid = Math.min(req.max, ui.bid + 1); viewBid(req); };
    foot(`<button class="btn go" id="act">${t('bid', { n: ui.bid })}</button>`);
    $('act').onclick = () => { const b = ui.bid; ui.bid = 0; choose({ bid: b, take: ui.sel2 }); };
  }

  function viewWindow(req) {
    const st = G.state, me = st.seats[0];
    const regs = st.seats.map((s, i) => (s.regular ? { s: i, v: s.regular } : null)).filter(Boolean);
    let tip = '';
    if (me.regular) tip = me.upgrades.rope ? t('roped') : t('regularHint', { v: nm(VIL[me.regular.id]) });
    main(`<h2>${t('winH')}</h2><p class="hint">${t('winHint')}</p>${tip ? `<p class="hint"><b>${tip}</b></p>` : ''}
      <h3>${t('inTown')}</h3><div class="grid">${req.town.map(id => villainCard({ id, super: false })).join('') || `<p class="hint">${t('none')}</p>`}</div>
      ${regs.length ? `<h3>${t('regulars')}</h3><div class="grid">${regs.map(r => villainCard(r.v, { head: shortName(r.s) })).join('')}</div>` : ''}
      <h3>${t('stock')}</h3><div class="grid">${req.stock.map(u => itemCard(u, { cls: ui.sel === u ? 'sel' : '' })).join('')}</div>`);
    tapCards(req.stock, u => { ui.sel = ui.sel === u ? null : u; viewWindow(req); });
    foot(`<button class="btn" id="none">${t('leaveEmpty')}</button><button class="btn go" id="act" ${ui.sel ? '' : 'disabled'}>${t('show')}</button>`);
    $('none').onclick = () => choose({ item: null });
    $('act').onclick = () => choose({ item: ui.sel });
  }

  function outfitStats(req, items) {
    const st = G.state, v = req.villain, vs = E.villainStats(v), h = E.hero(st);
    let m = vs.m, g = vs.g, r = vs.r, cost = 0, pay = 0, bonus = 0;
    for (const u of items) { const c = E.card(st, u); m += c.m; g += c.g; r += c.r; cost += c.price; pay += c.price; if (c.style === vs.style) { pay += RULES.styleBonus; bonus += RULES.styleBonus; } }
    const win = st.windows[0];
    const bait = !v.regular && win != null && !items.includes(win);
    if (bait) pay = Math.max(0, pay - RULES.baitSwitch);
    return { m: E.menaceVs(h, vs.style, m), base: m, g, r, cost, pay, bonus, bait, budget: vs.budget, style: vs.style, h };
  }
  function viewOutfit(req) {
    const st = G.state, v = req.villain, d = VIL[v.id];
    const s = outfitStats(req, ui.outfit), h = s.h;
    const note = s.style === h.weak ? ' (' + t('weakNote', { s: t('style.' + h.weak) }) + ')' : s.style === h.resist ? ' (' + t('resistNote', { s: t('style.' + h.resist) }) + ')' : '';
    const over = s.cost > s.budget;
    const win = st.windows[0];
    main(`<h2>${t('outH', { v: nm(d) })}</h2><p class="hint">${t('outHint')}</p>
      <div style="display:flex;gap:10px;align-items:flex-start"><div style="width:120px;flex:none">${villainCard(v, { head: v.regular ? t('regular') : t('villain') })}</div>
      <div class="panel" style="flex:1;margin:0"><div class="kv">
        <span>${t('cost')}</span><b class="${over ? 'warn' : ''}">${s.cost} / ${s.budget}</b>
        <span>${t('menaceVs')}</span><b>${s.m}${note}</b>
        <span>${t('guardVs')}</span><b class="${s.g >= h.strike ? 'ok' : 'warn'}">${s.g} vs ${h.strike}</b>
        <span>${t('pauses')}</span><b>${s.r}</b>
        <span>${t('pay')}</span><b>${s.pay}${s.bonus ? ` <small>(${t('styleBonus')} +${s.bonus})</small>` : ''}</b>
      </div><p class="hint" style="margin:6px 0 0">${s.g >= h.strike ? t('guardOk') : t('guardBad')}${s.bait ? `<br><span class="warn">${t('bait')}</span>` : ''}</p></div></div>
      <h3>${t('stock')}</h3><div class="grid">${req.stock.map(u => itemCard(u, { cls: (ui.outfit.includes(u) ? 'sel' : '') + (u === win && !v.regular ? ' win' : '') })).join('')}</div>`);
    tapCards(req.stock, u => {
      if (ui.outfit.includes(u)) ui.outfit = ui.outfit.filter(x => x !== u);
      else {
        // a second item for a slot replaces the first
        if (!E.isLegend(st, u)) { const sl = E.card(st, u).slot; ui.outfit = ui.outfit.filter(x => E.isLegend(st, x) || E.card(st, x).slot !== sl); }
        ui.outfit.push(u);
        if (E.outfitError(st, 0, ui.outfit) && /slots/.test(E.outfitError(st, 0, ui.outfit))) ui.outfit = ui.outfit.filter(x => x !== u);
      }
      viewOutfit(req);
    });
    const err = E.outfitError(st, 0, ui.outfit);
    foot(`<div class="note">${err ? t('overBudget') : ''}</div><button class="btn go" id="act" ${err ? 'disabled' : ''}>${t('sell')}</button>`);
    $('act').onclick = () => choose({ items: ui.outfit.slice() });
  }

  function viewMono(req) {
    const st = G.state, m = st.mono, h = E.hero(st), v = VIL[st.served[0].id];
    const last = m.rolls[m.rolls.length - 1];
    let rollHTML = '';
    if (last != null) {
      const bad = req.type === 'reroll';
      rollHTML = `<p style="text-align:center"><span class="die roll ${bad ? 'bad' : 'good'}">${last}</span></p><p style="text-align:center" class="${bad ? 'warn' : 'ok'}">${bad ? t('escapeNow', { r: last }) : t('safe')}</p>`;
    }
    const lineNo = req.type === 'speak' ? m.line + 1 : m.line;
    const said = W[lang].lines.slice(0, req.type === 'reroll' ? m.line - 1 : m.line).map((l, i) => `<li>${t('line', { n: i + 1 })}: ${esc(l)} <b>+${RULES.lineFame[i]}</b></li>`).join('');
    main(`<h2>${t('monoH')}</h2><div class="panel dark"><div class="hn" style="font:900 17px var(--zh)">${esc(nm(v))} → ${esc(nm(h))}</div>
      <ul class="log">${said}</ul>${rollHTML}
      <p class="hint" style="color:#d8ccb4">${t('monoHint', { k: req.escapeAt })}</p>
      <div class="kv"><span>${t('line', { n: lineNo })}</span><b>+${RULES.lineFame[lineNo - 1]}</b><span>${t('gained', { n: m.gained })}</span><b></b><span>${t('pauseLeft', { n: m.pauses })}</span><b></b></div></div>`);
    if (req.type === 'speak') {
      foot(`<button class="btn" id="stop">${t('stop')}</button><button class="btn go" id="go">${t('speak')}</button>`);
      $('go').onclick = () => choose({ act: 'speak' });
    } else {
      foot(`<button class="btn" id="stop">${t('stop')}</button><button class="btn alt" id="go">${t('reroll')}</button>`);
      $('go').onclick = () => choose({ act: 'reroll' });
    }
    $('stop').onclick = () => choose({ act: 'stop' });
  }

  function viewUpgrade(req) {
    const st = G.state, me = st.seats[0];
    let gold = me.gold - ui.buy.reduce((a, k) => a + D.UPGRADES[k].cost, 0);
    const rows = Object.entries(D.UPGRADES).map(([k, u]) => {
      const owned = !!me.upgrades[k], on = ui.buy.includes(k);
      const can = owned || on || gold >= u.cost;
      return `<div class="upg" data-k="${k}" style="opacity:${can ? 1 : .45}"><div class="chk ${owned || on ? 'on' : ''}">${owned || on ? '✓' : ''}</div><div class="what"><b>${esc(nm(u))}</b> · ${u.cost} ${t('gold')}<small>${t('upg.' + k)}</small></div></div>`;
    }).join('');
    const hasFence = me.upgrades.fence || ui.buy.includes('fence');
    const lim = (me.upgrades.back || ui.buy.includes('back')) ? RULES.backRoomLimit : RULES.stockLimit;
    const left = me.stock.length - (ui.fence ? 1 : 0);
    main(`<h2>${t('upgH')}</h2><p class="hint">${t('upgHint')} ${t('yourGold', { n: gold })}</p><div class="panel">${rows}</div>
      ${hasFence ? `<h3>${t('fenceH')}</h3>` : ''}${stockRow('')}${left > lim ? `<p class="hint warn">${t('stockOver')}</p>` : ''}`);
    $('g-main').querySelectorAll('.upg').forEach(el => el.onclick = () => {
      const k = el.dataset.k; if (me.upgrades[k]) return;
      if (ui.buy.includes(k)) { ui.buy = ui.buy.filter(x => x !== k); if (k === 'fence' && !me.upgrades.fence) ui.fence = null; }
      else if (gold >= D.UPGRADES[k].cost) ui.buy.push(k);
      viewUpgrade(req);
    });
    $('g-main').querySelectorAll('.card[data-uid]').forEach(el => {
      if (ui.fence === el.dataset.uid) el.classList.add('sel');
      el.onclick = () => { if (!hasFence) return; ui.fence = ui.fence === el.dataset.uid ? null : el.dataset.uid; viewUpgrade(req); };
    });
    const last = st.round >= RULES.rounds;
    foot(`<button class="btn go" id="act">${last ? t('finish') : t('nextRound')}</button>`);
    $('act').onclick = () => choose({ buy: ui.buy.slice(), fence: hasFence ? ui.fence : null });
  }

  // ---------- watching what happened ----------
  function renderReveal(q) {
    const st = G.state;
    if (q.k === 'round') {
      const h = E.hero(st);
      main(`<h2>${t('newRound', { n: st.round })}</h2><p class="hint">${t('heroArrives', { h: nm(h) })}</p><div style="display:flex;justify-content:center;margin:12px 0">${heroBig(h)}</div>`);
      foot(`<button class="btn go" id="act">${t('go')}</button>`);
      $('act').onclick = nextReveal; return;
    }
    if (q.k === 'auction') {
      const e = q.e, D2 = D.LEGENDARIES.find(c => c.id === e.card);
      const rows = e.bids.map((b, s) => `<tr class="${s === 0 ? 'you' : ''}"><td>${esc(shopName(s))}</td><td class="n">${b}</td></tr>`).join('');
      const res = e.winner == null ? t('noWin') : e.winner === 0 ? t('winYou', { n: e.price }) : t('winOther', { who: shopName(e.winner), n: e.price });
      main(`<h2>${t('aucH')}</h2><div class="panel"><table>${rows}</table></div><p class="quote">${esc(res)}${D2 ? ' · ' + esc(nm(D2)) : ''}</p>`);
      foot(`<button class="btn go" id="act">${t('next')}</button>`); $('act').onclick = nextReveal; return;
    }
    if (q.k === 'window') {
      const e = q.e;
      const rows = e.served.map((vid, s) => {
        const w = e.windows[s], wc = w ? (D.ITEMS.find(c => c.id === w) || D.LEGENDARIES.find(c => c.id === w)) : null;
        return `<tr class="${s === 0 ? 'you' : ''}"><td>${esc(shopName(s))}</td><td>${wc ? esc(nm(wc)) + ` <span class="badge s-${wc.style}">${t('style.' + wc.style)}</span>` : '—'}</td><td><b>${esc(nm(VIL[vid]))}</b> <span class="badge s-${VIL[vid].style}">${t('style.' + VIL[vid].style)}</span></td></tr>`;
      }).join('');
      const po = q.poaches.map(p => `<p class="quote warn">${esc(t('poached', { to: shopName(p.to), v: nm(VIL[p.villain]), from: shopName(p.from) }))}</p>`).join('');
      main(`<h2>${t('winRevealH')}</h2>${po}<div class="panel"><table><tr><th>${t('shopCol')}</th><th>${t('phase.window')}</th><th>${t('villainCol')}</th></tr>${rows}</table></div>`);
      foot(`<button class="btn go" id="act">${t('next')}</button>`); $('act').onclick = nextReveal; return;
    }
    if (q.k === 'showdown') return showdownReveal(q);
    if (q.k === 'mono') return monoReveal(q);
    if (q.k === 'monoDone') {
      const e = q.e;
      main(`<h2>${t('monoH')}</h2><div class="panel dark"><p class="quote">${e.escaped ? t('escaped') : t('safe')}</p><p>${e.escaped ? t('fled') : t('banked', { n: e.gained })}</p></div>`);
      foot(`<button class="btn go" id="act">${t('next')}</button>`); $('act').onclick = nextReveal; return;
    }
    if (q.k === 'payday') {
      const sd = q.sd, mono = q.mono;
      const rows = st.seats.map((_, s) => {
        const r = sd.results[s];
        let fate = r.captured ? 'cap' : r.defeated ? 'def' : r.late ? 'late' : 'ok';
        if (mono && mono.seat === s && mono.escaped) fate = 'esc';
        return `<tr class="${s === 0 ? 'you' : ''}"><td>${esc(shortName(s))}</td><td>${esc(nm(VIL[q.served[s]]))}<br><small class="${fate === 'def' || fate === 'esc' ? 'warn' : fate === 'cap' ? 'ok' : ''}">${t('fate.' + fate)}</small></td><td class="n">+${q.fame[s]}</td><td class="n">+${q.e.paid[s]}${q.e.haggled[s] ? `<br><small class="warn">${t('haggled')}</small>` : ''}</td></tr>`;
      }).join('');
      main(`<h2>${t('payH')}</h2><div class="panel"><table><tr><th>${t('shopCol')}</th><th>${t('villainCol')}</th><th style="text-align:right">${t('fameRound')}</th><th style="text-align:right">${t('goldRound')}</th></tr>${rows}</table></div>`);
      foot(`<button class="btn go" id="act">${t('next')}</button>`);
      $('act').onclick = () => { G.shownGold = null; G.shownFame = null; nextReveal(); }; return;
    }
    if (q.k === 'end') {
      const r = st.result;
      const rows = r.ranking.map((s, i) => { const sc = r.scores[s]; return `<tr class="${s === 0 ? 'you' : ''}"><td>${i + 1}</td><td>${esc(shopName(s))}</td><td class="n">${sc.fame}</td><td class="n">${sc.gold}</td><td class="n"><b>${sc.score}</b></td></tr>`; }).join('');
      main(`<h2>${t('endH')}</h2><p class="quote">${r.winner === 0 ? t('youWin') : esc(t('winner', { who: shopName(r.winner) }))}</p><div class="panel"><table><tr><th></th><th>${t('shopCol')}</th><th style="text-align:right">${t('fame')}</th><th style="text-align:right">${t('gold')}</th><th style="text-align:right">${t('score')}</th></tr>${rows}</table><p class="hint">${t('scoreHint')}</p></div>`);
      foot(`<button class="btn" id="home">${t('home')}</button><button class="btn go" id="act">${t('again')}</button>`);
      localStorage.removeItem(SAVE);
      $('home').onclick = () => { G = null; goHome(); };
      $('act').onclick = newGame; return;
    }
  }

  function showdownReveal(q) {
    const e = q.e, h = HER[e.hero], served = G.state.log.filter(x => x.t === 'window' && x.round === e.round).pop().served;
    let hp = h.hp; const steps = [];
    steps.push({ txt: t('sdStart', { h: nm(h), n: hp }), hp });
    for (const f of e.order) {
      const r = e.results[f.seat], v = nm(VIL[served[f.seat]]), who = shortName(f.seat);
      if (r.late) { steps.push({ txt: t('late', { v, n: Math.floor(f.m / 2) }), hp: 0 }); continue; }
      hp = Math.max(0, hp - f.m);
      steps.push({ txt: t('attack', { v, who, d: f.m }), hp });
      if (e.capturer === f.seat) steps.push({ txt: t('captured', { v, h: nm(h) }), hp: 0, cls: 'ok' });
      else if (r.defeated) steps.push({ txt: t('strikeBack', { h: nm(h), v }), hp, cls: 'warn' });
      else steps.push({ txt: t('holds', { v }), hp });
    }
    if (e.capturer == null) steps.push({ txt: t('freeH', { h: nm(h) }), hp, cls: 'warn' });
    main(`<h2>${t('sdH', { h: nm(h) })}</h2><div class="panel dark"><div class="hpbar"><i id="hpb" style="width:100%"></i></div><div id="hpn" style="font:15px var(--slab)">${h.hp} / ${h.hp}</div><ul class="log" id="sdl"></ul></div>`);
    let i = 0;
    const step = () => {
      if (i >= steps.length) { clearInterval(ui.timer); $('act').textContent = t('next'); $('act').onclick = nextReveal; return; }
      const s = steps[i++];
      $('sdl').insertAdjacentHTML('beforeend', `<li class="${s.cls || ''}">${esc(s.txt)}</li>`);
      $('hpb').style.width = (100 * s.hp / h.hp) + '%'; $('hpn').textContent = s.hp + ' / ' + h.hp;
    };
    foot(`<button class="btn go" id="act">${t('skip')}</button>`);
    $('act').onclick = () => { while (i < steps.length) step(); step(); };
    step(); ui.timer = setInterval(step, 1100);
  }

  function monoReveal(q) {
    const e = q.e, h = E.hero(G.state), served = G.state.log.filter(x => x.t === 'window' && x.round === e.round).pop().served;
    const heroE = HER[G.state.heroes[e.round - 1]];
    const v = nm(VIL[served[e.seat]]);
    // replay the rolls: a roll after a safe line is a new line, after an escape roll it's a reroll
    const steps = []; let line = 0, prevBad = false;
    for (const r of e.rolls) {
      if (!prevBad) line += 1;
      const at = Math.min(5, heroE.escape + line - 1), bad = r !== 6 && r <= at;
      steps.push(`${prevBad ? '↻ ' : ''}${t('line', { n: line })}: ${W[lang].lines[line - 1]} <span class="die ${bad ? 'bad' : 'good'}" style="width:30px;height:30px;font-size:16px;vertical-align:middle">${r}</span>`);
      prevBad = bad;
    }
    steps.push(`<b class="${e.escaped ? 'warn' : 'ok'}">${e.escaped ? t('escaped') : t('banked', { n: e.gained })}</b>`);
    main(`<h2>${t('monoH')}</h2><div class="panel dark"><p>${esc(t('botMono', { v, who: shortName(e.seat) }))} → ${esc(nm(h))}</p><ul class="log" id="ml"></ul></div>`);
    let i = 0;
    const step = () => {
      if (i >= steps.length) { clearInterval(ui.timer); $('act').textContent = t('next'); $('act').onclick = nextReveal; return; }
      $('ml').insertAdjacentHTML('beforeend', `<li>${steps[i++]}</li>`);
    };
    foot(`<button class="btn go" id="act">${t('skip')}</button>`);
    $('act').onclick = () => { while (i < steps.length) step(); step(); };
    step(); ui.timer = setInterval(step, 1300);
  }

  // ---------- home, how to play, language ----------
  function goHome() {
    show('home');
    $('h-tag').textContent = t('tag'); $('h-logo').textContent = t('title'); $('h-sub').textContent = t('sub');
    $('h-art').innerHTML = `<svg viewBox="0 0 280 200">${ART['swivel-throne'] || ''}</svg>`;
    $('b-new').textContent = t('newGame'); $('b-how').textContent = t('how'); $('b-lang').textContent = t('langBtn');
    $('b-cont').textContent = t('cont'); $('b-cont').hidden = !load();
  }
  const HOW = {
    zh: `<h2>怎麼玩</h2><p>你開一家黑市補給店，跟另外三家電腦對手搶生意。一共五回合，每回合有一位英雄來城裡，你要把裝備賣給反派，讓他們去抓英雄。五回合後名聲最高的店贏。</p>
<ol><li><b>批貨</b>：五張挑一張，剩下的往左傳，連挑四張。</li>
<li><b>黑市拍賣</b>：四家同時暗標一件傳奇裝備。</li>
<li><b>櫥窗</b>：先看城裡來了哪些反派，再挑一件擺櫥窗。新來的反派會先挑跟自己同風格的櫥窗，沒有的話才找最貴的。老主顧會直接回你店裡。</li>
<li><b>配裝</b>：在預算內，每個欄位賣他一件。跟反派同風格的裝備，他會多付 2 金。被櫥窗吸引來的反派沒買到櫥窗那件，會殺價 2 金。</li>
<li><b>對決</b>：威脅最高的反派先出手。英雄沒倒下就會反擊，出手大過防禦的反派會被送進監獄。把英雄體力打到 0 的反派抓到英雄。</li>
<li><b>反派獨白</b>：抓到英雄的店可以一句一句講下去，名聲越加越多，但每句都要擲骰，英雄可能逃走。魅力可以換成戲劇性停頓，擲壞時重擲一次。</li>
<li><b>結帳和升級</b>：收錢、算名聲，再花金幣升級你的店。</li></ol>
<p>名聲來源：造成的傷害每點 1 分、抓到英雄 4 分、獨白名聲，來晚的反派拿威脅的一半。最後每 7 金換 1 分，手上有超級反派老主顧再加 3 分。</p>
<p>長按任何一張牌，可以看英文名字。</p>`,
    en: `<h2>How to play</h2><p>You run a black-market supply shop against three computer shops. Over five rounds a hero comes to town each round, and you sell gear to villains so they can capture that hero. The shop with the most fame after five rounds wins.</p>
<ol><li><b>Wholesale:</b> keep one card of five, pass the rest left, four times.</li>
<li><b>Black Market Auction:</b> all four shops bid on a legendary item in secret.</li>
<li><b>Shop Window:</b> see which villains are in town, then show one item. A new villain goes to a window in their own style first, and only then to the priciest one. Regulars come straight back to your shop.</li>
<li><b>Outfit:</b> sell your villain up to one item per slot, within their budget. They pay 2 extra gold for each item in their style. A villain lured by your window haggles 2 gold off if they don't get that item.</li>
<li><b>Showdown:</b> the villain with the most Menace attacks first. If the hero is still standing, they strike back, and a villain whose Guard is lower than the hero's Strike goes to Prison. The villain who takes the hero to 0 HP captures them.</li>
<li><b>The Monologue:</b> the capturing shop can keep talking, line by line, for more and more fame. Every line is a die roll, and the hero may escape. Each point of Rizz is a Dramatic Pause: one reroll when a roll goes wrong.</li>
<li><b>Payday and upgrades:</b> collect gold and fame, then spend gold on your shop.</li></ol>
<p>Fame comes from damage (1 per point), a capture (4), the monologue, and half the Menace of a villain who arrives too late. At the end every 7 gold is worth 1 fame, and a Supervillain Regular is worth 3.</p>
<p>Press and hold any card to see its Chinese name.</p>`,
  };
  function goHow() { show('how'); $('how').innerHTML = `<div class="howto" style="padding-top:calc(var(--st) + 8px)">${HOW[lang]}<p><button class="btn" id="b-back">${t('home')}</button></p></div>`; $('b-back').onclick = () => (G ? (show('game'), render()) : goHome()); }
  function setLang(L) { lang = L; localStorage.setItem(LANGKEY, L); document.documentElement.lang = L === 'zh' ? 'zh-Hant-TW' : 'en'; }

  $('b-new').onclick = newGame;
  $('b-cont').onclick = () => { G = load(); if (!G) return goHome(); show('game'); render(); };
  $('b-how').onclick = goHow;
  $('b-lang').onclick = () => { setLang(other()); goHome(); };
  $('b-lang2').onclick = () => { setLang(other()); render(); };
  $('b-menu').onclick = () => {
    openModal(`<div class="panel" style="max-width:320px" onclick="event.stopPropagation()"><p>${t('quit')}</p><div class="row"><button class="btn" id="q-stay">${t('stay')}</button><button class="btn go" id="q-leave">${t('leave')}</button></div></div>`);
    $('q-stay').onclick = () => { $('modal').hidden = true; };
    $('q-leave').onclick = () => { $('modal').hidden = true; save(); clearInterval(ui.timer); G = null; goHome(); };
  };
  $('g-hero').onclick = () => { if (G) openModal(heroBig(E.hero(G.state))); };

  setLang(lang); goHome();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
  window.VSApp = { get G() { return G; }, choose, render };
})();
