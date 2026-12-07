// The Last Light — the painted lamp room, drawn fresh every frame on one
// canvas: wall and floor, two round windows on a storm sea, the great lamp,
// Bram the keeper, desk, coat and supply cabinet. Cold and dark while the
// lamp is out; warm gold once she burns.

import { drawRain, drawSea, drawShip } from './effects.js';
import { HOTSPOTS } from './hotspots.js';

/** Brass frame colour ramp used across the room. */
const BRASS = '#c9a44a';
const BRASS_DARK = '#8a6f2e';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** One round window: sea, rain, ship, brass ring and mullions. */
function drawWindow(ctx, cx, cy, r, t, state, isRight) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  drawSea(ctx, cx, cy, r, t, state.lit);
  if (isRight) {
    // The Meridian, closing on the rocks — or turning away, safe, once lit.
    const approach = state.shipSafe ? 1 - state.ship * 0.4 : state.ship;
    const sx = cx - 62 + approach * 96;
    const sy = cy + r * 0.42 + Math.sin(t * 1.8) * 2.5;
    ctx.save();
    if (state.shipSafe) { ctx.translate(sx, sy); ctx.rotate(-0.12); ctx.translate(-sx, -sy); }
    drawShip(ctx, sx, sy, 1.0, state.lit);
    ctx.restore();
  } else {
    // Open sea and a gull, far out past the left glass.
    ctx.strokeStyle = 'rgba(200, 220, 240, 0.7)';
    ctx.lineWidth = 1.6;
    const gx = cx - 30 + Math.sin(t * 0.35) * 14;
    const gy = cy - r * 0.45 + Math.cos(t * 0.5) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 9, gy);
    ctx.quadraticCurveTo(gx - 3, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx + 3, gy - 6, gx + 9, gy);
    ctx.stroke();
  }
  drawRain(ctx, cx, cy, r, t, 26);
  // faint glass sheen
  const sheen = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  sheen.addColorStop(0, 'rgba(255,255,255,0.10)');
  sheen.addColorStop(0.4, 'rgba(255,255,255,0.0)');
  sheen.addColorStop(1, 'rgba(255,255,255,0.05)');
  ctx.fillStyle = sheen;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();

  // brass ring and cross mullions
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = BRASS_DARK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r);
  ctx.stroke();
  // rivets
  ctx.fillStyle = '#e8c96a';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1), 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDesk(ctx, t, state) {
  // wooden desk
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(108, 382, 276, 14);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(122, 396, 12, 66);
  ctx.fillRect(358, 396, 12, 66);
  ctx.fillStyle = '#6b4527';
  ctx.fillRect(108, 382, 276, 4);
  // candle, burning low, flame flickering
  const flick = Math.sin(t * 11) * 1.5 + Math.sin(t * 23) * 0.8;
  const glow = ctx.createRadialGradient(152, 348, 2, 152, 348, 46);
  glow.addColorStop(0, 'rgba(255, 190, 90, 0.5)');
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(100, 300, 104, 96);
  ctx.fillStyle = '#efe3c0';
  ctx.fillRect(148, 352, 9, 32);
  ctx.fillStyle = '#ffb52e';
  ctx.beginPath();
  ctx.moveTo(152.5, 336 + flick * 0.4);
  ctx.quadraticCurveTo(158, 344, 152.5, 350);
  ctx.quadraticCurveTo(147, 344, 152.5, 336 + flick * 0.4);
  ctx.fill();
  // the open logbook
  ctx.save();
  ctx.translate(236, 358);
  ctx.rotate(-0.02);
  ctx.fillStyle = '#7a5a28';
  ctx.fillRect(-62, -18, 124, 38);
  ctx.fillStyle = '#f3e8c8';
  ctx.fillRect(-58, -15, 58, 32);
  ctx.fillRect(2, -15, 56, 32);
  ctx.strokeStyle = '#8a7a52';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(-52, -8 + i * 7); ctx.lineTo(-6, -8 + i * 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -8 + i * 7); ctx.lineTo(52, -8 + i * 7); ctx.stroke();
  }
  ctx.strokeStyle = '#5a4a2a';
  ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, 17); ctx.stroke();
  ctx.restore();
  // quill in its inkwell
  ctx.strokeStyle = '#e8e4d8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(322, 372);
  ctx.quadraticCurveTo(332, 350, 346, 340);
  ctx.stroke();
  ctx.fillStyle = '#1c1c26';
  ctx.beginPath();
  ctx.arc(318, 376, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawCoat(ctx, t, state) {
  // wall hook and the old oilskin coat
  ctx.strokeStyle = BRASS_DARK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(105, 168, 9, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#33473c';
  ctx.beginPath();
  ctx.moveTo(88, 178);
  ctx.quadraticCurveTo(105, 168, 122, 178);
  ctx.lineTo(138, 330);
  ctx.quadraticCurveTo(105, 344, 72, 330);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a3d33';
  ctx.beginPath();
  ctx.moveTo(105, 178);
  ctx.lineTo(105, 340);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#223028';
  ctx.stroke();
  // collar and pocket
  ctx.fillStyle = '#24382e';
  ctx.beginPath();
  ctx.moveTo(88, 178);
  ctx.quadraticCurveTo(105, 196, 122, 178);
  ctx.lineTo(122, 192);
  ctx.quadraticCurveTo(105, 208, 88, 192);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1e2c25';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(96, 288, 20, 24);
  if (!state.hasKey) {
    // the brass key glints in the pocket
    const tw = 0.55 + 0.45 * Math.sin(t * 3.2);
    ctx.fillStyle = `rgba(255, 214, 106, ${tw})`;
    ctx.beginPath();
    ctx.arc(106, 296, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 214, 106, ${tw})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(106, 288); ctx.lineTo(106, 304);
    ctx.moveTo(98, 296); ctx.lineTo(114, 296);
    ctx.stroke();
  }
}

function drawShelf(ctx) {
  // A shelf of oil jars in the gap between the left window and the plaque.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(335, 176, 80, 8);
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(335, 176, 80, 3);
  // two jars and a coiled spare wick
  ctx.fillStyle = '#7a6a4a';
  roundRect(ctx, 342, 142, 22, 34, 5);
  ctx.fill();
  ctx.fillStyle = '#8a7a52';
  roundRect(ctx, 368, 148, 20, 28, 5);
  ctx.fill();
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(403, 162, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(403, 162, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#c9a44a';
  ctx.fillRect(350, 137, 5, 5);
  ctx.fillRect(375, 143, 5, 5);
}

function drawCabinet(ctx, state) {
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(996, 298, 156, 172);
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(1002, 304, 144, 160);
  ctx.strokeStyle = '#3a2413';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(1074, 304); ctx.lineTo(1074, 464); ctx.stroke();
  // "SUPPLIES" plate
  ctx.fillStyle = '#c9a44a';
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('S U P P L I E S', 1074, 322);
  if (!state.cabinetOpen) {
    // brass padlock
    ctx.fillStyle = '#e8c33c';
    ctx.beginPath();
    ctx.arc(1074, 392, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a44a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(1074, 384, 8, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#5a3a10';
    ctx.beginPath();
    ctx.arc(1074, 392, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // doors swung open: dark interior, empty shelf where the can stood
    ctx.fillStyle = '#1c1208';
    ctx.fillRect(1008, 330, 60, 128);
    ctx.fillRect(1080, 330, 60, 128);
    ctx.fillStyle = '#3a2413';
    ctx.fillRect(1008, 396, 132, 5);
    ctx.fillStyle = '#6b4527';
    ctx.fillRect(1002, 330, 6, 128);
    ctx.fillRect(1140, 330, 6, 128);
  }
  ctx.textAlign = 'left';
}

function drawLamp(ctx, t, state, crankAngle) {
  const lit = state.lit;
  const oiled = state.lampOiled;
  // pedestal
  const ped = ctx.createLinearGradient(585, 0, 695, 0);
  ped.addColorStop(0, '#7a5f22');
  ped.addColorStop(0.5, lit ? '#d8b25a' : '#a8863a');
  ped.addColorStop(1, '#6b5220');
  ctx.fillStyle = ped;
  ctx.fillRect(588, 330, 104, 128);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(588, 360, 104, 4);
  ctx.fillRect(588, 400, 104, 4);
  ctx.fillRect(578, 452, 124, 10);
  // cap and finial
  ctx.fillStyle = lit ? '#d8b25a' : '#a8863a';
  ctx.beginPath();
  ctx.moveTo(548, 78);
  ctx.lineTo(732, 78);
  ctx.lineTo(712, 56);
  ctx.lineTo(568, 56);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.arc(640, 50, 7, 0, Math.PI * 2);
  ctx.fill();
  // lens housing
  ctx.fillStyle = '#2a2f42';
  roundRect(ctx, 552, 78, 176, 254, 18);
  ctx.fill();
  // glass: dark and cold, or burning gold
  if (lit) {
    const g = ctx.createRadialGradient(640, 205, 10, 640, 205, 150);
    g.addColorStop(0, '#fff6cf');
    g.addColorStop(0.45, '#ffd76a');
    g.addColorStop(1, '#c98f1e');
    ctx.fillStyle = g;
  } else if (oiled) {
    const g = ctx.createLinearGradient(0, 78, 0, 332);
    g.addColorStop(0, '#2c3a55');
    g.addColorStop(1, '#141c2e');
    ctx.fillStyle = g;
  } else {
    const g = ctx.createLinearGradient(0, 78, 0, 332);
    g.addColorStop(0, '#1d2739');
    g.addColorStop(1, '#0c1220');
    ctx.fillStyle = g;
  }
  roundRect(ctx, 562, 88, 156, 234, 12);
  ctx.fill();
  // Fresnel rings
  ctx.strokeStyle = lit ? 'rgba(120, 70, 0, 0.55)' : 'rgba(140, 170, 210, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.ellipse(640, 205, 34 + i * 15, 52 + i * 21, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // vertical bars
  ctx.strokeStyle = lit ? 'rgba(90, 55, 0, 0.5)' : 'rgba(160, 180, 210, 0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const x = 586 + i * 27;
    ctx.beginPath(); ctx.moveTo(x, 90); ctx.lineTo(x, 320); ctx.stroke();
  }
  // brass frame
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 8;
  roundRect(ctx, 552, 78, 176, 254, 18);
  ctx.stroke();
  // wick glow while oiled but unlit: a faint promise
  if (oiled && !lit) {
    const g = ctx.createRadialGradient(640, 205, 2, 640, 205, 60);
    g.addColorStop(0, 'rgba(255, 190, 90, 0.28)');
    g.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(580, 145, 120, 120);
  }
  // crank wheel on the pedestal's side
  ctx.save();
  ctx.translate(748, 388);
  ctx.rotate(crankAngle);
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 5;
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // seized rust on the crank until oiled
  if (state.lampOiled && !state.crankOiled) {
    ctx.fillStyle = 'rgba(120, 60, 20, 0.85)';
    ctx.beginPath(); ctx.arc(748, 388, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a4a1e';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✕', 748, 393);
    ctx.textAlign = 'left';
  }
}

function drawBram(ctx, t, state) {
  const bob = Math.sin(t * 1.3) * 1.6;
  const bx = 845;
  const by = 462 + bob;
  ctx.save();
  ctx.translate(bx, by);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 46, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // oilskin coat
  const coat = ctx.createLinearGradient(-40, 0, 40, 0);
  coat.addColorStop(0, '#2e4a3a');
  coat.addColorStop(0.5, '#3d5f4a');
  coat.addColorStop(1, '#24382e');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-34, -148);
  ctx.quadraticCurveTo(-40, -90, -44, -8);
  ctx.lineTo(44, -8);
  ctx.quadraticCurveTo(40, -90, 34, -148);
  ctx.quadraticCurveTo(0, -160, -34, -148);
  ctx.closePath();
  ctx.fill();
  // brass buttons and belt
  ctx.fillStyle = '#e8c33c';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.arc(0, -128 + i * 26, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#c9a44a';
  ctx.fillRect(-40, -34, 80, 6);
  // arms by pose — for the pointing pose the arm goes up behind the head,
  // so it never crosses his face on its way to the lamp.
  ctx.strokeStyle = '#2e4a3a';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  const pose = state.pose;
  const drawRightArm = () => {
    ctx.beginPath();
    ctx.moveTo(32, -140);
    if (pose === 'point') { ctx.lineTo(-72, -188); }
    else if (pose === 'wipe') { ctx.lineTo(26, -158); ctx.lineTo(8, -186); }
    else if (pose === 'reach') { ctx.lineTo(-8, -128); ctx.lineTo(-58, -104); }
    else { ctx.lineTo(40, -72); }
    ctx.stroke();
  };
  if (pose === 'point') drawRightArm();
  // head and sou'wester
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -172, 23, 0, Math.PI * 2); ctx.fill();
  // beard
  ctx.fillStyle = '#e9e4d6';
  ctx.beginPath();
  ctx.moveTo(-16, -162);
  ctx.quadraticCurveTo(0, -138, 16, -162);
  ctx.quadraticCurveTo(12, -148, 0, -146);
  ctx.quadraticCurveTo(-12, -148, -16, -162);
  ctx.closePath();
  ctx.fill();
  // eyes, looking toward the lamp
  ctx.fillStyle = '#20242c';
  ctx.beginPath(); ctx.arc(-8, -176, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(7, -176, 2.4, 0, Math.PI * 2); ctx.fill();
  // sou'wester hat
  ctx.fillStyle = '#e8c33c';
  ctx.beginPath();
  ctx.moveTo(-26, -182);
  ctx.quadraticCurveTo(0, -214, 26, -182);
  ctx.quadraticCurveTo(0, -172, -26, -182);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a52a';
  ctx.fillRect(-26, -184, 52, 4);
  // left arm: always down at his side
  ctx.strokeStyle = '#2e4a3a';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-32, -140);
  ctx.lineTo(-40, -72);
  ctx.stroke();
  if (pose !== 'point') drawRightArm();
  ctx.restore();
}

/** Pulsing gold glints over the hotspots that can be used right now. */
function drawHotspotGlints(ctx, t, state, hoveredId) {
  for (const h of HOTSPOTS) {
    if (h.id === 'window') continue;
    const cx = h.kind === 'circle' ? h.x : h.x + h.w / 2;
    const cy = h.kind === 'circle' ? h.y : h.y + h.h / 2;
    const isHover = hoveredId === h.id;
    const pulse = 0.5 + 0.4 * Math.sin(t * 2.6 + cx * 0.01);
    const alpha = isHover ? 1 : pulse * 0.85;
    ctx.save();
    // soft halo so the glint reads even on the dark wall
    const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
    halo.addColorStop(0, `rgba(255, 214, 106, ${alpha * 0.5})`);
    halo.addColorStop(1, 'rgba(255, 214, 106, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();
    // pulsing ring with a four-point sparkle
    ctx.strokeStyle = `rgba(255, 222, 130, ${alpha})`;
    ctx.fillStyle = `rgba(255, 222, 130, ${alpha})`;
    ctx.lineWidth = isHover ? 3 : 2.2;
    const r = isHover ? 15 : 11 + Math.sin(t * 2.6) * 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7); ctx.lineTo(cx + 2, cy - 2); ctx.lineTo(cx + 7, cy);
    ctx.lineTo(cx + 2, cy + 2); ctx.lineTo(cx, cy + 7); ctx.lineTo(cx - 2, cy + 2);
    ctx.lineTo(cx - 7, cy); ctx.lineTo(cx - 2, cy - 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Paint the whole scene. `t` is seconds (frozen for screenshots),
 * `crankAngle` the wheel's rotation, `particles` the live effect list,
 * `hoveredId` the hotspot under the cursor (or null).
 */
export function drawScene(ctx, t, state, crankAngle, particles, hoveredId) {
  const lit = state.lit;
  // wall
  const wall = ctx.createLinearGradient(0, 0, 0, 400);
  wall.addColorStop(0, lit ? '#2a3c5e' : '#16233c');
  wall.addColorStop(1, lit ? '#1d2c48' : '#0e1830');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 400);
  // wall panels
  ctx.strokeStyle = lit ? 'rgba(255, 220, 140, 0.07)' : 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2;
  for (let x = 160; x < 1280; x += 160) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 400); ctx.stroke();
  }
  ctx.fillStyle = lit ? 'rgba(255, 200, 100, 0.08)' : 'rgba(0,0,0,0.2)';
  ctx.fillRect(0, 396, 1280, 6);
  // floor
  const floor = ctx.createLinearGradient(0, 400, 0, 480);
  floor.addColorStop(0, lit ? '#6b4527' : '#4a2f1c');
  floor.addColorStop(1, lit ? '#4a2f1c' : '#2e1d11');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 400, 1280, 80);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 1280; x += 128) {
    ctx.beginPath(); ctx.moveTo(x, 400); ctx.lineTo(x - 16, 480); ctx.stroke();
  }
  // rug
  ctx.fillStyle = lit ? '#7a2e2e' : '#5a2222';
  ctx.beginPath(); ctx.ellipse(640, 448, 190, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(640, 448, 168, 15, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(201, 164, 74, 0.5)';
  ctx.beginPath(); ctx.ellipse(640, 448, 120, 10, 0, 0, Math.PI * 2); ctx.stroke();

  drawWindow(ctx, 215, 205, 105, t, state, false);
  drawWindow(ctx, 1065, 205, 105, t, state, true);

  // framed plaque between the windows
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(420, 118, 120, 62);
  ctx.fillStyle = '#f3e8c8';
  ctx.fillRect(426, 124, 108, 50);
  ctx.fillStyle = '#3a2c14';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE NORTH LIGHT', 480, 142);
  ctx.strokeStyle = '#8a6f2e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(446, 152);
  ctx.quadraticCurveTo(480, 142, 514, 152);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(446, 160);
  ctx.quadraticCurveTo(480, 168, 514, 160);
  ctx.stroke();
  ctx.textAlign = 'left';

  drawDesk(ctx, t, state);
  drawCoat(ctx, t, state);
  drawShelf(ctx);
  drawCabinet(ctx, state);
  drawLamp(ctx, t, state, crankAngle);
  drawBram(ctx, t, state);

  // the beam, once the lamp burns
  if (lit) {
    const beam = ctx.createLinearGradient(700, 205, 1280, 205);
    beam.addColorStop(0, 'rgba(255, 214, 106, 0.5)');
    beam.addColorStop(1, 'rgba(255, 214, 106, 0.06)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(720, 150);
    ctx.lineTo(1280, 96);
    ctx.lineTo(1280, 330);
    ctx.lineTo(720, 260);
    ctx.closePath();
    ctx.fill();
    // warm halo over the whole room
    const halo = ctx.createRadialGradient(640, 205, 20, 640, 205, 520);
    halo.addColorStop(0, 'rgba(255, 190, 80, 0.28)');
    halo.addColorStop(1, 'rgba(255, 190, 80, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 1280, 480);
    // pool of light on the floor
    const pool = ctx.createRadialGradient(640, 448, 10, 640, 448, 260);
    pool.addColorStop(0, 'rgba(255, 200, 100, 0.25)');
    pool.addColorStop(1, 'rgba(255, 200, 100, 0)');
    ctx.fillStyle = pool;
    ctx.fillRect(380, 400, 520, 80);
  }

  drawHotspotGlints(ctx, t, state, hoveredId);

  // lightning wash
  if (state.flash > 0.01) {
    ctx.fillStyle = `rgba(210, 225, 255, ${state.flash * 0.22})`;
    ctx.fillRect(0, 0, 1280, 480);
  }
}
