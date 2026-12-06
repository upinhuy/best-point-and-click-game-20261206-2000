// dialogue.js — the dialogue bar: what Mira, Kiki and the narrator say.
// One job: hold the current line, queue follow-ups, and pick Kiki's line from
// what the player has already done (she remembers).

import { IDLE_LINES, INTRO_LINE, KIKI_LINES } from './config.js';

// A line is { speaker, text }. The bar always shows exactly one line.
export function createDialogue() {
  return { current: { ...INTRO_LINE }, queue: [], idleScene: 'cliff' };
}

// Show one line now, clearing any queued follow-up.
export function say(dialogue, line) {
  dialogue.current = { speaker: line.speaker, text: line.text };
  dialogue.queue = [];
}

// Queue lines to be shown one at a time; the first shows immediately.
export function saySequence(dialogue, lines) {
  if (lines.length === 0) return;
  dialogue.current = { ...lines[0] };
  dialogue.queue = lines.slice(1).map((line) => ({ ...line }));
}

// Advance to the next queued line. Returns true when a line was shown.
export function advanceDialogue(dialogue) {
  if (dialogue.queue.length === 0) return false;
  dialogue.current = dialogue.queue.shift();
  return true;
}

// The bar falls back to the scene's idle line when nothing else is showing.
export function idleDialogue(dialogue, scene) {
  dialogue.idleScene = scene;
  dialogue.current = { ...IDLE_LINES[scene] };
  dialogue.queue = [];
}

// Kiki's line depends on the story flags — she remembers feeding, the key,
// and the lit lamp. The flags object lives in world.js's game state.
export function kikiLine(flags) {
  if (flags.lightLamp) return { ...KIKI_LINES.remembersLit };
  if (flags.findKey) return { ...KIKI_LINES.remembersKey };
  if (flags.feedKiki) return { ...KIKI_LINES.fed };
  if (flags.metKiki) return { ...KIKI_LINES.hungry };
  return { ...KIKI_LINES.first };
}

// The narrator's short lines for examining things and for wrong uses.
export function narrator(text) {
  return { speaker: '—', text };
}
export function mira(text) {
  return { speaker: 'Mira', text };
}
