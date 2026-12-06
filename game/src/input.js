// input.js — mouse and keyboard: the feel of the game.
// One job: turn clicks and keys into walking and using. Click a spot and
// Mira walks there at once; click a hotspot and she walks to it, then uses
// it the moment she arrives. Tab cycles hotspots, Enter activates the
// focused one, Esc closes dialogue or drops the held item, M mutes.

import { SCENE_HEIGHT, DIALOGUE_TOP, DIALOGUE_HEIGHT, INVENTORY_TOP, WALK_SPEED } from './config.js';
import { hotspotAt, sceneHotspots, advance } from './world.js';
import { slotAt, selectItem } from './inventory.js';
import { ensureAudio, playClick, playStep } from './audio.js';
import { MUTE_BUTTON, RESTART_BUTTON, WIN_RESTART_BUTTON } from './render.js';

// Convert a pointer event to canvas coordinates (the canvas is scaled to
// fit the window, so the mapping is not 1:1 on small screens).
export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

// Tell Mira to walk to x (clamped to the path) and remember what to use
// when she gets there. Walking answers at once: no second click is needed.
export function walkTo(state, x, pendingUse) {
  const mira = state.mira;
  mira.targetX = Math.max(60, Math.min(1220, x));
  mira.facing = mira.targetX >= mira.x ? 1 : -1;
  mira.walking = true;
  state.pendingUse = pendingUse ?? null;
}

// Advance Mira one frame; call the pending use the moment she arrives.
export function updateWalking(state, dt, audio) {
  const mira = state.mira;
  if (mira.targetX === null) {
    mira.walking = false;
    return;
  }
  const dx = mira.targetX - mira.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    mira.x = mira.targetX;
    mira.targetX = null;
    mira.walking = false;
    const use = state.pendingUse;
    state.pendingUse = null;
    if (use) use(state);
    return;
  }
  mira.x += Math.sign(dx) * step;
  mira.stepPhase += dt * 9;
  if (Math.floor(mira.stepPhase / Math.PI) !== Math.floor((mira.stepPhase - dt * 9) / Math.PI)) {
    playStep(audio);
  }
}

function inRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// Activate a hotspot: walk to it, then run its onUse.
export function activateHotspot(state, spot) {
  walkTo(state, spot.walkX, (s) => spot.onUse(s));
}

// Handle a click on the canvas. Returns true when the click was consumed.
export function handleClick(state, audio, x, y) {
  ensureAudio(audio);
  // win screen: only the Play again button answers
  if (state.won) {
    if (inRect(x, y, WIN_RESTART_BUTTON)) {
      playClick(audio);
      return 'restart';
    }
    return true;
  }
  // title-bar buttons
  if (inRect(x, y, MUTE_BUTTON)) {
    playClick(audio);
    return 'mute';
  }
  if (inRect(x, y, RESTART_BUTTON)) {
    playClick(audio);
    return 'restart';
  }
  // dialogue bar: advance a queued line
  if (y >= DIALOGUE_TOP && y < DIALOGUE_TOP + DIALOGUE_HEIGHT) {
    if (advance(state)) playClick(audio);
    return true;
  }
  // inventory strip: pick up / put down an object
  if (y >= INVENTORY_TOP) {
    const slot = slotAt(state.inventory, x, y);
    if (slot >= 0 && state.inventory.items[slot]) {
      selectItem(state.inventory, state.inventory.items[slot]);
      playClick(audio);
    }
    return true;
  }
  // scene: a hotspot, or plain ground to walk to
  if (y < SCENE_HEIGHT) {
    const spot = hotspotAt(state, x, y);
    if (spot) {
      playClick(audio);
      activateHotspot(state, spot);
      return true;
    }
    walkTo(state, x, null);
    return true;
  }
  return false;
}

// Hover: which hotspot is under the cursor, for the cursor label and the
// pointer cursor. Returns the hotspot id or null.
export function handleHover(state, x, y) {
  if (state.won || y >= SCENE_HEIGHT) {
    state.hoverId = null;
    return null;
  }
  const spot = hotspotAt(state, x, y);
  state.hoverId = spot ? spot.id : null;
  return state.hoverId;
}

// Keyboard: Tab cycles hotspots, Enter uses the focused one, Esc closes
// dialogue or drops the held item, M mutes. Returns an action string.
export function handleKey(state, audio, event) {
  ensureAudio(audio);
  const key = event.key;
  if (key === 'm' || key === 'M') return 'mute';
  if (state.won) {
    if (key === 'Enter' || key === ' ') return 'restart';
    return null;
  }
  if (key === 'Escape') {
    if (state.dialogue.queue.length > 0) {
      advance(state);
      return 'dialogue';
    }
    if (state.inventory.selected) {
      state.inventory.selected = null;
      return 'deselect';
    }
    return null;
  }
  if (key === 'Tab') {
    event.preventDefault();
    const spots = sceneHotspots(state.scene, state.flags);
    state.focusIndex = (state.focusIndex + 1) % spots.length;
    const spot = spots[state.focusIndex];
    state.hoverId = spot.id;
    return 'focus';
  }
  if (key === 'Enter') {
    const spots = sceneHotspots(state.scene, state.flags);
    if (state.focusIndex >= 0 && spots[state.focusIndex]) {
      activateHotspot(state, spots[state.focusIndex]);
      return 'use';
    }
    // No hotspot focused: use the first one, so Enter always answers.
    state.focusIndex = 0;
    activateHotspot(state, spots[0]);
    return 'use';
  }
  return null;
}
