// Mouse (and touch) input: hover tracking with a tooltip cursor, clicks on
// hotspots, inventory slots, the dialogue bar and empty floor, plus the
// keyboard shortcuts. All coordinates are converted into the game's
// 1280x800 view space, whatever the window size.

import { DIALOG_H, INV_Y, SCENE_H, VIEW_H, VIEW_W, clearDialogue, clickHotspot, startGame, walkTo } from './state.js';
import { SCENES } from './scenes.js';
import { slotRect } from './render.js';
import { ensureAudio, toggleMute } from './audio.js';
import { createGame } from './state.js';

/** Convert a pointer event into view coordinates. */
function toView(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = VIEW_W / rect.width;
  const scaleY = VIEW_H / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

/** Which hotspot (if any) contains the point. */
function hotspotAt(game, x, y) {
  if (y > SCENE_H) return null;
  for (const hs of SCENES[game.scene].hotspots) {
    if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs;
  }
  return null;
}

/** Which inventory slot index (if any) contains the point. */
function slotAt(game, x, y) {
  if (y < INV_Y) return -1;
  for (let i = 0; i < game.inventory.length; i += 1) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

/**
 * Attach input to the canvas. `onRestart` is called with a fresh game when
 * the player clicks through the victory screen; the main loop swaps it in.
 */
export function createInput(canvas, game, hooks) {
  let current = game;

  function setGame(next) {
    current = next;
  }

  function updateHover(point) {
    const g = current;
    g.mouse = point;
    if (g.screen !== 'play') {
      g.hover = null;
      canvas.style.cursor = 'pointer';
      return;
    }
    const hs = hotspotAt(g, point.x, point.y);
    if (hs) {
      g.hover = { kind: 'hotspot', id: hs.id };
      canvas.style.cursor = 'pointer';
      return;
    }
    const slot = slotAt(g, point.x, point.y);
    if (slot >= 0) {
      g.hover = { kind: 'slot', id: g.inventory[slot] };
      canvas.style.cursor = 'pointer';
      return;
    }
    g.hover = null;
    canvas.style.cursor = g.selected ? 'crosshair' : 'default';
  }

  function click(point) {
    const g = current;
    ensureAudio();
    if (g.screen === 'title') {
      startGame(g);
      if (hooks.onStart) hooks.onStart();
      return;
    }
    if (g.screen === 'won') {
      const fresh = createGame(g.seed);
      if (hooks.onRestart) hooks.onRestart(fresh);
      return;
    }
    // Clicking the dialogue bar dismisses the line.
    if (point.y >= SCENE_H && point.y < SCENE_H + DIALOG_H) {
      clearDialogue(g);
      return;
    }
    const slot = slotAt(g, point.x, point.y);
    if (slot >= 0) {
      const id = g.inventory[slot];
      g.selected = g.selected === id ? null : id;
      return;
    }
    const hs = hotspotAt(g, point.x, point.y);
    if (hs) {
      clickHotspot(g, hs.id, g.selected);
      return;
    }
    // Empty floor: Wren walks there.
    if (point.y <= SCENE_H) walkTo(g, point.x);
  }

  canvas.addEventListener('pointermove', (event) => {
    updateHover(toView(canvas, event));
  });
  canvas.addEventListener('pointerdown', (event) => {
    click(toView(canvas, event));
  });
  canvas.addEventListener('pointerleave', () => {
    current.hover = null;
    current.mouse = null;
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') current.selected = null;
    if (event.key === 'm' || event.key === 'M') {
      ensureAudio();
      current.muted = toggleMute();
    }
  });

  return { setGame };
}
