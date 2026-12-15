// Villain Supplies: computer shops.
//   decide(state, request, personality, rnd) -> a choice for engine.submit
// rnd is the bot's own random function (0..1), kept apart from the game's generator so
// a game replays the same from its seed and its list of choices.
(function (root) {
  'use strict';
  const E = (typeof module !== 'undefined' && module.exports) ? require('./engine.js') : root.VSEngine;
  const D = E.data, { RULES, SLOTS } = D;

  const PERSONALITIES = {
    // Big Tony's Bargain Bunker: flashy, chases the richest villain, bids high, pushes his luck
    tony:   { zh: '大東尼特價地堡', en: "Big Tony's Bargain Bunker", auction: 0.55, window: 'top', payW: 1.0, fameW: 1.3, risk: 1.3, draftPricey: 1.25, styleLove: 0 },
    // Doctor Ledger's Discount Doom: careful, bids low, takes the money, stops monologues early
    ledger: { zh: '帳本博士折扣末日', en: "Doctor Ledger's Discount Doom", auction: 0.25, window: 'mid', payW: 1.4, fameW: 0.8, risk: 0.7, draftPricey: 0.9, styleLove: 0 },
    // Madame Glitz Boutique: builds a stock in one style and bids only on that style
    glitz:  { zh: '格麗茲夫人精品店', en: 'Madame Glitz Boutique', auction: 0.6, window: 'style', payW: 1.1, fameW: 1.1, risk: 1.0, draftPricey: 1.0, styleLove: 2.5 },
    // Lucky Lou's Long-Shot Lockup: stocks Rizz and talks until the dice say stop
    lou:     { zh: '幸運阿祿賭神倉庫', en: "Lucky Lou's Long-Shot Lockup", auction: 0.55, window: 'top', payW: 0.9, fameW: 1.4, risk: 1.8, draftPricey: 1.25, styleLove: 0, rizzLove: 0.25 },
    // Professor Dossier's Counter-Hero Depot: reads the hero's file and stocks what hurts that hero
    dossier: { zh: '檔案教授剋星補給站', en: "Professor Dossier's Counter-Hero Depot", auction: 0.35, window: 'mid', payW: 1.1, fameW: 1.2, risk: 1.0, draftPricey: 0.9, styleLove: 0, heroLove: 1.6 },
    // Slick Vinnie's Pre-Loved Evil: lures rival shops' Regulars away and buys the Neon Sign early
    vinnie:  { zh: '滑頭文尼中古邪惡行', en: "Slick Vinnie's Pre-Loved Evil", auction: 0.35, window: 'poach', payW: 1.1, fameW: 1.0, risk: 1.0, draftPricey: 1.0, styleLove: 0, neonEarly: true },
    // Random legal moves, as a floor to measure the others against
    random: { zh: '亂來小舖', en: 'Random Rummage', random: true },
  };

  const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];

  function favStyle(state, s) {
    const count = {};
    for (const uid of state.seats[s].stock) { const st = E.card(state, uid).style; count[st] = (count[st] || 0) + 1; }
    let best = null, n = -1;
    for (const st of D.STYLES) if ((count[st] || 0) > n) { best = st; n = count[st] || 0; }
    return best;
  }

  // styles of rival Regulars that a shop could lure away (no Velvet Rope)
  function rivalRegularStyles(state, s) {
    const V = Object.fromEntries(D.VILLAINS.map(v => [v.id, v]));
    return state.seats.map((seat, i) => (i !== s && seat.regular && !seat.upgrades.rope) ? V[seat.regular.id].style : null).filter(Boolean);
  }

  // Computer levels (measured with test/levels.js: how often a stand-in player wins).
  // Peddler (easy): 30% of moves are random and bids are lower; 45%. Shopkeeper (normal): the bots as tuned; 25%.
  // Kingpin (hard): the bots play as Shopkeepers, but every hero has +1 HP and each rival shop opens with 4 fame; 17.5%.
  // Smarter play didn't work as a hard level: tuning left the player at 23-29%.
  const LEVELS = { easy: { slip: 0.3, bidScale: 0.6 }, normal: {}, hard: { heroBonus: 1, headFame: 4 } };
  const hardP = {};
  function decideAt(state, req, name, level, rnd) {
    const L = LEVELS[level] || {}; rnd = rnd || Math.random;
    if (L.slip && rnd() < L.slip && req.type !== 'speak' && req.type !== 'reroll') return randomChoice(state, req, rnd);
    if (L.heroLove) {
      if (!hardP[name]) { const base = PERSONALITIES[name] || PERSONALITIES.ledger; hardP[name] = Object.assign({}, base, L.set || {}, { heroLove: (base.heroLove || 0) + L.heroLove, tonyNeon: base === PERSONALITIES.tony }); }
      return decide(state, req, name, rnd, hardP[name]);
    }
    const c = decide(state, req, name, rnd);
    if (L.bidScale && req.type === 'bid') c.bid = Math.floor(c.bid * L.bidScale);
    return c;
  }

  function decide(state, req, name, rnd, pOverride) {
    const p = pOverride || PERSONALITIES[name] || PERSONALITIES.ledger;
    rnd = rnd || Math.random;
    if (p.random) return randomChoice(state, req, rnd);
    switch (req.type) {
      case 'draft': return draft(state, req, p, rnd);
      case 'bid': return bid(state, req, p, rnd);
      case 'window': return windowItem(state, req, p);
      case 'outfit': return outfit(state, req, p);
      case 'speak': case 'reroll': return monologue(state, req, p);
      case 'upgrade': return upgrade(state, req, p);
    }
    throw new Error('Unknown request ' + req.type);
  }

  function draft(state, req, p, rnd) {
    const seat = state.seats[req.seat], fav = favStyle(state, req.seat);
    const slotCount = {};
    for (const uid of seat.stock) if (!E.isLegend(state, uid)) { const sl = E.card(state, uid).slot; slotCount[sl] = (slotCount[sl] || 0) + 1; }
    let best = null, bestV = -Infinity;
    for (const uid of req.hand) {
      const c = E.card(state, uid);
      let v = c.price * p.draftPricey + 0.3 * (c.m + c.g + c.r);
      if (p.styleLove && c.style === fav && seat.stock.length) v += p.styleLove;
      const h = E.hero(state);
      if (c.style === h.weak) v += 0.8 + (p.heroLove || 0);
      if (p.heroLove && c.style === h.resist) v -= p.heroLove * 0.6;
      if (p.rizzLove) v += p.rizzLove * c.r;
      if (p.window === 'poach') v += 0.6 * rivalRegularStyles(state, req.seat).filter(st => st === c.style).length;
      v -= 1.2 * Math.max(0, (slotCount[c.slot] || 0) - 1); // already long in this slot
      v += rnd() * 0.5;
      if (v > bestV) { bestV = v; best = uid; }
    }
    return { pick: best };
  }

  function bid(state, req, p, rnd) {
    const seat = state.seats[req.seat];
    if (state.round >= RULES.rounds) return { bid: 0 }; // a legendary bought now can only be sold this round
    let take = req.lot[0], share = p.auction;
    if (p.styleLove) {
      const fav = favStyle(state, req.seat);
      const onStyle = req.lot.find(u => E.card(state, u).style === fav);
      if (onStyle) take = onStyle; else share = 0.12;
    }
    const value = E.price(state, take);
    const reserve = state.round <= 2 ? 0 : 2;
    let b = Math.floor(value * share + (rnd() - 0.5) * 2);
    b = Math.max(0, Math.min(b, seat.gold - reserve));
    return { bid: b, take };
  }

  // Villains in town are known. Show an item in the style of the villain you want (a style
  // match beats price), unless you have a Regular to guard. Show something that villain can
  // afford: a lured villain who doesn't get the window item haggles (bait and switch).
  function windowItem(state, req, p) {
    if (!req.stock.length) return { item: null };
    const seat = state.seats[req.seat];
    const byPrice = req.stock.slice().sort((a, b) => E.price(state, b) - E.price(state, a));
    if (seat.regular && !seat.upgrades.rope) return { item: byPrice[0] }; // guard the Regular
    const V = Object.fromEntries(D.VILLAINS.map(v => [v.id, v]));
    if (p.window === 'poach' && !seat.regular) {
      // show the priciest item in a rival Regular's style; a loyal Regular is the best catch
      let lure = null, lureV = -Infinity;
      state.seats.forEach((rs, i) => {
        if (i === req.seat || !rs.regular || rs.upgrades.rope) return;
        const st = V[rs.regular.id].style;
        for (const u of req.stock) {
          const c = E.card(state, u);
          if (c.style !== st) continue;
          const v = c.price + (rs.regular.visits || 0);
          if (v > lureV) { lureV = v; lure = u; }
        }
      });
      if (lure && lureV >= 3) return { item: lure };
    }
    const h = E.hero(state);
    const styleCount = {};
    for (const u of req.stock) { const st = E.card(state, u).style; styleCount[st] = (styleCount[st] || 0) + 1; }
    let best = byPrice[0], bestV = -Infinity;
    for (const u of req.stock) {
      const c = E.card(state, u);
      const match = req.town.filter(id => V[id].style === c.style).map(id => V[id].budget);
      const target = match.length ? Math.max(...match) : Math.max(...req.town.map(id => V[id].budget), 0);
      let v = match.length ? target + RULES.styleBonus * Math.min(3, styleCount[c.style]) : c.price * 0.8;
      if (p.styleLove && c.style === favStyle(state, req.seat)) v += 1;
      if (p.heroLove && match.length) v += c.style === h.weak ? p.heroLove : (c.style === h.resist ? -p.heroLove : 0);
      if (c.price > target * 0.7) v -= RULES.baitSwitch; // hard to fit into a full outfit
      if (v > bestV) { bestV = v; best = u; }
    }
    return { item: best };
  }

  // Every legal outfit, scored: money now plus a rough guess at the fame it brings.
  function outfit(state, req, p) {
    const best = bestOutfit(state, req.seat, (o) => scoreOutfit(state, req.seat, o, p));
    return { items: best };
  }

  function bestOutfit(state, s, score) {
    const seat = state.seats[s];
    const bySlot = {}; const legends = [];
    for (const uid of seat.stock) {
      if (E.isLegend(state, uid)) legends.push(uid);
      else (bySlot[E.card(state, uid).slot] = bySlot[E.card(state, uid).slot] || []).push(uid);
    }
    const options = SLOTS.map(sl => [null, ...(bySlot[sl] || [])]);
    let best = [], bestV = -Infinity;
    const legendSets = [[]];
    for (const l of legends) for (const set of legendSets.slice()) legendSets.push([...set, l]);
    const walk = (i, chosen) => {
      if (i === options.length) {
        for (const ls of legendSets) {
          const items = [...chosen, ...ls];
          if (E.outfitError(state, s, items)) continue;
          const v = score(items);
          if (v > bestV) { bestV = v; best = items; }
        }
        return;
      }
      for (const o of options[i]) walk(i + 1, o ? [...chosen, o] : chosen);
    };
    walk(0, []);
    return best;
  }

  function scoreOutfit(state, s, items, p) {
    const v = state.served[s], st = E.villainStats(v), h = E.hero(state);
    let m = st.m, g = st.g, r = st.r, pay = 0;
    for (const uid of items) { const c = E.card(state, uid); m += c.m; g += c.g; r += c.r; pay += c.price + (c.style === st.style ? RULES.styleBonus : 0); }
    m = E.menaceVs(h, st.style, m);
    const win = state.windows[s];
    if (!v.regular && win != null && !items.includes(win)) pay -= RULES.baitSwitch;
    const survives = g >= h.strike;
    const hp = E.heroHp(state);
    // the most damage captures: a big Menace that survives the counterattack is the one that counts
    const finisher = m >= hp * 0.45;
    const capChance = (survives || finisher) ? Math.min(1, Math.max(0, (m - 3) / 9)) : 0.05;
    let fame = Math.min(m, hp) * 0.6 + capChance * (RULES.captureFame + 1 + 1.2 * Math.min(r, 4));
    const payKept = survives ? pay : pay - 0.5 * (1 - capChance) * pay;
    if (!survives) fame -= 1.5; // losing the customer to Prison
    if (state.round >= RULES.rounds) return payKept * p.payW + fame * p.fameW + (survives ? 0 : -1);
    return payKept * p.payW + fame * p.fameW;
  }

  // Speak (or reroll) while the expected gain beats the expected loss.
  function monologue(state, req, p) {
    const pEsc = req.escapeAt / 6;
    const line = req.type === 'speak' ? req.line + 1 : req.line;
    const gain = RULES.lineFame[line - 1];
    const banked = RULES.captureFame + req.gained;
    const pauses = req.type === 'speak' ? req.pauses : req.pauses - 1; // a reroll spends one now
    const pFail = req.type === 'speak' ? Math.pow(pEsc, pauses + 1) : pEsc * Math.pow(pEsc, pauses);
    const go = (1 - pFail) * gain * p.risk > pFail * banked;
    if (req.type === 'speak') return { act: go ? 'speak' : 'stop' };
    return { act: go ? 'reroll' : 'stop' };
  }

  function upgrade(state, req, p) {
    const seat = state.seats[req.seat];
    const buy = []; let gold = seat.gold;
    const last = state.round >= RULES.rounds;
    const want = (k, cond) => { if (!last && cond && !seat.upgrades[k] && gold >= D.UPGRADES[k].cost) { buy.push(k); gold -= D.UPGRADES[k].cost; } };
    want('rope', seat.regular && (seat.regular.visits || 0) >= 1 && gold >= 8);
    want('back', seat.stock.length >= RULES.stockLimit - 1 && gold >= 5);
    want('neon', ((p === PERSONALITIES.tony || p.tonyNeon) && gold >= 7) || (p.neonEarly && gold >= 6));
    want('fence', p === PERSONALITIES.ledger && state.round <= 2 && gold >= 6);
    let fence = null;
    if ((seat.upgrades.fence || buy.includes('fence')) && seat.stock.length) {
      const lim = (seat.upgrades.back || buy.includes('back')) ? RULES.backRoomLimit : RULES.stockLimit;
      const cheapest = seat.stock.slice().sort((a, b) => E.price(state, a) - E.price(state, b));
      if (last || seat.stock.length >= lim) fence = last ? cheapest[cheapest.length - 1] : cheapest[0];
    }
    return { buy, fence };
  }

  function randomChoice(state, req, rnd) {
    switch (req.type) {
      case 'draft': return { pick: pick(req.hand, rnd) };
      case 'bid': return { bid: Math.floor(rnd() * (req.max + 1) * 0.5), take: pick(req.lot, rnd) };
      case 'window': return { item: req.stock.length ? pick(req.stock, rnd) : null };
      case 'outfit': {
        const shuffled = req.stock.slice().sort(() => rnd() - 0.5); const items = [];
        for (const uid of shuffled) if (!E.outfitError(state, req.seat, [...items, uid])) items.push(uid);
        return { items };
      }
      case 'speak': return { act: rnd() < 0.5 ? 'speak' : 'stop' };
      case 'reroll': return { act: rnd() < 0.5 ? 'reroll' : 'stop' };
      case 'upgrade': return { buy: [], fence: null };
    }
  }

  const api = { PERSONALITIES, LEVELS, decide, decideAt, bestOutfit };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.VSBots = api;
})(typeof window !== 'undefined' ? window : globalThis);
