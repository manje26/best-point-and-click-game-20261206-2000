// The Tide Lantern — renderer: one painted dusk scene on a 2D canvas.
// The sky, the sea, the island, the lighthouse, the people and the gull are
// all drawn here from the world state; nothing here changes the rules.

import { VIEW_W, VIEW_H, GROUND_Y, PALETTE, HOTSPOTS } from './config.js';
import { ITEMS, stepText, spotPos } from './world.js';
import { STRIP, hotspotLabel } from './input.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// --- Sky, sea, island ---------------------------------------------------------

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, 400);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 400);
  // Stars fade in as the sky darkens toward the top.
  for (const s of world.stars) {
    const tw = 0.45 + 0.4 * Math.sin(world.time * 1.4 + s.tw);
    ctx.globalAlpha = tw * Math.max(0, 1 - s.y / 320);
    ctx.fillStyle = '#f5eedd';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
  // The low sun, half down behind the sea.
  const sunX = 180;
  const sunY = 350;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 150);
  glow.addColorStop(0, PALETTE.sunGlow);
  glow.addColorStop(1, 'rgba(255, 158, 87, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 150, sunY - 150, 300, 300);
  ctx.fillStyle = PALETTE.sunCore;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 42, 0, Math.PI * 2);
  ctx.fill();
  // Sun path shimmering on the water.
  ctx.fillStyle = 'rgba(255, 217, 138, 0.25)';
  for (let i = 0; i < 8; i++) {
    const w = 60 + i * 22;
    const y = 410 + i * 14;
    const wob = Math.sin(world.time * 1.2 + i * 1.7) * 8;
    ctx.fillRect(sunX - w / 2 + wob, y, w, 4);
  }
}

function drawSea(ctx, world) {
  const g = ctx.createLinearGradient(0, 400, 0, 560);
  g.addColorStop(0, PALETTE.seaFar);
  g.addColorStop(1, PALETTE.seaNear);
  ctx.fillStyle = g;
  ctx.fillRect(0, 400, VIEW_W, 160);
  // Rolling wave lines.
  ctx.strokeStyle = 'rgba(207, 227, 234, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = 420 + row * 34;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + world.time * 1.1 + row * 2.1) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Foam flecks where the sea meets the island.
  ctx.fillStyle = PALETTE.foam;
  for (const f of world.foam) {
    const a = 0.25 + 0.25 * Math.sin(world.time * 1.6 + f.ph);
    ctx.globalAlpha = a;
    ctx.fillRect(f.x, f.y + Math.sin(world.time + f.ph) * 2, f.len, 3);
  }
  ctx.globalAlpha = 1;
}

function drawFerry(ctx, world) {
  // The night ferry waits out past the point — and turns in once lit.
  const approach = world.ferryApproach;
  const x = world.ferryX - approach * 260;
  const y = 280 + approach * 30;
  const scale = 1 - approach * 0.25;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#1d2733';
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.lineTo(44, 18);
  ctx.lineTo(-44, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e2d2';
  ctx.fillRect(-40, -26, 80, 26);
  ctx.fillStyle = '#31435c';
  ctx.fillRect(-14, -44, 28, 18);
  // Lit windows.
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 4; i++) ctx.fillRect(-34 + i * 18, -18, 10, 10);
  ctx.restore();
  // Its wake.
  ctx.strokeStyle = 'rgba(207, 227, 234, 0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 58 * scale, y + 20);
  ctx.lineTo(x - 110 * scale, y + 34);
  ctx.moveTo(x + 58 * scale, y + 20);
  ctx.lineTo(x + 110 * scale, y + 34);
  ctx.stroke();
}

function drawIsland(ctx, world) {
  // The island body: a broad grassy rock the characters walk on.
  ctx.fillStyle = PALETTE.island;
  ctx.beginPath();
  ctx.moveTo(0, 580);
  ctx.quadraticCurveTo(320, 540, 640, 556);
  ctx.quadraticCurveTo(960, 568, 1280, 548);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
  // Grassy top edge.
  ctx.fillStyle = PALETTE.grass;
  ctx.beginPath();
  ctx.moveTo(0, 580);
  ctx.quadraticCurveTo(320, 540, 640, 556);
  ctx.quadraticCurveTo(960, 568, 1280, 548);
  ctx.lineTo(1280, 566);
  ctx.quadraticCurveTo(960, 586, 640, 574);
  ctx.quadraticCurveTo(320, 558, 0, 598);
  ctx.closePath();
  ctx.fill();
  // Scattered rocks.
  ctx.fillStyle = PALETTE.rock;
  for (const r of world.rocks) ellipse(ctx, r.x, r.y, r.w / 2, r.h / 2);
  ctx.fillStyle = PALETTE.rockDark;
  for (const r of world.rocks) ellipse(ctx, r.x, r.y + 3, r.w / 3, r.h / 3);
  // The jetty planks reaching into the sea on the right.
  ctx.fillStyle = PALETTE.jetty;
  ctx.fillRect(1100, 566, 180, 14);
  ctx.fillStyle = PALETTE.woodDark;
  for (let i = 0; i < 5; i++) ctx.fillRect(1112 + i * 36, 566, 4, 14);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(1112, 580, 10, 26);
  ctx.fillRect(1262, 580, 10, 26);
}

// --- The lighthouse ------------------------------------------------------------

function drawLighthouse(ctx, world) {
  const x = 596;
  const baseY = 600;
  // Tower: warm white with two red bands.
  ctx.fillStyle = PALETTE.lighthouse;
  ctx.beginPath();
  ctx.moveTo(x - 46, baseY);
  ctx.lineTo(x - 30, 220);
  ctx.lineTo(x + 30, 220);
  ctx.lineTo(x + 46, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lighthouseBand;
  ctx.fillRect(x - 40, 470, 80, 34);
  ctx.fillRect(x - 34, 330, 68, 30);
  // The lamp room: glass that glows when lit.
  const lit = world.lit;
  ctx.fillStyle = PALETTE.roof;
  ctx.beginPath();
  ctx.moveTo(x - 40, 220);
  ctx.lineTo(x, 168);
  ctx.lineTo(x + 40, 220);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lit ? PALETTE.lampGlass : '#5a5148';
  ctx.fillRect(x - 28, 188, 56, 32);
  ctx.strokeStyle = PALETTE.roof;
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 28, 188, 56, 32);
  ctx.beginPath();
  ctx.moveTo(x, 188);
  ctx.lineTo(x, 220);
  ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(x, 204, 4, x, 204, 90);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.85)');
    glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 90, 114, 180, 180);
    // The sweeping beam.
    const ang = world.beamAngle;
    ctx.save();
    ctx.translate(x, 204);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 700, 0);
    beam.addColorStop(0, 'rgba(255, 233, 168, 0.5)');
    beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(700, -70);
    ctx.lineTo(700, 70);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // The lamp room door at the tower's foot.
  ctx.fillStyle = PALETTE.door;
  roundRect(ctx, x - 24, baseY - 74, 48, 74, 6);
  ctx.fill();
  if (world.doorOpen) {
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(x - 20, baseY - 70, 6, 66);
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(x - 18, baseY - 70, 36, 66);
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + 14, baseY - 38, 4, 0, Math.PI * 2);
  ctx.fill();
}

// --- Props ----------------------------------------------------------------------

function drawBarrel(ctx, world) {
  const x = 872;
  const y = 600;
  ctx.fillStyle = '#6b4a2a';
  roundRect(ctx, x - 26, y - 56, 52, 56, 8);
  ctx.fill();
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(x - 26, y - 40, 52, 6);
  ctx.fillRect(x - 26, y - 18, 52, 6);
  ctx.fillStyle = '#2f1f10';
  ctx.beginPath();
  ctx.ellipse(x, y - 56, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  if (world.oilIn || world.inventory.includes('oil')) {
    ctx.fillStyle = 'rgba(138, 106, 47, 0.9)';
    ctx.beginPath();
    ctx.ellipse(x, y - 56, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPool(ctx, world) {
  const x = 1030;
  const y = 610;
  ctx.fillStyle = '#2f6b7a';
  ctx.beginPath();
  ctx.ellipse(x, y, 52, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fc4d4';
  ctx.beginPath();
  ctx.ellipse(x, y, 44, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!world.poolFished) {
    // A silver flash: the stranded sardine.
    const flash = 0.5 + 0.5 * Math.sin(world.time * 3);
    ctx.fillStyle = `rgba(224, 232, 240, ${0.5 + flash * 0.5})`;
    ctx.beginPath();
    ctx.ellipse(x - 8, y - 2, 14, 4, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.rockDark;
  ellipse(ctx, x - 52, y - 4, 12, 7);
  ellipse(ctx, x + 54, y - 2, 10, 6);
}

function drawCrate(ctx, world) {
  const x = 190;
  const y = 600;
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x - 30, y - 40, 60, 40);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 30, y - 40, 60, 40);
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 40);
  ctx.lineTo(x + 30, y);
  ctx.moveTo(x + 30, y - 40);
  ctx.lineTo(x - 30, y);
  ctx.stroke();
  if (!world.crateLooted) {
    ctx.fillStyle = '#9fc4d4';
    ctx.beginPath();
    ctx.ellipse(x + 4, y - 44, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGull(ctx, world) {
  // Pip perches on the ledge rock; once the rope is tied he hops down to
  // trade at Mara's level.
  const onLedge = !world.ropeTied;
  const bob = Math.sin(world.time * 2.2) * 3;
  const x = onLedge ? 420 : 470;
  const y = (onLedge ? 545 : 588) + bob;
  ctx.fillStyle = PALETTE.rockDark;
  if (onLedge) ellipse(ctx, 420, 575, 48, 16);
  ctx.fillStyle = PALETTE.gull;
  ctx.beginPath();
  ctx.ellipse(x, y, 20, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 14, y - 12, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.gullBeak;
  ctx.beginPath();
  ctx.moveTo(x + 21, y - 14);
  ctx.lineTo(x + 32, y - 11);
  ctx.lineTo(x + 21, y - 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d2733';
  ctx.beginPath();
  ctx.arc(x + 16, y - 14, 2, 0, Math.PI * 2);
  ctx.fill();
  // The stolen striker glints in his beak.
  if (!world.strikerGot) {
    const glint = 0.6 + 0.4 * Math.sin(world.time * 4);
    ctx.fillStyle = `rgba(232, 226, 210, ${glint})`;
    ctx.fillRect(x + 24, y - 8, 12, 4);
  }
  // Folded wing.
  ctx.strokeStyle = '#c9c2b2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x - 2, y + 2, 12, 0.2, Math.PI - 0.4);
  ctx.stroke();
}

// --- People ---------------------------------------------------------------------

function drawMara(ctx, world) {
  const m = world.mara;
  const bob = m.walking ? Math.abs(Math.sin(world.time * 10)) * 3 : Math.sin(world.time * 1.5) * 1.5;
  const x = m.x;
  const y = m.y - bob;
  const legSwing = m.walking ? Math.sin(world.time * 10) * 7 : 0;
  // Legs.
  ctx.strokeStyle = '#3a2c22';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y - 26);
  ctx.lineTo(x - 4 + legSwing, y);
  ctx.moveTo(x, y - 26);
  ctx.lineTo(x + 4 - legSwing, y);
  ctx.stroke();
  // Coat.
  ctx.fillStyle = PALETTE.maraCoat;
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 26);
  ctx.quadraticCurveTo(x - 16, y - 52, x, y - 54);
  ctx.quadraticCurveTo(x + 16, y - 52, x + 13, y - 26);
  ctx.closePath();
  ctx.fill();
  // Belt and satchel.
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(x - 13, y - 34, 26, 4);
  ctx.fillStyle = '#7a5c3e';
  ctx.fillRect(x + (m.facing >= 0 ? 8 : -16), y - 40, 8, 12);
  // Head, hair, scarf.
  ctx.fillStyle = PALETTE.maraSkin;
  ctx.beginPath();
  ctx.arc(x, y - 62, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.maraHair;
  ctx.beginPath();
  ctx.arc(x, y - 65, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 11, y - 66, 5, 16);
  ctx.fillStyle = '#e8a13c';
  ctx.fillRect(x - 12, y - 54, 24, 5);
  // Facing eye.
  ctx.fillStyle = '#1d2733';
  ctx.beginPath();
  ctx.arc(x + m.facing * 4, y - 62, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawAnselm(ctx, world) {
  const x = 760;
  const y = GROUND_Y;
  const sway = Math.sin(world.time * 0.9) * 1.2;
  // Stick.
  ctx.strokeStyle = '#5e4630';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 20, y);
  ctx.lineTo(x + 22 + sway, y - 62);
  ctx.stroke();
  // Legs and long coat.
  ctx.fillStyle = PALETTE.anselmCoat;
  ctx.beginPath();
  ctx.moveTo(x - 14, y);
  ctx.lineTo(x - 17, y - 58);
  ctx.quadraticCurveTo(x, y - 62, x + 17, y - 58);
  ctx.lineTo(x + 14, y);
  ctx.closePath();
  ctx.fill();
  // Head and white beard.
  ctx.fillStyle = PALETTE.maraSkin;
  ctx.beginPath();
  ctx.arc(x, y - 68, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.anselmBeard;
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 62);
  ctx.quadraticCurveTo(x, y - 40, x + 9, y - 62);
  ctx.quadraticCurveTo(x, y - 56, x - 9, y - 62);
  ctx.fill();
  // Cap.
  ctx.fillStyle = '#31435c';
  ctx.beginPath();
  ctx.arc(x, y - 74, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 12, y - 76, 24, 4);
}

// --- Hotspot glow, HUD, dialogue, inventory --------------------------------------

function drawHotspotGlow(ctx, world) {
  for (const spot of HOTSPOTS) {
    const pos = spotPos(world, spot);
    const isHover = world.hover === spot.id;
    const pulse = 0.35 + 0.2 * Math.sin(world.time * 2 + spot.x);
    ctx.strokeStyle = isHover ? PALETTE.useGlow : `rgba(255, 217, 138, ${pulse})`;
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, spot.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    if (isHover) {
      ctx.fillStyle = PALETTE.useGlow;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y - spot.r - 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawHud(ctx, world) {
  // Title and objective.
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 20, 16, 460, 58, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('The Tide Lantern', 36, 42);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Objective: ' + stepText(world), 36, 62);
  // The log's last line, top right — the journal, not the dialogue.
  const last = world.log[world.log.length - 1] || '';
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, VIEW_W - 460, 16, 440, 58, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('JOURNAL', VIEW_W - 444, 32);
  ctx.font = 'italic 13px Georgia, serif';
  wrapText(ctx, last, VIEW_W - 444, 50, 408, 18);
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = String(text).split(' ');
  let line = '';
  let cy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = w;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function drawDialogue(ctx, world) {
  const x = 24;
  const y = VIEW_H - 176;
  const w = VIEW_W - 48;
  const h = 68;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.font = '16px Georgia, serif';
  const shown = world.dialogueFull.slice(0, Math.floor(world.dialogueShown));
  wrapText(ctx, shown, x + 18, y + 26, w - 36, 20);
  // Hover label floats above the dialogue bar.
  const label = hotspotLabel(world);
  if (label) {
    ctx.font = 'bold 14px Georgia, serif';
    const tw = ctx.measureText(label).width + 24;
    ctx.fillStyle = 'rgba(24, 20, 32, 0.92)';
    roundRect(ctx, x + 8, y - 34, tw, 26, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.hotspot;
    ctx.fillText(label, x + 20, y - 16);
  }
}

function drawInventory(ctx, world) {
  const { x, y, slot, gap, h } = STRIP;
  ctx.fillStyle = 'rgba(24, 20, 32, 0.55)';
  roundRect(ctx, x - 8, y - 8, slot * 6 + gap * 5 + 16, h + 16, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '12px Georgia, serif';
  ctx.fillText('INVENTORY', x + 2, y - 14);
  world.inventory.forEach((id, i) => {
    const sx = x + i * (slot + gap);
    const selected = world.selected === id;
    ctx.fillStyle = selected ? '#3a2f1e' : 'rgba(60, 52, 40, 0.9)';
    roundRect(ctx, sx, y, slot, h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.useGlow : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 2 : 1;
    ctx.stroke();
    drawItemIcon(ctx, id, sx + slot / 2, y + 26);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].label, sx + slot / 2, y + 56);
    ctx.textAlign = 'left';
    if (selected) {
      ctx.fillStyle = PALETTE.useGlow;
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText('selected — click a hotspot to use', sx + slot + 8, y + 40);
    }
  });
  // Empty slots read as slots, not as a broken strip.
  for (let i = world.inventory.length; i < 6; i++) {
    const sx = x + i * (slot + gap);
    ctx.strokeStyle = 'rgba(138, 122, 94, 0.4)';
    ctx.setLineDash([4, 4]);
    roundRect(ctx, sx, y, slot, h, 8);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'key') {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-6, 0, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(12, 0);
    ctx.moveTo(8, 0);
    ctx.lineTo(8, 5);
    ctx.moveTo(12, 0);
    ctx.lineTo(12, 5);
    ctx.stroke();
  } else if (id === 'rope') {
    ctx.strokeStyle = '#b08d57';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.stroke();
  } else if (id === 'flask') {
    ctx.strokeStyle = '#9fc4d4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -10);
    ctx.lineTo(-4, -4);
    ctx.lineTo(-8, 4);
    ctx.lineTo(-8, 10);
    ctx.lineTo(8, 10);
    ctx.lineTo(8, 4);
    ctx.lineTo(4, -4);
    ctx.lineTo(4, -10);
    ctx.closePath();
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#8a6a2f';
    ctx.beginPath();
    ctx.moveTo(-4, -10);
    ctx.lineTo(-4, -4);
    ctx.lineTo(-8, 4);
    ctx.lineTo(-8, 10);
    ctx.lineTo(8, 10);
    ctx.lineTo(8, 4);
    ctx.lineTo(4, -4);
    ctx.lineTo(4, -10);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'sardine') {
    ctx.fillStyle = '#c0c8d0';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(17, -5);
    ctx.lineTo(17, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d2733';
    ctx.beginPath();
    ctx.arc(-8, -1, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'striker') {
    ctx.fillStyle = '#e8e2d2';
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.lineTo(8, -8);
    ctx.lineTo(12, -4);
    ctx.lineTo(-4, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.lineTo(6, 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWinBanner(ctx, world) {
  if (!world.lit) return;
  ctx.fillStyle = 'rgba(24, 20, 32, 0.82)';
  roundRect(ctx, 340, 120, 600, 64, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hotspot;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.hotspot;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The light is lit!', 640, 148);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '16px Georgia, serif';
  ctx.fillText('The night ferry turns toward Gull Rock. Mara did it.', 640, 172);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
}

// --- The frame -------------------------------------------------------------------

export function render(ctx, world) {
  drawSky(ctx, world);
  drawSea(ctx, world);
  drawFerry(ctx, world);
  drawIsland(ctx, world);
  drawLighthouse(ctx, world);
  drawBarrel(ctx, world);
  drawPool(ctx, world);
  drawCrate(ctx, world);
  drawGull(ctx, world);
  drawAnselm(ctx, world);
  drawMara(ctx, world);
  drawHotspotGlow(ctx, world);
  drawHud(ctx, world);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
  drawWinBanner(ctx, world);
}
