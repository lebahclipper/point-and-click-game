// Screenshot staging: how the game poses for each of its four pictures.
// A `?shot=` name sets the state outright, so a screenshot is a render of the
// game itself at a chosen moment — never an edited image. The presets are
// deterministic: fixed inventory, fixed flags, fixed clock.

import { addItem, say } from './state.js';

/**
 * Stage a shot by name. Returns true when the name is known.
 * The clock is frozen at a fixed moment so the rain, the beam and the
 * shimmering hotspots paint the same way in every take.
 */
export function stageShot(state, name) {
  if (name === 'title') {
    state.screen = 'title';
    state.elapsedMs = 2400;
    return true;
  }
  if (name === 'cottage') {
    state.screen = 'play';
    state.scene = 'cottage';
    state.elapsedMs = 2400;
    state.startedAt = performance.now() - 2400;
    state.flags.keyFound = true;
    state.flags.drawerOpen = true;
    addItem(state, 'key');
    addItem(state, 'oil');
    addItem(state, 'matches');
    state.puzzlesSolved = 2;
    state.player.x = 470;
    state.player.targetX = 470;
    state.player.facing = 1;
    say(state, 'Pip', 'The shed door is rusted shut. Oil those hinges, squawk!');
    state.hover = { id: 'drawer', x: 918, y: 408, w: 210, h: 150, label: 'Desk drawer', kind: 'object' };
    return true;
  }
  if (name === 'garden') {
    state.screen = 'play';
    state.scene = 'garden';
    state.elapsedMs = 2400;
    state.startedAt = performance.now() - 2400;
    state.flags.keyFound = true;
    state.flags.drawerOpen = true;
    state.flags.shedOpen = true;
    addItem(state, 'key');
    addItem(state, 'oil');
    addItem(state, 'matches');
    addItem(state, 'crank');
    addItem(state, 'cloth');
    state.puzzlesSolved = 3;
    state.selected = 'oil';
    state.player.x = 640;
    state.player.targetX = 640;
    state.player.facing = -1;
    say(state, 'Nia', 'The hinges sigh open. A crank handle — and a soft lens cloth, right where he left them.');
    state.hover = { id: 'shedDoor', x: 500, y: 300, w: 280, h: 340, label: 'Shed door', kind: 'object' };
    return true;
  }
  if (name === 'win') {
    state.screen = 'win';
    state.elapsedMs = 2400;
    state.winAt = 1000 * 60 * 4 + 32000;
    state.puzzlesSolved = 7;
    state.flags.lampLit = true;
    return true;
  }
  return false;
}
