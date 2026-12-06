// Screenshot scenes for The Tide Lantern, behind ?shot=arrival|oil|trade|lit.
// Each scene plays the real rules forward from a fresh world for a fixed
// number of steps, steered by scripted clicks, so the frame is what a real
// game looks like and the same seed always gives the same frame.

import { createWorld, updateWorld, clickHotspot } from './world.js';

const STEP = 1 / 60;

// Walk Mara to a hotspot and let its action finish, in fixed steps.
function goTo(world, id) {
  clickHotspot(world, id);
  for (let i = 0; i < 60 * 12; i++) {
    updateWorld(world, STEP);
    if (!world.mara.walking && !world.pending) break;
  }
  // Let the dialogue line type out fully.
  for (let i = 0; i < 60 * 3; i++) updateWorld(world, STEP);
}

// Idle time so waves, stars and the gull settle into a lived-in frame.
function idle(world, seconds) {
  for (let i = 0; i < 60 * seconds; i++) updateWorld(world, STEP);
}

// Talk to Anselm first: his opening line is the cover's dialogue.
function sceneArrival(seed) {
  const world = createWorld(seed);
  goTo(world, 'anselm');
  idle(world, 2);
  return world;
}

// Mara at the barrel, flask full of oil, lamp room open.
function sceneOil(seed) {
  const world = createWorld(seed);
  goTo(world, 'crate');
  goTo(world, 'door');
  goTo(world, 'barrel');
  idle(world, 2);
  return world;
}

// On the ledge with Pip: sardine in hand, striker about to change beaks.
function sceneTrade(seed) {
  const world = createWorld(seed);
  goTo(world, 'pool');
  goTo(world, 'gull');
  idle(world, 2);
  return world;
}

// The lantern lit: beam sweeping, ferry turning in, banner up.
function sceneLit(seed) {
  const world = createWorld(seed);
  goTo(world, 'crate');
  goTo(world, 'door');
  goTo(world, 'barrel');
  goTo(world, 'pool');
  goTo(world, 'gull');
  goTo(world, 'gull');
  goTo(world, 'lamp');
  goTo(world, 'lamp');
  idle(world, 4);
  return world;
}

const SCENES = {
  arrival: sceneArrival,
  oil: sceneOil,
  trade: sceneTrade,
  lit: sceneLit,
};

// Build the world for a ?shot= name, or null when the name is unknown.
export function stageShot(name, seed) {
  const build = SCENES[name];
  if (!build) return null;
  return build(seed);
}

export const SHOT_NAMES = Object.keys(SCENES);
