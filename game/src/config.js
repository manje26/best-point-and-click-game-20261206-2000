// The Tide Lantern — shared constants: canvas size, palette, world layout,
// hotspot geometry, dialogue lines and puzzle script. One job: the numbers
// every other module reads, so a tweak here retunes the whole game.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// The island ground line: everything walkable sits on this band.
export const GROUND_Y = 600;
export const WALK_MIN_X = 70;
export const WALK_MAX_X = 1210;

// Walk speed in px per second, and how close is "arrived".
export const WALK_SPEED = 170;
export const ARRIVE_DIST = 6;

// Dusk palette — one warm light against a cooling sea.
export const PALETTE = {
  skyTop: '#2b3a67',
  skyMid: '#7a5a8c',
  skyLow: '#e08a5a',
  sunCore: '#ffd98a',
  sunGlow: '#ff9e57',
  seaFar: '#3d5a80',
  seaNear: '#274060',
  foam: '#cfe3ea',
  island: '#4a3f35',
  islandTop: '#6b5d4f',
  grass: '#5d7a4a',
  rock: '#8a7f74',
  rockDark: '#5e564e',
  lighthouse: '#f2ead8',
  lighthouseBand: '#b8452f',
  roof: '#31435c',
  lampGlass: '#ffe9a8',
  beam: 'rgba(255, 233, 168, 0.28)',
  jetty: '#6d5138',
  wood: '#7a5c3e',
  woodDark: '#54401f',
  door: '#3d2c1e',
  brass: '#d9a441',
  maraCoat: '#c94f3d',
  maraHair: '#2e2118',
  maraSkin: '#e8b98d',
  anselmCoat: '#4a6b8a',
  anselmBeard: '#d8d2c4',
  gull: '#f4f1e8',
  gullBeak: '#e8a13c',
  text: '#f5eedd',
  textDim: '#c9bda6',
  panel: 'rgba(24, 20, 32, 0.88)',
  panelEdge: '#8a7a5e',
  hotspot: '#ffd98a',
  useGlow: '#8fd6ff',
};

// Hotspots: id, label, where it sits, the walk-to point, and its draw order.
// A hotspot is "usable" when the player can see it, hover it and click it.
export const HOTSPOTS = [
  { id: 'door', label: 'Lamp room door', x: 596, y: 560, r: 46, walkX: 596, walkY: 600, kind: 'door' },
  { id: 'barrel', label: 'Oil barrel', x: 872, y: 560, r: 40, walkX: 820, walkY: 600, kind: 'barrel' },
  { id: 'pool', label: 'Tide pool', x: 1030, y: 610, r: 44, walkX: 960, walkY: 600, kind: 'pool' },
  { id: 'crate', label: 'Fish crate', x: 190, y: 565, r: 38, walkX: 245, walkY: 600, kind: 'crate' },
  { id: 'gull', label: 'Pip the gull', x: 420, y: 545, r: 34, walkX: 470, walkY: 600, kind: 'gull' },
  { id: 'anselm', label: 'Old Anselm', x: 760, y: 560, r: 40, walkX: 715, walkY: 600, kind: 'npc' },
  { id: 'lamp', label: 'The great lamp', x: 596, y: 200, r: 40, walkX: 596, walkY: 600, kind: 'lamp' },
  { id: 'ferry', label: 'The night ferry', x: 1140, y: 300, r: 52, walkX: 1150, walkY: 600, kind: 'ferry' },
];

// The story, in order. Each step names the puzzle that unlocks the next.
export const STORY = {
  intro: 'Dusk on Gull Rock. The night ferry comes at dark, and the great lamp is cold. Light it, Mara.',
  steps: [
    'The lamp room door is locked. The brass key should open it.',
    'The lamp is dry. The oil barrel by the jetty holds lamp oil.',
    'No spark. Pip the gull took the striker — gulls love shiny things.',
    'The lamp is lit! The ferry will see Gull Rock tonight.',
  ],
};

// What Anselm says. He remembers: each line is chosen from what is done.
export const ANSELM_LINES = {
  first: 'Anselm: "Evening, Mara. The lamp is cold and the ferry is coming. You know what to do — key, oil, spark."',
  afterKey: 'Anselm: "Door\'s open, good. A lamp with no oil is just a pretty jar, mind."',
  afterOil: 'Anselm: "Oil\'s in. Now the spark — and mind Pip. That gull collects shiny things like I collect regrets."',
  afterTrade: 'Anselm: "You got the striker back! Pip only trades for sardines. Clever bird, cleverer girl."',
  lit: 'Anselm: "There she burns! Fifty years I kept that light, and tonight it\'s yours. The ferry will see us."',
  idle: 'Anselm: "Key, oil, spark, Mara. In that order, like always."',
};

export const DIALOGUE = {
  locked: 'The lamp room door is locked fast. The brass key hangs at my belt — use it.',
  unlocked: 'The key turns. The lamp room door swings open, smelling of old oil and salt.',
  lampDry: 'The great lamp sits dark and dry. It needs oil before any spark will matter.',
  lampOiled: 'I pour the oil in slow. The wick drinks it up, dark and ready.',
  needOilFirst: 'A spark now would only singe a dry wick. Oil first.',
  noStriker: 'I have nothing to strike a spark with. Pip has my striker — that thieving gull.',
  strikerBack: 'Pip drops the striker and snatches the sardine. Fair trade, bird.',
  lit: 'The striker catches! The great lamp blooms gold, and its beam sweeps out over the black water.',
  barrelEmpty: 'The barrel is nearly empty — but there is enough for one lamp, if I am careful.',
  poolFish: 'Something silver flashes in the tide pool — a sardine, stranded by the tide.',
  poolEmpty: 'Only seaweed and a crab now. The pool gave what it had.',
  crateSardine: 'A fat sardine, still cool from the crate. Pip will want this.',
  crateEmpty: 'Empty crates and old nets. Nothing shiny for a gull here.',
  gullNoFish: 'Pip eyes me, then the striker in his beak. He wants a fish for it — gulls always want a fish.',
  gullHasFish: 'Pip caws once, bright-eyed, and drops the striker at my feet.',
  ferryWait: 'The ferry is still out past the point. It needs the light to find the jetty.',
  ferryLit: 'There — the ferry turns toward the beam. Home safe tonight.',
  lampLocked: 'The lamp room is locked. I cannot reach the lamp from out here.',
  walkHint: 'Click anywhere on the path to walk there. Click a glowing thing to use it.',
};
