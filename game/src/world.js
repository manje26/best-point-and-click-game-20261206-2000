// The Tide Lantern — world state and rules: what Mara carries, what is
// done, what each hotspot does, and what Anselm remembers. The renderer only
// paints this state; nothing here draws.

import { GROUND_Y, WALK_MIN_X, WALK_MAX_X, WALK_SPEED, ARRIVE_DIST, HOTSPOTS, STORY, ANSELM_LINES, DIALOGUE } from './config.js';
import { makeRng, range } from './random.js';
import { playClick, playPickup, playDoor, playPour, playGull, playTrade, playStep, playLight, playWin } from './audio.js';

// Inventory items: id, label, and the colour the strip paints them with.
export const ITEMS = {
  key: { label: 'Brass key', color: '#d9a441' },
  rope: { label: 'Coil of rope', color: '#b08d57' },
  flask: { label: 'Empty flask', color: '#9fc4d4' },
  oil: { label: 'Flask of oil', color: '#8a6a2f' },
  sardine: { label: 'Sardine', color: '#c0c8d0' },
  striker: { label: 'Flint striker', color: '#e8e2d2' },
};

export function createWorld(seed) {
  const rng = makeRng(seed);
  // Seeded decor: stars, rocks, foam flecks — same seed, same island.
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({ x: range(rng, 0, 1280), y: range(rng, 0, 300), r: range(rng, 0.6, 2.1), tw: range(rng, 0, Math.PI * 2) });
  }
  const rocks = [];
  for (let i = 0; i < 14; i++) {
    rocks.push({ x: range(rng, 40, 1240), y: range(rng, 606, 690), w: range(rng, 14, 46), h: range(rng, 8, 22) });
  }
  const foam = [];
  for (let i = 0; i < 26; i++) {
    foam.push({ x: range(rng, 0, 1280), y: range(rng, 540, 560), len: range(rng, 20, 70), ph: range(rng, 0, Math.PI * 2) });
  }
  return {
    seed,
    time: 0,
    stars,
    rocks,
    foam,
    mara: { x: 120, y: GROUND_Y, targetX: null, walking: false, facing: 1, stepAt: 0 },
    // Puzzle flags — the story's memory.
    doorOpen: false,
    oilIn: false,
    ropeTied: false,
    strikerGot: false,
    lit: false,
    won: false,
    winPlayed: false,
    poolFished: false,
    crateLooted: false,
    talked: false,
    ferryX: 1180,
    ferryApproach: 0,
    beamAngle: -0.6,
    // Inventory: Mara starts with the key and the rope — two objects, as the
    // cover screenshot must show.
    inventory: ['key', 'rope'],
    selected: null,
    // Dialogue line shown in the bar; typewriter reveals it over time.
    dialogue: STORY.intro,
    dialogueShown: 0,
    dialogueFull: STORY.intro,
    // Hovered hotspot id, set by input each frame.
    hover: null,
    // The action Mara will do when she arrives at a hotspot.
    pending: null,
    // Log of what happened, newest last (for the HUD log line).
    log: ['Mara arrives at Gull Rock as the sun goes down.'],
  };
}

// The current objective, from the story steps.
export function currentStep(world) {
  if (world.lit) return 3;
  if (world.oilIn) return 2;
  if (world.doorOpen) return 1;
  return 0;
}

export function stepText(world) {
  return STORY.steps[currentStep(world)];
}

function say(world, text) {
  world.dialogue = text;
  world.dialogueFull = text;
  world.dialogueShown = 0;
}

// The journal records events, not dialogue, so the HUD never repeats the
// dialogue bar.
function journal(world, text) {
  world.log.push(text);
  if (world.log.length > 40) world.log.shift();
}

// Give Mara an item (once) and announce it.
function give(world, id) {
  if (!world.inventory.includes(id)) world.inventory.push(id);
  playPickup();
  say(world, `Taken: ${ITEMS[id].label}.`);
  journal(world, `Picked up the ${ITEMS[id].label.toLowerCase()}.`);
}

// Remove an item from the inventory.
function take(world, id) {
  world.inventory = world.inventory.filter((i) => i !== id);
  if (world.selected === id) world.selected = null;
}

// --- Anselm remembers -------------------------------------------------------

function anselmLine(world) {
  world.talked = true;
  if (world.lit) return ANSELM_LINES.lit;
  if (world.strikerGot) return ANSELM_LINES.afterTrade;
  if (world.oilIn) return ANSELM_LINES.afterOil;
  if (world.doorOpen) return ANSELM_LINES.afterKey;
  return ANSELM_LINES.first;
}

// --- Hotspot actions --------------------------------------------------------

function useDoor(world) {
  if (world.doorOpen) {
    say(world, 'The lamp room door stands open, warm air sighing out of it.');
    return;
  }
  if (world.inventory.includes('key')) {
    world.doorOpen = true;
    playDoor();
    say(world, DIALOGUE.unlocked);
    journal(world, 'The lamp room door is open.');
  } else {
    say(world, DIALOGUE.locked);
  }
}

function useBarrel(world) {
  if (world.inventory.includes('oil')) {
    say(world, 'My flask is already full of oil.');
    return;
  }
  if (!world.inventory.includes('flask')) {
    say(world, 'I need something to carry oil in. The fish crate might hold a flask.');
    return;
  }
  take(world, 'flask');
  give(world, 'oil');
  playPour();
  say(world, DIALOGUE.barrelEmpty);
}

function usePool(world) {
  if (world.poolFished) {
    say(world, DIALOGUE.poolEmpty);
    return;
  }
  world.poolFished = true;
  give(world, 'sardine');
  say(world, DIALOGUE.poolFish);
}

function useCrate(world) {
  if (world.crateLooted) {
    say(world, DIALOGUE.crateEmpty);
    return;
  }
  world.crateLooted = true;
  give(world, 'flask');
  say(world, 'An empty oil flask, left by the last keeper. It will carry the lamp oil.');
}

function useGull(world) {
  if (world.strikerGot) {
    playGull();
    say(world, 'Pip is busy with his sardine and ignores me entirely. Fair enough.');
    return;
  }
  if (!world.ropeTied) {
    if (!world.inventory.includes('rope')) {
      say(world, 'Pip is up on the ledge with my striker, out of reach. I need a way up.');
      return;
    }
    world.ropeTied = true;
    take(world, 'rope');
    playGull();
    say(world, 'I loop the rope around the rock and scramble up to the ledge. Pip watches me, unimpressed, the striker in his beak.');
    return;
  }
  if (!world.inventory.includes('sardine')) {
    playGull();
    say(world, DIALOGUE.gullNoFish);
    return;
  }
  take(world, 'sardine');
  world.strikerGot = true;
  give(world, 'striker');
  playTrade();
  say(world, DIALOGUE.strikerBack);
  journal(world, 'Pip traded the striker for a sardine.');
}

function useLamp(world) {
  if (!world.doorOpen) {
    say(world, DIALOGUE.lampLocked);
    return;
  }
  if (world.lit) {
    say(world, 'The great lamp burns steady, its beam sweeping the black water.');
    return;
  }
  if (!world.oilIn) {
    if (world.inventory.includes('oil')) {
      take(world, 'oil');
      world.oilIn = true;
      playPour();
      say(world, DIALOGUE.lampOiled);
      journal(world, 'The lamp is full of oil.');
    } else {
      say(world, DIALOGUE.lampDry);
    }
    return;
  }
  if (!world.strikerGot) {
    say(world, DIALOGUE.noStriker);
    return;
  }
  if (!world.inventory.includes('striker')) {
    say(world, DIALOGUE.noStriker);
    return;
  }
  world.lit = true;
  world.won = true;
  playLight();
  say(world, DIALOGUE.lit);
  journal(world, 'The great lamp burns!');
}

function useFerry(world) {
  if (world.lit) say(world, DIALOGUE.ferryLit);
  else say(world, DIALOGUE.ferryWait);
}

function useAnselm(world) {
  say(world, anselmLine(world));
}

const ACTIONS = {
  door: useDoor,
  barrel: useBarrel,
  pool: usePool,
  crate: useCrate,
  gull: useGull,
  lamp: useLamp,
  ferry: useFerry,
  anselm: useAnselm,
};

// --- Walking and updating ----------------------------------------------------

// Send Mara walking toward x (clamped to the path).
export function walkTo(world, x) {
  world.mara.targetX = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, x));
  world.mara.walking = true;
}

// Click a hotspot: walk to it, then do its action on arrival.
export function clickHotspot(world, id) {
  const spot = HOTSPOTS.find((h) => h.id === id);
  if (!spot) return;
  playClick();
  world.pending = id;
  walkTo(world, spot.walkX);
}

// Click empty ground: just walk there.
export function clickGround(world, x) {
  playClick();
  world.pending = null;
  walkTo(world, x);
}

// Where a hotspot sits right now. Most are fixed, but Pip hops down from
// the ledge once the rope is tied, and the ferry turns in once the lamp is lit.
export function spotPos(world, spot) {
  if (spot.id === 'gull' && world.ropeTied) return { x: 470, y: 588 };
  if (spot.id === 'ferry') {
    return { x: world.ferryX - world.ferryApproach * 260, y: 280 + world.ferryApproach * 30 };
  }
  return { x: spot.x, y: spot.y };
}

// Which hotspot, if any, is under this point (screen space == world space).
// Needs the world, because Pip and the ferry move.
export function hotspotAt(world, x, y) {
  for (const spot of HOTSPOTS) {
    const p = spotPos(world, spot);
    const dx = x - p.x;
    const dy = y - p.y;
    if (dx * dx + dy * dy <= spot.r * spot.r) return spot;
  }
  return null;
}

export function updateWorld(world, dt) {
  world.time += dt;
  // Typewriter: reveal the dialogue line a few characters per frame.
  if (world.dialogueShown < world.dialogueFull.length) {
    world.dialogueShown = Math.min(world.dialogueFull.length, world.dialogueShown + dt * 55);
  }
  // The beam sweeps slowly once lit.
  if (world.lit) {
    world.beamAngle += dt * 0.25;
    if (world.beamAngle > 0.6) world.beamAngle = -0.6;
    world.ferryApproach = Math.min(1, world.ferryApproach + dt * 0.12);
    if (world.won && !world.winPlayed) {
      world.winPlayed = true;
      playWin();
    }
  }
  // Mara walks toward her target.
  const mara = world.mara;
  if (mara.walking && mara.targetX !== null) {
    const dx = mara.targetX - mara.x;
    if (Math.abs(dx) <= ARRIVE_DIST) {
      mara.x = mara.targetX;
      mara.walking = false;
      mara.targetX = null;
      if (world.pending) {
        const id = world.pending;
        world.pending = null;
        const action = ACTIONS[id];
        if (action) action(world);
      }
    } else {
      const dir = Math.sign(dx);
      mara.facing = dir;
      const step = WALK_SPEED * dt;
      mara.x += dir * Math.min(step, Math.abs(dx));
      if (world.time - mara.stepAt > 0.34) {
        mara.stepAt = world.time;
        playStep();
      }
    }
  }
}
