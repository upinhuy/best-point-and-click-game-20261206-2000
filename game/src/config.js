// config.js — the fixed numbers and words of "Mira and the Clockwork Lighthouse".
// One job: hold every constant the other modules read, so tuning never touches logic.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

// Layout bands of the 1280x800 stage (all UI is drawn on the canvas).
export const SCENE_TOP = 0;
export const SCENE_HEIGHT = 600;
export const DIALOGUE_TOP = 600;
export const DIALOGUE_HEIGHT = 92;
export const INVENTORY_TOP = 692;
export const INVENTORY_HEIGHT = 108;

// Walking.
export const WALK_SPEED = 260; // pixels per second
export const GROUND_Y = 520; // where Mira's feet stand in every scene

// Scenes in the order the story visits them.
export const SCENES = ['cliff', 'stairs', 'lamp'];
export const SCENE_TITLES = {
  cliff: 'The Cliff Path — dusk',
  stairs: 'The Stair Room — lamplight',
  lamp: 'The Lamp Room — almost dawn',
};

// The five story puzzles, in the order the player meets them. The win screen
// counts how many of these flags are set, so the count is the player's score.
export const PUZZLE_IDS = ['feedKiki', 'findKey', 'windClock', 'oilLamp', 'lightLamp'];
export const PUZZLE_NAMES = {
  feedKiki: 'Fed Kiki',
  findKey: 'Found the brass key',
  windClock: 'Wound the clockwork',
  oilLamp: 'Oiled the lamp',
  lightLamp: 'Lit the lamp',
};

// Every object the player can carry. Icons are drawn in code (inventory.js),
// so no image file is ever loaded.
export const ITEMS = {
  lantern: { name: 'Lantern', blurb: 'Mira’s lantern. Its warm light never goes out.' },
  note: { name: 'Father’s note', blurb: '“Wind the clockwork, oil the lamp, light it before dawn.”' },
  fish: { name: 'Silver fish', blurb: 'Still wriggling. Kiki’s favourite.' },
  matches: { name: 'Matches', blurb: 'A box of long matches, dry as bone.' },
  key: { name: 'Brass key', blurb: 'Heavy, warm brass. It fits the clockwork, nothing else.' },
  oil: { name: 'Oil can', blurb: 'Lamp oil, smelling faintly of the sea.' },
};

// The opening line, and the line the dialogue bar falls back to in each scene.
export const INTRO_LINE = {
  speaker: 'Mira',
  text: 'Dawn is coming and the lamp is dark. Father’s note says it all: wind the clockwork, oil the lamp, light it before dawn.',
};
export const IDLE_LINES = {
  cliff: { speaker: 'Mira', text: 'The wind smells of salt. The lighthouse door is open — the stairs wait inside.' },
  stairs: { speaker: 'Mira', text: 'The stair room smells of dust and old oil. Something is hidden in here, I can feel it.' },
  lamp: { speaker: 'Mira', text: 'The great lamp stands dark above the bay. The clockwork is still, and the dawn is close.' },
};

// Kiki the cat remembers what the player did: her lines change with the flags.
export const KIKI_LINES = {
  first: {
    speaker: 'Kiki',
    text: 'Mrrp! The lighthouse cat, at your service. You look like someone who lost something, keeper.',
  },
  hungry: {
    speaker: 'Kiki',
    text: 'Mrrp... My belly is emptier than the lamp, and that is saying something. A fish would loosen my tongue.',
  },
  fed: {
    speaker: 'Kiki',
    text: 'Mrrp! Oh, that is the good fish. Listen, keeper: the third board on the stairs is loose. Tap it twice — that is where the old keeper hid things.',
  },
  remembersKey: {
    speaker: 'Kiki',
    text: 'Mrrp! You found the key! I knew the third board would give it up. Now wind the clockwork, and be quick — the gulls are already waking.',
  },
  remembersLit: {
    speaker: 'Kiki',
    text: 'Mrrp... the lamp is lit, the bay is safe, and my belly is full. You are a proper keeper now, Mira.',
  },
};

export const WIN_TITLE = 'The lamp is lit!';
export const WIN_LINE =
  'The beam sweeps the bay, the gulls turn for home, and dawn breaks gold over the water. Mira did it — the light is back.';
