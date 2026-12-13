// Combat engine: turns, energy, Block, statuses, enemy intents, relic hooks.
// Rendering is injected through hooks so this file stays pure game logic.
import { G, hasRelic, relicSum, healHero } from "./state.js";
import { CARD_DEFS, POTION_DEFS, cardStats, cardCost } from "./cards.js";
import { ENEMY_DEFS } from "./enemies.js";
import { shuffle, randInt, pick } from "./rng.js";

let hooks = { float: () => {}, log: () => {}, changed: () => {} };
export function setCombatHooks(next) { hooks = { ...hooks, ...next }; }

function makeEnemy(defId, hpBonus = 0) {
  const def = ENEMY_DEFS[defId];
  const hp = randInt(G.rng, def.hp[0], def.hp[1]) + hpBonus;
  return {
    defId, name: def.name, art: def.art, hp, maxHp: hp, block: 0,
    status: { vuln: 0, weak: 0, soot: 0, str: 0 },
    intent: null, lastKinds: [], phase2: false, boss: !!def.boss, elite: !!def.elite,
  };
}

export function startCombat(enemyIds, kind) {
  const depthBonus = Math.floor(G.floor / 5) * 3;
  G.combat = {
    kind, turn: 0, over: null,
    enemies: enemyIds.map((id) => makeEnemy(id, ENEMY_DEFS[id].boss ? 0 : depthBonus)),
    drawPile: shuffle(G.rng, G.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaustPile: [],
    energy: 0, maxEnergy: 3 + relicSum("maxEnergy"),
    playerBlock: relicSum("startBlock"),
    status: { str: relicSum("startStr"), dex: relicSum("startDex"), vuln: 0, weak: 0,
              thorns: relicSum("thorns"), regen: 0 },
    cardsPlayedThisTurn: 0, selected: -1,
  };
  const startSoot = relicSum("startSoot");
  if (startSoot) for (const e of G.combat.enemies) e.status.soot += startSoot;
  for (const e of G.combat.enemies) chooseIntent(e);
  startPlayerTurn(true);
  hooks.log(kind === "boss" ? "The Undelivered blocks the final door!"
    : kind === "elite" ? "An elite guardian bars the stair!" : "Enemies approach!");
}

function drawCards(count) {
  const c = G.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = shuffle(G.rng, c.discard);
      c.discard = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}

function startPlayerTurn(first = false) {
  const c = G.combat;
  c.turn += 1;
  c.cardsPlayedThisTurn = 0;
  c.selected = -1;
  if (!first) c.playerBlock = 0;
  c.energy = c.maxEnergy;
  if (hasRelic("pocketWatch") && c.turn % 3 === 0) c.energy += 2;
  if (c.status.regen) {
    const healed = healHero(c.status.regen);
    if (healed) hooks.float("player", 0, `+${healed} HP`, "#9fe8c0");
  }
  drawCards(5 + (first ? relicSum("firstDraw") : 0));
}

export function attackDamage(base, attackerStatus, defenderStatus) {
  let dmg = base + (attackerStatus.str || 0);
  if (attackerStatus.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defenderStatus.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function damageEnemy(enemy, amount, ignoreBlock = false) {
  let dmg = amount;
  if (!ignoreBlock && enemy.block > 0) {
    const blocked = Math.min(enemy.block, dmg);
    enemy.block -= blocked;
    dmg -= blocked;
  }
  enemy.hp -= dmg;
  G.stats.damageDealt += dmg;
  const idx = G.combat.enemies.indexOf(enemy);
  hooks.float("enemy", idx, dmg > 0 ? `-${dmg}` : "Blocked", dmg > 0 ? "#ffd166" : "#a8d8dc");
  if (enemy.hp <= 0) hooks.log(`${enemy.name} crumbles to ash!`);
  checkCombatEnd();
  return dmg;
}

function damagePlayer(amount, source) {
  const c = G.combat;
  let dmg = amount;
  if (c.playerBlock > 0) {
    const blocked = Math.min(c.playerBlock, dmg);
    c.playerBlock -= blocked;
    dmg -= blocked;
  }
  G.hp -= dmg;
  hooks.float("player", 0, dmg > 0 ? `-${dmg}` : "Blocked!", dmg > 0 ? "#ff9d8a" : "#a8d8dc");
  if (source && c.status.thorns > 0 && amount > 0) damageEnemy(source, c.status.thorns, true);
  if (G.hp <= 0) {
    if (hasRelic("phoenixStamp") && !G.reviveUsed) {
      G.reviveUsed = true;
      G.hp = Math.ceil(G.maxHp * 0.3);
      hooks.log("The Phoenix Stamp burns — you rise again!");
      hooks.float("player", 0, "REVIVED!", "#ffb066");
    } else {
      G.hp = 0;
      c.over = "lost";
    }
  }
}

function checkCombatEnd() {
  const c = G.combat;
  if (c && !c.over && c.enemies.every((e) => e.hp <= 0)) c.over = "won";
}

export function livingEnemies() { return G.combat.enemies.filter((e) => e.hp > 0); }

export function canPlay(handIndex) {
  const c = G.combat;
  if (!c || c.over) return false;
  const card = c.hand[handIndex];
  return card && cardCost(card) <= c.energy;
}

export function needsTarget(handIndex) {
  const card = G.combat.hand[handIndex];
  return card && CARD_DEFS[card.def].target === "enemy" && livingEnemies().length > 1;
}

export function playCard(handIndex, targetIndex = -1) {
  const c = G.combat;
  const card = c.hand[handIndex];
  if (!card || !canPlay(handIndex)) return false;
  const def = CARD_DEFS[card.def];
  const stats = cardStats(card);
  c.energy -= cardCost(card);
  c.hand.splice(handIndex, 1);
  c.selected = -1;
  c.cardsPlayedThisTurn += 1;
  G.stats.cardsPlayed += 1;

  let targets = [];
  if (def.target === "enemy") {
    const chosen = c.enemies[targetIndex];
    targets = [chosen && chosen.hp > 0 ? chosen : livingEnemies()[0]].filter(Boolean);
  } else if (def.target === "all") {
    targets = livingEnemies();
  }

  for (const enemy of targets) {
    if (stats.dmg !== undefined || stats.dmgPerBlock) {
      let base = stats.dmg || 0;
      if (stats.dmgPerBlock) base += c.playerBlock;
      if (stats.perCard) base += stats.perCard * (c.cardsPlayedThisTurn - 1);
      const hits = stats.hits || 1;
      for (let h = 0; h < hits && enemy.hp > 0; h++) {
        damageEnemy(enemy, attackDamage(base, c.status, enemy.status));
      }
    }
    if (stats.vuln) enemy.status.vuln += stats.vuln;
    if (stats.weak) enemy.status.weak += stats.weak;
    if (stats.soot) enemy.status.soot += stats.soot;
  }
  if (stats.block !== undefined) {
    let gain = stats.block + c.status.dex;
    if (stats.doubleBlock) gain += c.playerBlock;
    c.playerBlock += gain;
    hooks.float("player", 0, `+${gain} Block`, "#a8d8dc");
  }
  if (stats.str) c.status.str += stats.str;
  if (stats.dex) c.status.dex += stats.dex;
  if (stats.thorns) c.status.thorns += stats.thorns;
  if (stats.regen) c.status.regen += stats.regen;
  if (stats.energy) c.energy += stats.energy;
  if (stats.heal) { const h = healHero(stats.heal); hooks.float("player", 0, `+${h} HP`, "#9fe8c0"); }
  if (stats.hpLoss) damagePlayer(stats.hpLoss, null);
  if (stats.gold) { G.gold += stats.gold; hooks.float("player", 0, `+${stats.gold} gold`, "#ffd166"); }
  if (stats.draw) drawCards(stats.draw);

  if (def.type === "pow" || stats.exhaust) c.exhaustPile.push(card);
  else c.discard.push(card);
  hooks.log(`You play ${def.name}${card.up ? "+" : ""}.`);
  checkCombatEnd();
  hooks.changed();
  return true;
}

export function usePotion(index) {
  const c = G.combat;
  const id = G.potions[index];
  if (!id) return false;
  const def = POTION_DEFS[id];
  if (!c && !def.heal) return false;
  G.potions.splice(index, 1);
  if (def.heal) { const h = healHero(def.heal); hooks.float("player", 0, `+${h} HP`, "#9fe8c0"); }
  if (c) {
    if (def.block) c.playerBlock += def.block;
    if (def.energy) c.energy += def.energy;
    if (def.str) c.status.str += def.str;
    if (def.draw) drawCards(def.draw);
    if (def.dmgRandom && livingEnemies().length) damageEnemy(pick(G.rng, livingEnemies()), def.dmgRandom);
  }
  hooks.log(`You use ${def.name}.`);
  hooks.changed();
  return true;
}

function chooseIntent(enemy) {
  const def = ENEMY_DEFS[enemy.defId];
  let moves = def.moves;
  if (enemy.boss && !enemy.phase2 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase2 = true;
    enemy.status.str += 2;
    enemy.intent = { kind: "buff", str: 2, label: "ENRAGED" };
    hooks.log("THE UNDELIVERED tears its own seal — it grows stronger!");
    return;
  }
  if (livingEnemies().length >= 3) moves = moves.filter((m) => m.kind !== "summon");
  const recent = enemy.lastKinds.slice(-2);
  if (recent.length === 2 && recent[0] === recent[1]) {
    const filtered = moves.filter((m) => m.kind !== recent[0]);
    if (filtered.length) moves = filtered;
  }
  const total = moves.reduce((sum, m) => sum + m.w, 0);
  let roll = G.rng() * total;
  let chosen = moves[0];
  for (const move of moves) { roll -= move.w; if (roll <= 0) { chosen = move; break; } }
  enemy.intent = { ...chosen };
  enemy.lastKinds.push(chosen.kind);
}

export function intentText(enemy) {
  const c = G.combat;
  const move = enemy.intent;
  if (!move) return { icon: "…", word: "", big: false };
  switch (move.kind) {
    case "atk": {
      const per = attackDamage(move.dmg, enemy.status, c.status);
      const hits = move.hits || 1;
      return { icon: "⚔", word: hits > 1 ? `${per}×${hits} ATTACK` : `${per} ATTACK`, big: per * hits >= 16 };
    }
    case "block": return { icon: "⬢", word: `${move.amt} BLOCK`, big: false };
    case "buff": return { icon: "♨", word: move.label || `+${move.str} STR`, big: false };
    case "debuff": return { icon: "☾", word: move.vuln ? "CRACK YOU" : "DIM YOU", big: false };
    case "curse": return { icon: "☁", word: "SOOT CARD", big: false };
    case "summon": return { icon: "✦", word: "SUMMON", big: false };
    default: return { icon: "?", word: "", big: false };
  }
}

export function endTurn() {
  const c = G.combat;
  if (!c || c.over) return;
  c.discard.push(...c.hand);
  c.hand = [];
  c.selected = -1;

  for (const enemy of c.enemies) {
    if (enemy.hp <= 0 || c.over) continue;
    enemy.block = 0;
    if (enemy.status.soot > 0) {
      const tick = enemy.status.soot;
      enemy.status.soot -= 1;
      hooks.log(`Soot burns ${enemy.name} for ${tick}.`);
      damageEnemy(enemy, tick, true);
      if (enemy.hp <= 0) continue;
    }
    const move = enemy.intent;
    if (move) {
      if (move.kind === "atk") {
        const hits = move.hits || 1;
        for (let h = 0; h < hits && !c.over; h++) {
          damagePlayer(attackDamage(move.dmg, enemy.status, c.status), enemy);
        }
        hooks.log(`${enemy.name} attacks!`);
      } else if (move.kind === "block") {
        enemy.block += move.amt;
        hooks.log(`${enemy.name} braces behind ${move.amt} Block.`);
      } else if (move.kind === "buff") {
        enemy.status.str += move.str;
        hooks.log(`${enemy.name} grows stronger (+${move.str} Strength).`);
      } else if (move.kind === "debuff") {
        if (move.vuln) c.status.vuln += move.vuln;
        if (move.weak) c.status.weak += move.weak;
        hooks.log(`${enemy.name} hexes you!`);
      } else if (move.kind === "curse") {
        c.discard.push({ def: "sootCard", up: false });
        hooks.log(`${enemy.name} stuffs a Soot-Choked card into your discard!`);
      } else if (move.kind === "summon") {
        if (livingEnemies().length < 3) {
          const moth = makeEnemy("ashMoth");
          c.enemies.push(moth);
          chooseIntent(moth);
          hooks.log(`${enemy.name} calls an Ash Moth from the rafters!`);
        }
      }
    }
    if (enemy.status.vuln > 0) enemy.status.vuln -= 1;
    if (enemy.status.weak > 0) enemy.status.weak -= 1;
    if (enemy.hp > 0) chooseIntent(enemy);
  }
  if (c.status.vuln > 0) c.status.vuln -= 1;
  if (c.status.weak > 0) c.status.weak -= 1;
  checkCombatEnd();
  if (!c.over) startPlayerTurn();
  hooks.changed();
}
