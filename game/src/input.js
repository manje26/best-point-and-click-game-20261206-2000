// Input for The Tide Lantern: mouse hover and clicks, inventory selection,
// keyboard shortcuts. The canvas is the whole game, so screen space is
// world space — no camera transform to undo.

import { VIEW_H, HOTSPOTS } from './config.js';
import { clickHotspot, clickGround, hotspotAt, ITEMS } from './world.js';
import { unlockAudio, startWaves, playClick } from './audio.js';

// The inventory strip: where it sits and how big each slot is.
export const STRIP = { x: 24, y: VIEW_H - 92, slot: 76, gap: 10, h: 68 };

export function stripSlotAt(x, y) {
  if (y < STRIP.y || y > STRIP.y + STRIP.h) return -1;
  const rel = x - STRIP.x;
  if (rel < 0) return -1;
  const slot = Math.floor(rel / (STRIP.slot + STRIP.gap));
  const within = rel - slot * (STRIP.slot + STRIP.gap);
  if (within > STRIP.slot) return -1;
  return slot;
}

// Wire the canvas up. Returns a small handle the main loop uses to read the
// pointer each frame (for hover glow and the cursor).
export function bindInput(canvas, world) {
  const pointer = { x: -1, y: -1, inside: false };

  function posOf(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function wakeAudio() {
    if (unlockAudio()) startWaves();
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = posOf(event);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.inside = true;
    const spot = hotspotAt(world, p.x, p.y);
    world.hover = spot ? spot.id : null;
    const slot = stripSlotAt(p.x, p.y);
    const overItem = slot >= 0 && slot < world.inventory.length;
    canvas.style.cursor = spot || overItem ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
    world.hover = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    wakeAudio();
    const p = posOf(event);
    // Inventory first: a click on a slot selects that item.
    const slot = stripSlotAt(p.x, p.y);
    if (slot >= 0 && slot < world.inventory.length) {
      const id = world.inventory[slot];
      world.selected = world.selected === id ? null : id;
      playClick();
      return;
    }
    // Then hotspots, then the ground.
    const spot = hotspotAt(world, p.x, p.y);
    if (spot) {
      clickHotspot(world, spot.id);
    } else {
      clickGround(world, p.x);
    }
  });

  window.addEventListener('keydown', (event) => {
    wakeAudio();
    if (event.key === 'Escape') {
      world.selected = null;
      world.pending = null;
    }
    // Number keys select inventory slots, 1-based.
    const n = parseInt(event.key, 10);
    if (n >= 1 && n <= world.inventory.length) {
      const id = world.inventory[n - 1];
      world.selected = world.selected === id ? null : id;
      playClick();
    }
    // Space advances a long dialogue line at once.
    if (event.key === ' ' && world.dialogueShown < world.dialogueFull.length) {
      world.dialogueShown = world.dialogueFull.length;
      event.preventDefault();
    }
  });

  return pointer;
}

// The hotspot labels the renderer draws under the cursor.
export function hotspotLabel(world) {
  if (!world.hover) return null;
  const spot = HOTSPOTS.find((h) => h.id === world.hover);
  if (!spot) return null;
  const held = world.selected ? ITEMS[world.selected].label : null;
  return held ? `Use ${held} on ${spot.label}` : spot.label;
}
