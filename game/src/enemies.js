// Enemy definitions and their hand-drawn SVG portraits (bold silhouettes that
// stay readable when the screenshot shrinks). Moves drive the intent bubbles.

export const ENEMY_DEFS = {
  ashMoth: { name: "Ash Moth", art: "moth", hp: [21, 27], tier: 1,
    moves: [ { kind: "atk", dmg: 6, w: 3 }, { kind: "debuff", weak: 1, w: 1 }, { kind: "atk", dmg: 4, hits: 2, w: 2 } ] },
  sootHound: { name: "Soot Hound", art: "hound", hp: [27, 34], tier: 1,
    moves: [ { kind: "atk", dmg: 8, w: 3 }, { kind: "atk", dmg: 4, hits: 2, w: 2 }, { kind: "buff", str: 2, w: 1 } ] },
  tollBell: { name: "Toll Bell", art: "bell", hp: [33, 41], tier: 1,
    moves: [ { kind: "atk", dmg: 8, w: 2 }, { kind: "block", amt: 10, w: 2 }, { kind: "debuff", vuln: 1, w: 1 } ] },
  parcelGolem: { name: "Parcel Golem", art: "golem", hp: [48, 58], tier: 2,
    moves: [ { kind: "atk", dmg: 12, w: 3 }, { kind: "block", amt: 14, w: 1 }, { kind: "atk", dmg: 6, hits: 2, w: 2 } ] },
  inkWisp: { name: "Ink Wisp", art: "wisp", hp: [22, 28], tier: 2,
    moves: [ { kind: "atk", dmg: 6, hits: 2, w: 2 }, { kind: "curse", w: 2 }, { kind: "debuff", weak: 2, w: 1 } ] },
  clockSnail: { name: "Clockwork Snail", art: "snail", hp: [52, 62], tier: 2,
    moves: [ { kind: "block", amt: 16, w: 2 }, { kind: "atk", dmg: 15, w: 2 }, { kind: "buff", str: 3, w: 1 } ] },
  emberEel: { name: "Ember Eel", art: "eel", hp: [34, 42], tier: 2,
    moves: [ { kind: "atk", dmg: 5, hits: 3, w: 3 }, { kind: "atk", dmg: 13, w: 2 } ] },
  postWraith: { name: "Post Wraith", art: "wraith", hp: [40, 48], tier: 3,
    moves: [ { kind: "atk", dmg: 11, w: 3 }, { kind: "curse", w: 1 }, { kind: "debuff", vuln: 2, w: 1 }, { kind: "atk", dmg: 7, hits: 2, w: 2 } ] },
  gildedMoth: { name: "Gilded Moth", art: "mothGold", hp: [30, 36], tier: 3,
    moves: [ { kind: "atk", dmg: 8, hits: 2, w: 3 }, { kind: "buff", str: 2, w: 1 }, { kind: "debuff", weak: 1, w: 1 } ] },

  tollkeeper: { name: "The Tollkeeper", art: "keeper", hp: [96, 104], elite: true,
    moves: [ { kind: "atk", dmg: 14, w: 3 }, { kind: "atk", dmg: 7, hits: 3, w: 2 },
             { kind: "block", amt: 18, w: 1 }, { kind: "buff", str: 2, w: 1 } ] },
  twinBells: { name: "Twin Bells of Dusk", art: "twinbell", hp: [88, 96], elite: true,
    moves: [ { kind: "atk", dmg: 9, hits: 2, w: 3 }, { kind: "debuff", vuln: 2, w: 1 },
             { kind: "block", amt: 15, w: 1 }, { kind: "atk", dmg: 18, w: 2 } ] },

  undelivered: { name: "THE UNDELIVERED", art: "boss", hp: [195, 195], boss: true,
    moves: [ { kind: "atk", dmg: 16, w: 3 }, { kind: "atk", dmg: 8, hits: 3, w: 2 },
             { kind: "summon", w: 1 }, { kind: "curse", w: 1 }, { kind: "block", amt: 22, w: 1 } ] },
};

// Encounter tables by map depth: lists of enemy-id groups.
export const ENCOUNTERS_EARLY = [
  ["ashMoth"], ["sootHound"], ["ashMoth", "ashMoth"], ["tollBell"], ["sootHound", "ashMoth"],
];
export const ENCOUNTERS_MID = [
  ["parcelGolem"], ["inkWisp", "ashMoth"], ["emberEel"], ["clockSnail"],
  ["sootHound", "sootHound"], ["inkWisp", "inkWisp"], ["tollBell", "ashMoth"],
];
export const ENCOUNTERS_LATE = [
  ["postWraith"], ["gildedMoth", "ashMoth"], ["parcelGolem", "inkWisp"],
  ["emberEel", "emberEel"], ["clockSnail", "gildedMoth"], ["postWraith", "inkWisp"],
];
export const ELITES = [["tollkeeper"], ["twinBells"]];

const PALETTES = {
  moth: ["#c98a4b", "#7a4a22", "#ffe3bb"], mothGold: ["#e8b93e", "#8a6414", "#fff3cf"],
  hound: ["#4a4a58", "#23232e", "#ff9a4d"], bell: ["#d9a05b", "#7a521e", "#fff0d6"],
  golem: ["#a9805a", "#5e4326", "#ffe3bb"], wisp: ["#3d7d8c", "#173a44", "#bfeef5"],
  snail: ["#7d9d6b", "#3d5a2e", "#e8f5d8"], eel: ["#c6533f", "#6e2415", "#ffd9c9"],
  wraith: ["#6b5a8c", "#33254d", "#e2d8ff"], keeper: ["#8c4a3d", "#47231a", "#ffd9c9"],
  twinbell: ["#b8860b", "#5e4408", "#fff3cf"], boss: ["#5a3d7d", "#241335", "#ffb066"],
};

export function enemyArt(kind) {
  const [main, dark, light] = PALETTES[kind] || PALETTES.moth;
  const eye = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${light}"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#14100a"/>`;
  const bodies = {
    moth: `<ellipse cx="52" cy="78" rx="46" ry="58" fill="${main}" transform="rotate(-24 52 78)"/>
      <ellipse cx="148" cy="78" rx="46" ry="58" fill="${main}" transform="rotate(24 148 78)"/>
      <circle cx="52" cy="70" r="13" fill="${dark}"/><circle cx="148" cy="70" r="13" fill="${dark}"/>
      <ellipse cx="100" cy="105" rx="24" ry="58" fill="${dark}"/>
      <path d="M92 52 Q70 14 46 10 M108 52 Q130 14 154 10" stroke="${light}" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${eye(90, 66)}${eye(110, 66)}`,
    hound: `<ellipse cx="100" cy="128" rx="62" ry="42" fill="${main}"/>
      <circle cx="52" cy="84" r="34" fill="${main}"/><path d="M30 62 L18 22 L52 44 Z" fill="${dark}"/>
      <path d="M66 56 L70 16 L92 46 Z" fill="${dark}"/>
      <ellipse cx="34" cy="98" rx="20" ry="13" fill="${dark}"/><circle cx="20" cy="94" r="6" fill="#14100a"/>
      <path d="M40 112 L48 126 L56 112 L64 126 L72 112" stroke="${light}" stroke-width="5" fill="none"/>
      <path d="M156 112 Q196 92 190 52" stroke="${dark}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <rect x="58" y="158" width="15" height="34" rx="6" fill="${dark}"/><rect x="126" y="158" width="15" height="34" rx="6" fill="${dark}"/>
      ${eye(52, 78, 8)}<circle cx="100" cy="118" r="9" fill="${light}" opacity=".8"/>`,
    bell: `<path d="M100 22 Q142 30 146 92 L158 138 L42 138 L54 92 Q58 30 100 22Z" fill="${main}"/>
      <rect x="36" y="138" width="128" height="16" rx="7" fill="${dark}"/>
      <circle cx="100" cy="172" r="15" fill="${dark}"/><rect x="88" y="4" width="24" height="24" rx="6" fill="${dark}"/>
      <path d="M64 60 Q100 44 136 60" stroke="${light}" stroke-width="7" fill="none"/>
      ${eye(84, 96, 8)}${eye(116, 96, 8)}<path d="M84 122 Q100 112 116 122" stroke="${dark}" stroke-width="6" fill="none"/>`,
    golem: `<rect x="52" y="62" width="96" height="104" rx="12" fill="${main}"/>
      <rect x="66" y="18" width="68" height="52" rx="10" fill="${main}"/>
      <path d="M66 44 H134 M100 18 V70" stroke="${dark}" stroke-width="6"/>
      <rect x="12" y="74" width="34" height="84" rx="12" fill="${dark}"/><rect x="154" y="74" width="34" height="84" rx="12" fill="${dark}"/>
      <rect x="64" y="166" width="26" height="30" rx="7" fill="${dark}"/><rect x="110" y="166" width="26" height="30" rx="7" fill="${dark}"/>
      <rect x="76" y="96" width="48" height="34" rx="5" fill="${light}"/><path d="M76 96 L100 116 L124 96" stroke="${dark}" stroke-width="5" fill="none"/>
      ${eye(84, 44, 7)}${eye(116, 44, 7)}`,
    wisp: `<path d="M100 14 Q152 58 146 112 Q142 158 118 140 Q108 178 92 146 Q70 176 62 134 Q44 150 52 104 Q58 52 100 14Z" fill="${main}" opacity=".94"/>
      <circle cx="100" cy="88" r="34" fill="${light}" opacity=".28"/>
      ${eye(82, 92, 9)}${eye(118, 92, 9)}<ellipse cx="100" cy="122" rx="10" ry="14" fill="${dark}"/>`,
    snail: `<ellipse cx="96" cy="162" rx="78" ry="30" fill="${main}"/>
      <circle cx="82" cy="104" r="62" fill="${dark}"/><circle cx="82" cy="104" r="44" fill="${main}"/>
      <circle cx="82" cy="104" r="27" fill="${dark}"/><circle cx="82" cy="104" r="13" fill="${light}"/>
      <path d="M150 150 Q176 108 168 66 M168 150 Q196 116 196 78" stroke="${main}" stroke-width="13" fill="none" stroke-linecap="round"/>
      ${eye(168, 60, 10)}${eye(196, 72, 10)}<path d="M138 168 Q156 178 174 168" stroke="${dark}" stroke-width="6" fill="none"/>`,
    eel: `<path d="M30 168 Q70 96 118 128 Q168 160 158 84 Q152 36 104 40" stroke="${main}" stroke-width="34" fill="none" stroke-linecap="round"/>
      <path d="M30 168 Q70 96 118 128 Q168 160 158 84" stroke="${light}" stroke-width="7" fill="none" stroke-dasharray="4 22" stroke-linecap="round"/>
      <circle cx="104" cy="40" r="24" fill="${main}"/><path d="M88 24 L66 4 L96 10 Z" fill="${dark}"/>
      ${eye(98, 36, 8)}<path d="M86 54 L94 64 L102 54 L110 64" stroke="${light}" stroke-width="5" fill="none"/>`,
    wraith: `<path d="M100 10 Q154 34 150 104 L142 190 L118 162 L100 192 L82 162 L58 190 L50 104 Q46 34 100 10Z" fill="${main}"/>
      <ellipse cx="100" cy="70" rx="36" ry="42" fill="${dark}"/>
      ${eye(86, 66, 8)}${eye(114, 66, 8)}<ellipse cx="100" cy="96" rx="9" ry="15" fill="${light}"/>
      <rect x="66" y="126" width="68" height="42" rx="6" fill="${light}"/><path d="M66 126 L100 150 L134 126" stroke="${dark}" stroke-width="6" fill="none"/>`,
    keeper: `<path d="M58 196 L70 84 L130 84 L142 196Z" fill="${main}"/>
      <circle cx="100" cy="56" r="34" fill="${light}"/><path d="M58 46 Q100 2 142 46 L132 58 Q100 30 68 58Z" fill="${dark}"/>
      ${eye(87, 54, 7)}${eye(113, 54, 7)}<path d="M86 76 Q100 68 114 76" stroke="${dark}" stroke-width="6" fill="none"/>
      <rect x="80" y="104" width="40" height="40" rx="6" fill="${dark}"/><circle cx="100" cy="124" r="11" fill="${light}"/>
      <path d="M70 96 L34 150 M130 96 L168 140" stroke="${main}" stroke-width="17" stroke-linecap="round"/>
      <circle cx="172" cy="146" r="17" fill="${light}"/><circle cx="172" cy="146" r="8" fill="${dark}"/>`,
    twinbell: `<g transform="translate(-42 26) scale(.82)"><path d="M100 22 Q142 30 146 92 L158 138 L42 138 L54 92 Q58 30 100 22Z" fill="${main}"/>
      <rect x="36" y="138" width="128" height="16" rx="7" fill="${dark}"/>${eye(84, 96, 8)}${eye(116, 96, 8)}</g>
      <g transform="translate(52 -6) scale(.92)"><path d="M100 22 Q142 30 146 92 L158 138 L42 138 L54 92 Q58 30 100 22Z" fill="${main}"/>
      <rect x="36" y="138" width="128" height="16" rx="7" fill="${dark}"/>${eye(84, 96, 8)}${eye(116, 96, 8)}
      <path d="M84 122 Q100 112 116 122" stroke="${dark}" stroke-width="6" fill="none"/></g>`,
    boss: `<ellipse cx="40" cy="92" rx="38" ry="62" fill="${main}" transform="rotate(-28 40 92)"/>
      <ellipse cx="160" cy="92" rx="38" ry="62" fill="${main}" transform="rotate(28 160 92)"/>
      <circle cx="40" cy="82" r="12" fill="${light}"/><circle cx="160" cy="82" r="12" fill="${light}"/>
      <path d="M84 26 Q64 -2 40 2 M116 26 Q136 -2 160 2" stroke="${light}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M64 196 L76 84 L124 84 L136 196Z" fill="${dark}"/>
      <circle cx="100" cy="58" r="36" fill="${light}"/>
      <path d="M62 44 Q100 -6 138 44 L126 58 Q100 26 74 58Z" fill="${dark}"/>
      ${eye(86, 56, 8)}${eye(114, 56, 8)}<path d="M84 80 Q100 70 116 80" stroke="${dark}" stroke-width="6" fill="none"/>
      <rect x="72" y="108" width="56" height="40" rx="6" fill="${light}"/><path d="M72 108 L100 132 L128 108" stroke="${dark}" stroke-width="6" fill="none"/>
      <circle cx="100" cy="168" r="13" fill="#ff8a3d"/>`,
  };
  const body = bodies[kind] || bodies.moth;
  return `<svg viewBox="0 0 200 205" role="img">${body}</svg>`;
}

export function courierArt() {
  return `<svg viewBox="0 0 200 205" role="img">
    <path d="M66 198 L78 96 L122 96 L134 198Z" fill="#256b78"/>
    <path d="M66 198 L78 96 L100 96 L100 198Z" fill="#1b4f59"/>
    <circle cx="100" cy="66" r="34" fill="#f2c79b"/>
    <path d="M62 58 Q100 12 138 58 L128 70 Q100 40 72 70Z" fill="#c6533f"/>
    <circle cx="88" cy="64" r="5" fill="#241a10"/><circle cx="112" cy="64" r="5" fill="#241a10"/>
    <path d="M88 82 Q100 90 112 82" stroke="#8a4a2a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <rect x="70" y="112" width="60" height="44" rx="7" fill="#f3ddba"/>
    <path d="M70 112 L100 138 L130 112" stroke="#8a5a1e" stroke-width="6" fill="none"/>
    <path d="M78 104 L40 146 M122 104 L156 132" stroke="#256b78" stroke-width="17" stroke-linecap="round"/>
    <rect x="146" y="118" width="34" height="44" rx="8" fill="#3a2a14"/>
    <circle cx="163" cy="140" r="12" fill="#ffb066"/><circle cx="163" cy="140" r="19" fill="#ffb066" opacity=".28"/>
    <rect x="150" y="106" width="26" height="12" rx="5" fill="#3a2a14"/>
  </svg>`;
}
