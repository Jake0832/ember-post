// Ember Post — main state machine: title, map, combat, rewards, shop, rest,
// events, treasure, victory and death. Keyboard: 1-9 play cards, Space ends turn.
import { G, newRun, hasRelic, relicSum, gainRelic, randomRelic, gainPotion,
         healHero, goldReward, rollCardRewards } from "./state.js";
import { CARD_DEFS, POTION_DEFS } from "./cards.js";
import { ENCOUNTERS_EARLY, ENCOUNTERS_MID, ENCOUNTERS_LATE, ELITES } from "./enemies.js";
import { startCombat, playCard, endTurn, usePotion, needsTarget, setCombatHooks } from "./combat.js";
import { renderAll, spawnFloater, showToast } from "./render.js";
import { EVENTS } from "./events.js";
import { pick, randInt, chance } from "./rng.js";

let transitionPending = false;

function refresh() { renderAll(handlers); }

setCombatHooks({
  float: (side, index, text, color) => spawnFloater(side, index, text, color),
  log: (text) => { G.log = text; },
  changed: () => { refresh(); checkCombatFinished(); },
});

function encounterForFloor(floor) {
  if (floor <= 4) return pick(G.rng, ENCOUNTERS_EARLY);
  if (floor <= 9) return pick(G.rng, ENCOUNTERS_MID);
  return pick(G.rng, ENCOUNTERS_LATE);
}

function enterNode(node) {
  G.currentNode = node;
  G.visited.add(node.id);
  G.floor = node.row + 1;
  G.log = "";
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") {
    const group = node.type === "boss" ? ["undelivered"]
      : node.type === "elite" ? pick(G.rng, ELITES) : encounterForFloor(G.floor);
    startCombat(group, node.type);
    G.screen = "combat";
  } else if (node.type === "shop") {
    G.shop = makeShop();
    G.screen = "shop";
  } else if (node.type === "rest") {
    G.screen = "rest";
  } else if (node.type === "event") {
    G.event = pick(G.rng, EVENTS);
    G.screen = "event";
  } else if (node.type === "treasure") {
    const gold = goldReward(randInt(G.rng, 35, 60));
    G.reward = { kind: "treasure", gold, cards: [], relicId: randomRelic(), potionId: null };
    G.screen = "treasure";
  }
  refresh();
}

function makeShop() {
  const discount = 1 - relicSum("shopDiscount");
  const price = (base) => Math.max(1, Math.round(base * discount));
  const cards = rollCardRewards(3).map((inst) => ({
    inst, sold: false,
    price: price({ common: 50, uncommon: 75, rare: 150 }[CARD_DEFS[inst.def].rarity] + randInt(G.rng, -8, 8)),
  }));
  const relicId = randomRelic();
  return {
    cards,
    relic: relicId ? { id: relicId, price: price(160), sold: false } : null,
    removePrice: price(75), removed: false,
  };
}

function checkCombatFinished() {
  const c = G.combat;
  if (!c || !c.over || transitionPending) return;
  transitionPending = true;
  setTimeout(() => {
    transitionPending = false;
    if (c.over === "lost") {
      G.screen = "death";
    } else {
      G.stats.combatsWon += 1;
      if (c.kind === "elite") G.stats.elitesSlain += 1;
      const heal = relicSum("healAfter");
      if (heal) healHero(heal);
      const gold = goldReward(c.kind === "boss" ? 0
        : c.kind === "elite" ? randInt(G.rng, 55, 80) : randInt(G.rng, 18, 38));
      G.gold += gold;
      let potionId = null;
      if (chance(G.rng, 0.42)) {
        potionId = pick(G.rng, Object.keys(POTION_DEFS));
        if (!gainPotion(potionId)) potionId = null;
      }
      const relicId = (c.kind === "elite" || c.kind === "boss") ? randomRelic() : null;
      if (relicId) gainRelic(relicId);
      G.reward = {
        kind: c.kind, gold, potionId, relicId,
        cards: rollCardRewards(hasRelic("luckyStamp") ? 4 : 3),
      };
      G.combat = null;
      G.screen = "reward";
    }
    refresh();
  }, 750);
}

function afterReward() {
  const wasBoss = G.reward && G.reward.kind === "boss";
  G.reward = null;
  G.screen = wasBoss ? "victory" : "map";
  refresh();
}

function openPicker(title, filter, onPick) {
  G.overlay = { kind: "pick", title, filter, onPick };
  refresh();
}

const handlers = {
  startRun() {
    const params = new URLSearchParams(location.search);
    newRun(Number(params.get("seed")) || randInt(Math.random, 100000, 999999));
    refresh();
  },
  restart() {
    newRun(randInt(Math.random, 100000, 999999));
    refresh();
  },
  chooseNode(node) { enterNode(node); },

  clickCard(index) {
    const c = G.combat;
    if (!c || c.over) return;
    if (needsTarget(index)) {
      c.selected = c.selected === index ? -1 : index;
      G.log = c.selected >= 0 ? "Choose a target for that card." : "";
      refresh();
      return;
    }
    if (!playCard(index)) showToast("Not enough Energy!");
  },
  clickEnemy(index) {
    const c = G.combat;
    if (c && c.selected >= 0) playCard(c.selected, index);
  },
  endTurn() { endTurn(); },
  usePotion(index) {
    if (G.screen !== "combat" && POTION_DEFS[G.potions[index]]?.heal === undefined) {
      showToast("Save that potion for combat.");
      return;
    }
    if (usePotion(index)) refresh();
  },

  rewardPick(index) {
    const card = G.reward.cards[index];
    G.deck.push(card);
    showToast(`Added ${CARD_DEFS[card.def].name} to your deck.`);
    afterReward();
  },
  rewardSkip() { afterReward(); },

  shopBuyCard(index) {
    const ware = G.shop.cards[index];
    if (ware.sold) return;
    if (G.gold < ware.price) { showToast("Not enough gold!"); return; }
    G.gold -= ware.price;
    ware.sold = true;
    G.deck.push(ware.inst);
    showToast(`Bought ${CARD_DEFS[ware.inst.def].name}.`);
    refresh();
  },
  shopBuyRelic() {
    const ware = G.shop.relic;
    if (!ware || ware.sold) return;
    if (G.gold < ware.price) { showToast("Not enough gold!"); return; }
    G.gold -= ware.price;
    ware.sold = true;
    showToast(gainRelic(ware.id));
    refresh();
  },
  shopRemove() {
    if (G.shop.removed) return;
    if (G.gold < G.shop.removePrice) { showToast("Not enough gold!"); return; }
    openPicker("✂ Choose a card to remove forever", null, (deckIndex) => {
      G.gold -= G.shop.removePrice;
      G.shop.removed = true;
      const [gone] = G.deck.splice(deckIndex, 1);
      showToast(`Removed ${CARD_DEFS[gone.def].name} from your deck.`);
    });
  },
  leaveShop() { G.shop = null; G.screen = "map"; refresh(); },

  restHeal() {
    const healed = healHero(Math.round(G.maxHp * 0.3));
    showToast(`You rest and heal ${healed} HP.`);
    G.screen = "map";
    refresh();
  },
  restUpgrade() {
    openPicker("✦ Choose a card to upgrade forever", (card) => !card.up, (deckIndex) => {
      G.deck[deckIndex].up = true;
      showToast(`Upgraded ${CARD_DEFS[G.deck[deckIndex].def].name}+!`);
      G.screen = "map";
    });
  },

  eventChoice(index) {
    const result = G.event.choices[index].apply();
    if (result.gold) G.gold += result.gold;
    G.event = null;
    showToast(result.msg);
    if (result.action === "upgrade") {
      G.screen = "map";
      openPicker("✦ Choose a card to upgrade", (card) => !card.up, (deckIndex) => {
        G.deck[deckIndex].up = true;
        showToast(`Upgraded ${CARD_DEFS[G.deck[deckIndex].def].name}+!`);
      });
    } else if (result.action === "remove") {
      G.screen = "map";
      openPicker("✂ Choose a card to remove", null, (deckIndex) => {
        const [gone] = G.deck.splice(deckIndex, 1);
        showToast(`Removed ${CARD_DEFS[gone.def].name}.`);
      });
    } else {
      G.screen = "map";
      refresh();
    }
  },

  treasureTake() {
    G.gold += G.reward.gold;
    if (G.reward.relicId) showToast(gainRelic(G.reward.relicId));
    G.reward = null;
    G.screen = "map";
    refresh();
  },

  openDeck() { G.overlay = { kind: "deck" }; refresh(); },
  openHelp() { G.overlay = { kind: "help" }; refresh(); },
  closeOverlay() { G.overlay = null; refresh(); },
  overlayPick(deckIndex) {
    const onPick = G.overlay.onPick;
    G.overlay = null;
    if (onPick) onPick(deckIndex);
    refresh();
  },
};

document.addEventListener("keydown", (event) => {
  if (G.overlay) {
    if (event.key === "Escape") handlers.closeOverlay();
    return;
  }
  if (G.screen === "title" && (event.key === "Enter" || event.key === " ")) {
    handlers.startRun();
    return;
  }
  if (G.screen !== "combat" || !G.combat) return;
  if (event.key >= "1" && event.key <= "9") {
    const index = Number(event.key) - 1;
    if (index < G.combat.hand.length) handlers.clickCard(index);
  } else if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    handlers.endTurn();
  } else if (event.key === "Escape") {
    G.combat.selected = -1;
    refresh();
  }
});

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  document.querySelector("#stage").style.transform = `scale(${scale})`;
}
addEventListener("resize", fitStage);
fitStage();

// Deterministic showcase states for screenshots (?shot=cover|map|reward|boss).
// Each one is the real game, mid-run, rendered by the same code as play.
function showcase(name) {
  newRun(20261213);
  G.gold = 187;
  G.relics = ["brassKey", "sootLantern", "kindledHeart"];
  G.potions = ["fire", "energy"];
  G.deck.push({ def: "twinSparks", up: true }, { def: "crackBell", up: false },
    { def: "lanternWall", up: false }, { def: "dimVeil", up: false },
    { def: "sootBomb", up: true }, { def: "heavyParcel", up: false },
    { def: "readAhead", up: false }, { def: "ironPost", up: true });
  if (name === "map") {
    G.floor = 7;
    let node = G.map.rows[0][1];
    for (let row = 0; row <= 6; row++) {
      G.visited.add(node.id);
      G.currentNode = node;
      const next = node.next.map((id) => G.map.byId[id]);
      node = next[Math.min(1, next.length - 1)];
    }
    G.hp = 54;
    G.screen = "map";
  } else if (name === "reward") {
    G.floor = 8;
    G.hp = 49;
    G.reward = {
      kind: "elite", gold: 72, potionId: "draw", relicId: "emberCrown",
      cards: [{ def: "stormPost", up: false }, { def: "furnaceHeart", up: false },
              { def: "mirrorLens", up: false }],
    };
    G.screen = "reward";
  } else if (name === "boss") {
    G.floor = 15;
    G.hp = 61;
    G.relics.push("emberCrown", "phoenixStamp");
    G.potions = ["heal", "fire", "energy"];
    startCombat(["undelivered"], "boss");
    const c = G.combat;
    const boss = c.enemies[0];
    boss.hp = 118;
    boss.status.soot = 9;
    boss.status.vuln = 2;
    boss.intent = { kind: "atk", dmg: 8, hits: 3 };
    c.hand = [{ def: "lastLetter", up: true }, { def: "lanternWall", up: false },
      { def: "grandRoute", up: false }, { def: "twinSparks", up: true },
      { def: "ironPost", up: true }, { def: "sootBomb", up: true }];
    c.energy = 4; c.maxEnergy = 4;
    c.playerBlock = 14;
    c.status.str = 2;
    c.turn = 6;
    G.log = "Soot burns THE UNDELIVERED. One more push, courier!";
    G.screen = "combat";
  } else { // cover: a rich mid-run battle
    G.floor = 9;
    G.hp = 54;
    startCombat(["parcelGolem", "inkWisp"], "battle");
    const c = G.combat;
    c.enemies[0].hp = 34;
    c.enemies[0].status.soot = 6;
    c.enemies[0].status.vuln = 2;
    c.enemies[0].intent = { kind: "atk", dmg: 12 };
    c.enemies[1].hp = 19;
    c.enemies[1].intent = { kind: "curse" };
    c.hand = [{ def: "twinSparks", up: true }, { def: "crackBell", up: false },
      { def: "lanternWall", up: false }, { def: "dimVeil", up: false },
      { def: "oilFlask", up: false }, { def: "heavyParcel", up: false }];
    c.energy = 3; c.maxEnergy = 3;
    c.playerBlock = 9;
    c.status.str = 1;
    c.turn = 3;
    c.drawPile = c.drawPile.slice(0, 9);
    c.discard = [{ def: "jab", up: false }, { def: "guard", up: false },
      { def: "jab", up: false }, { def: "sootBomb", up: true }, { def: "guard", up: false }];
    G.log = "Turn 3 — the Golem winds up a 12-damage slam. Crack it, then strike!";
    G.screen = "combat";
  }
  refresh();
}

const params = new URLSearchParams(location.search);
if (params.get("shot")) showcase(params.get("shot"));
else refresh();
