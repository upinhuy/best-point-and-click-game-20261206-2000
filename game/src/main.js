// main.js — the game's bootstrap and frame loop.
// One job: own the canvas, the game state, and the animation frame; every
// other module does one thing, this one wires them together.

import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { createGameState, puzzlesSolved } from './world.js';
import { createInventory } from './inventory.js';
import { createDialogue } from './dialogue.js';
import { createAudio, ensureAudio, setMuted, playClick, playLampLight, playWindUp, playPickup } from './audio.js';
import { canvasPoint, handleClick, handleHover, handleKey, updateWalking } from './input.js';
import { drawGame } from './render.js';
import { stateForShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? 1);

// The live game, or a deterministic preset for a screenshot.
let state = shot ? stateForShot(shot) : createGameState();
state.inventory = state.inventory ?? createInventory();
state.dialogue = state.dialogue ?? createDialogue();
state.audioMuted = false;

const audio = createAudio();
const view = { time: state.time ?? 0, showAllLabels: Boolean(shot), mouseX: null, mouseY: null };

// A read-only handle for automated play-testing (used by the test script).
window.__gameState = () => state;

if (shot) {
  // A screenshot preset is a still: fixed clock, labels on, one frame.
  view.time = state.time;
  state.time = view.time;
  drawGame(ctx, state, view);
  document.title = `Mira and the Clockwork Lighthouse — shot ${shot}`;
} else {
  // The live game: requestAnimationFrame drives walking, waves and tails.
  let last = performance.now();
  let litSoundPlayed = false;
  let woundSoundPlayed = false;
  let lastPuzzleCount = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    state.time += dt;
    view.time = state.time;
    updateWalking(state, dt, audio);
    const solved = puzzlesSolved(state.flags);
    if (solved > lastPuzzleCount) {
      if (state.flags.lightLamp && !litSoundPlayed) {
        litSoundPlayed = true;
        playLampLight(audio);
      } else if (state.flags.windClock && !woundSoundPlayed) {
        woundSoundPlayed = true;
        playWindUp(audio);
      } else {
        playPickup(audio);
      }
      lastPuzzleCount = solved;
    }
    drawGame(ctx, state, view);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Fit the 1280x800 stage into the window without changing its aspect.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_WIDTH, window.innerHeight / CANVAS_HEIGHT);
  canvas.style.width = `${Math.floor(CANVAS_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_HEIGHT * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function restartGame() {
  const fresh = createGameState();
  fresh.inventory = createInventory();
  fresh.dialogue = createDialogue();
  fresh.audioMuted = state.audioMuted;
  state = fresh;
  view.time = 0;
  state.time = 0;
  if (shot) {
    view.time = state.time;
    drawGame(ctx, state, view);
  }
}

function toggleMute() {
  state.audioMuted = !state.audioMuted;
  setMuted(audio, state.audioMuted);
}

canvas.addEventListener('pointermove', (event) => {
  const point = canvasPoint(canvas, event);
  view.mouseX = point.x;
  view.mouseY = point.y;
  const hovered = handleHover(state, point.x, point.y);
  canvas.style.cursor = hovered ? 'pointer' : 'default';
  if (shot) drawGame(ctx, state, view);
});

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio(audio);
  const point = canvasPoint(canvas, event);
  view.mouseX = point.x;
  view.mouseY = point.y;
  const action = handleClick(state, audio, point.x, point.y);
  if (action === 'restart') restartGame();
  else if (action === 'mute') toggleMute();
  if (shot) drawGame(ctx, state, view);
});

canvas.addEventListener('pointerleave', () => {
  view.mouseX = null;
  view.mouseY = null;
  state.hoverId = null;
  if (shot) drawGame(ctx, state, view);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') event.preventDefault();
  const action = handleKey(state, audio, event);
  if (action === 'restart') restartGame();
  else if (action === 'mute') toggleMute();
  else if (action) playClick(audio);
  if (shot) drawGame(ctx, state, view);
});

// Keep the stage above the fold on small windows.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) fitCanvas();
});
