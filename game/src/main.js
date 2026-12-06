// The Tide Lantern — game loop: build the world, wire input, paint frames.
// A ?shot=<name>&seed=<n> URL stages a deterministic screenshot scene
// instead of the live game; a plain load starts the game at the title line.

import { VIEW_W, VIEW_H } from './config.js';
import { createWorld, updateWorld, stepText } from './world.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = parseInt(params.get('seed') || '7', 10) || 7;

const world = shotName ? stageShot(shotName, seed) || createWorld(seed) : createWorld(seed);

if (!shotName) bindInput(canvas, world);

// The title line tells a playtester (and a screenshot reader) the state.
function refreshTitle() {
  document.title = world.lit
    ? 'The Tide Lantern — the light is lit!'
    : `The Tide Lantern — ${stepText(world)}`;
}
refreshTitle();

let last = performance.now();
let titleAt = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  updateWorld(world, dt);
  render(ctx, world);
  if (now - titleAt > 500) {
    titleAt = now;
    refreshTitle();
  }
  requestAnimationFrame(frame);
}

// Expose the live state for playtesting and debugging.
window.__game = { world, VIEW_W, VIEW_H };

requestAnimationFrame(frame);
