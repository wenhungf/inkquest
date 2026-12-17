// Villain Supplies: rules engine.
//
// Pure and deterministic: the whole game is one JSON-serializable state object, and all
// randomness comes from a seeded generator stored in it. The same seed and the same choices
// always give the same game, so a network host can replay or resync it.
//
// Every decision is lock-and-reveal:
//   requests(state)            -> [{seat, type, ...}] the seats still to choose this step
//   submit(state, seat, choice) records one choice; when every request is in, the step resolves
//                               and the game runs on to the next decision (or the end).
// Choice formats are listed at submit().
//
// Works in the browser (window.VSEngine, needs data.js first) and in Node (require).
(function (root) {
  'use strict';
  const D = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.VSData;
  const { RULES, SLOTS } = D;

  const ITEM = Object.fromEntries(D.ITEMS.map(c => [c.id, c]));
  const LEGEND = Object.fromEntries(D.LEGENDARIES.map(c => [c.id, c]));
  const VILLAIN = Object.fromEntries(D.VILLAINS.map(c => [c.id, c]));
  const HERO = Object.fromEntries(D.HEROES.map(c => [c.id, c]));

  // ---------- random ----------
  function rand(state) { // mulberry32, state.rng is a uint32
    let t = (state.rng = (state.rng + 0x6D2B79F5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function shuffle(state, a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(state) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function tie(state, a, b) { return state.tieOrder.indexOf(a) - state.tieOrder.indexOf(b); }
  function d6(state) { return 1 + Math.floor(rand(state) * 6); }

  // ---------- card helpers ----------
  function card(state, uid) { const c = state.cards[uid]; return c.kind === 'legend' ? LEGEND[c.id] : ITEM[c.id]; }
  function isLegend(state, uid) { return state.cards[uid].kind === 'legend'; }
  function price(state, uid) { return uid == null ? 0 : card(state, uid).price; }
  // v = {id, visits}: a Regular's budget grows each time they come back
  function villainStats(v) {
    const d = VILLAIN[v.id];
    return { m: d.m, g: d.g, r: d.r, budget: d.budget + RULES.loyalBudget * (v.visits || 0), style: d.style };
  }
  function stockLimit(seat) { return seat.upgrades.back ? RULES.backRoomLimit : RULES.stockLimit; }
  function hero(state) { return HERO[state.heroes[state.round - 1]]; }
  // Each round has its own tier of heroes, so the printed HP is the fighting HP.
  function heroHp(state) { return hero(state).hp + (state.heroBonus || 0); } // heroBonus: Kingpin level
  // A villain's Menace against this hero: up in the hero's weak style, down in its resisted style.
  function menaceVs(h, style, m) {
    if (style === h.weak) m += RULES.weakBonus;
    if (style === h.resist) m -= RULES.resistMalus;
    return Math.max(0, m);
  }

  // ---------- setup ----------
  function newGame(opts) {
    opts = opts || {};
    const names = opts.names || ['Shop 1', 'Shop 2', 'Shop 3', 'Shop 4'];
    const state = {
      v: 1, seed: (opts.seed >>> 0) || 1, rng: (opts.seed >>> 0) || 1,
      round: 0, phase: 'setup', step: 0,
      cards: {}, itemDeck: [], itemDiscard: [], legendDeck: [], lot: [], lotAdded: false,
      villainDeck: [], prison: [], retired: [],
      seats: names.map(name => ({
        name, gold: RULES.startGold, fame: 0, stock: [], regular: null, upgrades: {}, prisons: 0,
        fameFrom: { damage: 0, capture: 0, monologue: 0, late: 0 },
      })),
      hands: null, pick: 0, choices: {}, windows: null, served: null, outfits: null,
      showdown: null, mono: null, town: null, heroes: [], log: [], result: null,
    };
    let n = 0;
    for (const c of D.ITEMS) for (let k = 0; k < D.ITEM_COPIES; k++) { const uid = 'i' + (n++); state.cards[uid] = { kind: 'item', id: c.id }; state.itemDeck.push(uid); }
    for (const c of D.LEGENDARIES) { const uid = 'L' + (n++); state.cards[uid] = { kind: 'legend', id: c.id }; state.legendDeck.push(uid); }
    shuffle(state, state.itemDeck); shuffle(state, state.legendDeck);
    state.villainDeck = shuffle(state, D.VILLAINS.map(v => v.id));
    // one hero per round, drawn from that round's tier
    for (const tier of D.TIER_BY_ROUND) {
      const pool = D.HEROES.filter(h => h.tier === tier && !state.heroes.includes(h.id));
      state.heroes.push(pool[Math.floor(rand(state) * pool.length)].id);
    }
    startRound(state);
    return state;
  }

  function drawItem(state) {
    if (!state.itemDeck.length) { state.itemDeck = shuffle(state, state.itemDiscard); state.itemDiscard = []; }
    return state.itemDeck.pop();
  }
  function drawVillain(state) {
    if (!state.villainDeck.length) { // prison break: everyone locked up, or gone to gloat, is back on the street
      state.villainDeck = shuffle(state, state.prison.concat(state.retired)); state.prison = []; state.retired = [];
      log(state, { t: 'prison-break' });
    }
    return state.villainDeck.pop();
  }
  function log(state, e) { e.round = state.round; state.log.push(e); }

  function startRound(state) {
    state.round += 1;
    state.phase = 'draft'; state.pick = 1; state.choices = {};
    state.hands = state.seats.map(() => Array.from({ length: RULES.handSize }, () => drawItem(state)));
    if (!state.lot.length && state.legendDeck.length) state.lot.push(state.legendDeck.pop());
    state.windows = null; state.served = null; state.outfits = null; state.showdown = null; state.mono = null; state.town = null;
    // last-resort tie order for this round, drawn at random so no seat is favoured
    state.tieOrder = shuffle(state, state.seats.map((_, s) => s));
    log(state, { t: 'round', hero: hero(state).id });
  }

  // ---------- requests ----------
  function requests(state) {
    const out = [];
    const open = seat => !(seat in state.choices);
    switch (state.phase) {
      case 'draft':
        state.seats.forEach((_, s) => { if (open(s)) out.push({ seat: s, type: 'draft', pick: state.pick, hand: state.hands[s].slice() }); });
        break;
      case 'auction':
        state.seats.forEach((seat, s) => { if (open(s)) out.push({ seat: s, type: 'bid', lot: state.lot.slice(), max: seat.gold }); });
        break;
      case 'window':
        state.seats.forEach((seat, s) => { if (open(s)) out.push({ seat: s, type: 'window', stock: seat.stock.slice(), town: state.town.slice() }); });
        break;
      case 'outfit':
        state.seats.forEach((seat, s) => {
          if (state.served[s] && open(s)) out.push({ seat: s, type: 'outfit', villain: state.served[s], budget: villainStats(state.served[s]).budget, stock: seat.stock.slice() });
        });
        break;
      case 'monologue': {
        const m = state.mono;
        if (open(m.seat)) out.push({ seat: m.seat, type: m.stage === 'ask' ? 'speak' : 'reroll', line: m.line, pauses: m.pauses, gained: m.gained, escapeAt: escapeAt(state, m.stage === 'ask' ? m.line + 1 : m.line) });
        break;
      }
      case 'upgrade':
        state.seats.forEach((seat, s) => { if (open(s)) out.push({ seat: s, type: 'upgrade', gold: seat.gold, owned: Object.keys(seat.upgrades) }); });
        break;
    }
    return out;
  }

  // A d6 roll at or below this lets the hero escape on line n; a 6 is always safe.
  function escapeAt(state, n) { return Math.min(5, hero(state).escape + (n - 1)); }

  // ---------- submit ----------
  // Choice formats:
  //   draft    {pick: uid}                         a card in your current hand
  //   bid      {bid: n, take: uid?}                0..gold; take = which lot card if two are up
  //   window   {item: uid|null}                    a stock card to display, or none
  //   outfit   {items: [uid]}                      one per slot (legendaries fill any free slot), within budget
  //   speak    {act: 'speak'|'stop'}
  //   reroll   {act: 'reroll'|'stop'}              the Pause is already spent: reroll, or bank now
  //   upgrade  {buy: [key], fence: uid|null}       keys of D.UPGRADES; fence needs the Fence upgrade
  function submit(state, seat, choice) {
    const req = requests(state).find(r => r.seat === seat);
    if (!req) throw new Error('No choice is waiting for seat ' + seat);
    validate(state, req, choice);
    state.choices[seat] = choice;
    if (requests(state).length === 0) resolve(state);
    return state;
  }

  function fail(msg) { throw new Error(msg); }

  function validate(state, req, c) {
    const seat = state.seats[req.seat];
    switch (req.type) {
      case 'draft':
        if (!req.hand.includes(c.pick)) fail('That card is not in your hand');
        break;
      case 'bid':
        if (!Number.isInteger(c.bid) || c.bid < 0 || c.bid > seat.gold) fail('Bid must be a whole number from 0 to your gold');
        if (c.take != null && !state.lot.includes(c.take)) fail('That card is not up for auction');
        break;
      case 'window':
        if (c.item != null && !seat.stock.includes(c.item)) fail('That card is not in your stock');
        break;
      case 'outfit': {
        const err = outfitError(state, req.seat, c.items || []);
        if (err) fail(err);
        break;
      }
      case 'speak':
        if (c.act !== 'speak' && c.act !== 'stop') fail('Choose speak or stop');
        break;
      case 'reroll':
        if (c.act !== 'reroll' && c.act !== 'stop') fail('Choose reroll or stop');
        break;
      case 'upgrade': {
        let gold = seat.gold; const owned = { ...seat.upgrades };
        for (const k of c.buy || []) {
          if (!D.UPGRADES[k]) fail('No such upgrade: ' + k);
          if (owned[k]) fail('Already owned: ' + k);
          gold -= D.UPGRADES[k].cost; owned[k] = true;
          if (gold < 0) fail('Not enough gold');
        }
        if (c.fence != null) {
          if (!owned.fence) fail('You need the Fence to sell back stock');
          if (!seat.stock.includes(c.fence)) fail('That card is not in your stock');
        }
        break;
      }
    }
  }

  // Returns null if the outfit is legal for this seat's villain, else a reason.
  function outfitError(state, s, items) {
    const seat = state.seats[s], v = state.served[s];
    if (!v) return 'No villain at this shop';
    if (new Set(items).size !== items.length) return 'The same card twice';
    let cost = 0; const slots = new Set(); let legends = 0;
    for (const uid of items) {
      if (!seat.stock.includes(uid)) return 'That card is not in your stock';
      cost += price(state, uid);
      if (isLegend(state, uid)) legends++;
      else { const sl = card(state, uid).slot; if (slots.has(sl)) return 'Two items for the ' + sl + ' slot'; slots.add(sl); }
    }
    if (slots.size + legends > SLOTS.length) return 'More items than slots';
    if (cost > villainStats(v).budget) return 'Over the villain\'s budget';
    return null;
  }

  // ---------- resolution ----------
  function resolve(state) {
    const ch = state.choices; state.choices = {};
    switch (state.phase) {
      case 'draft': return resolveDraft(state, ch);
      case 'auction': return resolveAuction(state, ch);
      case 'window': return resolveWindow(state, ch);
      case 'outfit': return resolveOutfit(state, ch);
      case 'monologue': return resolveMonologue(state, ch[state.mono.seat]);
      case 'upgrade': return resolveUpgrade(state, ch);
    }
  }

  function resolveDraft(state, ch) {
    state.seats.forEach((seat, s) => {
      const uid = ch[s].pick;
      seat.stock.push(uid);
      state.hands[s] = state.hands[s].filter(u => u !== uid);
    });
    if (state.pick >= RULES.picks) {
      for (const h of state.hands) state.itemDiscard.push(...h);
      state.hands = null;
      if (state.lot.length) state.phase = 'auction'; else enterWindow(state);
      return;
    }
    // pass hands to the left
    const n = state.hands.length;
    state.hands = state.hands.map((_, s) => state.hands[(s + n - 1) % n]);
    state.pick += 1;
  }

  function resolveAuction(state, ch) {
    const bids = state.seats.map((_, s) => ch[s].bid);
    const top = Math.max(...bids);
    let winner = null;
    if (top > 0) {
      const tied = bids.map((b, s) => (b === top ? s : -1)).filter(s => s >= 0);
      const lowFame = Math.min(...tied.map(s => state.seats[s].fame));
      const best = tied.filter(s => state.seats[s].fame === lowFame);
      if (best.length === 1) winner = best[0];
    }
    if (winner != null) {
      const take = (ch[winner].take != null && state.lot.includes(ch[winner].take)) ? ch[winner].take : state.lot[0];
      state.seats[winner].gold -= top;
      state.seats[winner].stock.push(take);
      state.lot = state.lot.filter(u => u !== take);
      log(state, { t: 'auction', winner, price: top, card: state.cards[take].id, bids });
    } else {
      // nobody won: the lot stays; with no bids at all, a second legendary joins it
      if (top === 0 && state.lot.length < 2 && state.legendDeck.length) state.lot.push(state.legendDeck.pop());
      log(state, { t: 'auction', winner: null, price: 0, bids, noBids: top === 0 });
    }
    enterWindow(state);
  }

  // Villains in town: Regulars are known, and the new villains for the other shops are
  // revealed before anyone chooses a window.
  function enterWindow(state) {
    const need = state.seats.filter(seat => !seat.regular).length;
    state.town = Array.from({ length: need }, () => drawVillain(state));
    log(state, { t: 'town', villains: state.town.slice() });
    state.phase = 'window';
  }

  function resolveWindow(state, ch) {
    state.windows = state.seats.map((_, s) => ch[s].item ?? null);
    const wp = s => price(state, state.windows[s]);
    const wstyle = s => (state.windows[s] == null ? null : card(state, state.windows[s]).style);
    const n = state.seats.length;
    // poaching: a rival with no Regular, showing an item in the Regular's style worth poachMargin more
    for (let s = 0; s < n; s++) {
      const reg = state.seats[s].regular;
      if (!reg || state.seats[s].upgrades.rope) continue;
      const style = VILLAIN[reg.id].style;
      const rivals = [];
      for (let r = 0; r < n; r++) {
        if (r === s || state.seats[r].regular) continue;
        if (wstyle(r) === style && wp(r) >= wp(s) + RULES.poachMargin) rivals.push(r);
      }
      if (!rivals.length) continue;
      rivals.sort((a, b) => wp(b) - wp(a) || state.seats[a].fame - state.seats[b].fame || tie(state, a, b));
      const r = rivals[0];
      state.seats[r].regular = reg; state.seats[s].regular = null;
      log(state, { t: 'poach', from: s, to: r, villain: reg.id });
    }
    state.served = state.seats.map(seat => (seat.regular ? { id: seat.regular.id, visits: seat.regular.visits, regular: true } : null));
    // new villains, biggest budget first: a window in the villain's own style wins,
    // otherwise the priciest window; ties go to the Neon Sign, then the shop with less fame
    const open = state.seats.map((_, s) => s).filter(s => !state.served[s]);
    const fresh = state.town.slice().sort((a, b) => VILLAIN[b].budget - VILLAIN[a].budget || (a < b ? -1 : 1));
    for (const vid of fresh) {
      const style = VILLAIN[vid].style;
      const left = open.filter(s => !state.served[s]);
      left.sort((a, b) =>
        (wstyle(b) === style) - (wstyle(a) === style) || wp(b) - wp(a) ||
        (state.seats[b].upgrades.neon ? 1 : 0) - (state.seats[a].upgrades.neon ? 1 : 0) ||
        state.seats[a].fame - state.seats[b].fame || tie(state, a, b));
      state.served[left[0]] = { id: vid, visits: 0, regular: false };
    }
    log(state, { t: 'window', windows: state.windows.map(u => (u ? state.cards[u].id : null)), served: state.served.map(v => v.id) });
    state.phase = 'outfit';
  }

  function resolveOutfit(state, ch) {
    state.outfits = state.seats.map((_, s) => (ch[s] ? ch[s].items.slice() : []));
    runShowdown(state);
  }

  function fighter(state, s) {
    const v = state.served[s], st = villainStats(v);
    const f = { seat: s, m: st.m, g: st.g, r: st.r, style: st.style };
    for (const uid of state.outfits[s]) { const c = card(state, uid); f.m += c.m; f.g += c.g; f.r += c.r; }
    f.m = menaceVs(hero(state), st.style, f.m);
    return f;
  }

  function runShowdown(state) {
    const h = hero(state);
    const fs = state.seats.map((_, s) => fighter(state, s));
    const order = fs.slice().sort((a, b) => b.m - a.m || a.g - b.g || state.seats[a.seat].fame - state.seats[b.seat].fame || tie(state, a.seat, b.seat));
    let hp = heroHp(state); let capturer = null;
    const res = state.seats.map(() => ({ damage: 0, defeated: false, late: false, captured: false, escaped: false }));
    for (const f of order) {
      const r = res[f.seat];
      if (hp <= 0) { r.late = true; const late = Math.floor(f.m / 2); add(state, f.seat, 'late', late); continue; }
      const dmg = Math.min(f.m, hp); hp -= f.m; r.damage = dmg; add(state, f.seat, 'damage', Math.min(Math.floor(dmg / RULES.damagePerFame), RULES.damageFameCap));
      if (hp > 0 && h.strike > f.g) r.defeated = true;
    }
    // the hero falls: the villain who did the most damage, and is still standing, takes the credit
    if (hp <= 0) {
      const can = order.filter(f => !res[f.seat].defeated && res[f.seat].damage > 0);
      can.sort((a, b) => res[b.seat].damage - res[a.seat].damage || state.seats[a.seat].fame - state.seats[b.seat].fame || tie(state, a.seat, b.seat));
      if (can.length) { capturer = can[0].seat; res[capturer].captured = true; }
    }
    state.showdown = { order: order.map(f => f.seat), fighters: fs, results: res, heroHp: Math.max(0, hp), capturer };
    log(state, { t: 'showdown', hero: h.id, order: order.map(f => ({ seat: f.seat, m: f.m, g: f.g, r: f.r })), capturer, results: res });
    if (capturer != null) {
      state.mono = { seat: capturer, line: 0, pauses: fs[capturer].r, gained: 0, stage: 'ask', rolls: [] };
      state.phase = 'monologue';
    } else payday(state);
  }

  function add(state, s, source, n) { state.seats[s].fame += n; state.seats[s].fameFrom[source] += n; }

  function resolveMonologue(state, c) {
    const m = state.mono, lines = RULES.lineFame.length;
    if (c.act === 'stop') return endMonologue(state, false);
    if (c.act === 'speak') m.line += 1; // a reroll keeps the same line; its pause was spent when the roll went red
    const roll = d6(state); m.rolls.push(roll);
    const escapes = roll !== 6 && roll <= escapeAt(state, m.line);
    if (!escapes) {
      m.gained += RULES.lineFame[m.line - 1];
      m.stage = 'ask';
      if (m.line >= lines) return endMonologue(state, false);
      return; // wait for the next speak/stop
    }
    // a red roll spends a Dramatic Pause at once (the moment freezes), then the shop chooses: reroll or bank
    if (m.pauses > 0) { m.pauses -= 1; m.stage = 'escape'; return; }
    endMonologue(state, true);
  }

  function endMonologue(state, escaped) {
    const m = state.mono, r = state.showdown.results[m.seat];
    if (escaped) { r.escaped = true; r.captured = false; }
    else { add(state, m.seat, 'capture', RULES.captureFame); add(state, m.seat, 'monologue', m.gained); }
    log(state, { t: 'monologue', seat: m.seat, lines: m.line, gained: escaped ? 0 : m.gained, escaped, rolls: m.rolls.slice(), pausesLeft: m.pauses });
    payday(state);
  }

  function payday(state) {
    state.seats.forEach((seat, s) => {
      const v = state.served[s], r = state.showdown.results[s];
      const style = VILLAIN[v.id].style;
      let pay = 0;
      for (const uid of state.outfits[s]) {
        const c = card(state, uid);
        pay += c.price + (c.style === style ? RULES.styleBonus : 0);
        seat.stock = seat.stock.filter(u => u !== uid);
        if (!isLegend(state, uid)) state.itemDiscard.push(uid);
      }
      // bait and switch: a villain lured by the window who doesn't get that item haggles
      const win = state.windows[s];
      if (!v.regular && win != null && !state.outfits[s].includes(win)) { pay = Math.max(0, pay - RULES.baitSwitch); r.haggled = true; }
      if (r.defeated) pay = Math.floor(pay / 2);
      seat.gold += pay; r.paid = pay;
      if (r.defeated) { state.prison.push(v.id); seat.regular = null; seat.prisons += 1; }
      // the capturer leaves town with the hero (off to the lair to gloat); everyone else comes back
      else if (r.captured) { state.retired.push(v.id); seat.regular = null; }
      else seat.regular = { id: v.id, visits: (v.visits || 0) + 1 };
    });
    log(state, { t: 'payday', paid: state.showdown.results.map(r => r.paid), haggled: state.showdown.results.map(r => !!r.haggled) });
    state.phase = 'upgrade';
  }

  function resolveUpgrade(state, ch) {
    state.seats.forEach((seat, s) => {
      const c = ch[s];
      for (const k of c.buy || []) { seat.gold -= D.UPGRADES[k].cost; seat.upgrades[k] = true; }
      if (c.fence != null && seat.upgrades.fence) {
        seat.gold += Math.max(0, price(state, c.fence) - 1);
        seat.stock = seat.stock.filter(u => u !== c.fence);
        if (!isLegend(state, c.fence)) state.itemDiscard.push(c.fence);
      }
      // over the stock limit: the cheapest items go back on the pile
      const lim = stockLimit(seat);
      if (seat.stock.length > lim) {
        seat.stock.sort((a, b) => price(state, b) - price(state, a));
        const extra = seat.stock.splice(lim);
        for (const u of extra) if (!isLegend(state, u)) state.itemDiscard.push(u);
      }
    });
    if (state.round >= RULES.rounds) return endGame(state);
    startRound(state);
  }

  function endGame(state) {
    state.phase = 'end';
    const scores = state.seats.map((seat, s) => ({
      seat: s, name: seat.name,
      score: seat.fame + Math.floor(seat.gold / RULES.goldPerFame),
      fame: seat.fame, gold: seat.gold, prisons: seat.prisons,
    }));
    const ranked = scores.slice().sort((a, b) => b.score - a.score || b.gold - a.gold || a.prisons - b.prisons);
    state.result = { scores, ranking: ranked.map(r => r.seat), winner: ranked[0].seat };
  }

  // ---------- network copies ----------
  // A copy of the state for one seat: no decks, no dice, no rival hands or stock, no future heroes, no rival choices.
  function redact(st, seat) {
    const c = JSON.parse(JSON.stringify(st));
    for (const k of ['itemDeck', 'legendDeck', 'villainDeck', 'itemDiscard']) if (Array.isArray(c[k])) c[k] = c[k].map(() => null);
    c.rng = 0; c.seed = 0;
    c.hands = (c.hands || []).map((h, s) => s === seat ? h : []);
    c.seats.forEach((p, s) => { if (s !== seat) p.stock = []; });
    c.choices = seat in c.choices ? { [seat]: c.choices[seat] } : {};
    c.heroes = c.heroes.map((h, i) => i < c.round ? h : null);
    return c;
  }
  const api = { newGame, requests, submit, redact, outfitError, villainStats, escapeAt, menaceVs, heroHp, card, price, isLegend, hero, stockLimit, rand, d6, data: D };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.VSEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
