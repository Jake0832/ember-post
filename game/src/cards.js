// Card, relic and potion definitions for Ember Post.
// A card instance is { def: id, up: boolean }. Stats come from base + up override.
// Status names are original: Cracked (+50% damage taken), Dimmed (-25% attacks),
// Soot (damage each turn, then fades), Kindled (+attack damage), Steady (+Block).

export const CARD_DEFS = {
  jab:       { name: "Ember Jab", cost: 1, type: "atk", rarity: "starter", target: "enemy", glyph: "✦",
               text: "Deal [dmg] damage.", base: { dmg: 7 }, up: { dmg: 10 } },
  guard:     { name: "Lantern Guard", cost: 1, type: "skl", rarity: "starter", target: "self", glyph: "⬢",
               text: "Gain [block] Block.", base: { block: 6 }, up: { block: 9 } },
  kindling:  { name: "Kindling", cost: 1, type: "pow", rarity: "starter", target: "self", glyph: "♨",
               text: "Gain [str] Kindled (attacks deal +[str]).", base: { str: 1 }, up: { str: 2 } },

  twinSparks:{ name: "Twin Sparks", cost: 1, type: "atk", rarity: "common", target: "enemy", glyph: "✧",
               text: "Deal [dmg] damage [hits] times.", base: { dmg: 4, hits: 2 }, up: { dmg: 5 } },
  ashSweep:  { name: "Ash Sweep", cost: 1, type: "atk", rarity: "common", target: "all", glyph: "≋",
               text: "Deal [dmg] damage to ALL enemies.", base: { dmg: 5 }, up: { dmg: 7 } },
  crackBell: { name: "Crack the Bell", cost: 1, type: "atk", rarity: "common", target: "enemy", glyph: "♪",
               text: "Deal [dmg] damage. Apply [vuln] Cracked.", base: { dmg: 5, vuln: 2 }, up: { dmg: 7, vuln: 3 } },
  sootBomb:  { name: "Soot Bomb", cost: 1, type: "atk", rarity: "common", target: "enemy", glyph: "●",
               text: "Apply [soot] Soot.", base: { soot: 6 }, up: { soot: 9 } },
  dimVeil:   { name: "Dimming Veil", cost: 1, type: "skl", rarity: "common", target: "enemy", glyph: "☾",
               text: "Apply [weak] Dimmed. Gain [block] Block.", base: { weak: 2, block: 4 }, up: { weak: 3, block: 6 } },
  quickStep: { name: "Courier's Step", cost: 0, type: "skl", rarity: "common", target: "self", glyph: "➤",
               text: "Gain [block] Block. Draw [draw] card.", base: { block: 3, draw: 1 }, up: { block: 5 } },
  oilFlask:  { name: "Oil Flask", cost: 0, type: "skl", rarity: "common", target: "self", glyph: "⚱",
               text: "Gain [energy] Energy. Exhaust.", base: { energy: 1, exhaust: true }, up: { energy: 2 } },
  readAhead: { name: "Read Ahead", cost: 1, type: "skl", rarity: "common", target: "self", glyph: "✉",
               text: "Draw [draw] cards.", base: { draw: 2 }, up: { draw: 3 } },
  ironPost:  { name: "Iron Postbox", cost: 2, type: "skl", rarity: "common", target: "self", glyph: "▦",
               text: "Gain [block] Block.", base: { block: 12 }, up: { block: 16 } },
  heavyParcel:{ name: "Heavy Parcel", cost: 2, type: "atk", rarity: "common", target: "enemy", glyph: "▣",
               text: "Deal [dmg] damage.", base: { dmg: 14 }, up: { dmg: 19 } },
  stampede:  { name: "Stampede of Stamps", cost: 1, type: "atk", rarity: "common", target: "enemy", glyph: "✉",
               text: "Deal [dmg] damage. Draw [draw] card.", base: { dmg: 6, draw: 1 }, up: { dmg: 9 } },

  mirrorLens:{ name: "Mirror Lens", cost: 1, type: "skl", rarity: "uncommon", target: "self", glyph: "◎",
               text: "Gain Block equal to your current Block, plus [block].", base: { block: 2, doubleBlock: true }, up: { block: 5 } },
  lanternWall:{ name: "Lantern Wall", cost: 2, type: "atk", rarity: "uncommon", target: "enemy", glyph: "⬣",
               text: "Deal damage equal to your Block, plus [dmg].", base: { dmg: 3, dmgPerBlock: 1 }, up: { dmg: 8 } },
  flurry:    { name: "Paper Flurry", cost: 1, type: "atk", rarity: "uncommon", target: "enemy", glyph: "❋",
               text: "Deal [dmg] damage. +[perCard] for each card played this turn.", base: { dmg: 4, perCard: 2 }, up: { dmg: 6, perCard: 3 } },
  deepSoot:  { name: "Deep Soot", cost: 2, type: "atk", rarity: "uncommon", target: "all", glyph: "☁",
               text: "Apply [soot] Soot to ALL enemies.", base: { soot: 5 }, up: { soot: 7 } },
  steadyHand:{ name: "Steady Hand", cost: 1, type: "pow", rarity: "uncommon", target: "self", glyph: "✋",
               text: "Gain [dex] Steady (Block cards give +[dex]).", base: { dex: 1 }, up: { dex: 2 } },
  secondWind:{ name: "Second Wind", cost: 1, type: "skl", rarity: "uncommon", target: "self", glyph: "❀",
               text: "Heal [heal] HP. Exhaust.", base: { heal: 6, exhaust: true }, up: { heal: 10 } },
  tollRoad:  { name: "Toll Road", cost: 1, type: "atk", rarity: "uncommon", target: "enemy", glyph: "⚖",
               text: "Deal [dmg] damage. Steal [gold] gold.", base: { dmg: 8, gold: 12 }, up: { dmg: 11, gold: 18 } },
  thornCoat: { name: "Cinder Coat", cost: 1, type: "pow", rarity: "uncommon", target: "self", glyph: "✹",
               text: "Attackers take [thorns] damage when they hit you.", base: { thorns: 3 }, up: { thorns: 5 } },
  brightIdea:{ name: "Bright Idea", cost: 0, type: "skl", rarity: "uncommon", target: "self", glyph: "☀",
               text: "Draw [draw] cards. Exhaust.", base: { draw: 2, exhaust: true }, up: { draw: 3 } },
  echoBell:  { name: "Echo Bell", cost: 2, type: "atk", rarity: "uncommon", target: "all", glyph: "♪♪",
               text: "Deal [dmg] damage to ALL. Apply [vuln] Cracked to ALL.", base: { dmg: 7, vuln: 1 }, up: { dmg: 10, vuln: 2 } },

  sunParcel: { name: "Parcel of Sunlight", cost: 3, type: "atk", rarity: "rare", target: "enemy", glyph: "☀",
               text: "Deal [dmg] damage.", base: { dmg: 28 }, up: { dmg: 36 } },
  grandRoute:{ name: "The Grand Route", cost: 2, type: "skl", rarity: "rare", target: "self", glyph: "✦",
               text: "Draw [draw] cards. Gain [energy] Energy.", base: { draw: 3, energy: 1 }, up: { draw: 4, energy: 2 } },
  furnaceHeart:{ name: "Furnace Heart", cost: 2, type: "pow", rarity: "rare", target: "self", glyph: "♥",
               text: "Gain [str] Kindled and [dex] Steady.", base: { str: 2, dex: 1 }, up: { str: 3, dex: 2 } },
  lastLetter:{ name: "The Last Letter", cost: 1, type: "atk", rarity: "rare", target: "enemy", glyph: "✉",
               text: "Deal [dmg] damage [hits] times. Exhaust.", base: { dmg: 7, hits: 3, exhaust: true }, up: { dmg: 9 } },
  stormPost: { name: "Storm Post", cost: 2, type: "atk", rarity: "rare", target: "all", glyph: "ϟ",
               text: "Deal [dmg] damage to ALL enemies [hits] times.", base: { dmg: 6, hits: 2 }, up: { dmg: 8 } },
  undyingFlame:{ name: "Undying Flame", cost: 1, type: "pow", rarity: "rare", target: "self", glyph: "♨",
               text: "Heal [regen] HP at the start of each turn.", base: { regen: 3 }, up: { regen: 5 } },

  sootCard:  { name: "Soot-Choked", cost: 1, type: "cur", rarity: "curse", target: "self", glyph: "☁",
               text: "Lose [hpLoss] HP. Exhaust.", base: { hpLoss: 2, exhaust: true }, up: {} },
};

export const REWARD_POOL = Object.keys(CARD_DEFS).filter(
  (id) => ["common", "uncommon", "rare"].includes(CARD_DEFS[id].rarity));

export function cardStats(instance) {
  const def = CARD_DEFS[instance.def];
  return instance.up ? { ...def.base, ...def.up } : { ...def.base };
}

export function cardCost(instance) {
  const def = CARD_DEFS[instance.def];
  const stats = cardStats(instance);
  return stats.cost ?? def.cost;
}

export function cardText(instance) {
  const def = CARD_DEFS[instance.def];
  const stats = cardStats(instance);
  return def.text.replace(/\[(\w+)\]/g, (_, key) => `<b>${stats[key] ?? "?"}</b>`);
}

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push({ def: "jab", up: false });
  for (let i = 0; i < 4; i++) deck.push({ def: "guard", up: false });
  deck.push({ def: "kindling", up: false });
  return deck;
}

export const RELIC_DEFS = {
  brassKey:   { name: "Brass Key", glyph: "⚿", text: "Gain 8 Block at the start of each combat.", startBlock: 8 },
  warmScarf:  { name: "Warm Scarf", glyph: "≈", text: "Heal 4 HP after each combat.", healAfter: 4 },
  spareOil:   { name: "Spare Oil", glyph: "⚱", text: "Draw 2 extra cards on turn 1.", firstDraw: 2 },
  tollToken:  { name: "Toll Token", glyph: "◉", text: "Gain 40% more gold from combats.", goldBonus: 0.4 },
  haggleBadge:{ name: "Haggle Badge", glyph: "⚖", text: "Shop prices are 25% lower.", shopDiscount: 0.25 },
  emberCrown: { name: "Ember Crown", glyph: "♛", text: "+1 Energy every turn. (Boss relic)", maxEnergy: 1 },
  ironBoots:  { name: "Iron Boots", glyph: "⬢", text: "Gain 1 Steady at the start of each combat.", startDex: 1 },
  sootLantern:{ name: "Soot Lantern", glyph: "☁", text: "All enemies start combat with 4 Soot.", startSoot: 4 },
  pocketWatch:{ name: "Pocket Watch", glyph: "◷", text: "Every 3rd turn, gain 2 Energy.", watchEnergy: true },
  thornBrooch:{ name: "Thorn Brooch", glyph: "✹", text: "Attackers take 2 damage when they hit you.", thorns: 2 },
  bigSatchel: { name: "Big Satchel", glyph: "▣", text: "Hold 1 extra potion. Gain a potion now.", potionSlot: 1 },
  phoenixStamp:{ name: "Phoenix Stamp", glyph: "✦", text: "The first time you would die, revive at 30% HP.", revive: true },
  kindledHeart:{ name: "Kindled Heart", glyph: "♥", text: "Gain 1 Kindled at the start of each combat.", startStr: 1 },
  luckyStamp: { name: "Lucky Stamp", glyph: "✉", text: "Card rewards offer 4 choices instead of 3.", extraChoice: true },
};

export const POTION_DEFS = {
  heal:    { name: "Warm Broth", glyph: "♥", text: "Heal 18 HP.", heal: 18 },
  block:   { name: "Stone Soup", glyph: "⬢", text: "Gain 14 Block.", block: 14 },
  energy:  { name: "Pepper Tonic", glyph: "ϟ", text: "Gain 2 Energy.", energy: 2 },
  fire:    { name: "Bottled Flare", glyph: "✦", text: "Deal 18 damage to a random enemy.", dmgRandom: 18 },
  draw:    { name: "Clarity Tea", glyph: "☀", text: "Draw 3 cards.", draw: 3 },
  strength:{ name: "Giant's Jam", glyph: "♨", text: "Gain 2 Kindled this combat.", str: 2 },
};
