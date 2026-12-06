// Every click and keypress, translated into game moves. One job: read the
// pointer and the keyboard, and tell the game what the player meant.
// - Clicking a hotspot walks Nia over, then uses it when she arrives.
// - Clicking an inventory slot selects that item; clicking again deselects.
// - Clicking while someone speaks advances the dialogue first.
// - Number keys 1-6 pick inventory slots, Esc deselects, M mutes, Space advances.

import { INVENTORY, WALK_SPEED } from './config.js';
import { activateHotspot, hotspotAt } from './world.js';
import { advanceDialogue, currentDialogue, hasItem } from './state.js';
import { playSound, toggleMute, unlockAudio } from './audio.js';

/** Convert a pointer event into logical-field coordinates. */
export function toField(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

/** The inventory slot under a point, or -1. */
function inventorySlotAt(x, y) {
  const inv = INVENTORY;
  if (y < inv.y || y > inv.y + inv.slot) return -1;
  for (let i = 0; i < inv.slots; i++) {
    const sx = 150 + i * (inv.slot + inv.gap);
    if (x >= sx && x <= sx + inv.slot) return i;
  }
  return -1;
}

/** The mute button, top right of the bar. */
function muteButtonAt(x, y) {
  return x >= 1120 && x <= 1270 && y >= 4 && y <= 36;
}

/** Send Nia walking toward a hotspot; the action runs when she arrives. */
function walkToHotspot(state, spot) {
  state.player.targetX = spot.x + spot.w / 2;
  state.player.walking = true;
  state.pendingAction = { spot, itemId: state.selected };
}

/** Move the player a step toward the target. Returns true on arrival. */
export function stepPlayer(state, dt) {
  const p = state.player;
  if (!p.walking) return false;
  const dx = p.targetX - p.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    p.x = p.targetX;
    p.walking = false;
    return true;
  }
  p.facing = dx > 0 ? 1 : -1;
  p.x += Math.sign(dx) * step;
  p.bob += dt;
  return false;
}

/** Run the action that was waiting for Nia to arrive. */
export function runPendingAction(state) {
  if (!state.pendingAction) return;
  const { spot, itemId } = state.pendingAction;
  state.pendingAction = null;
  const sound = activateHotspot(state, spot, itemId);
  if (sound) playSound(sound);
}

/** One pointer click, in logical coordinates. */
export function handleClick(state, x, y, canvas) {
  unlockAudio();
  if (state.screen === 'title') {
    state.screen = 'play';
    state.startedAt = performance.now();
    playSound('click');
    return;
  }
  if (state.screen === 'win') {
    window.location.reload();
    return;
  }
  if (currentDialogue(state)) {
    advanceDialogue(state);
    playSound('click');
    return;
  }
  if (muteButtonAt(x, y)) {
    state.muted = toggleMute();
    return;
  }
  const slot = inventorySlotAt(x, y);
  if (slot >= 0) {
    const itemId = state.inventory[slot];
    if (itemId) {
      state.selected = state.selected === itemId ? null : itemId;
      playSound('click');
    }
    return;
  }
  const spot = hotspotAt(state, x, y);
  if (spot) {
    walkToHotspot(state, spot);
    return;
  }
  // Empty floor: just walk there.
  state.player.targetX = x;
  state.player.walking = true;
  state.pendingAction = null;
  playSound('click');
}

/** Hover tracking: what the cursor rests on, and where it is. */
export function handleHover(state, x, y) {
  state.mouse = { x, y };
  if (state.screen !== 'play' || currentDialogue(state)) {
    state.hover = null;
    return;
  }
  state.hover = hotspotAt(state, x, y);
}

/** Keyboard: number keys pick pockets, Esc clears, M mutes, Space talks on. */
export function handleKey(state, event) {
  if (state.screen !== 'play') return;
  if (event.key >= '1' && event.key <= '6') {
    const itemId = state.inventory[Number(event.key) - 1];
    if (itemId) {
      state.selected = state.selected === itemId ? null : itemId;
      playSound('click');
    }
    return;
  }
  if (event.key === 'Escape') {
    if (currentDialogue(state)) advanceDialogue(state);
    else state.selected = null;
    return;
  }
  if (event.key === 'm' || event.key === 'M') {
    state.muted = toggleMute();
    return;
  }
  if (event.key === ' ' || event.key === 'Enter') {
    if (currentDialogue(state)) advanceDialogue(state);
  }
}

/** The cursor the canvas shows: a pointer over anything usable. */
export function cursorFor(state) {
  if (state.screen !== 'play') return 'pointer';
  if (currentDialogue(state)) return 'pointer';
  return state.hover ? 'pointer' : 'default';
}
