// Villain Supplies: card data. Numbers are first guesses for playtesting (see the design doc).
// Works in the browser (window.VSData) and in Node (require).
(function (root) {
  'use strict';

  const SLOTS = ['lair', 'weapon', 'gadget', 'henchmen', 'swagger'];
  const STYLES = ['tech', 'brute', 'glam', 'doom'];

  // m = Menace, g = Guard, r = Rizz. copies = how many of each card in the item deck.
  const ITEMS = [
    // Lairs
    { id: 'volcano-lair',     slot: 'lair', price: 5, m: 0, g: 3, r: 0, style: 'doom',  zh: '火山秘密基地', en: 'Volcano Lair' },
    { id: 'shark-tank',       slot: 'lair', price: 6, m: 2, g: 2, r: 0, style: 'doom',  zh: '雷射鯊魚池', en: 'Shark Tank with Lasers' },
    { id: 'bunker',           slot: 'lair', price: 3, m: 0, g: 2, r: 0, style: 'brute', zh: '地下碉堡', en: 'Underground Bunker' },
    { id: 'penthouse',        slot: 'lair', price: 5, m: 0, g: 2, r: 1, style: 'glam',  zh: '軌道頂樓豪宅', en: 'Orbital Penthouse' },
    { id: 'secret-lab',       slot: 'lair', price: 4, m: 1, g: 2, r: 0, style: 'tech',  zh: '祕密實驗室', en: 'Secret Lab' },
    // Weapons
    { id: 'chainsaw',         slot: 'weapon', price: 2, m: 2, g: 0, r: 0, style: 'brute', zh: '電鋸', en: 'Chainsaw' },
    { id: 'freeze-ray',       slot: 'weapon', price: 4, m: 3, g: 0, r: 0, style: 'tech',  zh: '急凍光線槍', en: 'Freeze Ray' },
    { id: 'gold-blaster',     slot: 'weapon', price: 4, m: 2, g: 0, r: 1, style: 'glam',  zh: '鍍金光線槍', en: 'Gold-Plated Blaster' },
    { id: 'wrecking-ball',    slot: 'weapon', price: 4, m: 3, g: 0, r: 0, style: 'brute', zh: '拆屋大鐵球', en: 'Wrecking Ball' },
    { id: 'doom-cannon',      slot: 'weapon', price: 5, m: 4, g: 0, r: 0, style: 'doom',  zh: '末日大砲', en: 'Doom Cannon' },
    // Gadgets
    { id: 'laser-watch',      slot: 'gadget', price: 3, m: 1, g: 0, r: 1, style: 'tech',  zh: '雷射手錶', en: 'Laser Wristwatch' },
    { id: 'floor-tiles',      slot: 'gadget', price: 3, m: 2, g: 0, r: 0, style: 'doom',  zh: '爆炸地板', en: 'Exploding Floor Tiles' },
    { id: 'turret',           slot: 'gadget', price: 4, m: 1, g: 2, r: 0, style: 'tech',  zh: '自動砲塔', en: 'Defense Turret' },
    { id: 'trapdoor',         slot: 'gadget', price: 2, m: 1, g: 1, r: 0, style: 'brute', zh: '活板門', en: 'Trapdoor' },
    { id: 'poison-lipstick',  slot: 'gadget', price: 3, m: 1, g: 0, r: 1, style: 'glam',  zh: '毒口紅', en: 'Poison Lipstick' },
    // Henchmen
    { id: 'jumpsuits',        slot: 'henchmen', price: 2, m: 0, g: 2, r: 0, style: 'brute', zh: '連身衣嘍囉', en: 'Henchmen in Matching Jumpsuits' },
    { id: 'ninjas',           slot: 'henchmen', price: 4, m: 1, g: 1, r: 0, style: 'tech',  zh: '忍者嘍囉', en: 'Ninja Henchmen' },
    { id: 'robot-butler',     slot: 'henchmen', price: 3, m: 0, g: 1, r: 1, style: 'tech',  zh: '機器人管家', en: 'Robot Butler' },
    { id: 'bodyguard-twins',  slot: 'henchmen', price: 4, m: 2, g: 1, r: 0, style: 'brute', zh: '雙胞胎保鑣', en: 'Bodyguard Twins' },
    { id: 'cult-choir',       slot: 'henchmen', price: 3, m: 0, g: 0, r: 2, style: 'doom',  zh: '邪教合唱團', en: 'Cult Choir' },
    // Thrones
    { id: 'swivel-throne',    slot: 'swagger', price: 3, m: 0, g: 0, r: 3, style: 'glam', zh: '霸氣旋轉王座', en: 'Swivel Throne of Menace' },
    { id: 'monocle',          slot: 'swagger', price: 1, m: 0, g: 0, r: 1, style: 'glam', zh: '單片眼鏡', en: 'Monocle' },
    { id: 'white-cat',        slot: 'swagger', price: 2, m: 0, g: 0, r: 2, style: 'glam', zh: '白貓', en: 'White Cat' },
    { id: 'skull-throne',     slot: 'swagger', price: 4, m: 1, g: 0, r: 2, style: 'doom', zh: '骷髏王座', en: 'Skull Throne' },
    { id: 'command-chair',    slot: 'swagger', price: 3, m: 0, g: 1, r: 2, style: 'tech', zh: '人體工學指揮椅', en: 'Ergonomic Command Chair' },
    // Second wave
    { id: 'haunted-lighthouse', slot: 'lair', price: 4, m: 0, g: 2, r: 1, style: 'doom',  zh: '鬧鬼燈塔', en: 'Haunted Lighthouse' },
    { id: 'floating-casino',  slot: 'lair', price: 5, m: 1, g: 1, r: 1, style: 'glam',  zh: '空中賭場', en: 'Floating Casino' },
    { id: 'junkyard-fortress',slot: 'lair', price: 4, m: 1, g: 2, r: 0, style: 'brute', zh: '廢車場要塞', en: 'Junkyard Fortress' },
    { id: 'laser-umbrella',   slot: 'weapon', price: 4, m: 1, g: 1, r: 1, style: 'glam',  zh: '雷射雨傘', en: 'Laser Umbrella' },
    { id: 'sonic-gong',       slot: 'weapon', price: 3, m: 2, g: 0, r: 0, style: 'doom',  zh: '音波大鑼', en: 'Sonic Gong' },
    { id: 'arm-cannon',       slot: 'weapon', price: 5, m: 3, g: 1, r: 0, style: 'tech',  zh: '機械手臂砲', en: 'Robot Arm Cannon' },
    { id: 'jetpack',          slot: 'gadget', price: 4, m: 1, g: 1, r: 1, style: 'tech',  zh: '噴射背包', en: 'Jetpack' },
    { id: 'hypno-watch',      slot: 'gadget', price: 3, m: 0, g: 0, r: 2, style: 'glam',  zh: '催眠懷錶', en: 'Hypno Pocket Watch' },
    { id: 'banana-mine',      slot: 'gadget', price: 1, m: 1, g: 0, r: 0, style: 'brute', zh: '香蕉皮地雷', en: 'Banana Peel Mine' },
    { id: 'bowtie-sharks',    slot: 'henchmen', price: 4, m: 1, g: 1, r: 1, style: 'doom',  zh: '打領結的鯊魚', en: 'Sharks in Bow Ties' },
    { id: 'clone-army',       slot: 'henchmen', price: 5, m: 2, g: 2, r: 0, style: 'tech',  zh: '複製人軍團', en: 'Clone Army' },
    { id: 'mime-squad',       slot: 'henchmen', price: 2, m: 0, g: 1, r: 1, style: 'glam',  zh: '默劇小隊', en: 'Mime Squad' },
    { id: 'spiked-throne',    slot: 'swagger', price: 3, m: 1, g: 1, r: 1, style: 'brute', zh: '尖刺鐵王座', en: 'Spiked Iron Throne' },
    { id: 'globe-desk',       slot: 'swagger', price: 3, m: 0, g: 1, r: 2, style: 'tech',  zh: '旋轉地球儀辦公桌', en: 'Spinning Globe Desk' },
    { id: 'fog-machine',      slot: 'swagger', price: 2, m: 0, g: 0, r: 2, style: 'doom',  zh: '造霧機', en: 'Fog Machine' },
  ];
  const ITEM_COPIES = 2;

  // Legendary items fill any one slot. price = their display and sale price.
  const LEGENDARIES = [
    { id: 'doomsday-drill',  price: 8, m: 5, g: 0, r: 0, style: 'doom',  zh: '末日鑽地機', en: 'Doomsday Drill' },
    { id: 'orbital-laser',   price: 8, m: 4, g: 0, r: 1, style: 'tech',  zh: '軌道雷射', en: 'Orbital Laser' },
    { id: 'moon-base',       price: 8, m: 0, g: 4, r: 1, style: 'glam',  zh: '月球基地', en: 'Moon Base' },
    { id: 'giant-robot',     price: 8, m: 3, g: 2, r: 0, style: 'brute', zh: '巨型機器人', en: 'Giant Robot Henchman' },
    { id: 'mind-control-hat',price: 8, m: 1, g: 0, r: 4, style: 'tech',  zh: '控心帽', en: 'Mind-Control Hat' },
    { id: 'diamond-throne',  price: 8, m: 0, g: 1, r: 3, style: 'glam',  zh: '鑽石王座', en: 'Diamond Throne' },
    { id: 'pet-kraken',      price: 8, m: 3, g: 1, r: 0, style: 'doom',  zh: '寵物海怪', en: 'Pet Kraken' },
    { id: 'jetpack-army',    price: 8, m: 2, g: 2, r: 0, style: 'brute', zh: '噴射背包軍團', en: 'Jetpack Army' },
    { id: 'shrink-ray',      price: 8, m: 3, g: 0, r: 2, style: 'tech',  zh: '縮小光線', en: 'Shrink Ray' },
    { id: 'bullion-vault',   price: 8, m: 0, g: 3, r: 2, style: 'glam',  zh: '金條金庫', en: 'Gold Bullion Vault' },
    { id: 'quake-machine',   price: 8, m: 4, g: 1, r: 0, style: 'brute', zh: '地震製造機', en: 'Earthquake Machine' },
    { id: 'ghost-ship',      price: 8, m: 2, g: 2, r: 1, style: 'doom',  zh: '幽靈船', en: 'Ghost Ship' },
  ];

  // Supervillain side: budget + SUPER_BUDGET, +1 to each base stat.
  const VILLAINS = [
    { id: 'crusher',    style: 'brute', budget: 8,  m: 2, g: 1, r: 0, zh: '碾碎先生', en: 'Mr. Crusher' },
    { id: 'dread',      style: 'tech',  budget: 10, m: 2, g: 1, r: 1, zh: '恐懼博士', en: 'Doctor Dread' },
    { id: 'apocalypse', style: 'doom',  budget: 11, m: 1, g: 2, r: 1, zh: '末日教授', en: 'Professor Apocalypse' },
    { id: 'velvet',     style: 'glam',  budget: 12, m: 2, g: 2, r: 2, zh: '天鵝絨男爵夫人', en: 'Baroness Velvet' },
    { id: 'mirage',     style: 'glam',  budget: 9,  m: 1, g: 1, r: 2, zh: '幻影夫人', en: 'Madame Mirage' },
    { id: 'iron-duke',  style: 'brute', budget: 11, m: 3, g: 2, r: 0, zh: '鋼鐵公爵', en: 'The Iron Duke' },
    { id: 'nightshade', style: 'doom',  budget: 10, m: 2, g: 1, r: 1, zh: '夜影伯爵夫人', en: 'Countess Nightshade' },
    { id: 'kraken',     style: 'doom',  budget: 9,  m: 2, g: 2, r: 0, zh: '海怪船長', en: 'Captain Kraken' },
    { id: 'byte',       style: 'tech',  budget: 8,  m: 1, g: 1, r: 1, zh: '位元博士', en: 'Dr. Byte' },
    { id: 'bruno',      style: 'brute', budget: 10, m: 2, g: 2, r: 1, zh: '大老闆布魯諾', en: 'Big Boss Bruno' },
    { id: 'lux',        style: 'glam',  budget: 11, m: 1, g: 2, r: 2, zh: '奢華女士', en: 'Lady Lux' },
    { id: 'puzzler',    style: 'tech',  budget: 12, m: 2, g: 2, r: 1, zh: '謎題教授', en: 'The Puzzle Professor' },
    { id: 'eclipse',    style: 'doom',  budget: 11, m: 2, g: 1, r: 2, zh: '日蝕領主', en: 'Lord Eclipse' },
    { id: 'mildew',     style: 'doom',  budget: 8,  m: 1, g: 2, r: 1, zh: '霉菌老媽', en: 'Mother Mildew' },
    { id: 'bones',      style: 'doom',  budget: 12, m: 2, g: 3, r: 0, zh: '骨頭男爵', en: 'Baron Bones' },
    { id: 'mortimer',   style: 'tech',  budget: 11, m: 3, g: 1, r: 0, zh: '機甲莫提默', en: 'Mecha Mortimer' },
    { id: 'glitchette', style: 'tech',  budget: 9,  m: 1, g: 1, r: 2, zh: '故障小姐', en: 'Miss Glitchette' },
    { id: 'pixel',      style: 'tech',  budget: 10, m: 2, g: 1, r: 1, zh: '像素教授', en: 'Professor Pixel' },
    { id: 'rhino',      style: 'brute', budget: 9,  m: 3, g: 1, r: 0, zh: '犀牛雷克斯', en: 'Rhino Rex' },
    { id: 'granny',     style: 'brute', budget: 10, m: 1, g: 2, r: 2, zh: '記仇奶奶', en: 'Granny Grudge' },
    { id: 'crater',     style: 'brute', budget: 12, m: 3, g: 2, r: 0, zh: '隕坑上校', en: 'Colonel Crater' },
    { id: 'champagne',  style: 'glam',  budget: 10, m: 1, g: 1, r: 3, zh: '香檳伯爵', en: 'Count Champagne' },
    { id: 'diamante',   style: 'glam',  budget: 12, m: 2, g: 1, r: 3, zh: '鑽石天后', en: 'Diva Diamante' },
    { id: 'masquerade', style: 'glam',  budget: 8,  m: 1, g: 1, r: 2, zh: '假面小姐', en: 'Miss Masquerade' },
  ];
  const SUPER_BUDGET = 4;

  // Heroes come in four tiers. Each game draws one hero per round from that round's tier
  // (TIER_BY_ROUND), so the week gets harder without being the same five every time.
  // weak: villains of this style get +WEAK_BONUS Menace against this hero.
  // resist: villains of this style get -RESIST_MALUS Menace (never below 0).
  // One tier per round, so a hero's printed HP is the HP it fights with.
  const HEROES = [
    { id: 'courage',   tier: 1, hp: 17, strike: 3, escape: 1, weak: 'brute', resist: 'glam',  zh: '勇氣隊長', en: 'Captain Courage' },
    { id: 'sparkle',   tier: 1, hp: 17, strike: 3, escape: 1, weak: 'doom',  resist: 'tech',  zh: '閃亮中士', en: 'Sergeant Sparkle' },
    { id: 'comet',     tier: 1, hp: 17, strike: 2, escape: 2, weak: 'tech',  resist: 'brute', zh: '彗星小子', en: 'Kid Comet' },
    { id: 'tux-spy',   tier: 2, hp: 21, strike: 4, escape: 2, weak: 'glam',  resist: 'tech',  zh: '燕尾服特務', en: 'The Tuxedo Spy' },
    { id: 'lightning', tier: 2, hp: 21, strike: 4, escape: 2, weak: 'doom',  resist: 'brute', zh: '閃電女俠', en: 'Lady Lightning' },
    { id: 'daybreak',  tier: 2, hp: 20, strike: 4, escape: 2, weak: 'brute', resist: 'doom',  zh: '破曉醫生', en: 'Doctor Daybreak' },
    { id: 'night-owl', tier: 3, hp: 23, strike: 4, escape: 3, weak: 'tech',  resist: 'glam',  zh: '夜梟', en: 'The Night Owl' },
    { id: 'librarian', tier: 3, hp: 23, strike: 4, escape: 2, weak: 'doom',  resist: 'brute', zh: '鋼鐵圖書館員', en: 'The Iron Librarian' },
    { id: 'aurora',    tier: 3, hp: 22, strike: 4, escape: 3, weak: 'brute', resist: 'doom',  zh: '極光探員', en: 'Agent Aurora' },
    { id: 'avenger',   tier: 4, hp: 24, strike: 5, escape: 3, weak: 'glam',  resist: 'brute', zh: '蒙面復仇者', en: 'The Masked Avenger' },
    { id: 'titan',     tier: 4, hp: 23, strike: 5, escape: 2, weak: 'tech',  resist: 'doom',  zh: '泰坦女俠', en: 'Titan Woman' },
    { id: 'paradox',   tier: 4, hp: 24, strike: 5, escape: 3, weak: 'brute', resist: 'tech',  zh: '悖論教授', en: 'Professor Paradox' },
    { id: 'squad',     tier: 5, hp: 25, strike: 5, escape: 3, weak: 'doom',  resist: 'glam',  zh: '正義小隊', en: 'The Justice Squad' },
    { id: 'galaxy',    tier: 5, hp: 25, strike: 5, escape: 3, weak: 'glam',  resist: 'doom',  zh: '銀河守衛隊', en: 'The Galaxy Guard' },
    { id: 'tomorrow',  tier: 5, hp: 25, strike: 6, escape: 2, weak: 'brute', resist: 'tech',  zh: '明日小隊', en: 'Team Tomorrow' },
  ];
  const TIER_BY_ROUND = [1, 2, 3, 4, 5];

  const UPGRADES = {
    neon:  { cost: 4, zh: '霓虹招牌', en: 'Neon Sign' },   // win window ties
    rope:  { cost: 6, zh: '天鵝絨圍繩', en: 'Velvet Rope' }, // Regular can't be poached
    back:  { cost: 3, zh: '後倉', en: 'Back Room' },      // stock limit 8 -> 11
    fence: { cost: 3, zh: '銷贓管道', en: 'Fence' },       // once a round sell one item for price - 1
  };

  const RULES = {
    seats: 4,
    rounds: 5,
    startGold: 6,
    handSize: 5,
    picks: 4,
    stockLimit: 8,
    backRoomLimit: 11,
    styleBonus: 2,
    captureFame: 4,
    lineFame: [1, 2, 3, 4, 5],
    poachMargin: 2,
    loyalBudget: 2,      // extra budget a Regular brings for each time they've come back
    goldPerFame: 7,
    damagePerFame: 1,    // damage needed for 1 fame
    damageFameCap: 99,   // most fame one villain can earn from damage       // heroes train harder every week
    weakBonus: 2,        // Menace for a villain in the hero's weak style
    resistMalus: 1,      // Menace lost by a villain in the hero's resisted style
    baitSwitch: 2,       // gold knocked off when a lured villain doesn't get the window item
  };

  const data = { SLOTS, STYLES, ITEMS, ITEM_COPIES, LEGENDARIES, VILLAINS, SUPER_BUDGET, HEROES, TIER_BY_ROUND, UPGRADES, RULES };
  if (typeof module !== 'undefined' && module.exports) module.exports = data;
  else root.VSData = data;
})(typeof window !== 'undefined' ? window : globalThis);
