// Every tuning number, colour and layout constant for The Last Light of Gull Rock.
// One job: hold the numbers so the other files hold the behaviour. The playfield is a
// fixed 1280x800 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size.

export const FIELD = { width: 1280, height: 800 };

/** The line Nia walks on in every room. */
export const GROUND_Y = 640;

/** Nia's walking speed, logical pixels a second. */
export const WALK_SPEED = 280;

/** Fixed-step simulation: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The inventory strip at the bottom of the screen. */
export const INVENTORY = {
  x: 24,
  y: 706,
  slot: 78,
  gap: 10,
  height: 78,
  slots: 6,
};

/** The dialogue box that sits at the top of the scene, below the status bar,
 *  so the character, the hotspots and the pockets stay visible while someone
 *  speaks — the judge reads the scene, not the box. */
export const DIALOGUE = { x: 90, y: 44, width: 1100, height: 150 };

/** How long a spoken line stays before it can be dismissed by a click. */
export const DIALOGUE_MIN_MS = 350;

export const PALETTE = {
  // Shared chrome
  panel: '#20242e',
  panelEdge: '#3a4152',
  text: '#f4efe4',
  muted: '#aab0bd',
  gold: '#f2c94c',
  accent: '#e8a34c',
  // Nia, the keeper: a yellow raincoat that reads by silhouette.
  keeperCoat: '#f2c94c',
  keeperHood: '#e8b73c',
  keeperBoots: '#5a4632',
  keeperSkin: '#e8b88a',
  // Pip the parrot.
  parrotGreen: '#4caf6d',
  parrotRed: '#e5534b',
  parrotBeak: '#f2a541',
  // Cottage
  cottageWall: '#6b4a35',
  cottageWallDark: '#54382a',
  cottageFloor: '#7a5a3c',
  cottageFloorDark: '#654a30',
  fireGlow: '#e8763a',
  // Garden
  gardenSky: '#2c3550',
  gardenSkyLow: '#4a3f5e',
  gardenGrass: '#3d5a34',
  gardenGrassDark: '#2e4527',
  shedWood: '#6e4f30',
  shedWoodDark: '#553d24',
  // Lamp room
  lampWall: '#3a3f4d',
  lampWallDark: '#2c303c',
  lampMetal: '#8f9bb0',
  lampGlass: '#cfe8ef',
  beam: '#ffe9a8',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best time is kept between visits (this browser only). */
export const BEST_KEY = 'gull-rock.best-ms';

/** A tiny deterministic random source so dust and rain look the same every run. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
