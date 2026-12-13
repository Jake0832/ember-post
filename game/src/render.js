// All DOM rendering: top bar, title, map, combat, reward, shop, rest, event,
// treasure, victory, death, deck overlay, floating damage numbers.
import { G, hasRelic } from "./state.js";
import { CARD_DEFS, RELIC_DEFS, POTION_DEFS, cardText, cardCost } from "./cards.js";
import { enemyArt, courierArt } from "./enemies.js";
import { NODE_META, availableNodes } from "./map.js";
import { intentText, canPlay } from "./combat.js";

const $ = (sel) => document.querySelector(sel);
const TYPE_WORD = { atk: "ATTACK", skl: "SKILL", pow: "POWER", cur: "CURSE" };

export function cardElement(instance, { keyHint = null, unplayable = false, onClick = null, pickable = false } = {}) {
  const def = CARD_DEFS[instance.def];
  const el = document.createElement("div");
  el.className = `card ${def.type} rarity-${def.rarity}${unplayable ? " unplayable" : ""}${pickable ? " pickable" : ""}`;
  el.title = `${def.name}${instance.up ? "+" : ""} — ${TYPE_WORD[def.type]}`;
  el.innerHTML = `
    <div class="cost">${cardCost(instance)}</div>
    <div class="card-name">${def.name}${instance.up ? "+" : ""}</div>
    <div class="card-art">${def.glyph}</div>
    <div class="card-type">${TYPE_WORD[def.type]} · ${def.rarity.toUpperCase()}</div>
    <div class="card-text">${cardText(instance)}</div>
    ${keyHint ? `<div class="key-hint">${keyHint}</div>` : ""}`;
  if (onClick) el.addEventListener("click", onClick);
  return el;
}

function statusChips(status, isPlayer) {
  const chips = [];
  if (status.str) chips.push(`<span class="status-chip st-good">♨ Kindled +${status.str}</span>`);
  if (status.dex) chips.push(`<span class="status-chip st-good">✋ Steady +${status.dex}</span>`);
  if (status.thorns) chips.push(`<span class="status-chip st-good">✹ Cinders ${status.thorns}</span>`);
  if (status.regen) chips.push(`<span class="status-chip st-good">❀ Regen ${status.regen}</span>`);
  if (status.vuln) chips.push(`<span class="status-chip st-bad">♪ Cracked ${status.vuln}</span>`);
  if (status.weak) chips.push(`<span class="status-chip st-bad">☾ Dimmed ${status.weak}</span>`);
  if (status.soot) chips.push(`<span class="status-chip st-soot">☁ Soot ${status.soot}</span>`);
  return chips.join("") || `<span class="status-chip" style="color:rgba(243,233,210,.4);border-color:rgba(255,255,255,.15)">${isPlayer ? "No statuses" : "—"}</span>`;
}

export function spawnFloater(side, index, text, color) {
  const stage = $("#stage");
  const anchor = document.querySelector(`[data-fighter="${side}-${index}"] .art`);
  let x = side === "player" ? 220 : 980 - index * 240;
  let y = 250;
  if (anchor && stage) {
    const a = anchor.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    const scale = 1280 / s.width;
    x = (a.left - s.left + a.width / 2) * scale;
    y = (a.top - s.top + 30) * scale;
  }
  const el = document.createElement("div");
  el.className = "floater";
  el.textContent = text;
  el.style.left = `${x + (Math.random() * 44 - 22)}px`;
  el.style.top = `${y}px`;
  el.style.color = color;
  $("#floaters").appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

let toastTimer = null;
export function showToast(text) {
  const toast = $("#toast");
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
}

function renderTopbar(H) {
  const relics = G.relics.map((id) =>
    `<div class="relic-chip" title="${RELIC_DEFS[id].name}: ${RELIC_DEFS[id].text}">${RELIC_DEFS[id].glyph}</div>`).join("");
  const potions = [];
  for (let i = 0; i < G.potionSlots; i++) {
    const id = G.potions[i];
    potions.push(id
      ? `<button class="potion-chip full" data-potion="${i}" title="${POTION_DEFS[id].name}: ${POTION_DEFS[id].text} (click to use)">${POTION_DEFS[id].glyph}</button>`
      : `<div class="potion-chip empty" title="Empty potion slot">·</div>`);
  }
  $("#topbar").innerHTML = `
    <div class="logo">✉ EMBER <b>POST</b></div>
    <div class="stat hp-stat"><span class="ic">♥</span> ${G.hp}/${G.maxHp}</div>
    <div class="stat gold-stat"><span class="ic">◉</span> ${G.gold} gold</div>
    <div class="stat floor-stat"><span class="ic">▲</span> Floor ${G.floor}/${G.map ? G.map.totalFloors : 15}</div>
    <div id="relic-row" title="Relics">${relics || '<span style="opacity:.45;font-size:13px">no relics yet</span>'}</div>
    <div id="potion-row" title="Potions">${potions.join("")}</div>
    <span class="seed-tag">seed ${G.seed}</span>
    <button class="top-btn" id="deck-btn">▦ Deck (${G.deck.length})</button>
    <button class="top-btn" id="help-btn">? Help</button>`;
  $("#deck-btn").addEventListener("click", () => H.openDeck());
  $("#help-btn").addEventListener("click", () => H.openHelp());
  document.querySelectorAll("[data-potion]").forEach((btn) =>
    btn.addEventListener("click", () => H.usePotion(Number(btn.dataset.potion))));
}

function renderTitle(H) {
  $("#screen").innerHTML = `
    <div class="screen-center">
      <div style="font-size:64px">✉</div>
      <h1 class="game-title">EMBER <b>POST</b></h1>
      <div class="subtitle">One courier. One last letter. Fourteen floors of ash between you and the door at the top.</div>
      <div class="howto">
        <div><b>⚔ Fight with cards</b>Energy refills each turn. Read enemy intents, spend Block wisely, stack Cracked, Dimmed and Soot.</div>
        <div><b>▲ Choose your road</b>A branching tower map: elites for relics, rests to heal or upgrade, shops, mysteries, treasure.</div>
        <div><b>✦ Build a deck</b>Draft a card after every battle. Relics and potions bend the rules. Beat THE UNDELIVERED to deliver the letter.</div>
      </div>
      <button class="big-btn" id="start-btn">▶ &nbsp;BEGIN THE CLIMB</button>
      <div style="font-size:14px;opacity:.75">Mouse or keys 1–9 to play cards · Space ends turn · every run is seeded (add ?seed=123 to share one)</div>
    </div>`;
  $("#start-btn").addEventListener("click", () => H.startRun());
}

function renderMap(H) {
  const available = new Set(availableNodes(G.map, G.currentNode).map((n) => n.id));
  const W = 920, HGT = 620;
  const px = (n) => n.x * W;
  const py = (n) => HGT - 44 - n.y * (HGT - 96);
  let edges = "";
  for (const row of G.map.rows) for (const node of row) {
    for (const nextId of node.next) {
      const next = G.map.byId[nextId];
      const lit = G.visited.has(node.id) && G.visited.has(nextId);
      const open = G.currentNode === node && available.has(nextId);
      edges += `<line x1="${px(node)}" y1="${py(node)}" x2="${px(next)}" y2="${py(next)}"
        stroke="${lit ? "#ffb066" : open ? "#9fe8c0" : "rgba(168,216,220,.34)"}"
        stroke-width="${lit || open ? 5 : 3}" stroke-dasharray="${lit ? "0" : "7 7"}" stroke-linecap="round"/>`;
    }
  }
  const allNodes = [...G.map.rows.flat(), G.map.boss];
  const nodeHtml = allNodes.map((node) => {
    const meta = NODE_META[node.type];
    const cls = ["map-node"];
    if (node.type === "boss") cls.push("boss-node");
    if (G.currentNode === node) cls.push("current");
    else if (G.visited.has(node.id)) cls.push("done");
    else if (available.has(node.id)) cls.push("available");
    else cls.push("locked");
    return `<button class="${cls.join(" ")}" data-node="${node.id}" title="${meta.label} — ${meta.hint}"
      style="left:${(node.x * 100).toFixed(2)}%;top:${((py(node) / HGT) * 100).toFixed(2)}%">${meta.glyph}</button>`;
  }).join("");
  const legend = Object.values(NODE_META).map((m) =>
    `<div class="legend-row"><span class="legend-ic">${m.glyph}</span>${m.label}</div>`).join("");
  $("#screen").innerHTML = `
    <div id="map-wrap">
      <div id="map-board" class="panel">
        <svg viewBox="0 0 ${W} ${HGT}" preserveAspectRatio="none">${edges}</svg>
        ${nodeHtml}
      </div>
      <aside id="map-side" class="panel">
        <h2>▲ THE ASHEN TOWER</h2>
        <p>${G.currentNode ? "The stair forks. Glowing rooms are within reach — pick your next floor." : "You stand at the tower foot, letter in satchel. Pick a glowing room to begin the climb."}</p>
        ${legend}
        <p style="margin-top:auto">♥ ${G.hp}/${G.maxHp} · ◉ ${G.gold} gold<br>▦ ${G.deck.length} cards · ✦ ${G.relics.length} relics</p>
      </aside>
    </div>`;
  document.querySelectorAll("[data-node]").forEach((btn) => {
    const node = G.map.byId[btn.dataset.node];
    if (available.has(node.id)) btn.addEventListener("click", () => H.chooseNode(node));
  });
}

function fighterHtml({ side, index, name, art, hp, maxHp, block, status, intent, targetable, isBoss }) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="fighter ${isBoss ? "boss" : ""} ${hp <= 0 ? "dead" : ""} ${targetable ? "targetable" : ""}"
      data-fighter="${side}-${index}" ${side === "enemy" ? `data-enemy="${index}"` : ""}>
    ${intent ? `<div class="intent ${intent.word.includes("ATTACK") ? "atk" : ""} ${intent.big ? "big-atk" : ""}">
      <span>${intent.icon}</span><span class="intent-word">${intent.word}</span></div>` : ""}
    <div class="art">${art}</div>
    ${block > 0 ? `<div class="block-badge" title="Block absorbs damage">⬢${block}</div>` : ""}
    <div class="name">${name}</div>
    <div class="hpbar"><div class="fill" style="width:${pct}%"></div><div class="hptext">♥ ${Math.max(0, hp)} / ${maxHp}</div></div>
    <div class="status-row">${statusChips(status, side === "player")}</div>
  </div>`;
}

function renderCombat(H) {
  const c = G.combat;
  const targeting = c.selected >= 0;
  const banner = c.kind === "boss" ? "☠ FINAL FLOOR — THE UNDELIVERED"
    : c.kind === "elite" ? `♛ FLOOR ${G.floor} — ELITE GUARDIAN` : `⚔ FLOOR ${G.floor} — BATTLE`;
  const enemies = c.enemies.map((enemy, i) => fighterHtml({
    side: "enemy", index: i, name: enemy.name, art: enemyArt(enemy.art),
    hp: enemy.hp, maxHp: enemy.maxHp, block: enemy.block, status: enemy.status,
    intent: enemy.hp > 0 ? intentText(enemy) : null,
    targetable: targeting && enemy.hp > 0, isBoss: enemy.boss,
  })).join("");
  $("#screen").innerHTML = `
    <div id="battlefield">
      <div id="ground"></div>
      <div id="combat-banner">${banner}${targeting ? " · choose a target!" : ""}</div>
      <div id="player-fighter">${fighterHtml({
        side: "player", index: 0, name: "You, the Courier", art: courierArt(),
        hp: G.hp, maxHp: G.maxHp, block: c.playerBlock, status: c.status, intent: null,
      })}</div>
      <div id="enemy-row">${enemies}</div>
      <div id="combat-log">${G.log || ""}</div>
    </div>
    <div id="hand-zone">
      <div id="turn-tag">TURN ${c.turn}</div>
      <div class="pile" id="draw-pile" title="Draw pile"><div class="pile-count">${c.drawPile.length}</div><div class="pile-label">DRAW ▦</div></div>
      <div id="energy-orb" title="Energy: spend it to play cards"><div class="energy-num">${c.energy}/${c.maxEnergy}</div><div class="energy-word">ENERGY</div></div>
      <div id="hand"></div>
      <div id="exhaust-tag">exhausted ${c.exhaustPile.length}</div>
      <div class="pile" id="discard-pile" title="Discard pile"><div class="pile-count">${c.discard.length}</div><div class="pile-label">DISCARD</div></div>
      <button id="end-turn">END<br>TURN<small>Space ⏎</small></button>
    </div>`;
  const hand = $("#hand");
  const n = c.hand.length;
  c.hand.forEach((card, i) => {
    const el = cardElement(card, {
      keyHint: i < 9 ? String(i + 1) : null,
      unplayable: !canPlay(i),
      onClick: () => H.clickCard(i),
    });
    const tilt = (i - (n - 1) / 2) * 3.2;
    const lift = Math.abs(i - (n - 1) / 2) * 7;
    el.style.transform = `rotate(${tilt}deg) translateY(${lift}px)`;
    if (i === c.selected) el.classList.add("selected");
    hand.appendChild(el);
  });
  document.querySelectorAll("[data-enemy]").forEach((el) =>
    el.addEventListener("click", () => H.clickEnemy(Number(el.dataset.enemy))));
  $("#end-turn").addEventListener("click", () => H.endTurn());
}

function renderReward(H) {
  const r = G.reward;
  const title = r.kind === "boss" ? "✉ THE LETTER IS DELIVERED!" : r.kind === "elite" ? "♛ ELITE SLAIN!" : "⚔ VICTORY!";
  $("#screen").innerHTML = `
    <div class="choice-wrap">
      <h2>${title}</h2>
      <div class="reward-line">◉ +${r.gold} gold${r.potionId ? ` · ${POTION_DEFS[r.potionId].glyph} ${POTION_DEFS[r.potionId].name} potion` : ""}${r.relicId ? ` · ${RELIC_DEFS[r.relicId].glyph} ${RELIC_DEFS[r.relicId].name}: ${RELIC_DEFS[r.relicId].text}` : ""}</div>
      <div class="lede">Choose a card for your deck — or skip to keep it lean.</div>
      <div class="card-row" id="reward-cards"></div>
      <button class="ghost-btn" id="skip-btn">Skip card →</button>
    </div>`;
  const row = $("#reward-cards");
  r.cards.forEach((card, i) => row.appendChild(cardElement(card, { onClick: () => H.rewardPick(i) })));
  $("#skip-btn").addEventListener("click", () => H.rewardSkip());
}

function renderShop(H) {
  const s = G.shop;
  $("#screen").innerHTML = `
    <div class="choice-wrap">
      <h2>◉ THE LANDING SHOP</h2>
      <div class="lede">A mole in spectacles polishes his wares. “Cards, curios, and I’ll take that embarrassing card off your hands.” &nbsp;<b style="color:#ffd166">You have ◉ ${G.gold} gold.</b></div>
      <div class="shop-shelf" id="shop-shelf"></div>
      <button class="big-btn" id="leave-btn">LEAVE SHOP →</button>
    </div>`;
  const shelf = $("#shop-shelf");
  s.cards.forEach((ware, i) => {
    const wrap = document.createElement("div");
    wrap.className = `shop-item${ware.sold ? " sold" : ""}`;
    wrap.appendChild(cardElement(ware.inst, { onClick: () => H.shopBuyCard(i) }));
    wrap.insertAdjacentHTML("beforeend",
      `<div class="price-tag ${G.gold < ware.price ? "cant" : ""}">◉ ${ware.price} gold</div>`);
    shelf.appendChild(wrap);
  });
  if (s.relic) {
    const def = RELIC_DEFS[s.relic.id];
    const wrap = document.createElement("div");
    wrap.className = `shop-item${s.relic.sold ? " sold" : ""}`;
    wrap.innerHTML = `<div class="ware"><div class="ware-ic">${def.glyph}</div>
      <div class="ware-name">${def.name}</div><div class="ware-text">${def.text}</div>
      <div class="card-type">RELIC</div></div>
      <div class="price-tag ${G.gold < s.relic.price ? "cant" : ""}">◉ ${s.relic.price} gold</div>`;
    wrap.querySelector(".ware").addEventListener("click", () => H.shopBuyRelic());
    shelf.appendChild(wrap);
  }
  const removeWrap = document.createElement("div");
  removeWrap.className = `shop-item${s.removed ? " sold" : ""}`;
  removeWrap.innerHTML = `<div class="ware"><div class="ware-ic">✂</div>
    <div class="ware-name">Card Removal</div>
    <div class="ware-text">Remove one card from your deck forever. A lean deck draws its best cards more often.</div>
    <div class="card-type">SERVICE</div></div>
    <div class="price-tag ${G.gold < s.removePrice ? "cant" : ""}">◉ ${s.removePrice} gold</div>`;
  removeWrap.querySelector(".ware").addEventListener("click", () => H.shopRemove());
  shelf.appendChild(removeWrap);
  $("#leave-btn").addEventListener("click", () => H.leaveShop());
}

function renderRest(H) {
  const healAmt = Math.round(G.maxHp * 0.3);
  $("#screen").innerHTML = `
    <div class="choice-wrap">
      <h2>♨ A QUIET LANDING</h2>
      <div class="lede">A brazier, a kettle, and a whetstone for paper. The tower waits. (♥ ${G.hp}/${G.maxHp})</div>
      <div class="option-row">
        <div class="option-card panel" id="rest-heal"><div class="opt-ic">♥</div>
          <h3>Rest</h3><p>Heal <b>${healAmt} HP</b> (30% of max).<br>Wake ready for the next floor.</p></div>
        <div class="option-card panel" id="rest-upgrade"><div class="opt-ic">✦</div>
          <h3>Sharpen</h3><p>Upgrade one card in your deck <b>forever</b> — bigger numbers, same cost.</p></div>
      </div>
    </div>`;
  $("#rest-heal").addEventListener("click", () => H.restHeal());
  $("#rest-upgrade").addEventListener("click", () => H.restUpgrade());
}

function renderEvent(H) {
  const ev = G.event;
  $("#screen").innerHTML = `
    <div class="choice-wrap">
      <div style="font-size:72px">${ev.glyph}</div>
      <h2>${ev.title}</h2>
      <div class="lede">${ev.text}</div>
      <div class="option-row" id="event-options"></div>
    </div>`;
  const row = $("#event-options");
  ev.choices.forEach((choice, i) => {
    const el = document.createElement("div");
    el.className = "option-card panel";
    el.innerHTML = `<h3>${choice.label}</h3><p>${choice.hint}</p>`;
    el.addEventListener("click", () => H.eventChoice(i));
    row.appendChild(el);
  });
}

function renderTreasure(H) {
  const t = G.reward;
  $("#screen").innerHTML = `
    <div class="choice-wrap">
      <div style="font-size:84px">▣</div>
      <h2>UNCLAIMED PARCEL</h2>
      <div class="lede">Brown paper, twine, and a stamp from a country that no longer exists. Inside:</div>
      <div class="reward-line">◉ +${t.gold} gold${t.relicId ? ` &nbsp;·&nbsp; ${RELIC_DEFS[t.relicId].glyph} ${RELIC_DEFS[t.relicId].name} — ${RELIC_DEFS[t.relicId].text}` : ""}</div>
      <button class="big-btn" id="treasure-btn">TAKE IT &amp; CLIMB →</button>
    </div>`;
  $("#treasure-btn").addEventListener("click", () => H.treasureTake());
}

function endStatsHtml() {
  return `<div class="end-stats">
    <div><b>${G.floor}</b>floors climbed</div>
    <div><b>${G.stats.combatsWon}</b>battles won</div>
    <div><b>${G.deck.length}</b>cards in deck</div>
    <div><b>${G.relics.length}</b>relics</div>
    <div><b>${G.stats.damageDealt}</b>damage dealt</div>
  </div>`;
}

function renderVictory(H) {
  $("#screen").innerHTML = `
    <div class="screen-center">
      <div style="font-size:76px">✉</div>
      <h1 class="game-title" style="font-size:64px">DELIVERED<b>!</b></h1>
      <div class="subtitle">The door at the top opens. Someone has been waiting a hundred years for this letter.<br>
      “Took you long enough,” they say, and put the kettle on.</div>
      ${endStatsHtml()}
      <button class="big-btn" id="again-btn">▶ &nbsp;NEW RUN (new seed)</button>
    </div>`;
  $("#again-btn").addEventListener("click", () => H.restart());
}

function renderDeath(H) {
  $("#screen").innerHTML = `
    <div class="screen-center">
      <div style="font-size:76px">☁</div>
      <h1 class="game-title" style="font-size:64px;color:#a8d8dc">UNDELIVERED<b>…</b></h1>
      <div class="subtitle">The ash takes another courier on floor ${G.floor}. The letter flutters down the stairwell,<br>
      waiting for the next pair of hands. Yours, again?</div>
      ${endStatsHtml()}
      <button class="big-btn" id="again-btn">▶ &nbsp;TRY AGAIN (new seed)</button>
    </div>`;
  $("#again-btn").addEventListener("click", () => H.restart());
}

export function renderOverlay(H) {
  const overlay = $("#overlay");
  if (!G.overlay) { overlay.hidden = true; overlay.innerHTML = ""; return; }
  overlay.hidden = false;
  if (G.overlay.kind === "help") {
    overlay.innerHTML = `<div class="overlay-panel panel"><h2>✉ How to play Ember Post</h2>
      <p><b>Goal:</b> climb 14 floors of the Ashen Tower and defeat THE UNDELIVERED to deliver the last letter.</p>
      <p><b>Combat:</b> you have 3 Energy each turn. Click a card (or press 1–9) to play it; attack cards ask for a target when several enemies stand. The bubble over each enemy is its <b>intent</b> — exactly what it will do when you end your turn (Space). Block absorbs damage and expires at your next turn.</p>
      <p><b>Statuses:</b> ♪ Cracked = takes 50% more attack damage · ☾ Dimmed = attacks 25% weaker · ☁ Soot = burns each turn, then fades · ♨ Kindled = +attack damage · ✋ Steady = +Block from cards.</p>
      <p><b>The climb:</b> after each battle draft 1 of 3 cards. Elites drop relics, rests heal or upgrade, shops sell cards/relics/removal, mysteries gamble, treasure is free. Potions (top bar) can be clicked any time in combat.</p>
      <p><b>Deckbuilding:</b> a lean deck is a strong deck — skip weak cards, remove starters, and build around a plan: Soot burn, Block walls, or Kindled flurries.</p>
      <br><button class="big-btn" id="overlay-close">CLOSE</button></div>`;
  } else {
    const picking = G.overlay.kind === "pick";
    overlay.innerHTML = `<div class="overlay-panel panel">
      <h2>${picking ? G.overlay.title : `▦ Your deck (${G.deck.length} cards)`}</h2>
      <div class="deck-grid" id="deck-grid"></div>
      <button class="ghost-btn" id="overlay-close">${picking ? "Cancel" : "Close"}</button></div>`;
    const grid = $("#deck-grid");
    const sorted = G.deck.map((card, i) => ({ card, i }))
      .sort((a, b) => CARD_DEFS[a.card.def].name.localeCompare(CARD_DEFS[b.card.def].name));
    for (const { card, i } of sorted) {
      const allowed = !picking || !G.overlay.filter || G.overlay.filter(card);
      grid.appendChild(cardElement(card, {
        pickable: picking && allowed,
        unplayable: picking && !allowed,
        onClick: picking && allowed ? () => H.overlayPick(i) : null,
      }));
    }
  }
  $("#overlay-close").addEventListener("click", () => H.closeOverlay());
}

export function renderAll(H) {
  renderTopbar(H);
  const screens = {
    title: renderTitle, map: renderMap, combat: renderCombat, reward: renderReward,
    shop: renderShop, rest: renderRest, event: renderEvent, treasure: renderTreasure,
    victory: renderVictory, death: renderDeath,
  };
  (screens[G.screen] || renderTitle)(H);
  renderOverlay(H);
}

export { hasRelic };
