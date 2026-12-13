// The whole run in one object: hero, deck, gold, relics, potions, map, combat.
import { makeRng, pick } from "./rng.js";
import { starterDeck, RELIC_DEFS, POTION_DEFS, CARD_DEFS } from "./cards.js";
import { generateMap } from "./map.js";

export const G = {
  screen: "title", seed: 1, rng: null,
  hp: 72, maxHp: 72, gold: 99, floor: 0,
  deck: [], relics: [], potions: [], potionSlots: 3,
  map: null, currentNode: null, visited: new Set(),
  combat: null, reward: null, shop: null, event: null, overlay: null,
  stats: { combatsWon: 0, elitesSlain: 0, cardsPlayed: 0, damageDealt: 0 },
  reviveUsed: false, log: "",
};

export function newRun(seed) {
  G.seed = seed;
  G.rng = makeRng(seed);
  G.hp = 72; G.maxHp = 72; G.gold = 99; G.floor = 0;
  G.deck = starterDeck();
  G.relics = [];
  G.potionSlots = 3;
  G.potions = [pick(G.rng, Object.keys(POTION_DEFS))];
  G.map = generateMap(G.rng);
  G.currentNode = null;
  G.visited = new Set();
  G.combat = null; G.reward = null; G.shop = null; G.event = null;
  G.stats = { combatsWon: 0, elitesSlain: 0, cardsPlayed: 0, damageDealt: 0 };
  G.reviveUsed = false;
  G.screen = "map";
}

export function hasRelic(id) { return G.relics.includes(id); }

export function relicSum(field) {
  return G.relics.reduce((sum, id) => sum + (RELIC_DEFS[id][field] || 0), 0);
}

export function gainRelic(id) {
  if (hasRelic(id)) { G.gold += 40; return "Already yours — sold for 40 gold."; }
  G.relics.push(id);
  if (RELIC_DEFS[id].potionSlot) {
    G.potionSlots += RELIC_DEFS[id].potionSlot;
    gainPotion(pick(G.rng, Object.keys(POTION_DEFS)));
  }
  return `Relic gained: ${RELIC_DEFS[id].name}!`;
}

export function randomRelic() {
  const pool = Object.keys(RELIC_DEFS).filter((id) => !hasRelic(id));
  return pool.length ? pick(G.rng, pool) : null;
}

export function gainPotion(id) {
  if (G.potions.length >= G.potionSlots) return false;
  G.potions.push(id);
  return true;
}

export function healHero(amount) {
  const before = G.hp;
  G.hp = Math.min(G.maxHp, G.hp + amount);
  return G.hp - before;
}

export function goldReward(base) {
  return Math.round(base * (1 + relicSum("goldBonus")));
}

export function rollCardRewards(count) {
  // Weighted rarity: 60% common, 30% uncommon, 10% rare; no duplicates in one offer.
  const byRarity = { common: [], uncommon: [], rare: [] };
  for (const [id, def] of Object.entries(CARD_DEFS)) {
    if (byRarity[def.rarity]) byRarity[def.rarity].push(id);
  }
  const chosen = new Set();
  let guard = 0;
  while (chosen.size < count && guard++ < 80) {
    const roll = G.rng();
    const rarity = roll < 0.1 ? "rare" : roll < 0.4 ? "uncommon" : "common";
    chosen.add(pick(G.rng, byRarity[rarity]));
  }
  return [...chosen].map((id) => ({ def: id, up: false }));
}
