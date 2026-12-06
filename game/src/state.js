// The game's state: one plain object, built fresh for a new game and mutated only
// through the helpers in world.js. Nothing here draws or listens — it only holds
// what is true about the game right now.

import { GROUND_Y } from './config.js';

/** The flags every puzzle step sets. False until the player earns it. */
export function freshFlags() {
  return {
    keyFound: false,
    drawerOpen: false,
    shedOpen: false,
    oilFilled: false,
    lensClean: false,
    crankFixed: false,
    lampLit: false,
    metPip: false,
    examinedPortrait: false,
    examinedFireplace: false,
  };
}

/** A new game: title screen, cottage, empty pockets, Nia mid-room. */
export function freshState() {
  return {
    screen: 'title',
    scene: 'cottage',
    inventory: [],
    selected: null,
    flags: freshFlags(),
    dialogue: [],
    dialogueShownAt: 0,
    player: {
      x: 640,
      y: GROUND_Y,
      targetX: 640,
      walking: false,
      facing: 1,
      bob: 0,
    },
    pendingAction: null,
    hover: null,
    mouse: { x: 0, y: 0 },
    startedAt: 0,
    elapsedMs: 0,
    puzzlesSolved: 0,
    totalPuzzles: 7,
    muted: false,
    winAt: 0,
  };
}

/** Pocket helpers: the inventory strip reads these, never the array itself. */
export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selected === itemId) state.selected = null;
}

/** Queue a line of dialogue: the renderer shows the first, the rest wait. */
export function say(state, speaker, text) {
  state.dialogue.push({ speaker, text });
  if (state.dialogue.length === 1) state.dialogueShownAt = performance.now();
}

/** The line on screen now, or null when nobody is speaking. */
export function currentDialogue(state) {
  return state.dialogue.length > 0 ? state.dialogue[0] : null;
}

/** Move on to the next queued line. Returns true when a line was showing. */
export function advanceDialogue(state) {
  if (state.dialogue.length === 0) return false;
  state.dialogue.shift();
  state.dialogueShownAt = performance.now();
  return true;
}

/** Count a puzzle step solved, once per flag, for the win screen's tally. */
export function solvePuzzle(state) {
  state.puzzlesSolved = Math.min(state.totalPuzzles, state.puzzlesSolved + 1);
}

/** The game is won when the lamp burns. */
export function isWon(state) {
  return state.flags.lampLit;
}
