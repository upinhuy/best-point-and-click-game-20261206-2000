// shots.js — the deterministic screenshot presets (?shot=start|puzzle|
// dialogue|end, plus &seed=1). One job: put the game into an exact,
// reproducible state for each screenshot, so every render of the same
// preset shows the same game. No randomness reaches the presets.

import { createGameState, changeScene } from './world.js';
import { addItem } from './inventory.js';
import { say } from './dialogue.js';

// Fixed clock times for each preset, so waves, tails and sparkles never
// depend on when the screenshot was taken.
export const SHOT_TIMES = {
  start: 4.2,
  puzzle: 9.6,
  dialogue: 14.8,
  end: 21.3,
};

// Build a fresh state for a preset name. Unknown names get the live game.
export function stateForShot(shot) {
  const state = createGameState();
  state.shotMode = true;
  if (shot === 'start') {
    // The cover: cliff path, Mira mid-path, lantern + note in the strip,
    // the opening line in the dialogue bar, three labelled hotspots.
    state.mira.x = 640;
    state.time = SHOT_TIMES.start;
    return state;
  }
  if (shot === 'puzzle') {
    // Mid-puzzle: the stair room, Kiki's hint already given, the brass key
    // and the oil can in hand, Mira at the loose floorboard.
    state.flags.metKiki = true;
    state.flags.feedKiki = true;
    state.flags.kikiHint = true;
    state.flags.fishTaken = true;
    state.flags.matchesTaken = true;
    addItem(state.inventory, 'matches');
    addItem(state.inventory, 'key');
    addItem(state.inventory, 'oil');
    state.flags.findKey = true;
    state.flags.oilTaken = true;
    changeScene(state, 'stairs');
    state.mira.x = 640;
    state.time = SHOT_TIMES.puzzle;
    say(state.dialogue, {
      speaker: 'Mira',
      text: 'Tap twice, just like Kiki said — and there it is! The brass key, heavy and warm. It fits the clockwork, and nothing else.',
    });
    return state;
  }
  if (shot === 'dialogue') {
    // Kiki remembers: fed, hint given, and she says so.
    state.flags.metKiki = true;
    state.flags.feedKiki = true;
    state.flags.kikiHint = true;
    state.flags.fishTaken = true;
    state.flags.matchesTaken = true;
    addItem(state.inventory, 'matches');
    state.mira.x = 420;
    state.time = SHOT_TIMES.dialogue;
    say(state.dialogue, {
      speaker: 'Kiki',
      text: 'Mrrp! Oh, that is the good fish. Listen, keeper: the third board on the stairs is loose. Tap it twice — that is where the old keeper hid things.',
    });
    return state;
  }
  if (shot === 'end') {
    // The win screen: lamp lit, beam sweeping, all five puzzles solved.
    state.flags.metKiki = true;
    state.flags.feedKiki = true;
    state.flags.kikiHint = true;
    state.flags.findKey = true;
    state.flags.windClock = true;
    state.flags.oilLamp = true;
    state.flags.lightLamp = true;
    state.flags.fishTaken = true;
    state.flags.matchesTaken = true;
    state.flags.oilTaken = true;
    addItem(state.inventory, 'matches');
    addItem(state.inventory, 'key');
    changeScene(state, 'lamp');
    state.mira.x = 640;
    state.won = true;
    state.winTimeMs = 4 * 60 * 1000 + 37 * 1000;
    state.time = SHOT_TIMES.end;
    say(state.dialogue, {
      speaker: 'Mira',
      text: 'The lamp is lit! The beam is sweeping the bay — dawn can come now. Kiki, we did it!',
    });
    return state;
  }
  return state;
}
