// world.js — the game's world: its three scenes, their hotspots, and the
// story-driven puzzles. One job: know what is where, and what happens when
// Mira uses something on it. Puzzles are solved from the story, never by
// combining everything with everything: each object fits exactly one place.

import { GROUND_Y } from './config.js';
import { addItem, createInventory, removeItem } from './inventory.js';
import { advanceDialogue, createDialogue, idleDialogue, kikiLine, mira, narrator, say, saySequence } from './dialogue.js';

// A hotspot is { id, label, verb, x, y, w, h, walkX, onUse(state) }.
// x/y/w/h is the clickable painted area; walkX is where Mira stands to use it.
export function sceneHotspots(scene, flags) {
  if (scene === 'cliff') {
    const spots = [
      {
        id: 'door', label: 'Lighthouse door', verb: 'Enter',
        x: 880, y: 150, w: 150, h: 370, walkX: 950,
        onUse: (state) => {
          say(state.dialogue, mira('In we go. The stairs will be dark — good thing I brought the lantern.'));
          changeScene(state, 'stairs');
        },
      },
      {
        id: 'kiki', label: 'Kiki the cat', verb: 'Talk',
        x: 300, y: 430, w: 130, h: 95, walkX: 400,
        onUse: (state) => talkToKiki(state),
      },
      {
        id: 'basket', label: 'Fish basket', verb: 'Take fish',
        x: 470, y: 450, w: 110, h: 75, walkX: 520,
        onUse: (state) => {
          if (state.flags.fishTaken) {
            say(state.dialogue, narrator('The basket is empty now — only seaweed and the smell of the morning catch.'));
          } else {
            state.flags.fishTaken = true;
            addItem(state.inventory, 'fish');
            say(state.dialogue, mira('A silver fish, still wriggling. Kiki will love this — and a fed cat talks.'));
          }
        },
      },
      {
        id: 'coat', label: 'Old coat', verb: 'Search',
        x: 1060, y: 300, w: 110, h: 220, walkX: 1100,
        onUse: (state) => {
          if (state.flags.matchesTaken) {
            say(state.dialogue, narrator('Father’s old coat. Salt-stiff, smelling of rain. Nothing left in its pockets.'));
          } else {
            state.flags.matchesTaken = true;
            addItem(state.inventory, 'matches');
            say(state.dialogue, mira('Father’s coat — and in the pocket, his long matches. Dry as bone. The lamp will need these.'));
          }
        },
      },
      {
        id: 'sign', label: 'Weathered sign', verb: 'Read',
        x: 120, y: 380, w: 130, h: 145, walkX: 185,
        onUse: (state) => {
          say(state.dialogue, narrator('“KEEPER’S COTTAGE — mind the gulls, mind the lamp, mind the sea.” Father carved it himself.'));
        },
      },
    ];
    return spots;
  }
  if (scene === 'stairs') {
    const spots = [
      {
        id: 'floorboard', label: 'Loose floorboard', verb: flags.kikiHint ? 'Pry open' : 'Examine',
        x: 520, y: 470, w: 240, h: 55, walkX: 640,
        onUse: (state) => {
          if (state.flags.findKey) {
            say(state.dialogue, narrator('The board hangs open. Underneath: dust, a button, and the smell of old wood.'));
          } else if (state.flags.kikiHint) {
            state.flags.findKey = true;
            addItem(state.inventory, 'key');
            say(state.dialogue, sayKeyFound(state));
          } else {
            say(state.dialogue, mira('This board rattles when I step on it. Something is under there... but it is stuck fast. If only I knew the trick.'));
          }
        },
      },
      {
        id: 'shelf', label: 'Dusty shelf', verb: 'Take oil can',
        x: 180, y: 200, w: 170, h: 130, walkX: 265,
        onUse: (state) => {
          if (state.flags.oilTaken) {
            say(state.dialogue, narrator('The shelf holds a cracked mug and a cobweb. The oil can is already in my pocket.'));
          } else {
            state.flags.oilTaken = true;
            addItem(state.inventory, 'oil');
            say(state.dialogue, mira('The oil can! Half full, and it smells right. The lamp drinks this.'));
          }
        },
      },
      {
        id: 'stairsUp', label: 'Spiral stairs', verb: 'Climb up',
        x: 960, y: 120, w: 220, h: 400, walkX: 1050,
        onUse: (state) => {
          say(state.dialogue, mira('Up we go — one hundred and twelve steps, and I have counted every one since I was seven.'));
          changeScene(state, 'lamp');
        },
      },
      {
        id: 'doorBack', label: 'Door to the cliff', verb: 'Go outside',
        x: 60, y: 180, w: 120, h: 340, walkX: 130,
        onUse: (state) => {
          say(state.dialogue, mira('Back out to the salt air for a moment.'));
          changeScene(state, 'cliff');
        },
      },
      {
        id: 'window', label: 'Round window', verb: 'Look out',
        x: 700, y: 140, w: 150, h: 150, walkX: 775,
        onUse: (state) => {
          say(state.dialogue, narrator('The moon is sinking and the east is going pale. Dawn is close — the lamp must burn before it.'));
        },
      },
    ];
    return spots;
  }
  // lamp room
  return [
    {
      id: 'clockwork', label: 'Clockwork gears', verb: 'Wind',
      x: 180, y: 300, w: 230, h: 220, walkX: 300,
      onUse: (state) => windClockwork(state),
    },
    {
      id: 'lamp', label: 'The great lamp', verb: 'Light',
      x: 520, y: 120, w: 240, h: 300, walkX: 640,
      onUse: (state) => useLamp(state),
    },
    {
      id: 'lens', label: 'Fresnel lens', verb: 'Examine',
      x: 800, y: 120, w: 200, h: 300, walkX: 900,
      onUse: (state) => {
        say(state.dialogue, narrator('The great lens, cut like a jewel. When the lamp burns, this glass throws its light twenty miles to sea.'));
      },
    },
    {
      id: 'stairsDown', label: 'Stairs down', verb: 'Go down',
      x: 1060, y: 300, w: 150, h: 220, walkX: 1120,
      onUse: (state) => {
        say(state.dialogue, mira('Down the spiral again. Careful — the steps are worn smooth.'));
        changeScene(state, 'stairs');
      },
    },
  ];
}

function sayKeyFound(state) {
  return {
    speaker: 'Mira',
    text: 'Tap twice, just like Kiki said — and there it is! The brass key, heavy and warm. It fits the clockwork, and nothing else.',
  };
}

// Kiki remembers: first meeting, hunger, the fish, the key, the lit lamp.
export function talkToKiki(state) {
  const flags = state.flags;
  if (!flags.metKiki) {
    flags.metKiki = true;
    say(state.dialogue, kikiLine(flags));
    return;
  }
  if (state.inventory.selected === 'fish') {
    removeItem(state.inventory, 'fish');
    flags.feedKiki = true;
    flags.kikiHint = true;
    saySequence(state.dialogue, [
      { speaker: 'Mira', text: 'Here you go, Kiki. One silver fish, as promised.' },
      kikiLine(flags),
    ]);
    return;
  }
  say(state.dialogue, kikiLine(flags));
}

// The clockwork takes the brass key and nothing else.
export function windClockwork(state) {
  const flags = state.flags;
  if (flags.windClock) {
    say(state.dialogue, narrator('The clockwork ticks steadily now, gears turning smooth as a heartbeat.'));
    return;
  }
  const selected = state.inventory.selected;
  if (selected === 'key') {
    flags.windClock = true;
    saySequence(state.dialogue, [
      mira('The brass key slides in like it was made for this — because it was.'),
      narrator('Click-click-click... the gears catch, the weights rise, and the clockwork begins to turn.'),
    ]);
    return;
  }
  if (selected) {
    say(state.dialogue, wrongUse(state.inventory.selected, 'clockwork'));
    return;
  }
  say(state.dialogue, mira('The clockwork is still. It needs winding — the brass key should fit this, and only this.'));
}

// The lamp takes oil, then matches — in that order, from the story.
export function useLamp(state) {
  const flags = state.flags;
  if (flags.lightLamp) {
    say(state.dialogue, narrator('The lamp burns bright and steady. The bay is safe until morning.'));
    return;
  }
  const selected = state.inventory.selected;
  if (!flags.oilLamp) {
    if (selected === 'oil') {
      flags.oilLamp = true;
      removeItem(state.inventory, 'oil');
      say(state.dialogue, mira('Glug, glug... the lamp drinks the oil. Now it only needs a spark.'));
    } else if (selected) {
      say(state.dialogue, wrongUse(selected, 'lamp'));
    } else {
      say(state.dialogue, mira('The lamp is dry as a bone. Oil first — then a spark. The oil can was on the shelf downstairs.'));
    }
    return;
  }
  if (selected === 'matches') {
    flags.lightLamp = true;
    state.won = true;
    state.winTimeMs = Date.now() - state.startedAtMs;
    say(state.dialogue, mira('One match... and the dark goes up in light!'));
    return;
  }
  if (selected) {
    say(state.dialogue, wrongUse(selected, 'lamp'));
    return;
  }
  say(state.dialogue, mira('The lamp is oiled and waiting. One match is all it needs now.'));
}

// Wrong combinations answer with a story reason, never a silent shrug.
export function wrongUse(itemId, target) {
  const lines = {
    'fish:clockwork': 'The gears do not eat fish. Kiki would, though.',
    'fish:lamp': 'The lamp does not eat fish either. Kiki is still the only customer for that.',
    'key:lamp': 'The brass key is far too fine for the lamp. It belongs to the clockwork.',
    'key:clockwork': 'The brass key slides in like it was made for this — because it was.',
    'oil:clockwork': 'Oil on the clockwork would only gum the gears. The lamp drinks oil, not this.',
    'matches:clockwork': 'A match will not wind the clockwork. The brass key will.',
    'matches:lamp': 'Not yet — the lamp is dry. Oil first, then the match.',
    'lantern:clockwork': 'My lantern lights the way, but it cannot wind the gears.',
    'lantern:lamp': 'My little lantern is no match for the great lamp. That one needs oil and a spark.',
    'note:clockwork': 'Father’s note says to wind the clockwork — but the note itself cannot wind it.',
    'note:lamp': 'Father’s note says to light the lamp — but the note itself is not the spark.',
  };
  const text = lines[`${itemId}:${target}`] ?? `That does not belong here. The story knows what fits — and this is not it.`;
  return mira(text);
}

// Move Mira to another scene: she enters at the matching door, and the
// dialogue bar falls back to that scene's idle line.
export function changeScene(state, scene) {
  state.scene = scene;
  state.mira.x = scene === 'cliff' ? 950 : scene === 'stairs' ? 130 : 1120;
  state.mira.targetX = null;
  state.mira.walking = false;
  state.focusIndex = -1;
  idleDialogue(state.dialogue, scene);
}

// The fresh game state: Mira on the cliff path, lantern and note in hand.
export function createGameState() {
  return {
    scene: 'cliff',
    mira: { x: 640, y: GROUND_Y, targetX: null, walking: false, facing: 1, stepPhase: 0 },
    inventory: createInventory(),
    dialogue: createDialogue(),
    flags: {
      metKiki: false, feedKiki: false, kikiHint: false,
      fishTaken: false, matchesTaken: false, oilTaken: false,
      findKey: false, windClock: false, oilLamp: false, lightLamp: false,
    },
    startedAtMs: Date.now(),
    won: false,
    winTimeMs: null,
    hoverId: null,
    focusIndex: -1,
    pendingUse: null,
    time: 0,
  };
}

// How many of the five story puzzles are solved.
export function puzzlesSolved(flags) {
  return ['feedKiki', 'findKey', 'windClock', 'oilLamp', 'lightLamp']
    .filter((id) => flags[id]).length;
}

// Which hotspot, if any, holds the point (canvas coordinates, scene area).
export function hotspotAt(state, x, y) {
  const spots = sceneHotspots(state.scene, state.flags);
  for (const spot of spots) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      return spot;
    }
  }
  return null;
}

// Advance a queued dialogue line; returns true when a line was shown.
export function advance(state) {
  return advanceDialogue(state.dialogue);
}
