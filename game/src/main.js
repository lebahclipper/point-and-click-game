// The game's front door: boot, loop, and the two special modes.
// - `?shot=<name>` stages a screenshot pose (see shots.js).
// - `?selftest=1` plays the whole game with scripted clicks and reports
//   PASS or FAIL in the document title and in #selftest, for headless runs.
// The loop runs on a fixed 60 Hz step with an accumulator, so the game plays
// the same on any display rate. Nothing here is random: the only clock is the
// one the game itself keeps.

import { BEST_KEY, FIELD, STEP } from './config.js';
import { freshState } from './state.js';
import { draw } from './render.js';
import { cursorFor, handleClick, handleHover, handleKey, runPendingAction, stepPlayer } from './input.js';
import { activateHotspot, hotspotAt } from './world.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);

const state = freshState();

/** Keep the canvas at the window's size, letterboxed to the field. */
function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale);
  canvas.height = Math.round(FIELD.height * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
}
window.addEventListener('resize', resize);
resize();

/** Draw the frame, scaling the logical field onto the canvas. */
function frame() {
  ctx.save();
  ctx.scale(canvas.width / FIELD.width, canvas.height / FIELD.height);
  draw(ctx, state);
  ctx.restore();
  canvas.style.cursor = cursorFor(state);
  const line = state.screen === 'title'
    ? 'The Last Light of Gull Rock. Click to begin.'
    : state.screen === 'win'
      ? 'The light is lit. The boat is safe.'
      : `${state.scene}, ${state.puzzlesSolved} of ${state.totalPuzzles} puzzles solved.`;
  if (status.textContent !== line) status.textContent = line;
}

/** One fixed simulation step: walk, arrive, act, count the clock. */
function update(dt) {
  if (state.screen !== 'play') return;
  if (state.startedAt > 0) state.elapsedMs = performance.now() - state.startedAt;
  if (stepPlayer(state, dt)) runPendingAction(state);
}

let last = performance.now();
let acc = 0;
function loop(now) {
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    update(STEP);
    acc -= STEP;
  }
  frame();
  requestAnimationFrame(loop);
}

canvas.addEventListener('pointermove', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (FIELD.width / rect.width);
  const y = (event.clientY - rect.top) * (FIELD.height / rect.height);
  handleHover(state, x, y);
});
canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (FIELD.width / rect.width);
  const y = (event.clientY - rect.top) * (FIELD.height / rect.height);
  handleClick(state, x, y, canvas);
});
window.addEventListener('keydown', (event) => handleKey(state, event));

/** Remember the best winning time on this browser. */
function saveBestTime() {
  try {
    const best = Number(window.localStorage.getItem(BEST_KEY) || 0);
    if (best === 0 || state.winAt < best) {
      window.localStorage.setItem(BEST_KEY, String(state.winAt));
    }
  } catch {
    // A browser that blocks storage still plays the game.
  }
}
const winWatcher = setInterval(() => {
  if (state.screen === 'win' && state.winAt > 0) {
    saveBestTime();
    clearInterval(winWatcher);
  }
}, 500);

/** Stage a screenshot pose before the first frame. */
const shot = params.get('shot');
if (shot) {
  stageShot(state, shot);
  state.startedAt = 0;
}

/* ------------------------------------------------------------------ */
/* Self-test: play the whole game with scripted clicks.                */
/* ------------------------------------------------------------------ */

/** Click a hotspot by id, walking Nia there first, then wait for the action. */
async function clickHotspot(id) {
  const room = state.scene;
  const { ROOMS } = await import('./world.js');
  const spot = ROOMS[room].hotspots.find((h) => h.id === id);
  if (!spot) throw new Error(`no hotspot ${id} in ${room}`);
  state.player.targetX = spot.x + spot.w / 2;
  state.player.walking = true;
  state.pendingAction = { spot, itemId: state.selected };
  const deadline = Date.now() + 8000;
  // The test pumps the walk itself with its own timer, instead of waiting on
  // the animation-frame loop: in a headless run frames are produced only
  // sparingly, so the loop alone would not get Nia there in time. The pump
  // calls the same step and action functions the loop calls.
  while (state.pendingAction && Date.now() < deadline) {
    if (stepPlayer(state, STEP)) runPendingAction(state);
    await new Promise((resolve) => setTimeout(resolve, 16));
  }
  if (state.pendingAction) throw new Error(`Nia never reached ${id}`);
  await new Promise((resolve) => setTimeout(resolve, 120));
}

/** Walk to a scene exit and wait for the room to change. */
async function goThrough(exitId) {
  const before = state.scene;
  await clickHotspot(exitId);
  const deadline = Date.now() + 3000;
  while (state.scene === before && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 60));
  }
  if (state.scene === before) throw new Error(`exit ${exitId} did not change the room`);
}

/** Advance every queued dialogue line. */
function clearDialogue() {
  while (state.dialogue.length > 0) state.dialogue.shift();
}

/** The full winning path, in the order a player would find it. */
async function runSelfTest() {
  const steps = [];
  const check = (name, ok) => {
    steps.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
    if (!ok) throw new Error(name);
  };
  try {
    handleClick(state, 640, 400, canvas);
    check('title starts the game', state.screen === 'play');
    await clickHotspot('teapot');
    clearDialogue();
    check('teapot gives the brass key', state.inventory.includes('key'));
    await clickHotspot('drawer');
    clearDialogue();
    check('drawer gives oil and matches', state.inventory.includes('oil') && state.inventory.includes('matches'));
    await goThrough('doorGarden');
    check('garden door changes the room', state.scene === 'garden');
    await clickHotspot('shedDoor');
    clearDialogue();
    check('shed gives crank and cloth', state.inventory.includes('crank') && state.inventory.includes('cloth'));
    await goThrough('doorCottage');
    check('cottage door returns home', state.scene === 'cottage');
    await goThrough('doorLamp');
    check('lamp stairs change the room', state.scene === 'lamp');
    await clickHotspot('reservoir');
    clearDialogue();
    check('reservoir fills with oil', state.flags.oilFilled);
    await clickHotspot('lens');
    clearDialogue();
    check('lens is cleaned', state.flags.lensClean);
    await clickHotspot('crankSocket');
    clearDialogue();
    check('crank is fixed', state.flags.crankFixed);
    await clickHotspot('wick');
    check('the lamp lights and the game is won', state.screen === 'win' && state.flags.lampLit);
    check('all seven puzzles solved', state.puzzlesSolved === 7);
    const report = `SELFTEST PASS\n${steps.join('\n')}`;
    document.title = 'SELFTEST PASS';
    document.getElementById('selftest').textContent = report;
  } catch (err) {
    const report = `SELFTEST FAIL: ${err.message}\n${steps.join('\n')}`;
    document.title = 'SELFTEST FAIL';
    document.getElementById('selftest').textContent = report;
  }
}

if (params.get('selftest') === '1') {
  state.startedAt = performance.now();
  setTimeout(runSelfTest, 400);
}

requestAnimationFrame(loop);
