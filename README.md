# EMBER POST

[![competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Jake0832/ember-post/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Jake0832/ember-post/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

Bounty: https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600 — "Make the best roguelike deckbuilder game"

You are the last courier of the Ashen Tower, carrying one undelivered letter
up 14 floors of ash and ink. Build your deck as you climb: 31 cards with
upgrades, 14 relics, potions, and three build paths — Soot that burns every
turn, a Lantern Wall that turns Block into damage, and Kindled multi-hit
strikes. Every enemy shows its intent in a big bubble (12 ATTACK, 8x3,
SOOT CARD), so every turn is a readable puzzle: crack it, dim it, or wall up.

## How to play

- **Mouse** — click a card to play it; click an enemy to target
- **1-9** — play the card in that hand slot · **Space** — end turn
- Choose your route on the branching tower map: battles, elites, rests,
  shops, events, treasure, and THE UNDELIVERED waiting at the top
- After each fight pick 1 of 3 cards (or skip); rest to heal or upgrade;
  spend gold in shops on cards, relics, or removing a card
- Statuses: Cracked (+50% damage taken), Dimmed (-25% damage dealt),
  Soot (burns each turn), Kindled (Strength), Steady (Dexterity)
- Seeded runs: `game/index.html?seed=42` replays the same tower

## Run it

Static files, no build, no network: open `game/index.html` in a browser, or
serve the folder. Screenshot scenes:
`game/index.html?shot=cover|map|reward|boss`.

`node main.ts` (Node 22+) copies `game/` and `screenshots/` to
`MAKEFUN_OUTPUT_DIR` (else `/output`) and writes `dossier.json` via the
vendored make.fun library. Running it twice is byte-identical.

## Files

- `main.ts` — entry point: copies game + screenshots, writes the dossier
- `vendor/makefun-game.ts` — make.fun dossier library (copied unchanged)
- `game/index.html` + `game/style.css` — page shell and all card/battle art
- `game/src/cards.js` — 31-card pool, rarities, upgrades, starter deck
- `game/src/enemies.js` — 9 enemies, 2 elites, the boss, SVG portraits
- `game/src/combat.js` — turn engine: energy, piles, intents, statuses
- `game/src/map.js` — branching 14-floor tower generation
- `game/src/events.js` — choice events, shop, rest, rewards
- `game/src/state.js` — run state, relics, potions, gold
- `game/src/render.js` — battle, map, reward and settlement screens
- `game/src/main.js` — state machine, keyboard/mouse, screenshot scenes
- `game/src/rng.js` — seeded random
- `screenshots/` — 4 real renders (cover first)

MIT licensed. All art is drawn in code (CSS/SVG); no external assets.
