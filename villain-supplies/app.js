// Villain Supplies: game screens, solo (you against three computer shops) and network (2-4 phones, computer shops in the empty seats).
// The rules live in engine.js, the computer shops in bots.js and the sound in audio.js; this file draws and asks.
(function () {
  'use strict';
  const E = window.VSEngine, B = window.VSBots, D = E.data, ART = window.VSArt || {}, AU = window.VSAudio;
  const { RULES } = D;
  const $ = id => document.getElementById(id);
  const VIL = Object.fromEntries(D.VILLAINS.map(v => [v.id, v]));
  const HER = Object.fromEntries(D.HEROES.map(h => [h.id, h]));
  const ITM = Object.fromEntries(D.ITEMS.map(c => [c.id, c])), LEG = Object.fromEntries(D.LEGENDARIES.map(c => [c.id, c]));
  const FL = window.VSFlavour || {};
  const BOT_POOL = ['tony', 'ledger', 'glitz', 'lou', 'dossier', 'vinnie'];
  const SAVE = 'vs-save-v2', LANGKEY = 'vs-lang', SETKEY = 'vs-settings', RECKEY = 'vs-record', BUILD = 12, NETKEY = 'vs-net', GIDKEY = 'vs-gid';
  const ORD = ['1st', '2nd', '3rd', '4th'];
  const pickOne = a => a[Math.floor(Math.random() * a.length)];

  // ---------- words (Chinese through humanizer-zh, English through humanizer) ----------
  const W = {
    zh: {
      title: '反派補給站', sub: 'Villain Supplies', tag: '地下補給目錄 · 1966 秋季號',
      newGame: '開新店', cont: '繼續上次的店', netBtn: '多人連線',
      net: { title: '多人連線', sub: '2 到 4 人，每人一支手機。空位由電腦店家補上。', name: '你的名字', create: '開房間', join: '加入房間', code: '房間號碼', codeHint: '輸入房主畫面上的 4 位數號碼',
        go: '加入', waitJoin: '請朋友打開「多人連線」，選「加入房間」，輸入這組號碼。', players: '店家', bot: '電腦', start: '開始', needOne: '至少要有一位朋友加入', waitHost: '等房主開始…',
        connecting: '連線中…', noRoom: '找不到這個房間。請確認號碼，或請房主重新開房間。', fail: '連不上配對伺服器。請確認網路，再試一次。', direct: '找到房間了，但兩支手機無法直接連線。這個網路可能擋住了，換個網路試試，例如兩支手機連同一個 Wi-Fi。',
        stepServer: '1/3　連上配對伺服器…', stepFind: '2/3　伺服器連上了，正在找房間…', stepRoom: '3/3　找到房間，正在和房主的手機直接連線…',
        lost: '連線中斷', retrying: '重新連線中…', hostGone: '等房主回來…', menu: '回主選單', leave: '離開', cancel: '取消', full: '這個房間滿了，或遊戲已經開始。',
        dropped: '{p}斷線了，等他回來…', away: '{p}還沒回來，先由電腦代打。', old: '版本不同：這支手機是第 {a} 版，對方是第 {b} 版。請兩支手機都把 App 完全關掉再打開，更新到最新版。', offline: '斷線中', back: '{p}回來了！', left: '{p}離開了，由電腦接手。', hostLeft: '房主離開了這場遊戲。',
        waiting: '等{p}決定…', waitAll: '等其他店家…', monoOther: '{p}正在獨白…', pn: '玩家{n}', youMark: '（你）', quitHost: '要離開嗎？這場連線對戰會結束，大家都回到主選單。', quitGuest: '要離開嗎？你的店會交給電腦，你不能再回到這一場。' }, how: '怎麼玩', settings: '設定', langBtn: 'English',
      you: '你的店', gold: '金幣', fame: '名聲', round: '第 {n} 回合',
      phase: { draft: '批貨', auction: '黑市拍賣', window: '櫥窗', outfit: '配裝', showdown: '對決', monologue: '反派獨白', payday: '結帳', upgrade: '升級', end: '結算' },
      slot: { lair: '基地', weapon: '武器', gadget: '道具', henchmen: '嘍囉', swagger: '氣場' },
      style: { tech: '科技', brute: '蠻力', glam: '華麗', doom: '末日' },
      M: '威脅', G: '防禦', R: '魅力', budget: '預算', hp: '體力', strike: '反擊', escape: '脫逃',
      weak: '弱點', resist: '抗性', legend: '傳奇', villain: 'VIP 客戶', hero: '本週英雄', regular: '回頭客', visits: '回頭客 ×{n}',
      none: '沒有',
      draftH: '批貨：五張留一張', draftHint: '第 {p}/4 輪。剩下的牌往下傳，你會拿到上一家挑剩的。',
      truck: ['卡車上「掉」下來的，免錢。', '別問貨從哪裡來，反正免錢。', '碼頭今晚有一批貨「不見」了。', '司機說他什麼都沒看到。'],
      stock: '你的庫存', stockOver: '超過上限的貨，回合結束時最便宜的會退回去。', take: '就這張',
      aucH: '黑市拍賣', aucHint: '四家同時暗標，出最高的付錢拿走。同價時名聲少的贏，再一樣就流標。出 0 就是不標。',
      aucTwo: '這次有兩件，先點你要哪一件。', bid: '出價 {n} 金幣', yourGold: '你有 {n} 金幣',
      winOther: '{who}出 {n} 金幣標走了', winYou: '你出 {n} 金幣標到了！', noWin: '同價流標，這件留到下回合。', noBids: '沒人出價。下回合會多一件傳奇裝備一起拍。',
      lastRound: '最後一回合標到的東西，只能當場賣掉。',
      winH: '擺櫥窗', winHint: '先看城裡來了哪些反派。新來的反派先找跟自己同風格的櫥窗，沒有的話才挑最貴的那家。被你的櫥窗吸引進門的反派，沒買到櫥窗那件就會殺價 2 金幣。',
      inTown: '城裡的新反派', regulars: '回頭客', leaveEmpty: '不擺', show: '擺這件',
      regularHint: '老主顧{v}會回來，預算 {b} 金幣。擺一件夠貴的，免得被別家挖走。',
      roped: '你有天鵝絨圍繩，別家挖不走老主顧，櫥窗擺什麼都行。',
      winRevealH: '誰進了誰的店', poached: '{to}把{v}從{from}挖走了！',
      outH: '幫{v}配裝', outHint: '每個欄位最多一件，傳奇裝備可以放進任何空欄。總價不能超過預算。',
      capRule: '英雄倒下時，傷害最高、而且還站著的反派抓到英雄。',
      cost: '花費', menaceVs: '對英雄的威脅', guardVs: '防禦對反擊', pauses: '魅力（戲劇性停頓）', pay: '收入',
      guardOk: '英雄的反擊打不倒他。', guardBad: '他出手後英雄還站著的話，會被反擊打進監獄，也就抓不到英雄。',
      bait: '沒賣櫥窗那件，殺價 −2', styleBonus: '同風格加價', sell: '賣給他', overBudget: '超出預算了',
      weakNote: '英雄的弱點是{s}，+2', resistNote: '英雄的抗性是{s}，−1',
      sdH: '對決：{h}', sdStart: '{h}登場，體力 {n}。', attack: '{v}（{who}）出手，打掉 {d} 點體力。',
      strikeBack: '{h}反擊！{v}被打倒，送進監獄。', holds: '{v}擋住了反擊。', falls: '{h}倒下了！',
      captured: '傷害最高的是{v}，英雄歸他了！', noCapturer: '出手的反派全進了監獄，沒人能把英雄帶走。',
      late: '{v}來晚了，只好在背景擺出陰森的表情（名聲 +{n}）。', freeH: '{h}全身而退，這回合沒人抓到。',
      gear: ['反派的裝備，從來撐不過一集。', '英雄離開前，順手把東西全拆了。', '保固？黑市哪來的保固。', '裝備全毀，歡迎下次再來。', '不知道誰又按到自爆按鈕了。'],
      gearSlot: { lair: '基地又炸了。反派的基地哪次沒炸？', henchmen: '嘍囉們全都領便當了。' },
      next: '繼續', skip: '跳過', tapFast: '點一下畫面，可以加快播放',
      st: { start: '{h}登場！', hit: '{v}出手！', prison: '{v}被抓進監獄！', hold: '{v}擋住了反擊！', falls: '{h}倒下了！', cap: '{v}抓走了英雄！', nocap: '沒人能把英雄帶走！', free: '{h}全身而退！', late: '{v}來晚了。', yours: '你的反派', strikeTag: '反擊 {n}', held: '擋住了', jail: '送進監獄', safe: '安全！ +{n}', alarm: '英雄要逃了！', paused: '戲劇性停頓！', left: '還剩 {n} 次', stakeLeft: '這次停頓救了你。還剩 {n} 次停頓。', stakeLeft1: '這次停頓救了你。還剩 1 次停頓。', stakeNone: '停頓用完了。再骰到 {f}，英雄就逃走。', bank: '帶走！', fled: '逃走了！', pause: '戲劇性停頓', escFaces: '骰到 {f} 英雄就逃走', nextFaces: '下一句：骰到 {f} 英雄就逃走', monoFame: '獨白名聲', thisLine: '這句', nextLine: '下一句', speaks: '{v}開始獨白！' },
      monoH: '反派獨白', monoHint: '每多講一句，名聲加得更多，英雄也更可能逃走。骰到 {k} 以下英雄就逃了，骰到 6 一定安全。',
      speak: '再講一句', stop: '「帶走！」', reroll: '重擲', line: '第 {n} 句', gained: '目前獨白名聲 +{n}',
      pauseLeft: '還有 {n} 次戲劇性停頓', escaped: '英雄逃走了！', safe: '安全！', escapeNow: '骰到 {r}，英雄要逃了！',
      banked: '收工。抓到英雄 +4，獨白 +{n}。', fled: '英雄逃走了，抓捕和獨白的名聲都沒了。', botMono: '{v}（{who}）開始獨白',
      payH: '結帳', fate: { cap: '抓到英雄', esc: '英雄逃走', def: '進監獄', late: '來晚了', ok: '全身而退' },
      leaves: '帶著英雄回基地炫耀，不會再來', gloats: '帶著英雄回基地炫耀', comesBack: '下回合再來，預算 +{n}', haggled: '被殺價',
      fameRound: '名聲', goldRound: '金幣', villainCol: '反派', shopCol: '店',
      prisonBreak: '反派名單用完了，監獄裡和出城的反派全都回到街上。',
      upgH: '升級你的店', upgHint: '每種升級每家店只能買一次。', fenceH: '銷贓：點一件庫存賣回去（價錢 −1）',
      upg: { neon: '櫥窗平手時你贏', rope: '別家挖不走你的老主顧', back: '庫存上限 8 → 11', fence: '每回合可以把一件庫存賣回去' },
      lastUpg: '這是最後一回合，霓虹招牌、天鵝絨圍繩和後倉都用不到了。銷贓管道還是可以換錢。',
      nextRound: '下一回合', finish: '結算',
      endH: '最終結算', score: '總分', scoreHint: '總分是名聲，加上每 7 金幣換 1 分。', winner: '{who}贏了！', youWin: '你贏了！',
      again: '再開一家店', home: '回主選單', quit: '要離開嗎？店會存起來，下次可以繼續。', leave: '離開', stay: '繼續玩',
      newRound: '第 {n} 回合', heroArrives: '本週的英雄是{h}', go: '開始批貨',
      peekTip: '長按卡片，可以看完整的卡。',
      gallery: '卡片圖鑑', gTab: { item: '物品', legend: '傳奇', villain: '反派', hero: '英雄' }, gSort: '排序', gAll: '全部',
      sorts: { slot: '欄位', style: '風格', price: '價錢', M: '威脅', G: '防禦', R: '魅力', budget: '預算', round: '回合', hp: '體力', strike: '反擊', escape: '脫逃', name: '名字' },
      fcCat: '地下補給目錄 · 1966', fcVip: 'VIP 客戶檔案', fcMost: '本週頭號麻煩人物', fcAuc: '黑市拍賣 · 傳奇', anySlot: '任一欄位', tapClose: '點一下關閉', tapCloseSave: '點一下關閉・長按存成圖片',
      level: '電腦難度', lv: { easy: '小販', normal: '老闆', hard: '黑市大亨' },
      kingpin: '黑市大亨名聲在外：三家對手開局各有 4 點名聲。英雄也比較耐打，每位體力 +1。', musicT: '音樂', sfxT: '音效',
      rec: '戰績（{lv}）：第一名 {a} · 第二名 {b} · 第三名 {c} · 第四名 {d}', place: '你是第 {n} 名',
      about: '<a href=https://inkquestenglish.com style=color:inherit;text-decoration:underline;text-decoration-thickness:1px>InkQuest</a>製作，第{b}版。', resetRec: '清除戰績', resetSure: '再點一次就清除', resetDone: '戰績已清除',
      best: '年度最佳反派', bestCaught: '抓到{h}', bestFame: '名聲 +{n}', bestWhen: '{shop} · 第 {r} 回合', bestSave: '存成圖片', bestFoot: '反派補給站 · InkQuest',
      set: { lang: '語言', music: '音樂', sfx: '音效', vol: '音量', on: '開', off: '關', clear: '清除存檔', clearAgain: '再點一次就清除', cleared: '存檔已清除', close: '關閉',
        a2hs: '用 Safari 開這個網頁，點分享按鈕，再選「加入主畫面」，就能像 App 一樣全螢幕玩，存檔也比較不會不見。' },
      lines: ['「哎呀呀，看看是誰終於大駕光臨了。」', '「坐得舒服嗎？好日子不長囉。」', '「在你走之前，容我說明一下我的天才計畫。」', '「其實你跟我，沒有那麼不一樣。」', '「加入我吧，我們一起統治這座城市！」'],
    },
    en: {
      title: 'Villain Supplies', sub: '反派補給站', tag: 'UNDERGROUND SUPPLY CATALOG · FALL 1966',
      newGame: 'Open a new shop', cont: 'Continue your shop', netBtn: 'Play online',
      net: { title: 'Play online', sub: '2 to 4 players, one phone each. Computer shops fill the empty seats.', name: 'Your name', create: 'Create a room', join: 'Join a room', code: 'Room code', codeHint: "Enter the 4-digit code on the host's screen",
        go: 'Join', waitJoin: 'Ask your friends to open Play online, choose Join a room and enter this code.', players: 'Shops', bot: 'Computer', start: 'Start', needOne: 'At least one friend has to join', waitHost: 'Waiting for the host to start…',
        connecting: 'Connecting…', noRoom: "Couldn't find that room. Check the code, or ask the host to create a new room.", fail: "Can't reach the matchmaking server. Check the internet connection and try again.", direct: "Found the room, but the phones couldn't connect directly. This network may be blocking it. Try another network, such as the same Wi-Fi on both.",
        stepServer: '1/3  Reaching the matchmaking server…', stepFind: '2/3  Server reached. Looking for the room…', stepRoom: "3/3  Room found. Connecting to the host's phone…",
        lost: 'Connection lost', retrying: 'Reconnecting…', hostGone: 'Waiting for the host to come back…', menu: 'Main menu', leave: 'Leave', cancel: 'Cancel', full: 'This room is full, or its game has already started.',
        dropped: '{p} lost the connection. Waiting for them…', away: "{p} isn't back yet. The computer plays their shop for now.", old: 'Different versions: this phone has build {a}, the other has build {b}. Close the app fully on both phones and reopen it to update.', offline: 'offline', back: '{p} is back!', left: '{p} left. The computer takes over their shop.', hostLeft: 'The host left the game.',
        waiting: 'Waiting for {p}…', waitAll: 'Waiting for the other shops…', monoOther: '{p} is monologuing…', pn: 'Player {n}', youMark: ' (you)', quitHost: 'Leave? This online game ends, and everyone goes back to the main menu.', quitGuest: "Leave? The computer takes over your shop, and you can't come back to this game." }, how: 'How to play', settings: 'Settings', langBtn: '中文',
      you: 'Your shop', gold: 'Gold', fame: 'Fame', round: 'Round {n}',
      phase: { draft: 'Wholesale', auction: 'Auction', window: 'Shop Window', outfit: 'Outfit', showdown: 'Showdown', monologue: 'Monologue', payday: 'Payday', upgrade: 'Upgrades', end: 'Final count' },
      slot: { lair: 'Lair', weapon: 'Weapon', gadget: 'Gadget', henchmen: 'Henchmen', swagger: 'Swagger' },
      style: { tech: 'Tech', brute: 'Brute', glam: 'Glam', doom: 'Doom' },
      M: 'Menace', G: 'Guard', R: 'Rizz', budget: 'Budget', hp: 'HP', strike: 'Strike', escape: 'Escape',
      weak: 'Weak to', resist: 'Resists', legend: 'Legendary', villain: 'VIP client', hero: 'Hero of the week', regular: 'Regular', visits: 'Regular ×{n}',
      none: 'none',
      draftH: 'Wholesale: keep one of five', draftHint: 'Pick {p} of 4. The rest go round the table, and you get what the shop before you left.',
      truck: ['It fell off a truck. It\'s free.', 'Don\'t ask where it came from. It\'s free.', 'A shipment went missing at the docks tonight.', 'The driver says he didn\'t see a thing.'],
      stock: 'Your stock', stockOver: 'Anything over the limit goes back at the end of the round, cheapest first.', take: 'Take this one',
      aucH: 'Black Market Auction', aucHint: 'All four shops bid in secret. The top bid pays and takes it. On a tie the shop with less fame wins; if that ties too, nobody does. Bid 0 to pass.',
      aucTwo: 'Two are up. Tap the one you want first.', bid: 'Bid {n} gold', yourGold: 'You have {n} gold',
      winOther: '{who} took it for {n} gold', winYou: 'You won it for {n} gold!', noWin: 'A tie, so nobody won. It stays up next round.', noBids: 'Nobody bid. Next round a second legendary goes up with it.',
      lastRound: 'Anything you win in the last round can only be sold this round.',
      winH: 'Dress your window', winHint: 'Check who\'s in town first. A new villain looks for a window in their own style, and only then for the priciest one. A villain lured in by your window haggles 2 gold off if they don\'t get that item.',
      inTown: 'New villains in town', regulars: 'Regulars', leaveEmpty: 'Leave it empty', show: 'Show this',
      regularHint: 'Your Regular, {v}, is coming back with {b} gold to spend. Show something pricey so no rival can poach them.',
      roped: 'Your Velvet Rope stops poachers, so show whatever you like.',
      winRevealH: 'Who walked into which shop', poached: '{to} poached {v} from {from}!',
      outH: 'Outfit {v}', outHint: 'One item per slot; a legendary fills any free slot. The total can\'t go over the budget.',
      capRule: 'When the hero falls, the villain who did the most damage and is still standing captures them.',
      cost: 'Cost', menaceVs: 'Menace vs the hero', guardVs: 'Guard vs Strike', pauses: 'Rizz (Dramatic Pauses)', pay: 'Income',
      guardOk: 'The hero\'s Strike can\'t knock them down.', guardBad: 'If the hero is still standing after they attack, the Strike sends them to Prison, and they can\'t capture.',
      bait: 'Window item not sold: haggles −2', styleBonus: 'Style bonus', sell: 'Sell', overBudget: 'Over budget',
      weakNote: 'hero is weak to {s}, +2', resistNote: 'hero resists {s}, −1',
      sdH: 'Showdown: {h}', sdStart: '{h} arrives with {n} HP.', attack: '{v} ({who}) attacks for {d}.',
      strikeBack: '{h} strikes back! {v} goes to Prison.', holds: '{v} shrugs off the strike.', falls: '{h} goes down!',
      captured: '{v} did the most damage and takes the hero!', noCapturer: 'Every villain who hit the hero is in Prison, so nobody can take them away.',
      late: '{v} arrives too late and looms menacingly in the background (fame +{n}).', freeH: '{h} walks away. Nobody captures them this round.',
      gear: ['Villain gear never survives the episode.', 'On the way out, the hero smashed everything.', 'Warranty? This is the black market.', 'All gear destroyed. Do come again.', 'Someone leaned on the self-destruct button again.'],
      gearSlot: { lair: 'The lair blew up. They always do.', henchmen: 'The henchmen have all been written out of the script.' },
      next: 'Next', skip: 'Skip', tapFast: 'Tap the screen to speed up',
      st: { start: '{h} takes the stage!', hit: '{v} attacks!', prison: '{v} goes to Prison!', hold: '{v} holds against the strike!', falls: '{h} goes down!', cap: '{v} takes the hero!', nocap: 'Nobody can take the hero away!', free: '{h} walks away!', late: '{v} arrives too late.', yours: 'Your villain', strikeTag: 'Strike {n}', held: 'Held!', jail: 'PRISON', safe: 'Safe! +{n}', alarm: 'Breaking free!', paused: 'Dramatic Pause!', left: '{n} left', stakeLeft: 'The Pause saved you. {n} Pauses left.', stakeLeft1: 'The Pause saved you. 1 Pause left.', stakeNone: 'No Pauses left. Roll {f} and the hero escapes.', bank: 'Take them away!', fled: 'Escaped!', pause: 'Dramatic Pauses', escFaces: 'Roll {f} and the hero escapes', nextFaces: 'Next line: roll {f} and the hero escapes', monoFame: 'Monologue fame', thisLine: 'this line', nextLine: 'next line', speaks: '{v} begins to monologue!' },
      monoH: 'The Monologue', monoHint: 'Each line pays more fame, and makes the hero likelier to escape. A roll of {k} or less frees the hero; a 6 is always safe.',
      speak: 'One more line', stop: '"Take them away!"', reroll: 'Reroll', line: 'Line {n}', gained: 'Monologue fame so far +{n}',
      pauseLeft: '{n} Dramatic Pauses left', escaped: 'The hero escaped!', safe: 'Safe!', escapeNow: 'Rolled {r}. The hero is breaking free!',
      banked: 'Banked. Capture +4, monologue +{n}.', fled: 'The hero escaped: no capture or monologue fame.', botMono: '{v} ({who}) begins to monologue',
      payH: 'Payday', fate: { cap: 'captured', esc: 'hero escaped', def: 'to Prison', late: 'too late', ok: 'walked away' },
      leaves: 'leaves town with the hero to gloat', gloats: 'takes the hero home to gloat', comesBack: 'back next round, budget +{n}', haggled: 'haggled',
      fameRound: 'Fame', goldRound: 'Gold', villainCol: 'Villain', shopCol: 'Shop',
      prisonBreak: 'The villain list ran out, so everyone in Prison or off gloating is back on the street.',
      upgH: 'Upgrade your shop', upgHint: 'Each upgrade can be bought once per shop.', fenceH: 'Fence: tap a stock item to sell it back (price −1)',
      upg: { neon: 'You win window ties', rope: 'Rivals can\'t poach your Regular', back: 'Stock limit 8 → 11', fence: 'Sell one stock item back each round' },
      lastUpg: 'This is the last round, so the Neon Sign, Velvet Rope and Back Room won\'t do anything. The Fence still pays.',
      nextRound: 'Next round', finish: 'Final count',
      endH: 'The final count', score: 'Score', scoreHint: 'Score is fame plus 1 for every 7 gold.', winner: '{who} wins!', youWin: 'You win!',
      again: 'Open another shop', home: 'Main menu', quit: 'Leave? Your shop is saved, and you can carry on later.', leave: 'Leave', stay: 'Keep playing',
      newRound: 'Round {n}', heroArrives: 'This week\'s hero is {h}', go: 'Start the wholesale',
      peekTip: 'Press and hold a card to see it full size.',
      gallery: 'Card gallery', gTab: { item: 'Items', legend: 'Legendary', villain: 'Villains', hero: 'Heroes' }, gSort: 'Sort', gAll: 'All',
      sorts: { slot: 'Slot', style: 'Style', price: 'Price', M: 'Menace', G: 'Guard', R: 'Rizz', budget: 'Budget', round: 'Round', hp: 'HP', strike: 'Strike', escape: 'Escape', name: 'Name' },
      fcCat: 'UNDERGROUND SUPPLY CATALOG · 1966', fcVip: 'VIP CLIENT FILE', fcMost: 'MOST WANTED THIS WEEK', fcAuc: 'AUCTION · LEGENDARY', anySlot: 'Any slot', tapClose: 'Tap to close', tapCloseSave: 'Tap to close · Hold to save a picture',
      level: 'Computer level', lv: { easy: 'Peddler', normal: 'Shopkeeper', hard: 'Kingpin' },
      kingpin: 'Kingpins\' reputations precede them: each rival shop starts with 4 fame. The heroes are tougher too, with 1 extra HP each.', musicT: 'Music', sfxT: 'Sound',
      rec: 'Record ({lv}): 1st {a} · 2nd {b} · 3rd {c} · 4th {d}', place: 'You finished {n}',
      about: 'Made by <a href=https://inkquestenglish.com style=color:inherit;text-decoration:underline;text-decoration-thickness:1px>InkQuest</a>. Build {b}.', resetRec: 'Clear record', resetSure: 'Tap again to clear', resetDone: 'Record cleared',
      best: 'Villain of the Year', bestCaught: 'Captured {h}', bestFame: 'Fame +{n}', bestWhen: '{shop} · Round {r}', bestSave: 'Save picture', bestFoot: 'Villain Supplies · InkQuest',
      set: { lang: 'Language', music: 'Music', sfx: 'Sound', vol: 'Volume', on: 'On', off: 'Off', clear: 'Clear saved game', clearAgain: 'Tap again to clear', cleared: 'Saved game cleared', close: 'Close',
        a2hs: 'Open this page in Safari, tap Share, then Add to Home Screen. The game then runs full screen like an app, and your save is less likely to disappear.' },
      lines: ['"Well, well, well. Look who finally dropped in."', '"Comfortable? You won\'t be for long."', '"Before you go, allow me to explain my brilliant plan."', '"We\'re not so different, you and I."', '"Join me, and together we will rule this city!"'],
    },
  };
  // first launch (nothing saved): the phone's language; Chinese of any kind plays in Chinese, anything else in English
  const sysLang = () => (/^zh/i.test((navigator.languages && navigator.languages[0]) || navigator.language || 'zh') ? 'zh' : 'en');
  let lang = localStorage.getItem(LANGKEY) || sysLang();
  const other = () => (lang === 'zh' ? 'en' : 'zh');
  const t = (k, vars, L) => {
    let s = k.split('.').reduce((o, p) => o && o[p], W[L || lang]);
    if (s == null) return k;
    if (vars) for (const [a, b] of Object.entries(vars)) s = s.split('{' + a + '}').join(b);
    return s;
  };
  const nm = (o, L) => o[L || lang];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- settings ----------
  const S = Object.assign({ music: true, sfx: true, vol: 0.8, peekSeen: false, level: 'easy' }, (() => { try { return JSON.parse(localStorage.getItem(SETKEY)) || {}; } catch (e) { return {}; } })());
  const saveSet = () => { try { localStorage.setItem(SETKEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };
  if (AU) AU.set({ music: S.music, sfx: S.sfx, vol: S.vol });
  const sfx = n => AU && AU.sfx(n);
  document.addEventListener('pointerdown', () => AU && AU.unlock(), { capture: true });

  const REC = (() => { try { return JSON.parse(localStorage.getItem(RECKEY)) || {}; } catch (e) { return {}; } })();
  const saveRec = () => { try { localStorage.setItem(RECKEY, JSON.stringify(REC)); } catch (e) { /* private mode */ } };
  const recLine = lv => { const r = REC[lv] || [0, 0, 0, 0]; return t('rec', { lv: t('lv.' + lv), a: r[0], b: r[1], c: r[2], d: r[3] }); };
  // the record as four drawn awards: gold, silver and bronze cups, and a ribbon for 4th
  const cup = c => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v5a5 5 0 0 1-10 0z" fill="${c}" stroke="#2b2622" stroke-width="1.4"/><path d="M7 5H4v1.5A3.5 3.5 0 0 0 7.5 10M17 5h3v1.5A3.5 3.5 0 0 1 16.5 10" fill="none" stroke="#2b2622" stroke-width="1.6"/><rect x="10.8" y="12.5" width="2.4" height="4" fill="#2b2622"/><rect x="7.5" y="16.5" width="9" height="3.6" rx="1" fill="${c}" stroke="#2b2622" stroke-width="1.4"/></svg>`;
  const ribbon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 13l-3 9 4-2 2 3 2-8zM16 13l3 9-4-2-2 3-2-8z" fill="#2a8c82" stroke="#2b2622" stroke-width="1.2"/><circle cx="12" cy="9" r="6.5" fill="#2a8c82" stroke="#2b2622" stroke-width="1.4"/><circle cx="12" cy="9" r="3.6" fill="#f4ecd8" stroke="#2b2622" stroke-width="1"/></svg>`;
  const recHTML = lv => { const r = REC[lv] || [0, 0, 0, 0], icons = [cup('#e0a526'), cup('#c9ccd1'), cup('#b5703f'), ribbon];
    return `<b>${esc(t('lv.' + lv))}</b>` + r.map((n, i) => `<span>${icons[i]}${n}</span>`).join(''); };
  // your place: shops still tied after every tie-break share the better place
  function myPlace(res) {
    const sc = s => res.scores[s], same = (a, b) => sc(a).score === sc(b).score && sc(a).gold === sc(b).gold && sc(a).prisons === sc(b).prisons;
    let i = res.ranking.indexOf(ME());
    while (i > 0 && same(res.ranking[i - 1], ME())) i--;
    return i;
  }

  // ---------- game holder ----------
  let G = null;
  // the seat this device plays: 0 in solo games and for the network host, the host's seat number for a guest
  const ME = () => (G && G.me) || 0;
  const others = () => G.state.seats.map((_, s) => s).filter(s => s !== ME());
  const ui = { sel: null, sel2: null, bid: 0, outfit: [], buy: [], fence: null, timer: null };

  const human = s => G.humans && G.humans[s];
  function shopName(s, L) { return s === ME() ? t('you', null, L) : human(s) ? human(s).name : B.PERSONALITIES[G.bots[s]][L || lang]; }
  function shortName(s) { if (s === ME()) return t('you'); if (human(s)) return human(s).name; const n = B.PERSONALITIES[G.bots[s]][lang]; return lang === 'zh' ? n : n.replace(/'s .*/, ''); }
  function save() { if (G && G.role === 'join') return; try { localStorage.setItem(SAVE, JSON.stringify(G, (k, v) => k === 'timer' ? undefined : v)); } catch (e) { /* storage full or private */ } }
  function load() { try { const g = JSON.parse(localStorage.getItem(SAVE)); if (g && g.state && g.state.v === 1 && g.state.phase !== 'end') return g; } catch (e) { /* bad save */ } return null; }
  const seatSnap = () => G.state.seats.map(s => ({ fame: s.fame, gold: s.gold, regular: s.regular, upgrades: { ...s.upgrades } }));

  function newGame() {
    const pool = BOT_POOL.slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const bots = [null, ...pool.slice(0, 3)];
    const state = E.newGame({ seed: (Math.random() * 4294967295) >>> 0, names: ['you', ...bots.slice(1)] });
    const L = B.LEVELS[S.level] || {};
    if (L.heroBonus) state.heroBonus = L.heroBonus;
    if (L.headFame) for (let i = 1; i < 4; i++) state.seats[i].fame += L.headFame;
    localStorage.removeItem(NETKEY);
    G = { state, bots, level: S.level, t: Date.now(), logAt: state.log.length, startFame: state.seats.map(s => s.fame), queue: [{ k: 'round' }], truck: Math.floor(Math.random() * 4), snap: null, best: null };
    runBots(); save(); show('game'); render();
  }

  // Let the computer shops answer every request that is theirs; stop when only you are left.
  function runBots() {
    const st = G.state;
    for (let guard = 0; guard < 500 && st.phase !== 'end'; guard++) {
      const bot = E.requests(st).find(r => r.seat !== ME() && (!human(r.seat) || human(r.seat).away));
      if (!bot) break;
      E.submit(st, bot.seat, B.decideAt(st, bot, human(bot.seat) ? 'ledger' : G.bots[bot.seat], G.level || 'normal'));
    }
  }

  // After you choose: record it, let the bots finish, and queue what happened for you to watch.
  function choose(choice) {
    const st = G.state;
    if (G.role === 'join') { // a guest sends the choice; the host's next state shows what happened
      if (G.sent && G.sent === reqKey(st, E.requests(st).find(r => r.seat === ME()))) return; // a second tap
      G.sent = reqKey(st, E.requests(st).find(r => r.seat === ME())); G.sentMono = st.phase === 'monologue';
      NET.send({ t: 'choice', c: choice, key: G.sent });
      ui.sel = null; ui.sel2 = null; ui.outfit = []; ui.buy = []; ui.fence = null; sfx('tap'); render(); return;
    }
    const wasMono = st.phase === 'monologue';
    if (!G.snap) G.snap = seatSnap(); // the rival strip keeps the numbers from before this step until payday
    E.submit(st, ME(), choice);
    afterSubmit(wasMono);
    ui.sel = null; ui.sel2 = null; ui.outfit = []; ui.buy = []; ui.fence = null;
    save(); render();
  }
  // host and solo: let the computer (and dropped-out players' stand-ins) answer, queue what happened, tell the guests
  function afterSubmit(wasMono) { runBots(); digest(wasMono); if (G.role === 'host') broadcast(); }
  function digest(wasMono) {
    const st = G.state;
    const fresh = st.log.slice(G.logAt); G.logAt = st.log.length;
    for (const e of fresh) {
      if (e.t === 'auction') G.queue.push({ k: 'auction', e });
      else if (e.t === 'window') G.queue.push({ k: 'window', e, poaches: fresh.filter(p => p.t === 'poach') });
      else if (e.t === 'prison-break') G.queue.push({ k: 'pbreak' });
      else if (e.t === 'showdown') {
        const slots = new Set(); (st.outfits || []).forEach(o => o.forEach(u => { if (!E.isLegend(st, u)) slots.add(E.card(st, u).slot); }));
        const lines = W.zh.gear.map((_, i) => ['g', i]).concat(Object.keys(W.zh.gearSlot).filter(k => slots.has(k)).map(k => ['s', k]));
        G.queue.push({ k: 'showdown', e, gear: pickOne(lines), rz: st.seats.map((_, sx) => rizzItem(st, sx)) });
      } else if (e.t === 'monologue') {
        const sdq = G.queue.find(x => x.k === 'showdown' && x.e.round === e.round);
        G.queue.push({ k: wasMono && e.seat === ME() ? 'monoDone' : 'mono', e, rz: sdq ? sdq.rz[e.seat] : rizzItem(st, e.seat) });
        if (e.seat === ME() && !e.escaped) {
          const sd = st.log.filter(x => x.t === 'showdown' && x.round === e.round).pop(), dmg = sd ? sd.results[ME()].damage : 0;
          const lines = RULES.lineFame.reduce((n, f, i) => (RULES.lineFame.slice(0, i + 1).reduce((a, b) => a + b, 0) <= e.gained ? i + 1 : n), 0);
          const fame = dmg + RULES.captureFame + e.gained, served = st.log.filter(x => x.t === 'window' && x.round === e.round).pop().served;
          if (!G.best || fame > G.best.fame) G.best = { round: e.round, villain: served[ME()], hero: st.heroes[e.round - 1], fame, lines };
        }
      }
      else if (e.t === 'payday') G.queue.push({ k: 'payday', e, fame: st.seats.map((s, i) => s.fame - G.startFame[i]),
        served: st.log.filter(x => x.t === 'window' && x.round === e.round).pop().served,
        mono: st.log.filter(x => x.t === 'monologue' && x.round === e.round).pop() || null, sd: st.log.filter(x => x.t === 'showdown' && x.round === e.round).pop() });
      else if (e.t === 'round') { G.queue.push({ k: 'round' }); G.startFame = st.seats.map(s => s.fame); G.truck = Math.floor(Math.random() * 4); }
    }
    if (st.phase === 'end' && !G.ended) {
      G.queue.push({ k: 'end' }); G.ended = true;
      const lv = G.mode === 'net' ? 'net' : (G.level || 'normal'); REC[lv] = REC[lv] || [0, 0, 0, 0]; REC[lv][myPlace(st.result)]++; saveRec();
      if (G.role === 'join') localStorage.removeItem(NETKEY);
    }
    if (!G.queue.length) G.snap = null;
  }

  // ---------- cards ----------
  const heroArt = h => ART[h.id] || (ART._bg && ART._bg[h.tier - 1]) || ART._stage || '';
  function itemCard(uid, opts) {
    opts = opts || {};
    const st = G.state, c = E.card(st, uid), leg = E.isLegend(st, uid);
    return cardHTML({ kind: leg ? 'legend' : 'item', id: c.id, head: leg ? t('legend') : t('slot.' + c.slot), head2: t('style.' + c.style), name: nm(c), style: c.style, price: c.price,
      stats: [['M', c.m], ['G', c.g], ['R', c.r]], uid, cls: opts.cls, full: (leg ? 'legend' : 'item') + ':' + c.id });
  }
  function villainCard(v, opts) {
    opts = opts || {};
    const d = VIL[v.id], s = E.villainStats(v);
    const head = opts.head || (v.visits ? t('visits', { n: v.visits }) : t('villain'));
    return cardHTML({ kind: 'villain', id: v.id, head, head2: t('style.' + d.style), name: nm(d), style: d.style, price: null,
      stats: [['M', s.m], ['G', s.g], ['R', s.r], ['budget', s.budget]], cls: opts.cls, full: 'villain:' + v.id + ':' + [s.m, s.g, s.r, s.budget].join(',') });
  }
  function statLabel(k) { return t(k); }
  function cardHTML(o) {
    const art = ART[o.id];
    const pn = art
      ? `<div class="pn art-${o.kind === 'legend' ? 'item' : o.kind}"><svg viewBox="0 0 280 200" aria-hidden="true">${art}</svg></div>`
      : `<div class="pn s-${o.style}"><div class="glyph">${esc(o.head2)}</div></div>`;
    const stats = o.stats.map(([k, v]) => `<span>${statLabel(k)}<b>${v}</b></span>`).join('');
    return `<div class="card ${o.kind} ${o.cls || ''}" data-lang="${lang}" data-wintag="${t('phase.window')}"${o.uid ? ` data-uid="${o.uid}"` : ''} data-full="${o.full}"><div class="hd"><span>${esc(o.head)}</span><span>${esc(o.head2)}</span></div>${pn}${o.price != null ? `<div class="price">${o.price}</div>` : ''}<div class="nm">${esc(o.name)}</div><div class="st">${stats}</div></div>`;
  }
  // ---------- full cards (the approved 320 x 480 catalog layout, one language) ----------
  const SC = { tech: '#2a8c82', brute: '#d9533b', glam: '#e0a526', doom: '#2b2622' };
  const speedMark = c => `<svg class="sm" viewBox="0 0 26 22" aria-hidden="true"><g stroke="${c}" stroke-width="3" stroke-linecap="round"><line x1="2" y1="5" x2="24" y2="5"/><line x1="8" y1="11" x2="24" y2="11"/><line x1="2" y1="17" x2="24" y2="17"/></g></svg>`;
  const fcRows = rows => `<div class="fst">${rows.map(([k, v, hot]) => `<div><span>${t(k)}</span><b${hot ? ' class="hot"' : ''}>${v}</b></div>`).join('')}</div>`;
  const fcTag = (txt, bg, fg) => `<span class="ftag" style="background:${bg}${fg ? ';color:' + fg : ''}">${esc(txt)}</span>`;
  function fullCard(kind, id, st) {
    const c = kind === 'item' ? ITM[id] : kind === 'legend' ? LEG[id] : kind === 'villain' ? VIL[id] : HER[id];
    const name = nm(c), fl = (FL[id] || [])[lang === 'zh' ? 0 : 1] || '';
    const accent = { item: '#d9533b', legend: '#e0a526', villain: '#2a8c82', hero: '#e0a526' }[kind], shadow = kind === 'hero' ? '#d9533b' : accent;
    const head = { item: [t('fcCat'), 'No. ' + (D.ITEMS.indexOf(c) + 1)], legend: [t('fcAuc'), '★'], villain: [t('fcVip'), t('style.' + (c.style || ''))], hero: [t('fcMost'), t('round', { n: c.tier })] }[kind];
    const pn = `<div class="pn ${kind === 'hero' ? 'art-hero' : kind === 'villain' ? 'art-villain' : 'art-item'}"><svg viewBox="0 0 280 200" aria-hidden="true">${kind === 'hero' ? heroArt(c) : ART[id] || ''}</svg></div>`;
    const nmw = `<div class="nmw${lang === 'en' && name.length > 16 ? ' long' : ''}"><div class="nmz">${speedMark(accent)}<div class="fnm" style="text-shadow:.9cqi .6cqi 0 ${shadow}">${esc(name)}</div></div><div class="fl">${esc(fl)}</div></div>`;
    let ft;
    if (kind === 'item' || kind === 'legend') {
      const s = st || [c.m, c.g, c.r];
      ft = `<div class="tags">${kind === 'legend' ? fcTag(t('anySlot'), '#e0a526', '#2b2622') : fcTag(t('slot.' + c.slot), '#2a8c82')}${fcTag(t('style.' + c.style), SC[c.style], c.style === 'glam' ? '#2b2622' : '')}</div><div class="frow">${fcRows([['M', s[0]], ['G', s[1]], ['R', s[2]]])}<span class="fprice"${kind === 'legend' ? ' style="background:#e0a526;color:#2b2622"' : ''}>${c.price}G</span></div>`;
    } else if (kind === 'villain') {
      const s = st || [c.m, c.g, c.r, c.budget];
      ft = fcRows([['M', s[0]], ['G', s[1]], ['R', s[2]], ['budget', s[3] + 'G', 1]]);
    } else {
      const hp = st ? st[0] : c.hp;
      ft = `<div class="tags">${fcTag(t('weak') + ' ' + t('style.' + c.weak), SC[c.weak], c.weak === 'glam' ? '#2b2622' : '')}${fcTag(t('resist') + ' ' + t('style.' + c.resist), '#5c6066')}</div>` + fcRows([['hp', hp], ['strike', c.strike], ['escape', c.escape, 1]]);
    }
    return `<div class="fc ${kind}" data-lang="${lang}"><div class="hd"><span>${esc(head[0])}</span><span>${esc(head[1])}</span></div>${pn}${nmw}<div class="ft">${ft}</div></div>`;
  }
  function openFull(spec, fromGallery) {
    const [kind, id, st] = spec.split(':');
    openModal(`<div class="fcwrap" data-close="1"${fromGallery ? ` data-save="${kind}:${id}"` : ''}>${fullCard(kind, id, st ? st.split(',') : null)}<p class="fchint">${t(fromGallery ? 'tapCloseSave' : 'tapClose')}</p></div>`);
    sfx('tap');
  }
  function openModal(html) { const m = $('modal'); m.innerHTML = html; m.hidden = false; }
  // a full card closes with a tap anywhere; other panels close by tapping outside them
  $('modal').addEventListener('click', e => { if (e.target === $('modal') || e.target.closest('[data-close]')) $('modal').hidden = true; });

  // ---------- long press: the full card ----------
  // Touch events, not pointer events: iOS Safari cancels a held pointer before the timer fires.
  let pressT = null, px = 0, py = 0, pressed = null;
  function startPress(target, x, y) {
    const c = target.closest && (target.closest('[data-save]') || target.closest('[data-full]')); if (!c || !(c.dataset.save || c.dataset.full)) return;
    px = x; py = y; clearTimeout(pressT);
    pressT = setTimeout(() => {
      pressed = c; if (navigator.vibrate) navigator.vibrate(10);
      if (!S.peekSeen) { S.peekSeen = true; saveSet(); const tip = document.querySelector('.peektip'); if (tip) tip.remove(); }
      if (c.dataset.save) openCardPicture(c.dataset.save); else openFull(c.dataset.full);
    }, 420);
  }
  function endPress() { clearTimeout(pressT); if (window.scrollY || document.documentElement.scrollTop) window.scrollTo(0, 0); }
  // a new touch clears the guard left by a long press (iOS may or may not send a click after it)
  document.addEventListener('touchstart', e => { pressed = null; const p = e.touches[0]; startPress(e.target, p.clientX, p.clientY); }, { passive: true });
  document.addEventListener('touchmove', e => { const p = e.touches[0]; if (Math.hypot(p.clientX - px, p.clientY - py) > 10) endPress(); }, { passive: true });
  // iOS Safari can still send a click after a long press even when the touchend is cancelled, so the guard stays on until that click or the next touch
  document.addEventListener('touchend', e => { endPress(); if (pressed) e.preventDefault(); }, { passive: false });
  document.addEventListener('touchcancel', endPress);
  document.addEventListener('mousedown', e => startPress(e.target, e.clientX, e.clientY));
  document.addEventListener('mouseup', endPress);
  document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('[data-full],[data-save]')) e.preventDefault(); });
  // the press that opened the full card doesn't also count as a tap (on the card, or on the card that just opened)
  document.addEventListener('click', e => { if (pressed) { pressed = null; e.stopPropagation(); e.preventDefault(); } }, true);

  // ---------- frame ----------
  function show(which) { ['home', 'game', 'how', 'gal'].forEach(id => { $(id).hidden = id !== which; }); }
  function music() {
    if (!AU) return;
    if (!G) return AU.track('title');
    const q = G.queue[0], k = q ? q.k : G.state.phase;
    const map = { round: 'backroom', draft: 'backroom', auction: 'backroom', window: 'showroom', pbreak: 'showroom', outfit: 'showroom', showdown: 'showdown', mono: 'showdown', monoDone: 'showdown', monologue: 'showdown', payday: 'payday', upgrade: 'payday', end: 'payday' };
    AU.track(map[k] || 'backroom', ['auction', 'monologue', 'mono', 'monoDone'].includes(k) ? 1 : 0);
  }
  function renderTop() {
    const st = G.state, q = G.queue[0];
    const ph = q ? { round: 'draft', auction: 'auction', window: 'window', pbreak: 'window', showdown: 'showdown', mono: 'monologue', monoDone: 'monologue', payday: 'payday', end: 'end' }[q.k] : st.phase;
    const rn = Math.min(st.round, RULES.rounds);
    $('g-ph').textContent = (lang === 'zh' ? '第' + rn + '回合' : 'R' + rn + '/' + RULES.rounds) + ' · ' + t('phase.' + ph);
    const seats = (G.snap && G.queue.length) ? G.snap : st.seats;
    $('g-me').innerHTML = `${t('fame')} <b>${seats[ME()].fame}</b> · ${t('gold')} <b>${seats[ME()].gold}</b>`;
    $('b-lang2').textContent = lang === 'zh' ? 'EN' : '中';
    const h = E.hero(st);
    $('g-hero').innerHTML = `<div class="thumb"><svg viewBox="0 0 280 200">${heroArt(h)}</svg></div><div><div class="hn">${esc(nm(h))}</div><div class="hs">${t('hp')} ${E.heroHp(st)} · ${t('strike')} ${h.strike} · ${t('escape')} ${h.escape} · ${t('weak')} ${t('style.' + h.weak)} · ${t('resist')} ${t('style.' + h.resist)}</div></div>`;
    $('g-rivals').innerHTML = others().map(s => {
      const seat = seats[s], reg = seat.regular;
      const marks = (seat.upgrades.neon ? `<span class="mk">${lang === 'zh' ? '霓虹' : 'Neon'}</span>` : '') + (seat.upgrades.rope ? `<span class="mk">${lang === 'zh' ? '圍繩' : 'Rope'}</span>` : '');
      return `<div class="rival"><div class="rn">${esc(shortName(s))}${marks}</div><div class="rr">${t('fame')} <b>${seat.fame}</b> · ${t('gold')} <b>${seat.gold}</b></div><div class="rr">${reg ? esc(nm(VIL[reg.id])) : '—'}</div></div>`;
    }).join('');
  }
  function foot(html) { $('g-foot').innerHTML = html; }
  function main(html) { const m = $('g-main'), y = m.scrollTop; m.innerHTML = html; m.scrollTop = y; }

  function render() {
    if (!G) return;
    clearInterval(ui.timer); clearTimeout(ui.timer); $('game').classList.remove('staged'); $('g-main').onclick = null;
    const st = G.state;
    if (!G.queue.length) G.snap = null;
    renderTop(); music();
    $('g-main').scrollTop = 0;
    const q = G.queue[0];
    if (q) { ui.shown = 'q'; return renderReveal(q); }
    const req = E.requests(st).find(r => r.seat === ME());
    if (!req || (G.role === 'join' && G.sent && G.sent === reqKey(st, req))) return viewWait();
    ui.shown = reqKey(st, req);
    ({ draft: viewDraft, bid: viewBid, window: viewWindow, outfit: viewOutfit, speak: viewMono, reroll: viewMono, upgrade: viewUpgrade })[req.type](req);
  }
  function nextReveal() { G.queue.shift(); if (!G.queue.length) G.snap = null; save(); render(); }

  // ---------- your choices ----------
  function stockRow(cls) {
    const s = G.state.seats[ME()], lim = E.stockLimit(s);
    return `<h3>${t('stock')} (${s.stock.length}/${lim})</h3>${s.stock.length > lim ? `<p class="hint">${t('stockOver')}</p>` : ''}<div class="grid">${s.stock.map(u => itemCard(u, { cls })).join('') || `<p class="hint">${t('none')}</p>`}</div>`;
  }
  function tapCards(uids, fn) { $('g-main').querySelectorAll('.card[data-uid]').forEach(el => { if (uids.includes(el.dataset.uid)) el.onclick = () => fn(el.dataset.uid); }); }
  const peekTip = () => (S.peekSeen ? '' : `<p class="hint peektip">${t('peekTip')}</p>`);

  function viewDraft(req) {
    main(`<h2>${t('draftH')}</h2><p class="hint">${t('draftHint', { p: req.pick })} <b>${esc(W[lang].truck[G.truck || 0])}</b></p>${peekTip()}<div class="grid">${req.hand.map(u => itemCard(u, { cls: ui.sel === u ? 'sel' : '' })).join('')}</div>${stockRow('dim')}`);
    tapCards(req.hand, u => { ui.sel = u; sfx('tap'); viewDraft(req); });
    foot(`<button class="btn go" id="act" ${ui.sel ? '' : 'disabled'}>${t('take')}</button>`);
    $('act').onclick = () => { sfx('card'); choose({ pick: ui.sel }); };
  }

  function viewBid(req) {
    const st = G.state;
    if (ui.sel2 == null || !req.lot.includes(ui.sel2)) ui.sel2 = req.lot[0];
    ui.bid = Math.min(ui.bid, req.max);
    main(`<h2>${t('aucH')}</h2><p class="hint">${t('aucHint')}${st.round >= RULES.rounds ? ' ' + t('lastRound') : ''}</p>${req.lot.length > 1 ? `<p class="hint"><b>${t('aucTwo')}</b></p>` : ''}<div class="grid big">${req.lot.map(u => itemCard(u, { cls: req.lot.length > 1 && ui.sel2 === u ? 'sel' : '' })).join('')}</div>
      <div class="panel"><div class="hint" style="text-align:center">${t('yourGold', { n: req.max })}</div><div class="stepper"><button class="btn" id="m">−</button><div class="val">${ui.bid}</div><button class="btn" id="p">+</button></div></div>${stockRow('dim')}`);
    tapCards(req.lot, u => { ui.sel2 = u; sfx('tap'); viewBid(req); });
    $('m').onclick = () => { ui.bid = Math.max(0, ui.bid - 1); sfx('coin'); viewBid(req); };
    $('p').onclick = () => { ui.bid = Math.min(req.max, ui.bid + 1); sfx('coin'); viewBid(req); };
    foot(`<button class="btn go" id="act">${t('bid', { n: ui.bid })}</button>`);
    $('act').onclick = () => { const b = ui.bid; ui.bid = 0; choose({ bid: b, take: ui.sel2 }); };
  }

  function viewWindow(req) {
    const st = G.state, me = st.seats[ME()];
    const regs = st.seats.map((s, i) => (s.regular ? { s: i, v: s.regular } : null)).filter(Boolean);
    let tip = '';
    if (me.regular) tip = me.upgrades.rope ? t('roped') : t('regularHint', { v: nm(VIL[me.regular.id]), b: E.villainStats(me.regular).budget });
    main(`<h2>${t('winH')}</h2><p class="hint">${t('winHint')}</p>${tip ? `<p class="hint"><b>${tip}</b></p>` : ''}
      <h3>${t('inTown')}</h3><div class="grid">${req.town.map(id => villainCard({ id, visits: 0 })).join('') || `<p class="hint">${t('none')}</p>`}</div>
      ${regs.length ? `<h3>${t('regulars')}</h3><div class="grid">${regs.map(r => villainCard(r.v, { head: shortName(r.s) + (r.v.visits > 1 ? ' ×' + r.v.visits : '') })).join('')}</div>` : ''}
      ${stockRow('')}`);
    $('g-main').querySelectorAll('.card[data-uid]').forEach(el => { if (ui.sel === el.dataset.uid) el.classList.add('sel'); });
    tapCards(req.stock, u => { ui.sel = ui.sel === u ? null : u; sfx('tap'); viewWindow(req); });
    foot(`<button class="btn" id="none">${t('leaveEmpty')}</button><button class="btn go" id="act" ${ui.sel ? '' : 'disabled'}>${t('show')}</button>`);
    $('none').onclick = () => choose({ item: null });
    $('act').onclick = () => choose({ item: ui.sel });
  }

  function outfitStats(req, items) {
    const st = G.state, v = req.villain, vs = E.villainStats(v), h = E.hero(st);
    let m = vs.m, g = vs.g, r = vs.r, cost = 0, pay = 0, bonus = 0;
    for (const u of items) { const c = E.card(st, u); m += c.m; g += c.g; r += c.r; cost += c.price; pay += c.price; if (c.style === vs.style) { pay += RULES.styleBonus; bonus += RULES.styleBonus; } }
    const win = st.windows[ME()], bait = !v.regular && win != null && !items.includes(win);
    if (bait) pay = Math.max(0, pay - RULES.baitSwitch);
    return { m: E.menaceVs(h, vs.style, m), g, r, cost, pay, bonus, bait, budget: vs.budget, style: vs.style, h };
  }
  function viewOutfit(req) {
    const st = G.state, v = req.villain, d = VIL[v.id];
    const s = outfitStats(req, ui.outfit), h = s.h;
    const note = s.style === h.weak ? ' (' + t('weakNote', { s: t('style.' + h.weak) }) + ')' : s.style === h.resist ? ' (' + t('resistNote', { s: t('style.' + h.resist) }) + ')' : '';
    const win = st.windows[ME()];
    main(`<h2>${t('outH', { v: nm(d) })}</h2><p class="hint">${t('outHint')} ${t('capRule')}</p>
      <div style="display:flex;gap:10px;align-items:flex-start"><div style="width:120px;flex:none">${villainCard(v)}</div>
      <div class="panel" style="flex:1;margin:0"><div class="kv">
        <span>${t('cost')}</span><b class="${s.cost > s.budget ? 'warn' : ''}">${s.cost} / ${s.budget}</b>
        <span>${t('menaceVs')}</span><b>${s.m}${note}</b>
        <span>${t('guardVs')}</span><b class="${s.g >= h.strike ? 'ok' : 'warn'}">${s.g} / ${h.strike}</b>
        <span>${t('pauses')}</span><b>${s.r}</b>
        <span>${t('pay')}</span><b>${s.pay}${s.bonus ? ` <small>(${t('styleBonus')} +${s.bonus})</small>` : ''}</b>
      </div><p class="hint" style="margin:6px 0 0">${s.g >= h.strike ? t('guardOk') : t('guardBad')}${s.bait ? `<br><span class="warn">${t('bait')}</span>` : ''}</p></div></div>
      <h3>${t('stock')}</h3><div class="grid">${req.stock.map(u => itemCard(u, { cls: (ui.outfit.includes(u) ? 'sel' : '') + (u === win && !v.regular ? ' win' : '') })).join('')}</div>`);
    tapCards(req.stock, u => {
      if (ui.outfit.includes(u)) ui.outfit = ui.outfit.filter(x => x !== u);
      else {
        if (!E.isLegend(st, u)) { const sl = E.card(st, u).slot; ui.outfit = ui.outfit.filter(x => E.isLegend(st, x) || E.card(st, x).slot !== sl); }
        ui.outfit.push(u);
        const err = E.outfitError(st, ME(), ui.outfit); if (err && /slots/.test(err)) ui.outfit = ui.outfit.filter(x => x !== u);
      }
      sfx('tap'); viewOutfit(req);
    });
    const err = E.outfitError(st, ME(), ui.outfit);
    foot(`<div class="note">${err ? t('overBudget') : ''}</div><button class="btn go" id="act" ${err ? 'disabled' : ''}>${t('sell')}</button>`);
    $('act').onclick = () => { sfx('sale'); choose({ items: ui.outfit.slice() }); };
  }

  function viewMono(req) {
    const st = G.state, m = st.mono, h = E.hero(st), vid = st.served[ME()].id;
    $('game').classList.add('staged');
    const sdq = st.log.filter(x => x.t === 'showdown' && x.round === st.round).pop(), total = sdq ? (sdq.order.find(o => o.seat === ME()) || {}).r || 0 : m.pauses;
    const last = m.rolls[m.rolls.length - 1], bad = req.type === 'reroll';
    const lineNo = req.type === 'speak' ? m.line + 1 : m.line;
    const showLine = W[lang].lines[(last != null ? m.line : lineNo) - 1];
    const escAt = Math.min(5, req.escapeAt);
    const used = total - m.pauses;
    let overlay = '';
    if (last != null) overlay = bad ? ovl('paused', t('st.paused')) : ovl('safe', t('st.safe', { n: RULES.lineFame[m.line - 1] }));
    const fTxt = escAt <= 1 ? '1' : '1–' + escAt;
    const stake = bad ? (m.pauses > 0 ? t(m.pauses === 1 ? 'st.stakeLeft1' : 'st.stakeLeft', { n: m.pauses }) : t('st.stakeNone', { f: fTxt })) : '';
    main(monoHTML({ vid, item: ui.rz && ui.rz.round === st.round ? ui.rz.item : (ui.rz = { round: st.round, item: rizzItem(st, ME()) }).item, heroId: h.id,
      line: showLine, escAt, roll: last != null ? last : 0, bad, next: last != null && !bad, total, used, just: bad, stake, stakeBad: bad && m.pauses === 0, gained: m.gained, lineFame: req.type === 'speak' ? RULES.lineFame[lineNo - 1] : RULES.lineFame[m.line - 1], overlay }));
    const go = act => { sfx('dice'); choose({ act }); const s2 = G.state; if (s2.phase === 'monologue' && E.requests(s2).some(q => q.type === 'reroll')) setTimeout(() => sfx('escape'), 380); };
    if (req.type === 'speak') { foot(`<button class="btn" id="stop">${t('stop')}</button><button class="btn go" id="go">${t('speak')}</button>`); $('go').onclick = () => go('speak'); }
    else { foot(`<button class="btn" id="stop">${t('stop')}</button><button class="btn alt" id="go">${t('reroll')}</button>`); $('go').onclick = () => go('reroll'); }
    $('stop').onclick = () => choose({ act: 'stop' });
  }

  function viewUpgrade(req) {
    const st = G.state, me = st.seats[ME()], last = st.round >= RULES.rounds;
    const gold = me.gold - ui.buy.reduce((a, k) => a + D.UPGRADES[k].cost, 0);
    const rows = Object.entries(D.UPGRADES).map(([k, u]) => {
      const owned = !!me.upgrades[k], on = ui.buy.includes(k), useless = last && k !== 'fence' && !owned;
      const can = !useless && (owned || on || gold >= u.cost);
      return `<div class="upg" data-k="${k}" style="opacity:${can ? 1 : 0.4}"><div class="chk ${owned || on ? 'on' : ''}">${owned || on ? '✓' : ''}</div><div class="what"><b>${esc(nm(u))}</b> · ${u.cost} ${t('gold')}<small>${t('upg.' + k)}</small></div></div>`;
    }).join('');
    const hasFence = me.upgrades.fence || ui.buy.includes('fence');
    main(`<h2>${t('upgH')}</h2><p class="hint">${t('upgHint')} ${t('yourGold', { n: gold })}</p>${last ? `<p class="hint"><b>${t('lastUpg')}</b></p>` : ''}<div class="panel">${rows}</div>
      ${hasFence ? `<h3>${t('fenceH')}</h3>` : ''}${stockRow('')}`);
    $('g-main').querySelectorAll('.upg').forEach(el => el.onclick = () => {
      const k = el.dataset.k; if (me.upgrades[k] || (last && k !== 'fence')) return;
      if (ui.buy.includes(k)) { ui.buy = ui.buy.filter(x => x !== k); if (k === 'fence') ui.fence = null; }
      else if (gold >= D.UPGRADES[k].cost) { ui.buy.push(k); sfx('coin'); }
      viewUpgrade(req);
    });
    $('g-main').querySelectorAll('.card[data-uid]').forEach(el => {
      if (ui.fence === el.dataset.uid) el.classList.add('sel');
      el.onclick = () => { if (!hasFence) return; ui.fence = ui.fence === el.dataset.uid ? null : el.dataset.uid; sfx('tap'); viewUpgrade(req); };
    });
    foot(`<button class="btn go" id="act">${last ? t('finish') : t('nextRound')}</button>`);
    $('act').onclick = () => { if (ui.fence) sfx('sale'); choose({ buy: ui.buy.slice(), fence: hasFence ? ui.fence : null }); };
  }

  // ---------- watching what happened ----------
  const nextBtn = () => { foot(`<button class="btn go" id="act">${t('next')}</button>`); $('act').onclick = nextReveal; };
  function renderReveal(q) {
    const st = G.state;
    if (q.k === 'round') {
      const h = E.hero(st);
      main(`<h2>${t('newRound', { n: st.round })}</h2><p class="hint">${t('heroArrives', { h: nm(h) })}</p>${st.round === 1 && st.heroBonus ? `<p class="hint"><b>${t('kingpin')}</b></p>` : ''}<div class="fcin">${fullCard('hero', h.id, [h.hp + (st.heroBonus || 0)])}</div>`);
      foot(`<button class="btn go" id="act">${t('go')}</button>`); $('act').onclick = nextReveal; return;
    }
    if (q.k === 'auction') {
      const e = q.e, card = D.LEGENDARIES.find(c => c.id === e.card);
      const rows = e.bids.map((b, s) => `<tr class="${s === ME() ? 'you' : ''}"><td>${esc(shopName(s))}</td><td class="n">${b}</td></tr>`).join('');
      const res = e.winner == null ? (e.noBids ? t('noBids') : t('noWin')) : e.winner === ME() ? t('winYou', { n: e.price }) : t('winOther', { who: shopName(e.winner), n: e.price });
      main(`<h2>${t('aucH')}</h2><div class="panel"><table>${rows}</table></div><p class="quote">${esc(res)}${card ? ' · ' + esc(nm(card)) : ''}</p>`);
      sfx('gavel'); nextBtn(); return;
    }
    if (q.k === 'pbreak') { main(`<h2>${t('phase.window')}</h2><p class="quote warn">${t('prisonBreak')}</p>`); sfx('prison'); nextBtn(); return; }
    if (q.k === 'window') {
      const e = q.e;
      const rows = e.served.map((vid, s) => {
        const w = e.windows[s], wc = w ? (D.ITEMS.find(c => c.id === w) || D.LEGENDARIES.find(c => c.id === w)) : null;
        return `<tr class="${s === ME() ? 'you' : ''}"><td>${esc(shortName(s))}</td><td>${wc ? esc(nm(wc)) + ` <span class="badge s-${wc.style}">${t('style.' + wc.style)}</span>` : '—'}</td><td><b>${esc(nm(VIL[vid]))}</b> <span class="badge s-${VIL[vid].style}">${t('style.' + VIL[vid].style)}</span></td></tr>`;
      }).join('');
      const po = q.poaches.map(p => `<p class="quote warn">${esc(t('poached', { to: shopName(p.to), v: nm(VIL[p.villain]), from: shopName(p.from) }))}</p>`).join('');
      main(`<h2>${t('winRevealH')}</h2>${po}<div class="panel"><table><tr><th>${t('shopCol')}</th><th>${t('phase.window')}</th><th>${t('villainCol')}</th></tr>${rows}</table></div>`);
      sfx('door'); nextBtn(); return;
    }
    if (q.k === 'showdown') return showdownReveal(q);
    if (q.k === 'mono') return monoReveal(q);
    if (q.k === 'monoDone') {
      // your monologue is over. If it ended on a roll (an escape, or a safe fifth line), that roll lands first, then the stamp.
      const e = q.e, heroE = HER[G.state.heroes[e.round - 1]], served = G.state.log.filter(x => x.t === 'window' && x.round === e.round).pop().served;
      const sd = G.state.log.filter(x => x.t === 'showdown' && x.round === e.round).pop(), total = sd ? (sd.order.find(o => o.seat === ME()) || {}).r || 0 : 0;
      const item = ui.rz && ui.rz.round === e.round ? ui.rz.item : q.rz, used = total - e.pausesLeft;
      const last = e.rolls[e.rolls.length - 1], at = Math.min(5, heroE.escape + e.lines - 1);
      let before = 0, ln = 0, pb = false; for (const r of e.rolls) { if (!pb) ln++; const bad = r !== 6 && r <= Math.min(5, heroE.escape + ln - 1); if (!bad) before += RULES.lineFame[ln - 1]; pb = bad; }
      const endedOnRoll = e.escaped || (e.lines >= RULES.lineFame.length && last != null && (last === 6 || last > at));
      const beats = [];
      if (endedOnRoll) beats.push({ roll: 1, s: 'dice' });
      beats.push({ end: 1, s: e.escaped ? 'escape' : 'capture' });
      playBeats(beats, b => {
        if (b.roll) main(monoHTML({ vid: served[ME()], item, heroId: heroE.id, line: W[lang].lines[e.lines - 1], escAt: at, roll: last, bad: e.escaped, total, used, gained: e.escaped ? before : e.gained,
          overlay: e.escaped ? ovl('alarm', t('st.alarm')) : ovl('safe', t('st.safe', { n: RULES.lineFame[e.lines - 1] })) }));
        else main(monoHTML({ vid: served[ME()], item, heroId: heroE.id, line: '', escAt: endedOnRoll ? at : heroE.escape, roll: endedOnRoll ? last : 0, bad: e.escaped, total, used, gained: e.escaped ? 0 : e.gained, free: e.escaped,
          overlay: (e.escaped ? ovl('fled', t('st.fled')) : ovl('bank', t('st.bank'))) + `<div class="say mono">${esc(e.escaped ? t('fled') : t('banked', { n: e.gained }))}</div>` }));
      });
      return;
    }
    if (q.k === 'payday') {
      const sd = q.sd, mono = q.mono;
      const rows = st.seats.map((_, s) => {
        const r = sd.results[s];
        let fate = r.captured ? 'cap' : r.defeated ? 'def' : r.late ? 'late' : 'ok';
        if (mono && mono.seat === s && mono.escaped) fate = 'esc';
        // after the last round nobody comes back: only the capture is worth a line
        const last = q.e.round >= RULES.rounds;
        const nxt = fate === 'def' ? '' : fate === 'cap' ? t(last ? 'gloats' : 'leaves') : last ? '' : t('comesBack', { n: RULES.loyalBudget });
        return `<tr class="${s === ME() ? 'you' : ''}"><td>${esc(shortName(s))}</td><td>${esc(nm(VIL[q.served[s]]))}<br><small class="${fate === 'def' || fate === 'esc' ? 'warn' : fate === 'cap' ? 'ok' : ''}">${t('fate.' + fate)}</small>${nxt ? `<br><small>${nxt}</small>` : ''}</td><td class="n">+${q.fame[s]}</td><td class="n">+${q.e.paid[s]}${q.e.haggled[s] ? `<br><small class="warn">${t('haggled')}</small>` : ''}</td></tr>`;
      }).join('');
      main(`<h2>${t('payH')}</h2><div class="panel"><table><tr><th>${t('shopCol')}</th><th>${t('villainCol')}</th><th style="text-align:right">${t('fameRound')}</th><th style="text-align:right">${t('goldRound')}</th></tr>${rows}</table></div>`);
      sfx('sale'); foot(`<button class="btn go" id="act">${t('next')}</button>`);
      $('act').onclick = () => { G.snap = null; nextReveal(); }; return;
    }
    if (q.k === 'end') {
      const r = st.result;
      const rows = r.ranking.map((s, i) => { const sc = r.scores[s]; return `<tr class="${s === ME() ? 'you' : ''}"><td>${i + 1}</td><td>${esc(shopName(s))}</td><td class="n">${sc.fame}</td><td class="n">${sc.gold}</td><td class="n"><b>${sc.score}</b></td></tr>`; }).join('');
      const pl = myPlace(r);
      main(`<h2>${t('endH')}</h2><p class="quote">${r.winner === ME() ? t('youWin') : esc(t('winner', { who: shopName(r.winner) }))} ${t('place', { n: lang === 'zh' ? pl + 1 : ORD[pl] })}</p>${G.best ? `<div class="bestwrap"><img id="bestimg" alt="${esc(t('best'))}"><button class="btn alt small" id="b-best">${t('bestSave')}</button></div>` : ''}<div class="panel"><table><tr><th></th><th>${t('shopCol')}</th><th style="text-align:right">${t('fame')}</th><th style="text-align:right">${t('gold')}</th><th style="text-align:right">${t('score')}</th></tr>${rows}</table><p class="hint">${t('scoreHint')}</p></div>`);
      foot(`<button class="btn" id="b-endhome">${t('home')}</button>${G.mode === 'net' ? '' : `<button class="btn go" id="act">${t('again')}</button>`}`);
      if (!q.played) { q.played = true; sfx(r.winner === ME() ? 'win' : 'lose'); }
      if (G.role !== 'join') localStorage.removeItem(SAVE);
      if (G.best) { bestCard().then(cv => { if ($('bestimg')) $('bestimg').src = cv.toDataURL('image/jpeg', 0.85); }); $('b-best').onclick = saveBest; }
      $('b-endhome').onclick = () => { if (G.mode === 'net' && NET) NET.teardown(); G = null; goHome(); };
      if ($('act')) $('act').onclick = newGame; return;
    }
  }

  // ---------- the stage: Showdown and Monologue, one beat at a time ----------
  // Each beat: its animation (0.8 s), then one short sentence, held about 2.5 s in all. A tap ends the wait and starts
  // the next beat, which still plays its animation, so tapping through runs about a second a beat. (STUDIO 02: the more a
  // screen asks of your eyes, the less text it can carry at the same moment, so each beat says one thing.)
  const BEAT = 2500;
  function rizzItem(st, seat) {
    // the villain's item with the most Rizz; a legendary beats a Swagger item on a tie, any other tie is random
    const list = ((st.outfits || [])[seat] || []).map(u => ({ id: E.card(st, u).id, r: E.card(st, u).r, rank: E.isLegend(st, u) ? 2 : E.card(st, u).slot === 'swagger' ? 1 : 0 })).filter(x => x.r > 0);
    if (!list.length) return null;
    const top = Math.max(...list.map(x => x.r)), best = list.filter(x => x.r === top), rank = Math.max(...best.map(x => x.rank));
    const pick = best.filter(x => x.rank === rank);
    return pick[Math.floor(Math.random() * pick.length)];
  }
  const sv = (svg, cls) => `<svg viewBox="0 0 280 200" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${svg}</svg>`;
  function playBeats(beats, draw) {
    let i = 0;
    $('game').classList.add('staged');
    const next = () => {
      clearTimeout(ui.timer);
      if (i >= beats.length) return;
      const b = beats[i++]; draw(b);
      if (b.s) sfx(b.s);
      if (i < beats.length) { foot(`<button class="tapnote" id="tapnote">${t('tapFast')}</button>`); $('tapnote').onclick = next; ui.timer = setTimeout(next, b.hold || BEAT); }
      else { foot(`<button class="btn go" id="act">${t('next')}</button>`); $('act').onclick = () => { $('game').classList.remove('staged'); nextReveal(); }; }
    };
    $('g-main').onclick = () => { if (i < beats.length) next(); };
    next();
  }
  function showdownReveal(q) {
    const e = q.e, h = HER[e.hero], served = G.state.log.filter(x => x.t === 'window' && x.round === e.round).pop().served;
    const H0 = h.hp + (G.state.heroBonus || 0), VN = seat => nm(VIL[served[seat]]);
    ui.rz = { round: e.round, item: q.rz ? q.rz[ME()] : null };
    let hp = H0, fell = false; const beats = [];
    beats.push({ say: t('st.start', { h: nm(h) }), hp });
    for (const f of e.order) {
      const r = e.results[f.seat], vid = served[f.seat];
      if (r.late) { beats.push({ say: t('st.late', { v: VN(f.seat) }), hp, vid, seat: f.seat, pose: 'late' }); continue; }
      const before = hp; hp = Math.max(0, hp - f.m);
      beats.push({ say: t('st.hit', { v: VN(f.seat) }), hp, lost: before - hp, vid, seat: f.seat, pose: 'in', flash: 1, pop: f.m, s: 'hit' });
      if (hp <= 0 && !fell) { fell = true; beats.push({ say: t('st.falls', { h: nm(h) }), hp: 0, vid, seat: f.seat, pose: 'in', down: 1 }); }
      else if (r.defeated) beats.push({ say: t('st.prison', { v: VN(f.seat) }), hp, vid, seat: f.seat, pose: 'out', strike: h.strike, stamp: 1, s: 'prison' });
      else if (hp > 0) beats.push({ say: t('st.hold', { v: VN(f.seat) }), hp, vid, seat: f.seat, pose: 'in', strike: h.strike, held: 1 });
    }
    if (e.capturer != null) beats.push({ say: t('st.cap', { v: VN(e.capturer) }), hp: 0, vid: served[e.capturer], seat: e.capturer, pose: 'in', down: 1, bars: 1, s: 'capture' });
    else if (fell) beats.push({ say: t('st.nocap'), hp: 0, down: 1 });
    else beats.push({ say: t('st.free', { h: nm(h) }), hp });
    const g = q.gear || ['g', 0];
    beats.push({ say: g[0] === 'g' ? W[lang].gear[g[1]] : W[lang].gearSlot[g[1]], hp: beats[beats.length - 1].hp, down: beats[beats.length - 1].down, bars: beats[beats.length - 1].bars, aside: 1 });
    main(`<div class="stage" id="stg"><div class="hero-f" id="hf">${sv(heroArt(h))}<div class="bars"></div><div class="pop" id="pop"></div><div class="tag strike" id="stk"></div></div>
      <div class="hpw"><div class="hpl"><span>${esc(nm(h))}</span><span>${t('hp')} <b id="hpn">${H0}</b> / ${H0}</span></div><div class="hpb"><i id="hpi" style="width:100%"></i><s id="hpl"></s></div></div>
      <div class="vil" id="vl"></div><div class="say" id="say"></div></div>`);
    playBeats(beats, b => {
      const hf = $('hf'), vl = $('vl');
      hf.classList.toggle('flash', !!b.flash); hf.classList.toggle('down', !!b.down); hf.classList.toggle('barred', !!b.bars);
      if (b.flash) { hf.classList.remove('flash'); void hf.offsetWidth; hf.classList.add('flash'); }
      $('pop').textContent = b.pop ? '−' + b.pop : ''; $('pop').className = 'pop' + (b.pop ? ' on' : '');
      $('stk').textContent = b.strike ? t('st.strikeTag', { n: b.strike }) : ''; $('stk').className = 'tag strike' + (b.strike ? ' on' : '');
      $('hpi').style.width = (100 * b.hp / H0) + '%'; $('hpn').textContent = b.hp;
      const lost = $('hpl'); lost.style.left = (100 * b.hp / H0) + '%'; lost.style.width = b.lost ? (100 * b.lost / H0) + '%' : '0';
      if (b.vid) {
        const same = vl.dataset.vid === b.vid;
        vl.dataset.vid = b.vid;
        vl.className = 'vil ' + b.pose + (same ? ' stay' : '');
        vl.innerHTML = sv(ART[b.vid] || '') + (b.seat === ME() ? `<span class="yours">${t('st.yours')}</span>` : '') + (b.stamp ? `<span class="stamp">${t('st.jail')}</span>` : '') + (b.held ? `<span class="held">${t('st.held')}</span>` : '');
      } else if (!b.aside) { vl.className = 'vil'; vl.innerHTML = ''; vl.dataset.vid = ''; }
      const sy = $('say'); sy.className = 'say' + (b.aside ? ' aside' : ''); sy.textContent = b.say; sy.style.animation = 'none'; void sy.offsetWidth; sy.style.animation = '';
    });
  }

  // ---------- the Monologue stage ----------
  const PIPS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
  const dieFace = n => n ? PIPS[n].map(([x, y]) => `<u style="left:${25 + x * 25}%;top:${25 + y * 25}%"></u>`).join('') : '<b>?</b>';
  function monoHTML(o) {
    // o: vid, item, heroId, line, escAt, roll, bad, overlay, total, used, glow, gained, lineFame
    const faces = [1, 2, 3, 4, 5, 6].map(n => `<b class="${n <= o.escAt && n < 6 ? 'esc' : ''}${n === o.roll && !o.next ? ' cur' : ''}">${n}</b>`).join('');
    const toks = Array.from({ length: o.total }, (_, i) => `<b class="${i < o.used ? 'used' : ''}${o.just && i === o.used - 1 ? ' just' : ''}">${lang === 'zh' ? '停' : 'P'}</b>`).join('') + `<em>${t('st.left', { n: o.total - o.used })}</em>`;
    return `<div class="mstage">${o.line ? `<div class="bubble">${esc(o.line)}</div>` : ''}
      <div class="mv">${sv(ART[o.vid] || '')}</div>${o.item ? `<div class="mitem">${sv(ART[o.item.id] || '')}<span class="rz">${t('R')} +${o.item.r}</span></div>` : ''}
      <div class="mh${o.free ? ' free' : ''}">${sv(heroArt(HER[o.heroId]))}<div class="bars"></div></div>${o.overlay || ''}</div>
      <div class="minfo"><div class="dice"><div class="d6 ${o.roll ? (o.bad ? 'bad' : 'ok') + ' rolled' : ''}">${dieFace(o.roll)}</div><div class="faces">${faces}</div><p>${t(o.next ? 'st.nextFaces' : 'st.escFaces', { f: o.escAt <= 1 ? '1' : '1–' + Math.min(5, o.escAt) })}</p></div>
      ${o.total ? `<div class="tok"><span>${t('st.pause')}</span>${toks}</div>` : ''}${o.stake ? `<div class="stake${o.stakeBad ? ' bad' : ''}">${esc(o.stake)}</div>` : ''}
      <div class="fame">${t('st.monoFame')} <b>+${o.gained}</b>${o.lineFame ? `　${t(o.next ? 'st.nextLine' : 'st.thisLine')} <b>+${o.lineFame}</b>` : ''}</div></div>`;
  }
  const ovl = (cls, txt) => `<div class="ovl ${cls}">${esc(txt)}</div>`;
  function monoReveal(q) {
    // a rival's monologue, replayed beat by beat
    const e = q.e, served = G.state.log.filter(x => x.t === 'window' && x.round === e.round).pop().served;
    const heroE = HER[G.state.heroes[e.round - 1]], vid = served[e.seat];
    const sd = G.state.log.filter(x => x.t === 'showdown' && x.round === e.round).pop(), f = sd && sd.order.find(o => o.seat === e.seat), total = f ? f.r : 0;
    const beats = [{ intro: 1, s: null }]; let line = 0, prevBad = false, gained = 0, used = 0;
    for (const r of e.rolls) {
      if (!prevBad) line += 1;
      const at = Math.min(5, heroE.escape + line - 1), bad = r !== 6 && r <= at;
      if (!bad) gained += RULES.lineFame[line - 1];
      const saved = bad && used < total; if (saved) used++;
      beats.push({ line, at, roll: r, bad, saved, gained, used, s: bad && !saved ? 'escape' : 'dice' });
      prevBad = bad;
    }
    beats.push({ end: 1, s: e.escaped ? 'escape' : 'capture' });
    playBeats(beats, b => {
      const L = b.line ? W[lang].lines[b.line - 1] : '';
      if (b.intro) main(monoHTML({ vid, item: q.rz, heroId: heroE.id, line: '', escAt: heroE.escape, total, used: 0, gained: 0, overlay: `<div class="say mono">${esc(t('st.speaks', { v: nm(VIL[vid]) }))}</div>` }));
      else if (b.end) main(monoHTML({ vid, item: q.rz, heroId: heroE.id, line: '', escAt: heroE.escape, total, used: e.rolls.length ? beats[beats.length - 2].used : 0, gained: e.escaped ? 0 : e.gained, free: e.escaped, overlay: e.escaped ? ovl('fled', t('st.fled')) : ovl('bank', t('st.bank')) }));
      else main(monoHTML({ vid, item: q.rz, heroId: heroE.id, line: L, escAt: b.at, roll: b.roll, bad: b.bad, total, used: b.used, just: b.saved, gained: b.gained, overlay: b.saved ? ovl('paused', t('st.paused')) : b.bad ? ovl('alarm', t('st.alarm')) : ovl('safe', t('st.safe', { n: RULES.lineFame[b.line - 1] })) }));
    });
  }

  // ---------- best capture: a picture to keep or share ----------
  function svgImage(inner, w, h) {
    return new Promise(res => {
      const img = new Image();
      img.onload = () => res(img); img.onerror = () => res(null);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 200" width="${w}" height="${h}">${inner}</svg>`);
    });
  }
  async function bestCard() {
    const b = G.best, h = HER[b.hero], v = VIL[b.villain];
    try { await document.fonts.ready; } catch (e) { /* no font API */ }
    const W2 = 1080, H2 = 1350, cv = document.createElement('canvas'); cv.width = W2; cv.height = H2;
    const c = cv.getContext('2d'), zh = lang === 'zh';
    const F = (wt, px, fam) => `${wt} ${px}px ${fam === 'slab' ? '"Alfa Slab One", Georgia, serif' : fam === 'osw' ? 'Oswald, "Arial Narrow", sans-serif' : '"Noto Sans TC", "PingFang TC", sans-serif'}`;
    c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, W2, H2);
    c.fillStyle = 'rgba(224,165,38,.35)'; for (let y = 14; y < H2; y += 28) for (let x = 14; x < W2; x += 28) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
    c.fillStyle = '#2b2622'; c.fillRect(0, 0, W2, 120); c.fillStyle = '#f4ecd8'; c.font = F(600, 52, 'osw'); c.textBaseline = 'middle';
    c.fillText(t('best').toUpperCase(), 60, 62); c.textAlign = 'right'; c.font = F(600, 40, 'osw'); c.fillText(t('round', { n: b.round }), W2 - 60, 62); c.textAlign = 'left';
    // the hero, captured, on their round's background
    const img = await svgImage(heroArt(h), 840, 600);
    c.save(); c.translate(W2 / 2, 520); c.rotate(-0.04);
    c.fillStyle = '#14110f'; c.fillRect(-430, -310, 860, 620); if (img) c.drawImage(img, -420, -300, 840, 600);
    c.lineWidth = 10; c.strokeStyle = '#2b2622'; c.strokeRect(-430, -310, 860, 620);
    c.restore();
    c.save(); c.translate(820, 230); c.rotate(-0.22); c.fillStyle = '#d9533b'; c.fillRect(-190, -50, 380, 100); c.strokeStyle = '#2b2622'; c.lineWidth = 6; c.strokeRect(-190, -50, 380, 100);
    c.fillStyle = '#f4ecd8'; c.textAlign = 'center'; c.font = F(900, zh ? 54 : 44, zh ? 'zh' : 'slab'); c.fillText(t('bestCaught', { h: '' }).trim() || 'CAPTURED', 0, 4); c.restore(); c.textAlign = 'left';
    // the villain's name, slanted, with an offset shadow
    c.save(); c.translate(70, 945); c.transform(1, 0, -0.2, 1, 0, 0);
    const name = nm(v); let size = zh ? 108 : 84; c.font = F(900, size, zh ? 'zh' : 'slab');
    while (c.measureText(name).width > W2 - 150 && size > 40) { size -= 4; c.font = F(900, size, zh ? 'zh' : 'slab'); }
    c.fillStyle = '#d9533b'; c.fillText(name, 7, 6); c.fillStyle = '#2b2622'; c.fillText(name, 0, 0); c.restore();
    c.fillStyle = '#2b2622'; c.font = F(700, 46, 'zh'); c.fillText(t('bestCaught', { h: nm(h) }), 70, 1040);
    c.fillStyle = '#d9533b'; c.font = F(400, 58, 'slab'); c.fillText(t('bestFame', { n: b.fame }), 70, 1115);
    if (b.lines > 0) {
      const q = W[lang].lines[b.lines - 1]; c.fillStyle = '#4a423b'; let qs = zh ? 40 : 36; c.font = F(700, qs, 'zh');
      while (c.measureText(q).width > W2 - 140 && qs > 24) { qs -= 2; c.font = F(700, qs, 'zh'); }
      c.fillText(q, 70, 1190);
    }
    c.fillStyle = '#2b2622'; c.fillRect(0, H2 - 100, W2, 100); c.fillStyle = '#e0a526'; c.font = F(600, 36, 'osw');
    c.fillText(t('bestWhen', { shop: t('you'), r: b.round }), 60, H2 - 50); c.textAlign = 'right'; c.fillStyle = '#f4ecd8'; c.fillText(t('bestFoot'), W2 - 60, H2 - 50); c.textAlign = 'left';
    return cv;
  }
  async function saveBest() {
    shareCanvas(await bestCard(), 'villain-supplies-best-capture.png', t('best'));
  }

  // ---------- catalog: a card as a picture to keep (long press in the card gallery) ----------
  // The full card redrawn on a canvas at 3x (Safari won't turn page layout into an image), on the best-capture
  // picture's dotted paper, with the same dark strip at the bottom. Sizes follow the .fc styles: 1 cqi is 1% of
  // the card's inner width.
  function wrapText(c, text, maxW) {
    const toks = String(text).match(/[\u2e80-\u9fff\uf900-\ufaff\u3000-\u303f\uff00-\uffef]|[^\s\u2e80-\u9fff\uf900-\ufaff\u3000-\u303f\uff00-\uffef]+|\s+/g) || [];
    const close = /^[，。、；：！？」』）〉》…,.;:!?)\]]/;
    const lines = []; let cur = '';
    for (const tk of toks) {
      const next = cur + tk;
      if (cur && c.measureText(next.trimEnd()).width > maxW && !/^\s+$/.test(tk) && !close.test(tk)) { lines.push(cur.trimEnd()); cur = tk.trimStart(); }
      else cur = next;
    }
    if (cur.trim()) lines.push(cur.trim());
    return lines;
  }
  async function cardImage(kind, id) {
    const c0 = kind === 'item' ? ITM[id] : kind === 'legend' ? LEG[id] : kind === 'villain' ? VIL[id] : HER[id];
    const zh = lang === 'zh', name = nm(c0), fl = (FL[id] || [])[zh ? 0 : 1] || '';
    const ZH = zh ? '"Noto Sans TC", "PingFang TC", sans-serif' : '"Noto Sans", "Noto Sans TC", "PingFang TC", sans-serif';
    const OSW = 'Oswald, "Arial Narrow", sans-serif', SLAB = '"Alfa Slab One", Georgia, serif';
    try { await Promise.all([`500 20px ${OSW}`, `20px ${SLAB}`, `900 20px ${ZH}`, `700 20px ${ZH}`, `500 20px ${ZH}`].map(f => document.fonts.load(f, name + fl + '0123456789'))); await document.fonts.ready; } catch (e) { /* no font API */ }
    const K = 3, CW = 320 * K, CH = 480 * K, BW = 3 * K, Q = (CW - 2 * BW) / 100;   // Q = 1 cqi
    const PAD = 60, STRIP = 110, W2 = CW + 2 * PAD, H2 = CH + 2 * PAD + 18 + STRIP;
    const cv = document.createElement('canvas'); cv.width = W2; cv.height = H2;
    const c = cv.getContext('2d');
    const INK = '#2b2622', PAPER = '#f4ecd8', TOM = '#d9533b', TEAL = '#2a8c82', MUS = '#e0a526', NIGHT = '#14110f', PALE = '#f9e7b8';
    const hero = kind === 'hero', accent = { item: TOM, legend: MUS, villain: TEAL, hero: MUS }[kind], shadowC = hero ? TOM : accent;
    const fg = hero ? PAPER : INK;
    // the paper behind, as on the best-capture picture
    c.fillStyle = PAPER; c.fillRect(0, 0, W2, H2);
    c.fillStyle = 'rgba(224,165,38,.35)'; for (let y = 14; y < H2; y += 28) for (let x = 14; x < W2; x += 28) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
    const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
    const X0 = PAD, Y0 = PAD;
    // card body, offset shadow, border
    c.fillStyle = hero ? TOM : INK; rr(X0 + 18, Y0 + 18, CW, CH, 30); c.fill();
    c.fillStyle = hero ? INK : PAPER; rr(X0, Y0, CW, CH, 30); c.fill();
    c.save(); rr(X0 + BW, Y0 + BW, CW - 2 * BW, CH - 2 * BW, 22); c.clip();
    const L = X0 + BW, T = Y0 + BW, IW = CW - 2 * BW, IB = Y0 + CH - BW;
    // header strip
    const hdBg = { item: INK, legend: MUS, villain: TEAL, hero: TOM }[kind], hdFg = kind === 'legend' ? INK : PAPER;
    const head = { item: [t('fcCat'), 'No. ' + (D.ITEMS.indexOf(c0) + 1)], legend: [t('fcAuc'), '★'], villain: [t('fcVip'), t('style.' + (c0.style || ''))], hero: [t('fcMost'), t('round', { n: c0.tier })] }[kind];
    const hdH = 4 * Q * 1.2 + 5 * Q;
    c.fillStyle = hdBg; c.fillRect(L, T, IW, hdH);
    c.fillStyle = hdFg; c.textBaseline = 'middle'; c.font = `500 ${4 * Q}px ${OSW}`;
    if ('letterSpacing' in c) c.letterSpacing = (0.3 * Q) + 'px';
    c.textAlign = 'left'; c.fillText(head[0], L + 4.4 * Q, T + hdH / 2 + Q * 0.2);
    c.textAlign = 'right'; c.fillText(head[1], L + IW - 4.4 * Q, T + hdH / 2 + Q * 0.2);
    if ('letterSpacing' in c) c.letterSpacing = '0px';
    c.textAlign = 'left';
    // art panel, tilted
    const pw = 90 * Q, ph = 61 * Q, px0 = L + 5 * Q, py0 = T + hdH + 3.8 * Q, pb = 2.5 * K;
    const rot = (hero ? -2 : kind === 'villain' || kind === 'legend' ? 2 : -3) * Math.PI / 180;
    const img = await svgImage(hero ? heroArt(c0) : ART[id] || '', 280 * 3, 200 * 3);
    c.save(); c.translate(px0 + pw / 2, py0 + ph / 2); c.rotate(rot);
    c.fillStyle = hero ? PAPER : INK; c.fillRect(-pw / 2, -ph / 2, pw, ph);
    const ix = -pw / 2 + pb, iy = -ph / 2 + pb, iw = pw - 2 * pb, ih = ph - 2 * pb;
    c.save(); c.beginPath(); c.rect(ix, iy, iw, ih); c.clip();
    c.fillStyle = hero ? NIGHT : kind === 'villain' ? PAPER : PALE; c.fillRect(ix, iy, iw, ih);
    if (!hero) {
      c.fillStyle = kind === 'villain' ? 'rgba(224,165,38,.7)' : 'rgba(42,140,130,.55)';
      const g = 9 * K, r = (kind === 'villain' ? 2 : 1.9) * K;
      for (let y = iy + g / 2; y < iy + ih + g; y += g) for (let x = ix + g / 2; x < ix + iw + g; x += g) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    }
    if (img) { const s = Math.min(iw / 280, ih / 200), dw = 280 * s, dh = 200 * s; c.drawImage(img, ix + (iw - dw) / 2, iy + (ih - dh) / 2, dw, dh); }
    c.restore(); c.restore();
    // name with the speed mark, then the flavour line
    let y = py0 + ph + 3.1 * Q;
    const nx = L + 5.6 * Q, nmMax = IW - 11.2 * Q - 8 * Q - 1.9 * Q;
    const nSize = zh ? 8.75 * Q : (name.length > 16 ? 6 : 7.5) * Q, nLH = nSize * (zh ? 1.12 : 1.15);
    c.font = zh ? `900 ${nSize}px ${ZH}` : `${nSize}px ${SLAB}`;
    const nLines = wrapText(c, name, nmMax), nH = nLines.length * nLH, smH = 6.9 * Q;
    const nTop = y + Math.max(0, (smH - nH) / 2), smTop = y + Math.max(0, (nH - smH) / 2);
    c.strokeStyle = accent; c.lineWidth = 3 * (8 * Q / 26); c.lineCap = 'round';
    const sx = 8 * Q / 26, sy = smH / 22;
    for (const [a, b2, yy] of [[2, 24, 5], [8, 24, 11], [2, 24, 17]]) { c.beginPath(); c.moveTo(nx + a * sx, smTop + yy * sy); c.lineTo(nx + b2 * sx, smTop + yy * sy); c.stroke(); }
    const tx = nx + 8 * Q + 1.9 * Q;
    nLines.forEach((ln, i) => {
      const by = nTop + i * nLH + nLH / 2;
      c.save(); c.translate(tx, by); if (zh) c.transform(1, 0, -Math.tan(12 * Math.PI / 180), 1, 0, 0);
      c.fillStyle = shadowC; c.fillText(ln, 0.9 * Q, 0.6 * Q); c.fillStyle = fg; c.fillText(ln, 0, 0); c.restore();
    });
    y += Math.max(nH, smH) + 1.2 * Q;
    c.font = `500 ${4.4 * Q}px ${ZH}`; c.fillStyle = hero ? '#d8ccb4' : '#4a423b';
    const flLH = 4.4 * Q * 1.45;
    wrapText(c, fl, IW - 11.2 * Q).forEach((ln, i) => c.fillText(ln, nx, y + i * flLH + flLH / 2));
    // footer, laid out from the bottom up
    const rows = [], tags = [];
    let price = null;
    if (kind === 'item' || kind === 'legend') {
      if (kind === 'legend') tags.push([t('anySlot'), MUS, INK]); else tags.push([t('slot.' + c0.slot), TEAL, PAPER]);
      tags.push([t('style.' + c0.style), SC[c0.style], c0.style === 'glam' ? INK : PAPER]);
      rows.push(['M', c0.m], ['G', c0.g], ['R', c0.r]); price = c0.price + 'G';
    } else if (kind === 'villain') rows.push(['M', c0.m], ['G', c0.g], ['R', c0.r], ['budget', c0.budget + 'G', 1]);
    else {
      tags.push([t('weak') + ' ' + t('style.' + c0.weak), SC[c0.weak], c0.weak === 'glam' ? INK : PAPER], [t('resist') + ' ' + t('style.' + c0.resist), '#5c6066', PAPER]);
      rows.push(['hp', c0.hp], ['strike', c0.strike], ['escape', c0.escape, 1]);
    }
    const rowH = 4.2 * Q * 1.5, gap = 1.9 * Q, tagH = 3.9 * Q * 1.35 + 1.2 * Q;
    const stH = rows.length * rowH, ftH = 2.5 * Q + (tags.length ? tagH + gap : 0) + stH + 3.8 * Q;
    const ftTop = IB - ftH;
    c.strokeStyle = fg; c.lineWidth = 2 * K; c.setLineDash([3 * K, 3 * K]); c.beginPath(); c.moveTo(L, ftTop + K); c.lineTo(L + IW, ftTop + K); c.stroke(); c.setLineDash([]);
    let fy = ftTop + 2.5 * Q;
    if (tags.length) {
      let tx2 = nx; c.font = `700 ${3.9 * Q}px ${ZH}`;
      for (const [txt, bg, col] of tags) {
        const w = c.measureText(txt).width + 5 * Q; c.fillStyle = bg; rr(tx2, fy, w, tagH, 1.2 * Q); c.fill();
        c.fillStyle = col; c.fillText(txt, tx2 + 2.5 * Q, fy + tagH / 2 + Q * 0.1); tx2 += w + 1.9 * Q;
      }
      fy += tagH + gap;
    }
    const pd = 17 * Q, stW = IW - 11.2 * Q - (price ? pd + 3 * Q : 0);
    rows.forEach(([k, v, hot], i) => {
      const ry = fy + i * rowH;
      c.font = `700 ${4.2 * Q}px ${ZH}`; c.fillStyle = fg; c.fillText(t(k), nx, ry + rowH / 2);
      c.font = `${5.3 * Q}px ${SLAB}`; c.fillStyle = hot ? (hero ? MUS : TOM) : fg; c.textAlign = 'right'; c.fillText(String(v), nx + stW, ry + rowH / 2); c.textAlign = 'left';
      c.strokeStyle = hero ? 'rgba(244,236,216,.3)' : 'rgba(43,38,34,.35)'; c.lineWidth = K; c.setLineDash([K, 2 * K]);
      c.beginPath(); c.moveTo(nx, ry + rowH - K / 2); c.lineTo(nx + stW, ry + rowH - K / 2); c.stroke(); c.setLineDash([]);
    });
    if (price) {
      const cx = nx + stW + 3 * Q + pd / 2, cy = fy + stH - 1.2 * Q - pd / 2;
      c.save(); c.translate(cx, cy); c.rotate(-12 * Math.PI / 180);
      c.fillStyle = kind === 'legend' ? MUS : TOM; c.beginPath(); c.arc(0, 0, pd / 2, 0, 7); c.fill();
      c.strokeStyle = INK; c.lineWidth = 2 * K; c.stroke();
      c.fillStyle = kind === 'legend' ? INK : PAPER; c.font = `${6.25 * Q}px ${SLAB}`; c.textAlign = 'center'; c.fillText(price, 0, Q * 0.3); c.restore(); c.textAlign = 'left';
    }
    c.restore();
    c.strokeStyle = INK; c.lineWidth = BW; rr(X0 + BW / 2, Y0 + BW / 2, CW - BW, CH - BW, 30 - BW / 2); c.stroke();
    // the dark strip, name of the game centred
    c.fillStyle = INK; c.fillRect(0, H2 - STRIP, W2, STRIP);
    c.fillStyle = PAPER; c.font = `600 40px ${OSW}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    if ('letterSpacing' in c) c.letterSpacing = '1px';
    c.fillText(t('bestFoot'), W2 / 2, H2 - STRIP / 2 + 2);
    if ('letterSpacing' in c) c.letterSpacing = '0px';
    c.textAlign = 'left';
    return cv;
  }
  async function shareCanvas(cv, fname, title) {
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    const file = new File([blob], fname, { type: 'image/png' });
    let shared = false;
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title }); shared = true; } } catch (e) { if (e && e.name === 'AbortError') shared = true; }
    if (!shared) { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = fname; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); }
  }
  // Long press in the gallery: the picture, then a tap on Save (iOS opens the share sheet only from a tap).
  // Holding the picture itself also brings up the phone's own Save to Photos menu.
  async function openCardPicture(spec) {
    const [kind, id] = spec.split(':');
    openModal(`<div class="picwrap"><p class="fchint">…</p></div>`);
    const cv = await cardImage(kind, id), url = cv.toDataURL('image/png');
    if ($('modal').hidden || !$('modal').querySelector('.picwrap')) return;
    openModal(`<div class="picwrap"><img class="cardpic" src="${url}" alt="${esc(nm({ item: ITM, legend: LEG, villain: VIL, hero: HER }[kind][id]))}">
      <div class="row"><button class="btn" id="pic-x">${t('set.close')}</button><button class="btn go" id="pic-save">${t('bestSave')}</button></div></div>`);
    $('pic-x').onclick = () => { sfx('tap'); $('modal').hidden = true; };
    $('pic-save').onclick = () => { sfx('tap'); shareCanvas(cv, `villain-supplies-${kind}-${id}.png`, nm({ item: ITM, legend: LEG, villain: VIL, hero: HER }[kind][id])); };
  }

  // ---------- network play: 2-4 phones, the host's phone runs the game ----------
  // The host holds the real state, answers for the computer shops (and for any player who dropped out, as Doctor
  // Ledger), and after every change sends each guest a copy with everything that guest shouldn't see taken out.
  // Every phone plays the reveals at its own pace. Method: tools/versus/WORKFLOW.md (hub mode).
  const NAMEKEY = 'vs-name';
  const gid = (() => { let g = localStorage.getItem(GIDKEY); if (!g) { g = Math.random().toString(36).slice(2, 10); try { localStorage.setItem(GIDKEY, g); } catch (e) {} } return g; })();
  const LOBBY = { on: false, players: [] }; // host: [{gid, name}] in join order; guest: names from the host
  const myName = () => (localStorage.getItem(NAMEKEY) || '').trim();
  const reqKey = (st, req) => req ? [st.round, st.phase, st.pick, JSON.stringify(req)].join('|') : '';
  const myReq = () => E.requests(G.state).find(r => r.seat === ME());
  const humanSeats = () => G.humans ? Object.keys(G.humans).map(Number) : [];
  // the human players still to choose (the computer answers at once, so only people are ever waited for)
  const waitingFor = st => E.requests(st).map(r => r.seat).filter(s => s !== ME() && human(s) && !human(s).away);
  function broadcast() {
    if (G.role !== 'host') return;
    for (const s of humanSeats()) { const h = G.humans[s]; if (!h.away) NET.send({ t: 'state', id: G.id, s: E.redact(G.state, s) }, h.gid); }
  }
  function viewWait() {
    const st = G.state, w = waitingFor(st);
    ui.shown = 'wait:' + w.join(',');
    const names = w.map(s => esc(shopName(s)) + (human(s).off ? `<small class="warn">（${t('net.offline')}）</small>` : '')).join(lang === 'zh' ? '、' : ', ');
    const line = st.phase === 'monologue' && w.length ? t('net.monoOther', { p: names }) : w.length ? t('net.waiting', { p: names }) : t('net.waitAll');
    main(`<div class="netwait"><div class="dots"><i></i><i></i><i></i></div><p>${line}</p></div>`);
    foot('');
  }
  // after the state changed under this phone (a guest's choice on the host, a new copy on a guest): queue what
  // happened, and redraw only if the screen would change, so a half-made choice or a playing reveal isn't cut off
  function refresh(wasMono) {
    const before = G.queue.length;
    digest(wasMono);
    if (before) { save(); return; } // reveals are playing; they reach the new state when they finish
    const key = G.queue.length ? 'q' : myReq() && !(G.role === 'join' && G.sent === reqKey(G.state, myReq())) ? reqKey(G.state, myReq()) : 'wait:' + waitingFor(G.state).join(',');
    save();
    if (key !== ui.shown && !$('game').hidden) render();
  }
  function toast(msg) {
    const el = $('toast'); el.textContent = msg; el.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, 3500);
  }
  function netModal(html) { openModal(`<div class="panel setp netp" data-net>${html}</div>`); }
  const netOpen = () => !$('modal').hidden && $('modal').querySelector('[data-net]');
  function netClose() { if (netOpen()) $('modal').hidden = true; }

  const NET = window.Versus ? Versus({
    prefix: 'villainsupplies-tw-',
    hub: true,
    guestId: () => gid,
    inGame: () => LOBBY.on || !!(G && G.mode === 'net' && !G.ended),
    ended: () => !!(G && G.ended),
    onStep: step => { const el = $('n-step'); if (!el) return;
      const m = { server: 'stepServer', find: 'stepFind', room: 'stepRoom', 'direct-failed': 'direct', 'server-failed': 'fail' }[step];
      if (m) el.textContent = t('net.' + m); },
    onConnect: (role, g) => {
      if (role === 'join') { NET.send({ t: 'join', name: myName(), build: BUILD }); return; }
      if (G && G.mode === 'net' && G.role === 'host') { // a player came back, or a phone in the game joined again
        const s = humanSeats().find(x => G.humans[x].gid === g);
        if (s == null) return NET.send({ t: 'full' }, g);
        clearTimeout(G.humans[s].timer); G.humans[s].timer = null; G.humans[s].off = false;
        if (G.humans[s].away) { G.humans[s].away = false; toast(t('net.back', { p: G.humans[s].name })); }
        sendGame(s); save(); return;
      }
    },
    onLost: (role, g) => {
      if (role === 'join') { if (G && G.mode === 'net') netModal(`<h3>${t('net.lost')}</h3><p class="hint">${t('net.hostGone')}</p><div class="dots"><i></i><i></i><i></i></div><div class="row"><button class="btn" id="n-quit">${t('net.menu')}</button></div>`), $('n-quit').onclick = guestQuit; return; }
      if (LOBBY.on) { LOBBY.players = LOBBY.players.filter(p => p.gid !== g); hostLobby(); return; }
      if (G && G.mode === 'net') { const s = humanSeats().find(x => G.humans[x].gid === g); if (s != null) dropped(s); }
    },
    onMessage: (m, g) => (NET.role === 'host' ? hostMsg(m, g) : guestMsg(m)),
  }) : null;

  // ----- host -----
  async function openHost() {
    if (!NET) return;
    LOBBY.players = []; LOBBY.on = true;
    netModal(`<h3>${t('net.create')}</h3><p class="hint" id="n-step">${t('net.connecting')}</p><div class="row"><button class="btn" id="n-cancel">${t('net.cancel')}</button></div>`);
    $('n-cancel').onclick = cancelNet;
    const r = await NET.host();
    if (!LOBBY.on) return;
    if (r !== 'ok') { $('n-step').textContent = t('net.fail'); return; }
    hostLobby();
  }
  function hostLobby() {
    if (!LOBBY.on || NET.role !== 'host') return;
    const seats = [{ name: myName() || t('net.pn', { n: 1 }), me: true }, ...LOBBY.players.map(p => ({ name: p.name }))];
    while (seats.length < 4) seats.push(null);
    netModal(`<h3>${t('net.title')}</h3><p class="hint">${t('net.waitJoin')}</p><div class="code">${NET.code}</div>
      <h4>${t('net.players')}</h4><ol class="seatlist">${seats.map(p => `<li class="${p ? '' : 'bot'}">${p ? esc(p.name) + (p.me ? t('net.youMark') : '') : t('net.bot')}</li>`).join('')}</ol>
      <div class="row"><button class="btn" id="n-cancel">${t('net.cancel')}</button><button class="btn go" id="n-start" ${LOBBY.players.length ? '' : 'disabled'}>${t('net.start')}</button></div>
      ${LOBBY.players.length ? '' : `<p class="hint">${t('net.needOne')}</p>`}`);
    $('n-cancel').onclick = cancelNet;
    $('n-start').onclick = hostStart;
    NET.send({ t: 'lobby', names: seats.map(p => p && p.name) });
  }
  function hostMsg(m, g) {
    if (m.t === 'join') {
      if (m.build !== BUILD) { NET.send({ t: 'old', build: BUILD }, g); toast(t('net.old', { a: BUILD, b: m.build || '?' })); return; }
      if (LOBBY.on) {
        const p = LOBBY.players.find(x => x.gid === g);
        const taken = n => n === (myName() || t('net.pn', { n: 1 })) || LOBBY.players.some(x => x.gid !== g && x.name === n);
        let name = m.name || t('net.pn', { n: LOBBY.players.length + 2 });
        for (let k = 2; taken(name); k++) name = (m.name || t('net.pn', { n: LOBBY.players.length + 2 })) + k;
        if (p) p.name = name;
        else if (LOBBY.players.length < 3) LOBBY.players.push({ gid: g, name });
        else return NET.send({ t: 'full' }, g);
        sfx('tap'); return hostLobby();
      }
      return; // in a game, onConnect has already sent the game to a returning player
    }
    if (m.t === 'leave' && LOBBY.on) { LOBBY.players = LOBBY.players.filter(p => p.gid !== g); return hostLobby(); }
    if (!G || G.mode !== 'net') return;
    const s = humanSeats().find(x => G.humans[x].gid === g);
    if (s == null) return;
    if (m.t === 'choice') {
      const st = G.state, req = E.requests(st).find(r => r.seat === s);
      if (!req || reqKey(st, req) !== m.key) return sendGame(s); // stale: the guest gets the current state
      const wasMono = st.phase === 'monologue';
      if (!G.snap && !G.queue.length) G.snap = seatSnap();
      try { E.submit(st, s, m.c); } catch (e) { return sendGame(s); }
      runBots(); broadcast(); refresh(wasMono);
    } else if (m.t === 'leave') setAway(s, 'left');
  }
  function hostStart() {
    if (!LOBBY.players.length) return;
    const pool = BOT_POOL.filter(b => b !== 'ledger');
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const humans = { 0: { name: myName() || t('net.pn', { n: 1 }), gid: 'host' } };
    LOBBY.players.forEach((p, i) => { humans[i + 1] = { name: p.name, gid: p.gid, away: false }; });
    const bots = [0, 1, 2, 3].map(s => humans[s] ? null : pool.shift());
    const state = E.newGame({ seed: (Math.random() * 4294967295) >>> 0, names: [0, 1, 2, 3].map(s => humans[s] ? humans[s].name : bots[s]) });
    const L = B.LEVELS[S.level] || {};
    if (L.heroBonus) state.heroBonus = L.heroBonus;
    if (L.headFame) for (let i = 0; i < 4; i++) if (!humans[i]) state.seats[i].fame += L.headFame;
    LOBBY.on = false;
    G = { mode: 'net', role: 'host', me: 0, code: NET.code, id: Math.random().toString(36).slice(2, 10), humans, state, bots, level: S.level,
      logAt: state.log.length, startFame: state.seats.map(s => s.fame), queue: [{ k: 'round' }], truck: Math.floor(Math.random() * 4), snap: null, best: null, t: Date.now() };
    runBots();
    for (const s of humanSeats()) if (s !== 0) sendGame(s, true);
    $('modal').hidden = true; save(); show('game'); render();
  }
  function sendGame(s, fresh) {
    const h = G.humans[s], pub = {};
    for (const x of humanSeats()) pub[x] = { name: G.humans[x].name, away: !!G.humans[x].away };
    NET.send({ t: 'game', id: G.id, fresh: !!fresh, seat: s, humans: pub, bots: G.bots, level: G.level, s: E.redact(G.state, s) }, h.gid);
  }
  // A link dropped. A phone that was locked for a moment or lost signal usually comes back within seconds, and the
  // host's own phone may have been the one asleep, so the computer waits before playing that shop.
  const GRACE = 15000;
  function dropped(s) {
    const h = G.humans[s]; if (!h || h.away || h.timer) return;
    h.off = true; toast(t('net.dropped', { p: h.name }));
    h.timer = setTimeout(() => { h.timer = null; if (!NET.guests.has(h.gid)) setAway(s, 'away'); }, GRACE);
    if (!$('game').hidden && !G.queue.length && String(ui.shown).startsWith('wait')) render(); // mark them on the waiting screen
  }
  // a player dropped out ('away': the computer plays until they come back) or left ('left': for the rest of the game)
  function setAway(s, how) {
    const h = G.humans[s]; if (!h || s === 0) return;
    clearTimeout(h.timer); h.timer = null;
    if (h.away && how === 'away') return;
    h.away = true; if (how === 'left') h.left = true;
    toast(t(how === 'left' ? 'net.left' : 'net.away', { p: h.name }));
    const st = G.state, wasMono = st.phase === 'monologue';
    if (!G.snap && !G.queue.length) G.snap = seatSnap();
    runBots(); broadcast(); refresh(wasMono);
  }
  // the host's phone reopened a saved network game: give everyone 15 seconds to find the room again
  async function hostResume() {
    for (const s of humanSeats()) if (s !== 0 && !G.humans[s].left) { const h = G.humans[s]; h.away = false; h.timer = null; h.off = false; dropped(s); }
    show('game'); render();
    await NET.host(G.code);
  }
  function hostQuit() {
    NET.send({ t: 'bye' }); setTimeout(() => NET.teardown(), 300);
  }

  // ----- guest -----
  function openJoin() {
    if (!NET) return;
    netModal(`<h3>${t('net.join')}</h3><p class="hint">${t('net.codeHint')}</p>
      <input id="n-code" class="codein" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="0000">
      <p class="hint" id="n-step"></p>
      <div class="row"><button class="btn" id="n-cancel">${t('net.cancel')}</button><button class="btn go" id="n-go">${t('net.go')}</button></div>`);
    $('n-cancel').onclick = cancelNet;
    $('n-code').oninput = () => { $('n-code').value = $('n-code').value.replace(/\D/g, '').slice(0, 4); };
    $('n-go').onclick = () => { const c = $('n-code').value; if (c.length === 4) guestJoin(c); };
    setTimeout(() => $('n-code').focus(), 50);
  }
  async function guestJoin(code, fromSave) {
    LOBBY.on = true; LOBBY.players = [];
    if ($('n-go')) $('n-go').disabled = true;
    if ($('n-step')) $('n-step').textContent = t('net.connecting');
    // from Continue: a room that is gone won't come back, so forget it
    await NET.join(code, () => { if (fromSave) { localStorage.removeItem(NETKEY); NET.teardown(); LOBBY.on = false; } if ($('n-step')) { $('n-step').textContent = t('net.noRoom'); if ($('n-go')) $('n-go').disabled = false; } });
  }
  function guestMsg(m) {
    if (m.t === 'lobby') {
      if (!LOBBY.on || (G && G.mode === 'net')) return; // left the lobby already, or the game has begun
      netModal(`<h3>${t('net.title')}</h3><div class="code">${NET.code}</div><h4>${t('net.players')}</h4>
        <ol class="seatlist">${m.names.map(n => `<li class="${n ? '' : 'bot'}">${n ? esc(n) : t('net.bot')}</li>`).join('')}</ol>
        <p class="hint">${t('net.waitHost')}</p><div class="row"><button class="btn" id="n-cancel">${t('net.leave')}</button></div>`);
      $('n-cancel').onclick = cancelNet; return;
    }
    if (m.t === 'old') { LOBBY.on = false; NET.teardown(); localStorage.removeItem(NETKEY); netModal(`<p>${t('net.old', { a: BUILD, b: m.build })}</p><div class="row"><button class="btn" id="n-quit">${t('net.menu')}</button></div>`); $('n-quit').onclick = () => { $('modal').hidden = true; G = null; goHome(); }; return; }
    if (m.t === 'full') { if (!G || G.mode !== 'net') { LOBBY.on = false; NET.teardown(); netModal(`<p>${t('net.full')}</p><div class="row"><button class="btn" data-close>OK</button></div>`); } return; }
    if (m.t === 'bye') { const was = G; NET.teardown(); localStorage.removeItem(NETKEY); if ((was && was.mode === 'net' && !was.ended) || LOBBY.on) { LOBBY.on = false; netModal(`<p>${t('net.hostLeft')}</p><div class="row"><button class="btn" id="n-quit">${t('net.menu')}</button></div>`); $('n-quit').onclick = () => { $('modal').hidden = true; G = null; goHome(); }; } return; }
    if (m.t === 'game') {
      if (!LOBBY.on && !(G && G.id === m.id)) return; // this phone left before the game began
      LOBBY.on = false;
      if (!G || G.id !== m.id) { // a new game, or this phone reopened one it was in
        G = { mode: 'net', role: 'join', me: m.seat, code: NET.code, id: m.id, humans: m.humans, bots: m.bots, level: m.level, state: m.s,
          logAt: m.s.log.length, startFame: m.s.seats.map(s => s.fame), queue: m.fresh ? [{ k: 'round' }] : [], truck: Math.floor(Math.random() * 4), snap: null, best: null };
        try { localStorage.setItem(NETKEY, JSON.stringify({ code: NET.code, id: m.id, t: Date.now() })); } catch (e) {}
        netClose(); show('game'); render(); return;
      }
      G.humans = m.humans; G.sent = null; netClose(); NET.back(); // a choice sent while the link was down never arrived: choose again
      const r0 = m.s.log.map(e => e.t).lastIndexOf('round');
      if (r0 >= G.logAt && m.s.round > G.state.round) { // whole rounds went by: replaying them would show today's gear in old fights
        G.queue = []; G.snap = null; G.state = m.s; G.logAt = r0; G.startFame = m.s.seats.map(x => x.fame);
      }
      gotState(m.s); return;
    }
    if (m.t === 'state' && G && G.id === m.id) gotState(m.s);
  }
  function gotState(s) {
    const grew = s.log.length > G.logAt, wasMono = G.sentMono && grew;
    if (!G.snap && !G.queue.length && grew) G.snap = seatSnap();
    G.state = s;
    if (G.sent && G.sent !== reqKey(s, myReq())) G.sent = null; // the host took our choice
    if (grew) G.sentMono = false;
    refresh(wasMono);
  }
  function guestQuit() { NET.send({ t: 'leave' }); setTimeout(() => NET.teardown(), 300); localStorage.removeItem(NETKEY); $('modal').hidden = true; G = null; goHome(); }
  function cancelNet() { NET.send({ t: NET.role === 'join' ? 'leave' : 'bye' }); LOBBY.on = false; setTimeout(() => NET.teardown(), 200); $('modal').hidden = true; }
  function openNet() {
    if (!NET) return;
    sfx('tap');
    netModal(`<h3>${t('net.title')}</h3><p class="hint">${t('net.sub')}</p>
      <label class="namein"><span>${t('net.name')}</span><input id="n-name" maxlength="8" autocomplete="nickname" value="${esc(myName())}"></label>
      <div class="two"><button class="btn go" id="n-host">${t('net.create')}</button><button class="btn" id="n-join">${t('net.join')}</button></div>
      <div class="row"><button class="btn" data-close>${t('net.cancel')}</button></div>`);
    const keep = () => { try { localStorage.setItem(NAMEKEY, $('n-name').value.trim()); } catch (e) {} };
    $('n-host').onclick = () => { keep(); openHost(); };
    $('n-join').onclick = () => { keep(); openJoin(); };
  }
  // the guest's saved network game, if it is newer than the saved solo or hosted one
  const netSave = () => { try { return JSON.parse(localStorage.getItem(NETKEY)); } catch (e) { return null; } };

  // ---------- home, how to play, settings ----------
  function goHome() {
    show('home'); clearInterval(ui.timer);
    $('h-tag').textContent = t('tag'); $('h-logo').textContent = t('title'); $('h-sub').textContent = t('sub');
    $('h-art').innerHTML = `<svg viewBox="0 0 280 200">${ART['swivel-throne'] || ''}</svg>`;
    $('b-new').textContent = t('newGame'); $('b-net').textContent = t('netBtn'); $('b-net').hidden = !NET; $('b-how').textContent = t('how'); $('b-gal').textContent = t('gallery'); $('b-lang').textContent = lang === 'zh' ? 'EN' : '中文'; $('b-set').textContent = t('settings');
    $('b-cont').textContent = t('cont'); $('b-cont').hidden = !contTarget();
    $('h-lvl').innerHTML = `<span class="tag">${t('level')}</span><div class="seg">${Object.keys(B.LEVELS).map(k => `<button data-lv="${k}" class="${S.level === k ? 'on' : ''}">${t('lv.' + k)}</button>`).join('')}</div>`;
    $('h-lvl').querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { S.level = b.dataset.lv; saveSet(); sfx('tap'); goHome(); });
    $('h-rec').innerHTML = recHTML(S.level); $('h-rec').setAttribute('aria-label', recLine(S.level));
    $('tMusic').textContent = t('musicT'); $('tMusic').classList.toggle('on', S.music);
    $('tSfx').textContent = t('sfxT'); $('tSfx').classList.toggle('on', S.sfx);
    if (AU) AU.track('title');
  }
  const HOW = {
    zh: `<h2>怎麼玩</h2><p>你開一家黑市補給店，跟三家電腦對手搶生意。一共五回合，每回合有一位英雄進城。你把裝備賣給反派，讓他們去抓英雄。五回合結束時，總分最高的店贏。</p>
<ol><li><b>批貨</b>：五張留一張，剩下的往下傳，一共挑四張。貨不用錢，別問從哪裡來。</li>
<li><b>黑市拍賣</b>：四家同時暗標一件傳奇裝備。</li>
<li><b>櫥窗</b>：先看城裡來了哪些反派，再挑一件擺櫥窗。新來的反派先找跟自己同風格的櫥窗，沒有的話才挑最貴的那家。回頭客直接回你的店。</li>
<li><b>配裝</b>：在預算內，每個欄位賣他一件。跟反派同風格的裝備，他多付 2 金幣。被櫥窗吸引來的反派沒買到櫥窗那件，會殺價 2 金幣。</li>
<li><b>對決</b>：威脅最高的反派先出手。英雄還站著就會反擊，反擊大過防禦的反派會被送進監獄。英雄倒下時，傷害最高、而且還站著的反派抓到英雄。</li>
<li><b>反派獨白</b>：抓到英雄的店可以一句接一句講下去，名聲越加越多，但每句都要擲骰，英雄可能逃走。每點魅力是一次戲劇性停頓，擲壞時可以重擲。</li>
<li><b>結帳和升級</b>：收錢、算名聲，再花金幣升級你的店。</li></ol>
<p>抓到英雄的反派會帶著英雄回基地炫耀，不會再來。其他沒進監獄的反派下回合會再來當回頭客，每來一次預算多 2 金幣。對決後裝備全毀，反派的東西從來撐不過一集。</p>
<p>名聲怎麼來：打掉英雄 1 點體力得 1 分，抓到英雄 4 分，再加上獨白的名聲。來晚的反派拿威脅的一半。最後每 7 金幣換 1 分。</p>`,
    en: `<h2>How to play</h2><p>You run a black-market supply shop against three computer shops. A hero comes to town each round for five rounds, and you sell gear to villains so they can capture that hero. The highest score after five rounds wins.</p>
<ol><li><b>Wholesale:</b> keep one card of five and pass the rest, four times. The stock is free. Don't ask where it came from.</li>
<li><b>Black Market Auction:</b> all four shops bid on a legendary item in secret.</li>
<li><b>Shop Window:</b> see which villains are in town, then show one item. A new villain goes to a window in their own style first, and only then to the priciest one. Regulars come straight back to your shop.</li>
<li><b>Outfit:</b> sell your villain up to one item per slot, within their budget. They pay 2 extra gold for each item in their style. A villain lured by your window haggles 2 gold off if they don't get that item.</li>
<li><b>Showdown:</b> the biggest Menace attacks first. If the hero is still standing, they strike back, and a villain whose Guard is lower than the hero's Strike goes to Prison. When the hero falls, the villain who did the most damage and is still standing captures them.</li>
<li><b>The Monologue:</b> the capturing shop can keep talking, line by line, for more and more fame. Every line is a die roll, and the hero may escape. Each point of Rizz is a Dramatic Pause: one reroll when a roll goes wrong.</li>
<li><b>Payday and upgrades:</b> collect gold and fame, then spend gold on your shop.</li></ol>
<p>A villain who captures leaves town with the hero to gloat. Every other villain who stays out of Prison comes back next round as your Regular, with 2 more gold to spend each visit. All gear is destroyed in the showdown; villain gear never survives the episode.</p>
<p>Fame: 1 for each point of damage, 4 for a capture, plus the monologue. A villain who arrives too late earns half their Menace. At the end every 7 gold is worth 1 fame.</p>`,
  };
  // ---------- card gallery ----------
  const GAL = { tab: 'item', slot: 'all', sort: { item: 'slot', legend: 'style', villain: 'style', hero: 'round' } };
  const SORTS = { item: ['slot', 'style', 'price', 'M', 'G', 'R', 'name'], legend: ['style', 'M', 'G', 'R', 'name'], villain: ['style', 'budget', 'M', 'G', 'R', 'name'], hero: ['round', 'hp', 'strike', 'escape', 'name'] };
  function galList() {
    const tab = GAL.tab, by = GAL.sort[tab];
    let list = { item: D.ITEMS, legend: D.LEGENDARIES, villain: D.VILLAINS, hero: D.HEROES }[tab].slice();
    if (tab === 'item' && GAL.slot !== 'all') list = list.filter(c => c.slot === GAL.slot);
    const key = { M: 'm', G: 'g', R: 'r', budget: 'budget', price: 'price', hp: 'hp', strike: 'strike', escape: 'escape' }[by];
    const nameCmp = (a, b) => nm(a).localeCompare(nm(b), lang === 'zh' ? 'zh-Hant-TW' : 'en');
    if (by === 'name') list.sort(nameCmp);
    else if (by === 'slot') list.sort((a, b) => D.SLOTS.indexOf(a.slot) - D.SLOTS.indexOf(b.slot) || a.price - b.price || nameCmp(a, b));
    else if (by === 'style') list.sort((a, b) => D.STYLES.indexOf(a.style) - D.STYLES.indexOf(b.style) || (b.price || b.budget || 0) - (a.price || a.budget || 0) || nameCmp(a, b));
    else if (by === 'round') list.sort((a, b) => a.tier - b.tier || a.hp - b.hp);
    else list.sort((a, b) => b[key] - a[key] || nameCmp(a, b));
    return list;
  }
  function openGallery() {
    show('gal');
    const tab = GAL.tab;
    $('gal').innerHTML = `<div class="galtop"><button class="iconbtn" id="gal-x" aria-label="${t('home')}">✕</button><h2>${t('gallery')}</h2></div>
      <div class="galbar"><div class="seg">${['item', 'legend', 'villain', 'hero'].map(k => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${t('gTab.' + k)}</button>`).join('')}</div>
      ${tab === 'item' ? `<div class="chips">${['all', ...D.SLOTS].map(k => `<button data-slot="${k}" class="chip${GAL.slot === k ? ' on' : ''}">${k === 'all' ? t('gAll') : t('slot.' + k)}</button>`).join('')}</div>` : ''}
      <div class="chips"><span class="tag">${t('gSort')}</span>${SORTS[tab].map(k => `<button data-sort="${k}" class="chip${GAL.sort[tab] === k ? ' on' : ''}">${t('sorts.' + k)}</button>`).join('')}</div></div>
      <div class="galgrid">${galList().map(c => `<button class="galcard" data-open="${tab}:${c.id}" data-save="${tab}:${c.id}" aria-label="${esc(nm(c))}">${fullCard(tab, c.id)}</button>`).join('')}</div>`;
    $('gal-x').onclick = () => { sfx('tap'); goHome(); };
    $('gal').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { GAL.tab = b.dataset.tab; sfx('tap'); openGallery(); $('gal').scrollTop = 0; });
    $('gal').querySelectorAll('[data-slot]').forEach(b => b.onclick = () => { GAL.slot = b.dataset.slot; sfx('tap'); openGallery(); });
    $('gal').querySelectorAll('[data-sort]').forEach(b => b.onclick = () => { GAL.sort[tab] = b.dataset.sort; sfx('tap'); openGallery(); });
    $('gal').querySelectorAll('[data-open]').forEach(b => b.onclick = () => openFull(b.dataset.open, true));
  }
  function goHow() { show('how'); $('how').innerHTML = `<div class="howto" style="padding-top:calc(var(--st) + 8px)">${HOW[lang]}<p><button class="btn" id="b-back">${t('home')}</button></p></div>`; $('b-back').onclick = () => (G ? (show('game'), render()) : goHome()); }
  function setLang(L) { lang = L; localStorage.setItem(LANGKEY, L); document.documentElement.lang = L === 'zh' ? 'zh-Hant-TW' : 'en'; }

  function openSettings() {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    let clearArm = 0;
    const draw = () => {
      const sw = (k, on) => `<div class="setrow"><span>${t('set.' + k)}</span><button class="tog ${on ? 'on' : ''}" data-k="${k}">${on ? t('set.on') : t('set.off')}</button></div>`;
      openModal(`<div class="panel setp"><h2>${t('settings')}</h2>
        ${standalone ? '' : `<p class="tip">${t('set.a2hs')}</p>`}
        <div class="setrow"><span>${t('set.lang')}</span><div class="seg"><button data-l="zh" class="${lang === 'zh' ? 'on' : ''}">中文</button><button data-l="en" class="${lang === 'en' ? 'on' : ''}">English</button></div></div>
        ${sw('music', S.music)}${sw('sfx', S.sfx)}
        <div class="setrow"><span>${t('set.vol')}</span><input type="range" id="s-vol" min="0" max="1" step="0.05" value="${S.vol}"></div>
        <div class="setrow"><button class="btn small" id="s-clear">${t('set.clear')}</button><button class="btn small" id="s-rec">${t('resetRec')}</button></div>
        <p class="row"><button class="btn go" id="s-close">${t('set.close')}</button></p><p class="about">${t('about', { b: BUILD })}</p></div>`);
      document.querySelectorAll('.setp .tog').forEach(b => b.onclick = () => { S[b.dataset.k] = !S[b.dataset.k]; saveSet(); if (AU) AU.set({ music: S.music, sfx: S.sfx }); if (G) music(); else if (AU) AU.track('title'); draw(); });
      document.querySelectorAll('.setp [data-l]').forEach(b => b.onclick = () => { setLang(b.dataset.l); if (G) render(); else goHome(); draw(); });
      $('s-vol').oninput = e => { S.vol = +e.target.value; saveSet(); if (AU) AU.set({ vol: S.vol }); };
      $('s-clear').onclick = () => {
        if (clearArm && Date.now() - clearArm < 3000) { localStorage.removeItem(SAVE); clearArm = 0; $('s-clear').textContent = t('set.cleared'); $('s-clear').disabled = true; if (!G) $('b-cont').hidden = true; return; }
        clearArm = Date.now(); $('s-clear').textContent = t('set.clearAgain');
      };
      let recArm = 0;
      $('s-rec').onclick = () => {
        if (recArm && Date.now() - recArm < 3000) { Object.keys(REC).forEach(k => delete REC[k]); saveRec(); $('s-rec').textContent = t('resetDone'); $('s-rec').disabled = true; if (!G) $('h-rec').innerHTML = recHTML(S.level); return; }
        recArm = Date.now(); $('s-rec').textContent = t('resetSure');
      };
      $('s-close').onclick = () => { $('modal').hidden = true; if (!G) goHome(); };
    };
    draw();
  }

  $('tMusic').onclick = () => { S.music = !S.music; saveSet(); if (AU) { AU.unlock(); AU.set({ music: S.music }); AU.track(null); AU.track('title'); } goHome(); };
  $('tSfx').onclick = () => { S.sfx = !S.sfx; saveSet(); if (AU) AU.set({ sfx: S.sfx }); sfx('tap'); goHome(); };
  $('b-new').onclick = newGame;
  // Continue goes to whichever saved game is newer: this phone's own (solo or hosted) or a network game it joined
  function contTarget() {
    const g = load(), n = NET && netSave();
    if (n && (!g || (n.t || 0) > (g.t || 0))) return { net: n };
    return g ? { g } : null;
  }
  $('b-cont').onclick = () => {
    const c = contTarget(); if (!c) return goHome();
    if (c.net) { netModal(`<h3>${t('net.title')}</h3><p class="hint" id="n-step">${t('net.connecting')}</p><div class="row"><button class="btn" id="n-cancel">${t('net.cancel')}</button></div>`); $('n-cancel').onclick = () => { cancelNet(); goHome(); }; guestJoin(c.net.code, true); return; }
    G = c.g; if (G.mode === 'net') return hostResume();
    show('game'); render();
  };
  $('b-net').onclick = openNet;
  $('b-how').onclick = goHow;
  $('b-gal').onclick = () => { sfx('tap'); openGallery(); };
  $('b-set').onclick = openSettings;
  $('b-set2').onclick = openSettings;
  $('b-lang').onclick = () => { setLang(other()); goHome(); };
  $('b-lang2').onclick = () => { setLang(other()); render(); };
  $('b-menu').onclick = () => {
    openModal(`<div class="panel" style="max-width:320px"><p>${t(G && G.role === 'host' ? 'net.quitHost' : G && G.role === 'join' ? 'net.quitGuest' : 'quit')}</p><div class="row"><button class="btn" id="q-stay">${t('stay')}</button><button class="btn go" id="q-leave">${t('leave')}</button></div></div>`);
    $('q-stay').onclick = () => { $('modal').hidden = true; };
    $('q-leave').onclick = () => {
      $('modal').hidden = true; clearInterval(ui.timer);
      if (G.role === 'join') return guestQuit();
      if (G.mode === 'net') { hostQuit(); localStorage.removeItem(SAVE); } else save();
      G = null; goHome();
    };
  };
  $('g-hero').onclick = () => { if (G) { const h = E.hero(G.state); openFull('hero:' + h.id + ':' + E.heroHp(G.state)); } };

  setLang(lang); goHome();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
  window.VSApp = { get G() { return G; }, choose, render, next: nextReveal, get NET() { return NET; }, myReq: () => G && myReq() };
})();
