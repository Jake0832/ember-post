// Branching tower map: 14 floors of choices, then the boss at the top.
// Node types: battle, elite, rest, shop, event, treasure, boss.
import { randInt, chance } from "./rng.js";

export const NODE_META = {
  battle:   { glyph: "⚔", label: "Battle",   hint: "Fight for gold and a card" },
  elite:    { glyph: "♛", label: "Elite",    hint: "Hard fight, wins a relic" },
  rest:     { glyph: "♨", label: "Rest",     hint: "Heal, or upgrade a card" },
  shop:     { glyph: "◉", label: "Shop",     hint: "Cards, relics, card removal" },
  event:    { glyph: "?", label: "Mystery",  hint: "A strange door on the stair" },
  treasure: { glyph: "▣", label: "Treasure", hint: "A parcel no one claimed" },
  boss:     { glyph: "☠", label: "THE UNDELIVERED", hint: "Deliver the last letter" },
};

const ROWS = 14;
const COLS = 4;

function rollNodeType(rng, row) {
  if (row === 0) return "battle";
  if (row === ROWS - 1) return "rest";
  if (row === 7) return "treasure";
  const roll = rng();
  if (row >= 4 && roll < 0.13) return "elite";
  if (roll < 0.24) return "event";
  if (roll < 0.35) return "rest";
  if (roll < 0.43) return "shop";
  return "battle";
}

export function generateMap(rng) {
  const rows = [];
  for (let row = 0; row < ROWS; row++) {
    const nodes = [];
    for (let col = 0; col < COLS; col++) {
      nodes.push({
        id: `${row}-${col}`, row, col, type: rollNodeType(rng, row),
        x: (col + 0.5) / COLS + (rng() - 0.5) * 0.07,
        y: row / ROWS, next: [],
      });
    }
    rows.push(nodes);
  }
  const boss = { id: "boss", row: ROWS, col: 1.5, type: "boss", x: 0.5, y: 1, next: [] };

  for (let row = 0; row < ROWS - 1; row++) {
    for (const node of rows[row]) {
      const targets = new Set([node.col]);
      if (node.col > 0 && chance(rng, 0.55)) targets.add(node.col - 1);
      if (node.col < COLS - 1 && chance(rng, 0.55)) targets.add(node.col + 1);
      node.next = [...targets].map((col) => rows[row + 1][col].id);
    }
    // Every room above must be reachable from somewhere below.
    for (const above of rows[row + 1]) {
      if (!rows[row].some((n) => n.next.includes(above.id))) {
        const below = rows[row][Math.min(COLS - 1, Math.max(0, above.col + randInt(rng, -1, 1)))];
        below.next.push(above.id);
      }
    }
  }
  for (const node of rows[ROWS - 1]) node.next = ["boss"];

  const byId = {};
  for (const row of rows) for (const node of row) byId[node.id] = node;
  byId.boss = boss;
  return { rows, boss, byId, totalFloors: ROWS + 1 };
}

export function availableNodes(map, currentNode) {
  if (!currentNode) return map.rows[0];
  return currentNode.next.map((id) => map.byId[id]);
}
