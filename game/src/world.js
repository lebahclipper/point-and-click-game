// The world of Gull Rock: its rooms, its objects, and the puzzle chain that runs
// through them. One job: know what a click means. Rendering lives in render.js,
// movement in input.js; this file only decides what happens when Nia reaches a
// hotspot, with or without an item in hand.
//
// The chain, in story order: teapot hides the brass key; the key opens the desk
// drawer, which holds the oil can and the matches; oil frees the rusted shed door,
// which hides the crank handle and the lens cloth; upstairs, oil fills the
// reservoir, the cloth cleans the lens, the crank turns it, and a match lights
// the wick. Seven steps, each one earned from the story, never by trying every
// item on every object.

import { addItem, hasItem, say, solvePuzzle } from './state.js';

/** The five things Nia can carry. Icons are drawn by render.js from these ids. */
export const ITEMS = {
  key: { name: 'Brass Key', blurb: 'Small, warm from the teapot.' },
  oil: { name: 'Oil Can', blurb: 'Half full of lamp oil.' },
  matches: { name: 'Matches', blurb: 'A box of long matches.' },
  crank: { name: 'Crank Handle', blurb: 'Fits the lamp-room socket.' },
  cloth: { name: 'Lens Cloth', blurb: 'Soft, for the great lens.' },
};

/** Where Nia steps in when she enters each room. */
export const ROOM_ENTRY = { cottage: 640, garden: 190, lamp: 190 };

/** Pip remembers everything Nia has done, and says the next useful thing. */
export function pipLine(state) {
  const f = state.flags;
  if (!f.metPip) {
    f.metPip = true;
    return 'Squawk! A new keeper! The lamp is dark and the storm is coming, girl.';
  }
  if (!f.keyFound) return 'The old keeper hid his brass key somewhere warm. Check the teapot, squawk!';
  if (!f.drawerOpen) return 'That key opens the desk drawer. Oil and matches sleep inside.';
  if (!f.shedOpen) return 'The shed door is rusted shut. Oil those hinges, squawk!';
  if (!f.oilFilled) return 'The reservoir upstairs is thirsty. Fill it with oil.';
  if (!f.lensClean) return 'The lens is filthy with salt! Clean it before you strike a match.';
  if (!f.crankFixed) return 'The lens must turn, girl. The crank handle fits that socket.';
  if (!f.lampLit) return 'Everything is ready! Strike a match at the wick — light the lamp!';
  return 'SHE SHINES! The boat will see us, squawk!';
}

/** The rooms. Each hotspot is a rectangle Nia can walk to, with a label the
 *  cursor shows and the lines it answers with. Exits change the room. */
export const ROOMS = {
  cottage: {
    name: 'The Keeper’s Cottage',
    hotspots: [
      { id: 'teapot', x: 262, y: 448, w: 110, h: 84, label: 'Teapot', kind: 'object' },
      { id: 'drawer', x: 918, y: 408, w: 210, h: 150, label: 'Desk drawer', kind: 'object' },
      { id: 'portrait', x: 580, y: 150, w: 120, h: 150, label: 'Portrait of the old keeper', kind: 'object' },
      { id: 'fireplace', x: 88, y: 400, w: 150, h: 230, label: 'Cold fireplace', kind: 'object' },
      { id: 'window', x: 1072, y: 150, w: 130, h: 150, label: 'Storm window', kind: 'object' },
      { id: 'parrot', x: 150, y: 268, w: 110, h: 130, label: 'Pip the parrot', kind: 'npc' },
      { id: 'doorGarden', x: 52, y: 360, w: 104, h: 280, label: 'Door to the garden', kind: 'exit' },
      { id: 'doorLamp', x: 1124, y: 360, w: 104, h: 280, label: 'Stairs to the lamp room', kind: 'exit' },
    ],
  },
  garden: {
    name: 'The Garden, in the Rain',
    hotspots: [
      { id: 'shedDoor', x: 500, y: 300, w: 280, h: 340, label: 'Shed door', kind: 'object' },
      { id: 'flowerpot', x: 170, y: 560, w: 90, h: 76, label: 'Flowerpot', kind: 'object' },
      { id: 'rainBarrel', x: 1070, y: 500, w: 120, h: 136, label: 'Rain barrel', kind: 'object' },
      { id: 'lanternPost', x: 850, y: 380, w: 76, h: 220, label: 'Garden lantern', kind: 'object' },
      { id: 'doorCottage', x: 52, y: 360, w: 104, h: 280, label: 'Back to the cottage', kind: 'exit' },
    ],
  },
  lamp: {
    name: 'The Lamp Room',
    hotspots: [
      { id: 'lens', x: 512, y: 168, w: 256, h: 256, label: 'The great lens', kind: 'object' },
      { id: 'crankSocket', x: 952, y: 470, w: 116, h: 116, label: 'Crank socket', kind: 'object' },
      { id: 'reservoir', x: 210, y: 500, w: 140, h: 116, label: 'Oil reservoir', kind: 'object' },
      { id: 'wick', x: 600, y: 452, w: 80, h: 60, label: 'Lamp wick', kind: 'object' },
      { id: 'seaWindow', x: 1078, y: 140, w: 140, h: 160, label: 'Window to the sea', kind: 'object' },
      { id: 'stairsDown', x: 52, y: 360, w: 104, h: 280, label: 'Stairs down', kind: 'exit' },
    ],
  },
};

/** The hotspot under a point in the current room, or null. */
export function hotspotAt(state, x, y) {
  const room = ROOMS[state.scene];
  for (const spot of room.hotspots) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      return spot;
    }
  }
  return null;
}

/** Move Nia into another room, stepping in at its door. */
function changeScene(state, scene) {
  state.scene = scene;
  state.selected = null;
  state.player.x = ROOM_ENTRY[scene];
  state.player.targetX = ROOM_ENTRY[scene];
  state.player.walking = false;
}

/** The seven puzzle steps, each a small named function. */

function findBrassKey(state) {
  state.flags.keyFound = true;
  addItem(state, 'key');
  solvePuzzle(state);
  say(state, 'Nia', 'A brass key, hidden in the teapot. The old keeper never did trust drawers.');
  say(state, 'Pip', pipLine(state));
  return 'pickup';
}

function openDeskDrawer(state) {
  state.flags.drawerOpen = true;
  addItem(state, 'oil');
  addItem(state, 'matches');
  solvePuzzle(state);
  say(state, 'Nia', 'Oil and matches — everything a lamp needs. The drawer clicks open.');
  say(state, 'Pip', pipLine(state));
  return 'unlock';
}

function openShedDoor(state) {
  state.flags.shedOpen = true;
  addItem(state, 'crank');
  addItem(state, 'cloth');
  solvePuzzle(state);
  say(state, 'Nia', 'The hinges sigh open. A crank handle — and a soft lens cloth, right where he left them.');
  say(state, 'Pip', pipLine(state));
  return 'creak';
}

function fillReservoir(state) {
  state.flags.oilFilled = true;
  solvePuzzle(state);
  say(state, 'Nia', 'Oil glugs into the reservoir. Full at last.');
  say(state, 'Pip', pipLine(state));
  return 'splash';
}

function cleanLens(state) {
  state.flags.lensClean = true;
  solvePuzzle(state);
  say(state, 'Nia', 'The cloth sweeps the salt away. The great lens gleams again.');
  say(state, 'Pip', pipLine(state));
  return 'click';
}

function fixCrank(state) {
  state.flags.crankFixed = true;
  solvePuzzle(state);
  say(state, 'Nia', 'The handle slots home with a clunk. The lens can turn again.');
  say(state, 'Pip', pipLine(state));
  return 'crank';
}

function lightLamp(state) {
  state.flags.lampLit = true;
  solvePuzzle(state);
  state.winAt = state.elapsedMs;
  state.screen = 'win';
  return 'win';
}

/** What Nia thinks when she looks at something that is not a puzzle step. */
function examineLine(state, id) {
  const f = state.flags;
  switch (id) {
    case 'portrait':
      if (!f.examinedPortrait) {
        f.examinedPortrait = true;
        return ['Nia', 'Old Keeper Bram, forty years on this rock. “Mind the light,” he always said.'];
      }
      return ['Nia', 'Bram kept this light for forty years. Tonight it is mine to keep.'];
    case 'fireplace':
      if (!f.examinedFireplace) {
        f.examinedFireplace = true;
        return ['Nia', 'Cold ashes. The old keeper’s fire went out weeks ago.'];
      }
      return ['Nia', 'No time for a fire. The lamp comes first.'];
    case 'window':
      return ['Nia', 'Black clouds over the bay. The fishing boat will be home by dark — if it can see us.'];
    case 'flowerpot':
      return ['Nia', 'Bram’s geraniums, still alive. He watered them every morning, storm or shine.'];
    case 'rainBarrel':
      return ['Nia', 'Rainwater, cold and clean. Good for the garden — useless for a lamp.'];
    case 'lanternPost':
      return ['Nia', 'The garden lantern is dark too. Everything waits on the great lamp.'];
    case 'seaWindow':
      return ['Nia', 'The sea is rising. Somewhere out there, the boat is looking for our light.'];
    case 'drawer':
      return ['Nia', 'The desk drawer. Locked tight — it needs a small brass key.'];
    case 'shedDoor':
      return ['Nia', 'Rusted shut. The hinges scream for oil.'];
    case 'reservoir':
      return ['Nia', 'The reservoir is empty. No oil, no flame.'];
    case 'lens':
      return ['Nia', 'The great lens, grimy with salt and soot. A cloth would bring it back.'];
    case 'crankSocket':
      return ['Nia', 'The crank socket, waiting for its handle.'];
    case 'wick':
      if (!f.oilFilled) return ['Nia', 'The wick is dry. The reservoir below is empty.'];
      if (!f.lensClean) return ['Nia', 'The lens is too grimy — a flame now would be wasted light.'];
      if (!f.crankFixed) return ['Nia', 'The lens will not turn without its crank. Light it now and the beam would sit still.'];
      return ['Nia', 'The wick waits. One match, and the rock will shine again.'];
    case 'teapot':
      return ['Nia', 'The teapot is empty. Bram always kept it on the table, even in summer.'];
    default:
      return ['Nia', 'Nothing more to see here.'];
  }
}

/** Use an item on a hotspot. Returns the sound to play. */
function useItemOnHotspot(state, itemId, spot) {
  const f = state.flags;
  const use = {
    drawer: () => {
      if (itemId === 'key' && !f.drawerOpen) return openDeskDrawer(state);
      return null;
    },
    shedDoor: () => {
      if (itemId === 'oil' && !f.shedOpen) return openShedDoor(state);
      return null;
    },
    reservoir: () => {
      if (itemId === 'oil' && !f.oilFilled) return fillReservoir(state);
      return null;
    },
    lens: () => {
      if (itemId === 'cloth' && !f.lensClean) return cleanLens(state);
      return null;
    },
    crankSocket: () => {
      if (itemId === 'crank' && !f.crankFixed) return fixCrank(state);
      return null;
    },
    wick: () => {
      if (itemId === 'matches' && !f.lampLit) {
        if (!f.oilFilled || !f.lensClean || !f.crankFixed) {
          const [speaker, text] = examineLine(state, 'wick');
          say(state, speaker, text);
          return 'error';
        }
        return lightLamp(state);
      }
      return null;
    },
  }[spot.id];
  const done = use ? use() : null;
  if (done) return done;
  const quips = {
    'matches-reservoir': 'No — oil goes in the reservoir, not fire.',
    'oil-wick': 'The wick needs a flame, not oil.',
    'key-shedDoor': 'The shed has no keyhole. Its hinges are the problem.',
    'cloth-wick': 'The cloth would only smother the wick.',
    'crank-reservoir': 'The crank belongs upstairs, in its socket.',
  };
  const quip = quips[`${itemId}-${spot.id}`];
  say(state, 'Nia', quip || 'That will not work here.');
  return 'error';
}

/**
 * Run what a click on a hotspot means. When Nia holds the right item, one click
 * walks her over and uses it at once; with an item selected, that item is tried;
 * otherwise the hotspot is examined, or its door is walked through.
 * Returns the sound to play, or null.
 */
export function activateHotspot(state, spot, itemId) {
  const f = state.flags;
  if (spot.kind === 'exit') {
    if (spot.id === 'doorGarden') changeScene(state, 'garden');
    else if (spot.id === 'doorLamp') changeScene(state, 'lamp');
    else if (spot.id === 'doorCottage' || spot.id === 'stairsDown') changeScene(state, 'cottage');
    return 'click';
  }
  if (spot.kind === 'npc') {
    say(state, 'Pip', pipLine(state));
    return 'click';
  }
  if (itemId) return useItemOnHotspot(state, itemId, spot);
  switch (spot.id) {
    case 'teapot':
      if (!f.keyFound) return findBrassKey(state);
      break;
    case 'drawer':
      if (!f.drawerOpen) {
        if (hasItem(state, 'key')) return openDeskDrawer(state);
        const [speaker, text] = examineLine(state, 'drawer');
        say(state, speaker, text);
        return 'error';
      }
      break;
    case 'shedDoor':
      if (!f.shedOpen) {
        if (hasItem(state, 'oil')) return openShedDoor(state);
        const [speaker, text] = examineLine(state, 'shedDoor');
        say(state, speaker, text);
        return 'error';
      }
      break;
    case 'reservoir':
      if (!f.oilFilled) {
        if (hasItem(state, 'oil')) return fillReservoir(state);
        const [speaker, text] = examineLine(state, 'reservoir');
        say(state, speaker, text);
        return 'error';
      }
      break;
    case 'lens':
      if (!f.lensClean) {
        if (hasItem(state, 'cloth')) return cleanLens(state);
        const [speaker, text] = examineLine(state, 'lens');
        say(state, speaker, text);
        return 'error';
      }
      break;
    case 'crankSocket':
      if (!f.crankFixed) {
        if (hasItem(state, 'crank')) return fixCrank(state);
        const [speaker, text] = examineLine(state, 'crankSocket');
        say(state, speaker, text);
        return 'error';
      }
      break;
    case 'wick':
      if (!f.lampLit) {
        if (hasItem(state, 'matches')) {
          if (!f.oilFilled || !f.lensClean || !f.crankFixed) {
            const [speaker, text] = examineLine(state, 'wick');
            say(state, speaker, text);
            return 'error';
          }
          return lightLamp(state);
        }
        const [speaker, text] = examineLine(state, 'wick');
        say(state, speaker, text);
        return 'error';
      }
      break;
    default:
      break;
  }
  const [speaker, text] = examineLine(state, spot.id);
  say(state, speaker, text);
  return 'click';
}
