// Seeded randomness for The Tide Lantern: one mulberry32 stream per world,
// so the same seed always paints the same stars, the same wave phase and the
// same gull bob. The game never reads Math.random for world content.

// mulberry32: a small, fast, well-behaved seeded PRNG.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick a value in [min, max) from a stream.
export function range(rng, min, max) {
  return min + rng() * (max - min);
}

// Pick one item from an array.
export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

// A deterministic shuffle (Fisher–Yates) that returns a new array.
export function shuffle(rng, items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
