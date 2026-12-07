// The Last Light — bootstrap and game loop.
// Wires the canvas to the state machine, runs the storm (rain, lightning,
// the Meridian closing on the rocks), answers hover and click at once, and
// keeps the dialogue bar, satchel and ship gauge in step with the game.
import { applyHotspot, createGameState, hotspotLabel } from './state.js';
import { drawScene } from './scene.js';
import { hotspotAt, hotspotCentre, SCENE_W, SCENE_H } from './hotspots.js';
import {
  createParticles, spawnRipple, spawnMotes, updateParticles, drawParticles, hashNoise,
} from './effects.js';
import { playSound, toggleMuted, unlockAudio } from './sound.js';
import { stageShot, SHOT_TIME } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const lineEl = document.getElementById('line');
const tooltipEl = document.getElementById('tooltip');
const logbookEl = document.getElementById('logbook');
const winBannerEl = document.getElementById('winbanner');
const shipTextEl = document.getElementById('shiptext');
const shipFillEl = document.getElementById('shipfill');
const soundBtn = document.getElementById('soundbtn');
const statusEl = document.getElementById('status');
const slotKey = document.getElementById('slot-key');
const slotOil = document.getElementById('slot-oil');

const state = createGameState();
const particles = createParticles();
let hoveredId = null;
let crankAngle = 0;
let crankSpinning = 0; // seconds of wheel spin left after a turn
let lightningTimer = 4 + hashNoise(1) * 5;
let lastNow = performance.now();
let frozenTime = null;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
if (shotName) {
  stageShot(shotName, state);
  frozenTime = SHOT_TIME;
  if (state.won) crankAngle = 2.4;
  // syncUi runs once below, after every const it needs is initialized.
}

const KEY_ICON = '<svg class="icon" viewBox="0 0 34 34"><circle cx="11" cy="17" r="7" fill="none" stroke="#e8c33c" stroke-width="3"/><path d="M17 17 L30 17 M25 17 L25 22 M29 17 L29 21" stroke="#e8c33c" stroke-width="3" fill="none"/></svg>';
const OIL_ICON = '<svg class="icon" viewBox="0 0 34 34"><path d="M12 14 L22 14 L24 28 Q24 30 22 30 L12 30 Q10 30 10 28 Z" fill="#c9a44a"/><path d="M14 14 L17 6 L20 14" fill="#e8c33c"/><circle cx="17" cy="21" r="3" fill="#7a5a28"/></svg>';

function say(text) {
  state.dialogue = text;
  lineEl.textContent = text;
  statusEl.textContent = text;
}

function syncUi() {
  lineEl.textContent = state.dialogue;
  statusEl.textContent = state.dialogue;
  logbookEl.style.display = state.logbookOpen ? 'block' : 'none';
  winBannerEl.style.display = state.won ? 'block' : 'none';
  shipTextEl.textContent = state.won
    ? 'The Meridian turns away — safe!'
    : 'The Meridian is coming in…';
  shipFillEl.style.width = `${Math.round(state.ship * 100)}%`;
  renderSlot(slotKey, state.hasKey, 'Brass Key', KEY_ICON, 'key');
  renderSlot(slotOil, state.hasOil, 'Oil Can', OIL_ICON, 'oil');
}

function renderSlot(slot, filled, name, icon, item) {
  if (!filled) {
    slot.className = 'slot empty';
    slot.innerHTML = '<span>empty</span>';
    return;
  }
  slot.className = `slot filled${state.selectedItem === item ? ' selected' : ''}`;
  slot.innerHTML = `${icon}<span class="name">${name.replace(' ', '<br>')}</span>`;
}

function useHotspot(id, x, y) {
  unlockAudio();
  const result = applyHotspot(state, id);
  if (result.openLogbook) state.logbookOpen = true;
  if (result.say) say(result.say);
  if (result.sound) {
    if (id === 'crank' && state.won) {
      crankSpinning = 1.6;
      playSound('crank');
      setTimeout(() => playSound('win'), 900);
    } else {
      playSound(result.sound);
    }
  }
  if (x !== undefined) spawnRipple(particles, x, y);
  if (state.won) {
    spawnMotes(particles, 640, 300, 26);
    setTimeout(() => spawnMotes(particles, 640, 300, 20), 500);
  }
  state.selectedItem = null;
  syncUi();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (SCENE_W / rect.width),
    y: (event.clientY - rect.top) * (SCENE_H / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  const hit = hotspotAt(p.x, p.y);
  hoveredId = hit ? hit.id : null;
  canvas.style.cursor = hit ? 'pointer' : 'default';
  if (hit) {
    tooltipEl.style.display = 'block';
    tooltipEl.style.left = `${event.clientX - canvas.getBoundingClientRect().left}px`;
    tooltipEl.style.top = `${event.clientY - canvas.getBoundingClientRect().top}px`;
    tooltipEl.textContent = hotspotLabel(state, hit.id);
  } else {
    tooltipEl.style.display = 'none';
  }
});

canvas.addEventListener('mouseleave', () => {
  hoveredId = null;
  tooltipEl.style.display = 'none';
});

canvas.addEventListener('click', (event) => {
  const p = canvasPoint(event);
  const hit = hotspotAt(p.x, p.y);
  if (hit) useHotspot(hit.id, p.x, p.y);
});

document.getElementById('logclose').addEventListener('click', () => {
  state.logbookOpen = false;
  playSound('page');
  syncUi();
});

soundBtn.addEventListener('click', () => {
  const muted = toggleMuted();
  soundBtn.textContent = muted ? 'sound: off' : 'sound: on';
  if (!muted) playSound('click');
});

function selectItem(item) {
  unlockAudio();
  if (item === 'key' && !state.hasKey) return;
  if (item === 'oil' && !state.hasOil) return;
  state.selectedItem = state.selectedItem === item ? null : item;
  playSound('click');
  syncUi();
}
slotKey.addEventListener('click', () => selectItem('key'));
slotOil.addEventListener('click', () => selectItem('oil'));

// Keyboard: 1-6 jump to a hotspot, Esc closes the logbook.
const KEY_ORDER = ['logbook', 'coat', 'cabinet', 'lamp', 'crank', 'window'];
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && state.logbookOpen) {
    state.logbookOpen = false;
    syncUi();
    return;
  }
  const index = Number(event.key) - 1;
  if (index >= 0 && index < KEY_ORDER.length) {
    const centre = hotspotCentre(KEY_ORDER[index]);
    if (centre) useHotspot(KEY_ORDER[index], centre.x, centre.y);
  }
});

function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  const t = frozenTime !== null ? frozenTime : now / 1000;

  if (frozenTime === null) {
    // The Meridian closes over ~3 minutes; never a fail, only urgency.
    if (!state.won && state.ship < 0.92) state.ship = Math.min(0.92, state.ship + dt / 180);
    // Lightning: flash, thunder, then a long quiet.
    lightningTimer -= dt;
    if (lightningTimer <= 0) {
      state.flash = 1;
      playSound('thunder');
      lightningTimer = 7 + hashNoise(Math.floor(now / 1000)) * 9;
    }
    state.flash = Math.max(0, state.flash - dt * 1.4);
    if (crankSpinning > 0) {
      crankSpinning -= dt;
      crankAngle += dt * 9;
    }
    updateParticles(particles, dt);
  }

  drawScene(ctx, t, state, crankAngle, particles, hoveredId);
  drawParticles(ctx, particles);
  requestAnimationFrame(frame);
}

syncUi();
requestAnimationFrame(frame);

// Test hook: the real state and actions, for the playthrough script.
window.__game = {
  state,
  applyHotspot: (id) => useHotspot(id),
  hotspotCentre,
  syncUi,
};
