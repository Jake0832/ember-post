// Mystery-door events: small gambles that shape a run.
import { G, healHero, gainRelic, randomRelic, gainPotion } from "./state.js";
import { POTION_DEFS } from "./cards.js";
import { pick, chance } from "./rng.js";

export const EVENTS = [
  {
    glyph: "✉", title: "A Letter Addressed to You",
    text: "On a landing, an envelope with your own handwriting: “Do not open until the top.” It is heavy, and faintly warm.",
    choices: [
      { label: "Open it now", hint: "Gain a random relic, lose 8 HP. Curiosity has a price.",
        apply() { G.hp = Math.max(1, G.hp - 8); const id = randomRelic();
          return { msg: id ? gainRelic(id) : "Inside: another envelope. +40 gold.", gold: id ? 0 : 40 }; } },
      { label: "Carry it unopened", hint: "Heal 12 HP. Some promises keep you walking.",
        apply() { return { msg: `You heal ${healHero(12)} HP.` }; } },
    ],
  },
  {
    glyph: "♨", title: "The Brazier Shrine",
    text: "A shrine of banked coals. An inscription: “Feed the fire a memory, and it will sharpen what remains.”",
    choices: [
      { label: "Offer a card", hint: "Remove a card from your deck, heal 6 HP.",
        apply() { healHero(6); return { msg: "Choose a card to burn away.", action: "remove" }; } },
      { label: "Warm your hands", hint: "Heal 16 HP.",
        apply() { return { msg: `You heal ${healHero(16)} HP.` }; } },
    ],
  },
  {
    glyph: "◉", title: "The Toll Ghost",
    text: "A translucent clerk rattles a tin cup. “Exact change, please. The tower insists.”",
    choices: [
      { label: "Pay 45 gold", hint: "Gain a random potion and upgrade a card.",
        apply() { if (G.gold < 45) return { msg: "You cannot afford the toll. The ghost sighs and fades." };
          G.gold -= 45; gainPotion(pick(G.rng, Object.keys(POTION_DEFS)));
          return { msg: "Paid. Choose a card to upgrade.", action: "upgrade" }; } },
      { label: "Refuse and run", hint: "Lose 7 HP dodging spectral paperwork.",
        apply() { G.hp = Math.max(1, G.hp - 7); return { msg: "You escape, singed. -7 HP." }; } },
    ],
  },
  {
    glyph: "☀", title: "A Crack of Daylight",
    text: "Sunlight falls through a crack in the tower wall onto a nest of old stamps, each one a tiny sunrise.",
    choices: [
      { label: "Gather stamps", hint: "Gain 70 gold.",
        apply() { G.gold += 70; return { msg: "+70 gold from rare stamps." }; } },
      { label: "Rest in the light", hint: "Raise max HP by 6 and heal 6.",
        apply() { G.maxHp += 6; healHero(6); return { msg: "Max HP +6." }; } },
    ],
  },
  {
    glyph: "⚖", title: "The Balancing Stair",
    text: "Two pans hang over the stairwell: one holds a parcel, the other a stone heart. A sign: “Trade fairly.”",
    choices: [
      { label: "Take the parcel", hint: "Gain a random relic. Lose 6 max HP.",
        apply() { G.maxHp = Math.max(30, G.maxHp - 6); G.hp = Math.min(G.hp, G.maxHp);
          const id = randomRelic(); return { msg: id ? gainRelic(id) : "+40 gold instead.", gold: id ? 0 : 40 }; } },
      { label: "Take the stone heart", hint: "Gain 10 max HP, lose 30 gold.",
        apply() { G.maxHp += 10; healHero(10); G.gold = Math.max(0, G.gold - 30);
          return { msg: "Max HP +10. The heart beats, slowly, in your satchel." }; } },
    ],
  },
  {
    glyph: "?", title: "The Duplicate Door",
    text: "Two identical doors, both slightly ajar. Behind one: supplies. Behind the other: teeth. Probably.",
    choices: [
      { label: "Left door", hint: "50%: gain 60 gold and a potion. 50%: lose 10 HP.",
        apply() { if (chance(G.rng, 0.5)) { G.gold += 60;
            gainPotion(pick(G.rng, Object.keys(POTION_DEFS)));
            return { msg: "Supplies! +60 gold and a potion." }; }
          G.hp = Math.max(1, G.hp - 10); return { msg: "Teeth. -10 HP." }; } },
      { label: "Walk past both", hint: "Nothing happens. The tower respects caution, this once.",
        apply() { return { msg: "You climb on, unbitten." }; } },
    ],
  },
];
