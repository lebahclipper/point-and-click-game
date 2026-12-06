// Every pixel of the game, painted on one canvas. One job: draw the state.
// The scenes are drawn from shapes and gradients — no image files — with a clear
// focal point in each room: the fireplace in the cottage, the shed in the garden,
// the great lens in the lamp room. Nia reads by silhouette: a yellow raincoat.

import { BEST_KEY, DIALOGUE, FIELD, GROUND_Y, INVENTORY, PALETTE } from './config.js';
import { ITEMS, ROOMS } from './world.js';
import { currentDialogue, hasItem } from './state.js';

/** Rounded rectangle path, the workhorse of every panel and slot. */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Wrap dialogue text to the box width, returning its lines. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** A soft radial glow, for lamps, fire and the lit lens. */
function glow(ctx, x, y, radius, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, radius);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------------ */
/* Scenes                                                              */
/* ------------------------------------------------------------------ */

function drawCottage(ctx, state) {
  const t = state.elapsedMs / 1000;
  // Walls and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, 660);
  wall.addColorStop(0, PALETTE.cottageWall);
  wall.addColorStop(1, PALETTE.cottageWallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FIELD.width, 660);
  ctx.fillStyle = PALETTE.cottageFloor;
  ctx.fillRect(0, 640, FIELD.width, 66);
  ctx.fillStyle = PALETTE.cottageFloorDark;
  for (let x = 0; x < FIELD.width; x += 90) ctx.fillRect(x, 640, 3, 66);
  // Rug, the room's warm centre.
  ctx.fillStyle = '#8a3b2e';
  ctx.beginPath();
  ctx.ellipse(640, 668, 260, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a34a38';
  ctx.beginPath();
  ctx.ellipse(640, 668, 200, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  // Fireplace, cold, on the left wall.
  ctx.fillStyle = '#4a4038';
  ctx.fillRect(88, 400, 150, 240);
  ctx.fillStyle = '#2e2620';
  ctx.fillRect(108, 470, 110, 170);
  ctx.fillStyle = '#6b5a48';
  ctx.fillRect(78, 384, 170, 22);
  ctx.fillStyle = '#7a6a58';
  ctx.fillRect(96, 420, 134, 10);
  // Portrait of the old keeper.
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(580, 150, 120, 150);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(588, 158, 104, 134);
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.arc(640, 218, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.arc(640, 214, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(606, 246, 68, 40);
  // Storm window.
  ctx.fillStyle = '#1d2436';
  ctx.fillRect(1072, 150, 130, 150);
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(1080, 158, 114, 134);
  ctx.fillStyle = '#8fa3c8';
  ctx.beginPath();
  ctx.ellipse(1137, 205, 42, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180,200,230,0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const rx = 1086 + i * 22;
    const ry = 165 + ((t * 90 + i * 37) % 120);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 14);
    ctx.stroke();
  }
  // Table with the teapot.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(240, 520, 160, 12);
  ctx.fillRect(252, 532, 12, 108);
  ctx.fillRect(376, 532, 12, 108);
  ctx.fillStyle = '#b8c4d4';
  ctx.beginPath();
  ctx.ellipse(317, 505, 34, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8fa3c8';
  ctx.fillRect(306, 470, 22, 16);
  ctx.beginPath();
  ctx.arc(352, 500, 12, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = '#8fa3c8';
  ctx.lineWidth = 6;
  ctx.stroke();
  // Desk with the drawer, on the right.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(900, 500, 250, 16);
  ctx.fillRect(912, 516, 14, 124);
  ctx.fillRect(1124, 516, 14, 124);
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(918, 408, 210, 92);
  ctx.fillStyle = state.flags.drawerOpen ? '#2e2013' : '#6b4a30';
  ctx.fillRect(928, 418, 190, 72);
  if (state.flags.drawerOpen) {
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.arc(963, 455, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d8d8d8';
    ctx.fillRect(1050, 448, 26, 14);
  }
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath();
  ctx.arc(1023, 454, 7, 0, Math.PI * 2);
  ctx.fill();
  // Doors: garden on the left, lamp stairs on the right.
  drawDoor(ctx, 52, 360, 104, 280, '#5a4028');
  drawDoor(ctx, 1124, 360, 104, 280, '#5a4028');
  // Hanging lamp, warm and still.
  ctx.strokeStyle = '#2e2013';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 96);
  ctx.stroke();
  glow(ctx, 640, 118, 90, '#e8a34c', 0.25);
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath();
  ctx.ellipse(640, 118, 22, 30, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawDoor(ctx, x, y, w, h, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath();
  ctx.arc(x + w - 20, y + h / 2, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawGarden(ctx, state) {
  const t = state.elapsedMs / 1000;
  // Dusk sky and distant sea.
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, PALETTE.gardenSky);
  sky.addColorStop(1, PALETTE.gardenSkyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, 420);
  ctx.fillStyle = '#1d2436';
  ctx.fillRect(0, 400, FIELD.width, 20);
  ctx.fillStyle = '#27324a';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(120 + i * 200, 408, 90, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rain, falling in seeded lanes: each drop's lane comes from its index alone,
  // so the same moment always paints the same rain.
  ctx.strokeStyle = 'rgba(180,200,230,0.45)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 40; i++) {
    const rx = (i * 173 + 41) % 1280;
    const ry = ((t * 260 + i * 97) % 640);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 16);
    ctx.stroke();
  }
  // Grass and path.
  ctx.fillStyle = PALETTE.gardenGrass;
  ctx.fillRect(0, 420, FIELD.width, 220);
  ctx.fillStyle = PALETTE.gardenGrassDark;
  for (let i = 0; i < 24; i++) {
    const gx = (i * 211 + 37) % 1280;
    ctx.beginPath();
    ctx.moveTo(gx, 640);
    ctx.lineTo(gx + 6, 616);
    ctx.lineTo(gx + 12, 640);
    ctx.fill();
  }
  ctx.fillStyle = '#8a7a5c';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(640, 470 + i * 42, 130 - i * 8, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The shed, the garden's focal point.
  ctx.fillStyle = PALETTE.shedWood;
  ctx.fillRect(500, 300, 280, 340);
  ctx.fillStyle = PALETTE.shedWoodDark;
  for (let x = 510; x < 780; x += 34) ctx.fillRect(x, 300, 4, 340);
  ctx.fillStyle = '#3d2c1c';
  ctx.beginPath();
  ctx.moveTo(480, 300);
  ctx.lineTo(640, 218);
  ctx.lineTo(800, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state.flags.shedOpen ? '#1d1409' : '#4a3220';
  ctx.fillRect(560, 380, 160, 260);
  if (state.flags.shedOpen) {
    // Open: the dark inside, an empty shelf where the crank and cloth hung,
    // two bare pegs, and the door swung out against the shed's right wall.
    ctx.fillStyle = '#8a5a2e';
    ctx.fillRect(576, 520, 128, 10);
    ctx.fillStyle = '#c9a35c';
    ctx.beginPath();
    ctx.arc(600, 470, 5, 0, Math.PI * 2);
    ctx.arc(700, 470, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(782, 380, 24, 260);
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.arc(794, 510, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Closed door: a dark panel with a knob and a small window.
    ctx.fillStyle = '#cfe8ef';
    ctx.fillRect(668, 452, 34, 26);
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.arc(700, 510, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Flowerpot, rain barrel, garden lantern.
  ctx.fillStyle = '#a34a38';
  ctx.beginPath();
  ctx.moveTo(170, 560);
  ctx.lineTo(260, 560);
  ctx.lineTo(248, 636);
  ctx.lineTo(182, 636);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4caf6d';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(180 + i * 18, 552 - (i % 2) * 8, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(1070, 500, 120, 136);
  ctx.fillStyle = '#6e5638';
  ctx.fillRect(1070, 520, 120, 8);
  ctx.fillRect(1070, 580, 120, 8);
  ctx.fillStyle = '#2e3a4a';
  ctx.beginPath();
  ctx.ellipse(1130, 502, 58, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2620';
  ctx.fillRect(882, 380, 10, 220);
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath();
  ctx.ellipse(887, 372, 26, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  glow(ctx, 887, 372, 70, '#e8a34c', 0.18);
  drawDoor(ctx, 52, 360, 104, 280, '#5a4028');
}

function drawLampRoom(ctx, state) {
  const t = state.elapsedMs / 1000;
  const lit = state.flags.lampLit;
  // Round room walls.
  const wall = ctx.createLinearGradient(0, 0, 0, 660);
  wall.addColorStop(0, PALETTE.lampWall);
  wall.addColorStop(1, PALETTE.lampWallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FIELD.width, 660);
  ctx.fillStyle = '#23262f';
  ctx.fillRect(0, 640, FIELD.width, 66);
  ctx.strokeStyle = '#4a4f5e';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 160, 0);
    ctx.lineTo(i * 160, 640);
    ctx.stroke();
  }
  // The great lens, the room's heart.
  const cx = 640;
  const cy = 300;
  ctx.fillStyle = '#5a6274';
  ctx.beginPath();
  ctx.arc(cx, cy, 148, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = state.flags.lensClean ? PALETTE.lampGlass : '#7d8894';
  ctx.beginPath();
  ctx.arc(cx, cy, 128, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = state.flags.lensClean ? '#eef6f8' : '#5a6274';
  ctx.lineWidth = 5;
  for (let r = 40; r <= 128; r += 44) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#3a3f4d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 128, cy);
  ctx.lineTo(cx + 128, cy);
  ctx.moveTo(cx, cy - 128);
  ctx.lineTo(cx, cy + 128);
  ctx.stroke();
  // Lamp base and wick.
  ctx.fillStyle = '#6e7688';
  ctx.fillRect(600, 448, 80, 30);
  ctx.fillStyle = lit ? '#ffe9a8' : '#3a3f4d';
  ctx.beginPath();
  ctx.ellipse(640, 452, 12, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  if (lit) glow(ctx, 640, 440, 130, '#ffe9a8', 0.8);
  // Rotating beam when lit.
  if (lit) {
    const angle = (t * 0.5) % (Math.PI * 2);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 700, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.85)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(700, -90);
    ctx.lineTo(700, 90);
    ctx.lineTo(0, 18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Oil reservoir, crank socket, sea window.
  ctx.fillStyle = '#5a6274';
  ctx.fillRect(210, 500, 140, 116);
  ctx.fillStyle = state.flags.oilFilled ? '#3a2c14' : '#2c303c';
  ctx.fillRect(222, 512, 116, 60);
  ctx.fillStyle = '#8f9bb0';
  ctx.fillRect(240, 578, 80, 12);
  ctx.fillStyle = '#8f9bb0';
  ctx.beginPath();
  ctx.arc(1010, 528, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c303c';
  ctx.beginPath();
  ctx.arc(1010, 528, 30, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.crankFixed) {
    ctx.strokeStyle = '#c8ccd4';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(1010, 528);
    ctx.lineTo(1010, 462);
    ctx.lineTo(1052, 462);
    ctx.stroke();
  }
  ctx.fillStyle = '#1d2436';
  ctx.fillRect(1078, 140, 140, 160);
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(1086, 148, 124, 144);
  ctx.fillStyle = '#8fa3c8';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(1120 + i * 36, 240 + Math.sin(t * 1.4 + i) * 6, 30, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawDoor(ctx, 52, 360, 104, 280, '#5a4028');
}

/* ------------------------------------------------------------------ */
/* People                                                              */
/* ------------------------------------------------------------------ */

/** Nia, the keeper: a yellow raincoat that reads by silhouette, even small. */
function drawNia(ctx, state) {
  const p = state.player;
  const bob = p.walking ? Math.abs(Math.sin(p.bob * 10)) * 4 : 0;
  const x = p.x;
  const y = GROUND_Y - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(p.facing, 1);
  // Boots.
  ctx.fillStyle = PALETTE.keeperBoots;
  ctx.fillRect(-14, -16, 12, 16);
  ctx.fillRect(2, -16, 12, 16);
  // Coat: a trapezoid that flares at the hem.
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(-12, -58);
  ctx.lineTo(12, -58);
  ctx.lineTo(20, -14);
  ctx.lineTo(-20, -14);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = PALETTE.keeperHood;
  ctx.beginPath();
  ctx.arc(0, -66, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.keeperSkin;
  ctx.beginPath();
  ctx.arc(4, -64, 10, 0, Math.PI * 2);
  ctx.fill();
  // An arm, reaching a little forward.
  ctx.strokeStyle = PALETTE.keeperCoat;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(8, -50);
  ctx.lineTo(20, -34);
  ctx.stroke();
  ctx.restore();
}

/** Pip the parrot, on his perch in the cottage, watching everything. */
function drawPip(ctx, state) {
  if (state.scene !== 'cottage') return;
  const t = state.elapsedMs / 1000;
  const hop = Math.sin(t * 2.2) * 2;
  // Perch.
  ctx.strokeStyle = '#5a4028';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(150, 330);
  ctx.lineTo(260, 330);
  ctx.stroke();
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(196, 330, 8, 60);
  // Body and wing.
  ctx.fillStyle = PALETTE.parrotGreen;
  ctx.beginPath();
  ctx.ellipse(205, 306 + hop, 22, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.parrotRed;
  ctx.beginPath();
  ctx.ellipse(196, 308 + hop, 12, 18, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Head, beak, eye.
  ctx.fillStyle = PALETTE.parrotGreen;
  ctx.beginPath();
  ctx.arc(222, 282 + hop, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.parrotBeak;
  ctx.beginPath();
  ctx.moveTo(232, 278 + hop);
  ctx.lineTo(244, 284 + hop);
  ctx.lineTo(232, 290 + hop);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(226, 278 + hop, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

/* ------------------------------------------------------------------ */
/* Hotspots, inventory, dialogue                                       */
/* ------------------------------------------------------------------ */

/** The gold shimmer that marks what can be used, and the hover outline. */
function drawHotspotMarks(ctx, state) {
  const room = ROOMS[state.scene];
  const t = state.elapsedMs / 1000;
  for (const spot of room.hotspots) {
    if (spot.kind === 'exit') continue;
    const pulse = 0.55 + Math.sin(t * 2.4 + spot.x) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(spot.x + spot.w / 2, spot.y + 4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (state.hover) {
    const s = state.hover;
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 6]);
    roundRect(ctx, s.x - 4, s.y - 4, s.w + 8, s.h + 8, 10);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

/** One inventory slot's picture, drawn from the item id alone. */
export function drawItemIcon(ctx, itemId, x, y, size) {
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  switch (itemId) {
    case 'key':
      ctx.strokeStyle = '#d8a93c';
      ctx.lineWidth = s * 0.09;
      ctx.beginPath();
      ctx.arc(s * 0.28, s * 0.5, s * 0.18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.44, s * 0.5);
      ctx.lineTo(s * 0.86, s * 0.5);
      ctx.moveTo(s * 0.72, s * 0.5);
      ctx.lineTo(s * 0.72, s * 0.68);
      ctx.moveTo(s * 0.84, s * 0.5);
      ctx.lineTo(s * 0.84, s * 0.64);
      ctx.stroke();
      break;
    case 'oil':
      ctx.fillStyle = '#8f9bb0';
      roundRect(ctx, s * 0.18, s * 0.38, s * 0.5, s * 0.42, s * 0.08);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.62, s * 0.44);
      ctx.lineTo(s * 0.88, s * 0.22);
      ctx.lineTo(s * 0.88, s * 0.34);
      ctx.lineTo(s * 0.68, s * 0.56);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a2c14';
      ctx.fillRect(s * 0.3, s * 0.3, s * 0.14, s * 0.1);
      break;
    case 'matches':
      ctx.fillStyle = '#a34a38';
      ctx.fillRect(s * 0.16, s * 0.4, s * 0.6, s * 0.3);
      ctx.fillStyle = '#f4efe4';
      ctx.fillRect(s * 0.16, s * 0.4, s * 0.6, s * 0.1);
      ctx.strokeStyle = '#e8dcc0';
      ctx.lineWidth = s * 0.05;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(s * (0.3 + i * 0.16), s * 0.4);
        ctx.lineTo(s * (0.34 + i * 0.16), s * 0.2);
        ctx.stroke();
      }
      ctx.fillStyle = '#e5534b';
      ctx.beginPath();
      ctx.arc(s * 0.34, s * 0.18, s * 0.05, 0, Math.PI * 2);
      ctx.arc(s * 0.5, s * 0.18, s * 0.05, 0, Math.PI * 2);
      ctx.arc(s * 0.66, s * 0.18, s * 0.05, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'crank':
      ctx.strokeStyle = '#c8ccd4';
      ctx.lineWidth = s * 0.1;
      ctx.beginPath();
      ctx.arc(s * 0.32, s * 0.5, s * 0.16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.32, s * 0.5);
      ctx.lineTo(s * 0.32, s * 0.22);
      ctx.lineTo(s * 0.72, s * 0.22);
      ctx.stroke();
      ctx.fillStyle = '#8a5a2e';
      roundRect(ctx, s * 0.66, s * 0.14, s * 0.16, s * 0.3, s * 0.05);
      ctx.fill();
      break;
    case 'cloth':
      ctx.fillStyle = '#cfe8ef';
      roundRect(ctx, s * 0.16, s * 0.3, s * 0.68, s * 0.4, s * 0.08);
      ctx.fill();
      ctx.strokeStyle = '#8fb8c4';
      ctx.lineWidth = s * 0.04;
      ctx.beginPath();
      ctx.moveTo(s * 0.16, s * 0.5);
      ctx.lineTo(s * 0.84, s * 0.5);
      ctx.moveTo(s * 0.5, s * 0.3);
      ctx.lineTo(s * 0.5, s * 0.7);
      ctx.stroke();
      break;
    default:
      break;
  }
  ctx.restore();
}

/** The inventory strip: every pocket, the selected one lit gold. */
function drawInventory(ctx, state) {
  const inv = INVENTORY;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, inv.y - 6, FIELD.width, inv.height + 12);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, inv.y - 6, FIELD.width, 3);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '600 15px ' + 'system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('POCKETS', 24, inv.y + inv.height + 2);
  // The hint sits right of the pockets, centred on the slots, clear of them.
  ctx.fillText('Click an object, then click where to use it.', 700, inv.y + inv.height / 2);
  for (let i = 0; i < inv.slots; i++) {
    const x = 150 + i * (inv.slot + inv.gap);
    const y = inv.y;
    ctx.fillStyle = '#2c303c';
    roundRect(ctx, x, y, inv.slot, inv.slot, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    const itemId = state.inventory[i];
    if (itemId) {
      drawItemIcon(ctx, itemId, x + 12, y + 8, inv.slot - 24);
      ctx.fillStyle = PALETTE.text;
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].name.toUpperCase(), x + inv.slot / 2, y + inv.slot - 8);
      if (state.selected === itemId) {
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 3;
        roundRect(ctx, x - 2, y - 2, inv.slot + 4, inv.slot + 4, 12);
        ctx.stroke();
      }
    }
  }
  ctx.textAlign = 'left';
}

/** The dialogue box: speaker, wrapped lines, and a "more" chevron. */
function drawDialogue(ctx, state) {
  const line = currentDialogue(state);
  if (!line) return;
  const box = DIALOGUE;
  ctx.fillStyle = 'rgba(16,18,24,0.92)';
  roundRect(ctx, box.x, box.y, box.width, box.height, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = line.speaker === 'Pip' ? PALETTE.parrotGreen : PALETTE.gold;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(line.speaker.toUpperCase(), box.x + 24, box.y + 16);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '19px system-ui, sans-serif';
  const lines = wrapText(ctx, line.text, box.width - 48);
  lines.forEach((text, i) => ctx.fillText(text, box.x + 24, box.y + 46 + i * 26));
  if (state.dialogue.length > 1) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = '700 16px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('▼ more', box.x + box.width - 20, box.y + box.height - 26);
  } else {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue', box.x + box.width - 20, box.y + box.height - 26);
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

/** The top bar: room name, elapsed time, mute button. */
function drawTopBar(ctx, state) {
  const room = ROOMS[state.scene];
  ctx.fillStyle = 'rgba(16,18,24,0.72)';
  ctx.fillRect(0, 0, FIELD.width, 40);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(room.name, 20, 21);
  const total = Math.floor(state.elapsedMs / 1000);
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  ctx.textAlign = 'center';
  ctx.fillText(`⏱ ${mm}:${ss}    ◆  ${state.puzzlesSolved}/${state.totalPuzzles} puzzles`, 640, 21);
  ctx.textAlign = 'right';
  ctx.fillText(state.muted ? '🔇 sound off (M)' : '🔊 sound on (M)', 1260, 21);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

/** The label that follows the cursor over a hotspot. */
function drawCursorLabel(ctx, state) {
  if (!state.hover || currentDialogue(state)) return;
  const label = state.hover.label;
  ctx.font = '600 15px system-ui, sans-serif';
  const w = ctx.measureText(label).width + 20;
  const x = Math.min(state.mouse.x + 16, FIELD.width - w - 8);
  const y = Math.max(state.mouse.y - 34, 8);
  ctx.fillStyle = 'rgba(16,18,24,0.9)';
  roundRect(ctx, x, y, w, 26, 7);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 10, y + 14);
  ctx.textBaseline = 'alphabetic';
}

/* ------------------------------------------------------------------ */
/* Title and win screens                                               */
/* ------------------------------------------------------------------ */

function drawTitle(ctx, state) {
  // Dusk sea, lighthouse silhouette, and the cottage roofline.
  const sky = ctx.createLinearGradient(0, 0, 0, 520);
  sky.addColorStop(0, '#1d2436');
  sky.addColorStop(0.6, '#4a3f5e');
  sky.addColorStop(1, '#c96a3a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, 520);
  // The low sun, off to the right so it never sits behind the subtitle.
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath();
  ctx.arc(1090, 330, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#23262f';
  ctx.fillRect(0, 520, FIELD.width, 280);
  ctx.fillStyle = '#2c3550';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(200 + i * 220, 540 + (i % 2) * 8, 120, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The lighthouse, dark against the sunset.
  ctx.fillStyle = '#14161d';
  ctx.beginPath();
  ctx.moveTo(300, 520);
  ctx.lineTo(322, 180);
  ctx.lineTo(358, 180);
  ctx.lineTo(380, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d2436';
  ctx.fillRect(312, 140, 56, 44);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(340, 162, 14, 0, Math.PI * 2);
  ctx.fill();
  const beam = ctx.createLinearGradient(354, 162, 900, 100);
  beam.addColorStop(0, 'rgba(255,233,168,0.7)');
  beam.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(354, 150);
  ctx.lineTo(900, 60);
  ctx.lineTo(900, 200);
  ctx.lineTo(354, 174);
  ctx.closePath();
  ctx.fill();
  // Title and how to play.
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '700 64px Georgia, serif';
  ctx.fillText('The Last Light', 640, 300);
  ctx.fillText('of Gull Rock', 640, 372);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('A point-and-click tale: light the lighthouse before the storm.', 640, 430);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Click to walk. Click objects to look, take and use them.', 640, 560);
  ctx.fillText('Click an item in your pockets, then click where to use it.', 640, 590);
  const pulse = 0.75 + Math.sin(state.elapsedMs / 450) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.fillText('— Click anywhere to begin —', 640, 680);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawWin(ctx, state) {
  // Night sea, the beam sweeping, the little boat safe.
  ctx.fillStyle = '#101623';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#1d2436';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(200 + i * 220, 600 + (i % 2) * 10, 130, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const t = state.elapsedMs / 1000;
  const angle = (t * 0.5) % (Math.PI * 2);
  ctx.save();
  ctx.translate(340, 300);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 800, 0);
  beam.addColorStop(0, 'rgba(255,233,168,0.9)');
  beam.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(800, -80);
  ctx.lineTo(800, 80);
  ctx.lineTo(0, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#14161d';
  ctx.beginPath();
  ctx.moveTo(300, 640);
  ctx.lineTo(322, 300);
  ctx.lineTo(358, 300);
  ctx.lineTo(380, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(340, 288, 18, 0, Math.PI * 2);
  ctx.fill();
  // The fishing boat, home at last.
  ctx.fillStyle = '#6b4a35';
  ctx.beginPath();
  ctx.moveTo(860, 600);
  ctx.lineTo(1010, 600);
  ctx.lineTo(980, 640);
  ctx.lineTo(890, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.moveTo(935, 600);
  ctx.lineTo(935, 540);
  ctx.lineTo(990, 600);
  ctx.closePath();
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '700 58px Georgia, serif';
  ctx.fillText('THE LIGHT IS LIT!', 640, 150);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('The beam sweeps the bay — and the fishing boat finds its way home.', 640, 200);
  const total = Math.floor(state.winAt / 1000);
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.fillText(`Solved in ${mm}:${ss}  •  ${state.puzzlesSolved}/${state.totalPuzzles} puzzles`, 640, 250);
  const best = Number(window.localStorage.getItem(BEST_KEY) || 0);
  if (best > 0) {
    const bTotal = Math.floor(best / 1000);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(
      `Best time: ${String(Math.floor(bTotal / 60)).padStart(2, '0')}:${String(bTotal % 60).padStart(2, '0')}`,
      640,
      284,
    );
  }
  const pulse = 0.75 + Math.sin(state.elapsedMs / 450) * 0.25;
  ctx.globalAlpha = pulse;
  // A dark pill behind the line: the beam sweeps the whole lower half, so the
  // words stay readable wherever it happens to point.
  const again = '— Click anywhere to play again —';
  ctx.font = '700 24px system-ui, sans-serif';
  const againW = ctx.measureText(again).width;
  ctx.fillStyle = 'rgba(10, 14, 24, 0.8)';
  roundRect(ctx, 640 - againW / 2 - 18, 739, againW + 36, 40, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText(again, 640, 765);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

/* ------------------------------------------------------------------ */
/* The one entry point                                                 */
/* ------------------------------------------------------------------ */

/** Paint the whole game for this frame. */
export function draw(ctx, state) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  if (state.screen === 'title') {
    drawTitle(ctx, state);
    return;
  }
  if (state.screen === 'win') {
    drawWin(ctx, state);
    return;
  }
  if (state.scene === 'cottage') drawCottage(ctx, state);
  else if (state.scene === 'garden') drawGarden(ctx, state);
  else drawLampRoom(ctx, state);
  drawHotspotMarks(ctx, state);
  drawPip(ctx, state);
  drawNia(ctx, state);
  drawTopBar(ctx, state);
  drawInventory(ctx, state);
  drawDialogue(ctx, state);
  drawCursorLabel(ctx, state);
}
