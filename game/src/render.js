// render.js — everything the player sees, painted in code on one canvas.
// One job: draw the scene, Mira, the hotspots, the dialogue bar and the win
// screen. Every background has one clear focal point, and every character
// reads by silhouette: Mira's red hooded coat, Kiki's orange cat shape.

import {
  CANVAS_WIDTH, CANVAS_HEIGHT, SCENE_HEIGHT, DIALOGUE_TOP, DIALOGUE_HEIGHT,
  INVENTORY_TOP, GROUND_Y, SCENE_TITLES, WIN_TITLE, WIN_LINE,
} from './config.js';
import { sceneHotspots } from './world.js';
import { drawInventoryStrip, roundRect } from './inventory.js';

// Canvas-drawn buttons (their rects are shared with input.js).
export const MUTE_BUTTON = { x: 1150, y: 14, w: 52, h: 32 };
export const RESTART_BUTTON = { x: 1070, y: 14, w: 68, h: 32 };
export const WIN_RESTART_BUTTON = { x: 540, y: 470, w: 200, h: 56 };

// Draw the whole frame. `view` carries the transient view state:
// { time, showAllLabels, mouseX, mouseY }.
export function drawGame(ctx, state, view) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawScene(ctx, state, view.time);
  drawMira(ctx, state);
  drawHotspotMarkers(ctx, state, view);
  drawTitleBar(ctx, state);
  drawDialogueBar(ctx, state);
  drawInventoryStrip(ctx, state.inventory);
  if (state.won) drawWinScreen(ctx, state);
  drawCursorLabel(ctx, state, view);
}

// ---- scenes ---------------------------------------------------------------

function drawScene(ctx, state, t) {
  if (state.scene === 'cliff') drawCliffScene(ctx, state, t);
  else if (state.scene === 'stairs') drawStairsScene(ctx, state, t);
  else drawLampScene(ctx, state, t);
}

function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
}

function drawStars(ctx, count, seed) {
  ctx.save();
  let s = seed;
  const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < count; i++) {
    const x = rand() * CANVAS_WIDTH;
    const y = rand() * 220;
    const r = rand() * 1.8 + 0.5;
    ctx.fillStyle = `rgba(255, 244, 200, ${0.4 + rand() * 0.6})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMoon(ctx, x, y, r) {
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 196, 150, 0.7)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, Math.PI * 2);
  ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.14, 0, Math.PI * 2);
  ctx.fill();
}

function drawSea(ctx, t, horizonY) {
  const g = ctx.createLinearGradient(0, horizonY, 0, SCENE_HEIGHT);
  g.addColorStop(0, '#3a4a7a');
  g.addColorStop(1, '#1c2447');
  ctx.fillStyle = g;
  ctx.fillRect(0, horizonY, CANVAS_WIDTH, SCENE_HEIGHT - horizonY);
  ctx.strokeStyle = 'rgba(255, 220, 150, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = horizonY + 18 + row * 16;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_WIDTH; x += 16) {
      const wave = Math.sin((x + t * 40 + row * 90) / 90) * 4;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
}

// The lighthouse: the cliff scene's focal point, striped tower, glowing top.
function drawLighthouse(ctx, x, baseY, scale, lit) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  // light beam when lit
  if (lit) {
    const beam = ctx.createLinearGradient(0, -330, 420, -260);
    beam.addColorStop(0, 'rgba(255, 220, 120, 0.55)');
    beam.addColorStop(1, 'rgba(255, 220, 120, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -330);
    ctx.lineTo(430, -300);
    ctx.lineTo(430, -200);
    ctx.lineTo(0, -300);
    ctx.closePath();
    ctx.fill();
  }
  // tower: red and cream stripes
  ctx.fillStyle = '#8e2f26';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(-22, -300);
  ctx.lineTo(22, -300);
  ctx.lineTo(34, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.beginPath();
  ctx.moveTo(-31, -60);
  ctx.lineTo(-28, -120);
  ctx.lineTo(28, -120);
  ctx.lineTo(31, -60);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-27, -180);
  ctx.lineTo(-24, -240);
  ctx.lineTo(24, -240);
  ctx.lineTo(27, -180);
  ctx.closePath();
  ctx.fill();
  // gallery + lamp room
  ctx.fillStyle = '#2b2b3a';
  ctx.fillRect(-34, -330, 68, 34);
  ctx.fillStyle = lit ? '#ffe9a3' : '#3a3f52';
  ctx.fillRect(-24, -366, 48, 36);
  ctx.strokeStyle = '#1c1c28';
  ctx.lineWidth = 3;
  ctx.strokeRect(-24, -366, 48, 36);
  ctx.beginPath();
  ctx.moveTo(-30, -366);
  ctx.lineTo(0, -392);
  ctx.lineTo(30, -366);
  ctx.closePath();
  ctx.fillStyle = '#8e2f26';
  ctx.fill();
  // door at the tower's foot
  ctx.fillStyle = '#3a2416';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(-14, -52);
  ctx.quadraticCurveTo(0, -64, 14, -52);
  ctx.lineTo(14, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCliffScene(ctx, state, t) {
  skyGradient(ctx, [[0, '#1d2140'], [0.45, '#5b3a6e'], [0.75, '#c96f4a'], [1, '#e8a35c']]);
  drawStars(ctx, 70, 12345);
  drawMoon(ctx, 180, 90, 34);
  drawSea(ctx, t, 330);
  // distant headland
  ctx.fillStyle = '#2a2f55';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(120, 290, 260, 330);
  ctx.lineTo(0, 360);
  ctx.closePath();
  ctx.fill();
  // the lighthouse on its rock — the focal point
  ctx.fillStyle = '#232744';
  ctx.beginPath();
  ctx.moveTo(820, 600);
  ctx.quadraticCurveTo(880, 380, 955, 300);
  ctx.quadraticCurveTo(1030, 380, 1090, 600);
  ctx.closePath();
  ctx.fill();
  // warm light spilling from the lighthouse door, behind the tower
  const doorGlow = ctx.createRadialGradient(955, 300, 10, 955, 300, 200);
  doorGlow.addColorStop(0, 'rgba(255, 200, 110, 0.22)');
  doorGlow.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = doorGlow;
  ctx.fillRect(755, 100, 400, 400);
  drawLighthouse(ctx, 955, 340, 0.7, state.flags.lightLamp);
  // cliff path: warm earth, stones, grass tufts
  ctx.fillStyle = '#4a3626';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(320, 430, 640, 470);
  ctx.quadraticCurveTo(960, 510, 1280, 470);
  ctx.lineTo(1280, SCENE_HEIGHT);
  ctx.lineTo(0, SCENE_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d4630';
  ctx.beginPath();
  ctx.moveTo(0, 500);
  ctx.quadraticCurveTo(400, 470, 800, 505);
  ctx.quadraticCurveTo(1040, 525, 1280, 500);
  ctx.lineTo(1280, SCENE_HEIGHT);
  ctx.lineTo(0, SCENE_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(30, 20, 12, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const x = 40 + i * 90;
    const y = 540 + ((i * 37) % 40);
    ctx.beginPath();
    ctx.ellipse(x, y, 16 + (i % 3) * 6, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // weathered sign
  ctx.strokeStyle = '#2e1f12';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(185, 380);
  ctx.lineTo(185, 520);
  ctx.stroke();
  ctx.fillStyle = '#7a5c38';
  ctx.fillRect(120, 380, 130, 44);
  ctx.strokeStyle = '#4a3626';
  ctx.lineWidth = 2;
  ctx.strokeRect(120, 380, 130, 44);
  ctx.fillStyle = '#2e1f12';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('KEEPER’S', 185, 398);
  ctx.fillText('COTTAGE', 185, 416);
  // fish basket (with fish until taken)
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.moveTo(470, 470);
  ctx.lineTo(580, 470);
  ctx.lineTo(570, 525);
  ctx.lineTo(480, 525);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d4423';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(472 + i * 4, 482 + i * 12);
    ctx.lineTo(578 - i * 4, 482 + i * 12);
    ctx.stroke();
  }
  if (!state.flags.fishTaken) {
    ctx.fillStyle = '#b8cdd9';
    ctx.beginPath();
    ctx.ellipse(525, 462, 26, 10, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(548, 458);
    ctx.lineTo(562, 448);
    ctx.lineTo(562, 468);
    ctx.closePath();
    ctx.fill();
  }
  // old coat on its hook by the door
  ctx.strokeStyle = '#2e1f12';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1115, 300);
  ctx.lineTo(1115, 330);
  ctx.stroke();
  ctx.fillStyle = '#3f5a44';
  ctx.beginPath();
  ctx.moveTo(1060, 330);
  ctx.quadraticCurveTo(1115, 300, 1170, 330);
  ctx.lineTo(1160, 500);
  ctx.lineTo(1070, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c4030';
  ctx.fillRect(1098, 330, 34, 170);
  // Kiki the cat, sitting by the basket
  drawKiki(ctx, 365, 525, t, state.flags.feedKiki);
}

function drawKiki(ctx, x, y, t, fed) {
  ctx.save();
  ctx.translate(x, y);
  const tailSway = Math.sin(t * 1.4) * 6;
  // tail
  ctx.strokeStyle = '#e07b2e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(28, -8);
  ctx.quadraticCurveTo(52, -26, 46 + tailSway, -52);
  ctx.stroke();
  // body
  ctx.fillStyle = '#e07b2e';
  ctx.beginPath();
  ctx.ellipse(0, -22, 34, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  // head
  ctx.beginPath();
  ctx.arc(-4, -52, 22, 0, Math.PI * 2);
  ctx.fill();
  // ears
  ctx.beginPath();
  ctx.moveTo(-22, -66);
  ctx.lineTo(-16, -84);
  ctx.lineTo(-6, -68);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, -68);
  ctx.lineTo(12, -84);
  ctx.lineTo(20, -64);
  ctx.closePath();
  ctx.fill();
  // stripes
  ctx.strokeStyle = '#b45a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-24, -30);
  ctx.lineTo(-8, -30);
  ctx.moveTo(-22, -18);
  ctx.lineTo(-6, -18);
  ctx.stroke();
  // eyes: happy slits when fed, round when hungry
  ctx.fillStyle = '#1d2739';
  if (fed) {
    ctx.beginPath();
    ctx.moveTo(-14, -54);
    ctx.quadraticCurveTo(-11, -58, -8, -54);
    ctx.moveTo(-2, -54);
    ctx.quadraticCurveTo(1, -58, 4, -54);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-11, -54, 3, 0, Math.PI * 2);
    ctx.arc(1, -54, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // whiskers
  ctx.strokeStyle = 'rgba(255, 240, 210, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-24, -48);
  ctx.lineTo(-40, -52);
  ctx.moveTo(-24, -44);
  ctx.lineTo(-40, -42);
  ctx.stroke();
  ctx.restore();
}

function drawStairsScene(ctx, state, t) {
  // warm interior: plaster walls, wooden floor, lantern light
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wall.addColorStop(0, '#3a2c22');
  wall.addColorStop(1, '#241a12');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  // round window with moon and pale dawn
  ctx.fillStyle = '#0e1428';
  ctx.beginPath();
  ctx.arc(775, 215, 75, 0, Math.PI * 2);
  ctx.fill();
  drawMoon(ctx, 755, 195, 20);
  ctx.fillStyle = 'rgba(232, 163, 92, 0.5)';
  ctx.beginPath();
  ctx.arc(775, 215, 75, Math.PI * 0.15, Math.PI * 0.85);
  ctx.fill();
  ctx.strokeStyle = '#6b4a2a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(775, 215, 75, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(700, 215);
  ctx.lineTo(850, 215);
  ctx.moveTo(775, 140);
  ctx.lineTo(775, 290);
  ctx.stroke();
  // spiral stairs rising to the lamp room — the focal point
  ctx.strokeStyle = '#2e1f12';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(985, 515);
  ctx.lineTo(1175, 140);
  ctx.stroke();
  ctx.fillStyle = '#4a3220';
  for (let i = 0; i < 9; i++) {
    const y = 520 - i * 44;
    const w = 200 - i * 10;
    ctx.fillRect(980, y, w, 26);
    ctx.fillStyle = i % 2 === 0 ? '#5d4028' : '#4a3220';
  }
  ctx.strokeStyle = '#2e1f12';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(980, 520);
  ctx.lineTo(980, 130);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(980, 130);
  ctx.quadraticCurveTo(1060, 90, 1140, 130);
  ctx.stroke();
  // door back to the cliff
  ctx.fillStyle = '#3a2416';
  ctx.fillRect(60, 180, 120, 340);
  ctx.strokeStyle = '#241608';
  ctx.lineWidth = 4;
  ctx.strokeRect(60, 180, 120, 340);
  ctx.fillStyle = 'rgba(232, 163, 92, 0.25)';
  ctx.fillRect(72, 192, 96, 316);
  ctx.fillStyle = '#d4a017';
  ctx.beginPath();
  ctx.arc(164, 360, 7, 0, Math.PI * 2);
  ctx.fill();
  // dusty shelf with the oil can
  ctx.fillStyle = '#5d4028';
  ctx.fillRect(330, 320, 170, 14);
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(340, 334, 8, 40);
  ctx.fillRect(482, 334, 8, 40);
  if (!state.flags.oilTaken) {
    ctx.fillStyle = '#7d6608';
    ctx.beginPath();
    ctx.moveTo(380, 280);
    ctx.lineTo(380, 320);
    ctx.lineTo(420, 320);
    ctx.lineTo(420, 280);
    ctx.quadraticCurveTo(420, 268, 408, 268);
    ctx.lineTo(392, 268);
    ctx.quadraticCurveTo(380, 268, 380, 280);
    ctx.fill();
    ctx.strokeStyle = '#4a3c05';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(408, 268);
    ctx.lineTo(422, 256);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a7a5a';
  ctx.beginPath();
  ctx.arc(460, 300, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b5a3a';
  ctx.fillRect(446, 296, 28, 8);
  // rug and the loose floorboard
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 500, 190, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 500, 170, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = state.flags.findKey ? '#6b4a2a' : '#8a6a3a';
  ctx.fillRect(520, 470, 240, 55);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 2;
  ctx.strokeRect(520, 470, 240, 55);
  ctx.beginPath();
  ctx.moveTo(520, 497);
  ctx.lineTo(760, 497);
  ctx.stroke();
  if (state.flags.findKey) {
    ctx.fillStyle = '#14101d';
    ctx.fillRect(600, 470, 80, 55);
    ctx.fillStyle = '#d4a017';
    ctx.beginPath();
    ctx.arc(640, 505, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.flags.kikiHint) {
    // Kiki's hint made visible: the third board glows faintly
    ctx.fillStyle = 'rgba(255, 215, 106, 0.35)';
    ctx.fillRect(600, 470, 80, 55);
  }
  // lantern light pooling on the floor
  const light = ctx.createRadialGradient(640, 300, 20, 640, 300, 420);
  light.addColorStop(0, 'rgba(255, 200, 110, 0.16)');
  light.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
}

function drawLampScene(ctx, state, t) {
  // lamp room: glass all around, dawn breaking
  const dawn = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  dawn.addColorStop(0, '#2a2350');
  dawn.addColorStop(0.5, '#7a4a6e');
  dawn.addColorStop(1, '#e8a35c');
  ctx.fillStyle = dawn;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  drawStars(ctx, 40, 777);
  drawMoon(ctx, 1080, 80, 26);
  // sea far below through the glass
  ctx.fillStyle = '#2a3a6e';
  ctx.fillRect(0, 420, CANVAS_WIDTH, 180);
  ctx.strokeStyle = 'rgba(255, 220, 150, 0.3)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    const y = 440 + row * 22;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_WIDTH; x += 20) {
      const wave = Math.sin((x + t * 50 + row * 70) / 80) * 3;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  // window frames
  ctx.strokeStyle = '#1c1c28';
  ctx.lineWidth = 10;
  for (let x = 0; x <= CANVAS_WIDTH; x += 256) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 420);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.lineTo(CANVAS_WIDTH, 420);
  ctx.stroke();
  // floor
  ctx.fillStyle = '#3a2c22';
  ctx.fillRect(0, 520, CANVAS_WIDTH, 80);
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(0, 520, CANVAS_WIDTH, 8);
  // clockwork gears — the left focal point
  drawGears(ctx, 295, 410, t, state.flags.windClock);
  // the great lamp and its Fresnel lens — the centre focal point
  const lit = state.flags.lightLamp;
  if (lit) {
    const beam = ctx.createLinearGradient(640, 300, 1280, 180);
    beam.addColorStop(0, 'rgba(255, 230, 150, 0.6)');
    beam.addColorStop(1, 'rgba(255, 230, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(640, 250);
    ctx.lineTo(1280, 120);
    ctx.lineTo(1280, 330);
    ctx.lineTo(640, 330);
    ctx.closePath();
    ctx.fill();
    const beam2 = ctx.createLinearGradient(640, 300, 0, 420);
    beam2.addColorStop(0, 'rgba(255, 230, 150, 0.45)');
    beam2.addColorStop(1, 'rgba(255, 230, 150, 0)');
    ctx.fillStyle = beam2;
    ctx.beginPath();
    ctx.moveTo(640, 250);
    ctx.lineTo(0, 380);
    ctx.lineTo(0, 470);
    ctx.lineTo(640, 330);
    ctx.closePath();
    ctx.fill();
  }
  // lamp pedestal
  ctx.fillStyle = '#2b2b3a';
  ctx.fillRect(600, 420, 80, 100);
  ctx.fillRect(570, 510, 140, 14);
  // lamp glass
  ctx.fillStyle = lit ? '#ffe9a3' : 'rgba(120, 130, 160, 0.55)';
  ctx.beginPath();
  ctx.ellipse(640, 300, 78, 110, 0, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    ctx.fillStyle = '#fff6cf';
    ctx.beginPath();
    ctx.ellipse(640, 300, 44, 66, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fresnel lens rings around the lamp
  ctx.strokeStyle = lit ? 'rgba(255, 240, 180, 0.9)' : 'rgba(200, 210, 230, 0.5)';
  ctx.lineWidth = 4;
  for (const r of [92, 106, 120]) {
    ctx.beginPath();
    ctx.ellipse(640, 300, r, r * 1.35, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#1c1c28';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(640, 170);
  ctx.lineTo(640, 120);
  ctx.stroke();
  ctx.fillStyle = '#8e2f26';
  ctx.beginPath();
  ctx.moveTo(600, 120);
  ctx.lineTo(680, 120);
  ctx.lineTo(660, 88);
  ctx.lineTo(620, 88);
  ctx.closePath();
  ctx.fill();
  // stairs down, right
  ctx.fillStyle = '#4a3220';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(1060 + i * 6, 520 - i * 0, 150, 14);
  }
  ctx.fillStyle = '#5d4028';
  ctx.fillRect(1060, 470, 150, 50);
  ctx.strokeStyle = '#2e1f12';
  ctx.lineWidth = 4;
  ctx.strokeRect(1060, 470, 150, 50);
}

function drawGears(ctx, cx, cy, t, wound) {
  const speed = wound ? t * 1.2 : 0;
  drawGear(ctx, cx - 60, cy - 20, 52, speed);
  drawGear(ctx, cx + 45, cy + 10, 38, -speed * 1.4);
  drawGear(ctx, cx - 10, cy + 60, 30, speed * 1.8);
  // brass base and weights
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(cx - 130, cy + 95, 260, 16);
  ctx.strokeStyle = '#2e1f12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 60, cy + 30);
  ctx.lineTo(cx - 60, cy + 95);
  ctx.moveTo(cx + 45, cy + 45);
  ctx.lineTo(cx + 45, cy + 95);
  ctx.stroke();
  // the keyhole: the brass key's home
  ctx.fillStyle = '#1d2739';
  ctx.beginPath();
  ctx.arc(cx - 60, cy - 20, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d4a017';
  ctx.beginPath();
  ctx.arc(cx - 60, cy - 20, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawGear(ctx, x, y, r, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#b08d2e';
  ctx.strokeStyle = '#6b5310';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-5, -r - 10, 10, 14);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6b5310';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- Mira -----------------------------------------------------------------

function drawMira(ctx, state) {
  const mira = state.mira;
  const bob = mira.walking ? Math.abs(Math.sin(mira.stepPhase)) * 4 : Math.sin(state.time * 1.5) * 1.2;
  const legSwing = mira.walking ? Math.sin(mira.stepPhase) * 10 : 0;
  ctx.save();
  ctx.translate(mira.x, mira.y - bob);
  ctx.scale(mira.facing, 1);
  // shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, bob, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs
  ctx.strokeStyle = '#2b2b3a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // red hooded coat — Mira's silhouette
  ctx.fillStyle = '#b03030';
  ctx.beginPath();
  ctx.moveTo(-16, -30);
  ctx.quadraticCurveTo(-20, -72, 0, -76);
  ctx.quadraticCurveTo(20, -72, 16, -30);
  ctx.lineTo(12, -28);
  ctx.lineTo(-12, -28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8e2424';
  ctx.beginPath();
  ctx.moveTo(-16, -30);
  ctx.lineTo(16, -30);
  ctx.lineTo(14, -18);
  ctx.lineTo(-14, -18);
  ctx.closePath();
  ctx.fill();
  // hood + face
  ctx.fillStyle = '#b03030';
  ctx.beginPath();
  ctx.arc(0, -84, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(2, -83, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(0, -88, 10, Math.PI, Math.PI * 2);
  ctx.fill();
  // yellow scarf, fluttering
  ctx.strokeStyle = '#f5c542';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-6, -66);
  ctx.quadraticCurveTo(-20, -60, -30 - Math.sin(state.time * 3) * 4, -52);
  ctx.stroke();
  // lantern in hand
  ctx.strokeStyle = '#2b2b3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, -52);
  ctx.lineTo(24, -44);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(26, -38, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1d2739';
  ctx.strokeRect(20, -44, 12, 12);
  ctx.restore();
}

// ---- markers, bars, overlays ----------------------------------------------

function drawHotspotMarkers(ctx, state, view) {
  const spots = sceneHotspots(state.scene, state.flags);
  const now = view.time;
  spots.forEach((spot, index) => {
    const cx = spot.x + spot.w / 2;
    const top = spot.y - 14;
    const isHover = state.hoverId === spot.id;
    const isFocus = state.focusIndex === index;
    const showLabel = view.showAllLabels || isHover || isFocus;
    // pulsing sparkle marker above the hotspot
    const pulse = 0.6 + 0.35 * Math.sin(now * 3 + index * 1.7);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(cx, top, isHover || isFocus ? 7 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 215, 106, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, top, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    if (isFocus) {
      ctx.save();
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(spot.x, spot.y, spot.w, spot.h);
      ctx.restore();
    }
    if (showLabel) {
      const label = `${spot.verb}: ${spot.label}`;
      ctx.save();
      ctx.font = 'bold 15px Georgia, serif';
      const w = ctx.measureText(label).width + 22;
      const x = Math.max(8, Math.min(CANVAS_WIDTH - w - 8, cx - w / 2));
      const y = Math.max(56, top - 34);
      ctx.fillStyle = 'rgba(20, 16, 29, 0.92)';
      roundRect(ctx, x, y, w, 28, 8);
      ctx.fill();
      ctx.strokeStyle = isHover || isFocus ? '#ffd76a' : '#4a3f66';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#ffe9a3';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + w / 2, y + 15);
      ctx.restore();
    }
  });
}

function drawTitleBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 16, 29, 0.85)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 52);
  ctx.fillStyle = '#e8ddc0';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Mira and the Clockwork Lighthouse', 20, 27);
  ctx.fillStyle = '#c9a35c';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(SCENE_TITLES[state.scene], 470, 28);
  // puzzles solved
  const solved = ['feedKiki', 'findKey', 'windClock', 'oilLamp', 'lightLamp'].filter((id) => state.flags[id]).length;
  ctx.fillStyle = '#8f86a8';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Puzzles ${solved}/5`, 1040, 28);
  // restart + mute buttons
  drawButton(ctx, RESTART_BUTTON, 'Restart');
  drawButton(ctx, MUTE_BUTTON, state.audioMuted ? 'Muted' : 'Sound');
  ctx.restore();
}

function drawButton(ctx, rect, label) {
  ctx.fillStyle = '#241d33';
  ctx.strokeStyle = '#4a3f66';
  ctx.lineWidth = 2;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e8ddc0';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
}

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
  return lines.slice(0, 3);
}

function drawDialogueBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = '#1d1626';
  ctx.fillRect(0, DIALOGUE_TOP, CANVAS_WIDTH, DIALOGUE_HEIGHT);
  ctx.fillStyle = '#2c2340';
  ctx.fillRect(0, DIALOGUE_TOP, CANVAS_WIDTH, 3);
  const line = state.dialogue.current;
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(line.speaker, 28, DIALOGUE_TOP + 14);
  ctx.fillStyle = '#f0e8d2';
  ctx.font = '19px Georgia, serif';
  const lines = wrapText(ctx, line.text, CANVAS_WIDTH - 180);
  lines.forEach((text, i) => {
    ctx.fillText(text, 28, DIALOGUE_TOP + 38 + i * 24);
  });
  if (state.dialogue.queue.length > 0) {
    ctx.fillStyle = '#8f86a8';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', CANVAS_WIDTH - 28, DIALOGUE_TOP + DIALOGUE_HEIGHT - 22);
  }
  ctx.restore();
}

function drawWinScreen(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 8, 20, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  ctx.fillStyle = '#ffe9a3';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(WIN_TITLE, CANVAS_WIDTH / 2, 120);
  ctx.fillStyle = '#f0e8d2';
  ctx.font = '21px Georgia, serif';
  const lines = wrapText(ctx, WIN_LINE, 760);
  lines.forEach((text, i) => {
    ctx.fillText(text, CANVAS_WIDTH / 2, 210 + i * 30);
  });
  const minutes = Math.floor((state.winTimeMs ?? 0) / 60000);
  const seconds = Math.floor(((state.winTimeMs ?? 0) % 60000) / 1000);
  const solved = ['feedKiki', 'findKey', 'windClock', 'oilLamp', 'lightLamp'].filter((id) => state.flags[id]).length;
  ctx.fillStyle = '#c9a35c';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`Time: ${minutes}:${String(seconds).padStart(2, '0')}   •   Puzzles solved: ${solved}/5   •   Kiki is fed and happy`, CANVAS_WIDTH / 2, 330);
  ctx.fillStyle = '#8f86a8';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText('Mira kept the light — and the bay kept its ships.', CANVAS_WIDTH / 2, 380);
  // play again button
  ctx.fillStyle = '#b03030';
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  roundRect(ctx, WIN_RESTART_BUTTON.x, WIN_RESTART_BUTTON.y, WIN_RESTART_BUTTON.w, WIN_RESTART_BUTTON.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff2cf';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Play again', CANVAS_WIDTH / 2, WIN_RESTART_BUTTON.y + WIN_RESTART_BUTTON.h / 2 + 1);
  ctx.restore();
}

// The floating label that follows the cursor over a hotspot — the cursor
// that says what answers back.
function drawCursorLabel(ctx, state, view) {
  if (!state.hoverId || view.mouseX === null) return;
  const spots = sceneHotspots(state.scene, state.flags);
  const spot = spots.find((s) => s.id === state.hoverId);
  if (!spot) return;
  const label = `${spot.verb} — ${spot.label}`;
  ctx.save();
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(label).width + 20;
  const x = Math.max(8, Math.min(CANVAS_WIDTH - w - 8, view.mouseX + 18));
  const y = Math.max(56, view.mouseY - 14);
  ctx.fillStyle = 'rgba(20, 16, 29, 0.95)';
  roundRect(ctx, x, y, w, 26, 7);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a3';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 14);
  ctx.restore();
}
