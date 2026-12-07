// The game state and every action a click can cause. The renderer only reads
// this; input only calls these functions, so a scripted playthrough and a
// human one run the exact same rules.

import { createRng, range } from './rng.js';
import { ITEMS } from './items.js';
import { sfxClick, sfxKnock, sfxPickup, sfxSolve, sfxWin } from './audio.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const SCENE_H = 640;
export const DIALOG_H = 80;
export const INV_Y = 720;

export const START_ITEMS = ['letter', 'lantern'];

/** Build a fresh game. `seed` fixes the decorative sky, sea and stars. */
export function createGame(seed) {
  const rng = createRng(seed);
  const decor = {
    stars: Array.from({ length: 90 }, () => ({
      x: range(rng, 0, VIEW_W),
      y: range(rng, 0, 300),
      r: range(rng, 0.6, 2.1),
      tw: range(rng, 0, Math.PI * 2),
    })),
    waves: Array.from({ length: 26 }, () => ({
      x: range(rng, 0, VIEW_W),
      y: range(rng, 470, 620),
      len: range(rng, 30, 90),
      ph: range(rng, 0, Math.PI * 2),
    })),
    gulls: Array.from({ length: 5 }, () => ({
      x: range(rng, 60, 700),
      y: range(rng, 70, 170),
      s: range(rng, 0.7, 1.3),
    })),
    dust: Array.from({ length: 40 }, () => ({
      x: range(rng, 0, VIEW_W),
      y: range(rng, 0, SCENE_H),
      r: range(rng, 0.8, 2.4),
      ph: range(rng, 0, Math.PI * 2),
    })),
  };
  return {
    seed,
    screen: 'title', // title | play | won
    scene: 'cliff', // cliff | room | lamp
    inventory: [...START_ITEMS],
    selected: null, // an item id, or null
    hover: null, // { kind: 'hotspot'|'slot', id } or null
    flags: {
      metMarlow: false,
      hasKey: false,
      doorOpen: false,
      roomLit: false,
      hasOil: false,
      hasMatches: false,
      hasCloth: false,
      lensClean: false,
      oilFilled: false,
      wickLit: false,
    },
    dialogue: null, // { speaker, text }
    wren: { x: 250, targetX: 250, facing: 1, walking: false },
    decor,
    time: 0, // seconds since the game started, drives pulsing and the beam
    muted: false,
  };
}

/** Say a line. `speaker` is 'Marlow', 'Wren', or '—' for narration. */
export function say(game, speaker, text) {
  game.dialogue = { speaker, text };
}

/** Clear the dialogue bar. */
export function clearDialogue(game) {
  game.dialogue = null;
}

/** True when the player carries `item`. */
export function hasItem(game, item) {
  return game.inventory.includes(item);
}

/** Add an item to the inventory (once) and announce it. */
export function takeItem(game, item) {
  if (hasItem(game, item)) return false;
  game.inventory.push(item);
  say(game, 'Wren', `Picked up: ${ITEMS[item].name}. ${ITEMS[item].blurb}`);
  sfxPickup();
  return true;
}

/** Switch to another scene and put Wren by its entrance. */
export function goScene(game, scene, wrenX) {
  game.scene = scene;
  game.selected = null;
  game.wren.x = wrenX;
  game.wren.targetX = wrenX;
  game.wren.facing = 1;
}

/** Walk Wren toward a point on the floor (called on an empty-floor click). */
export function walkTo(game, x) {
  const clamped = Math.max(60, Math.min(VIEW_W - 60, x));
  game.wren.targetX = clamped;
  game.wren.facing = clamped >= game.wren.x ? 1 : -1;
  game.wren.walking = true;
  sfxClick();
}

/** Advance the walk a frame. `dt` is seconds. */
export function updateWalk(game, dt) {
  game.time += dt;
  const w = game.wren;
  if (!w.walking) return;
  const speed = 260;
  const dx = w.targetX - w.x;
  const step = speed * dt;
  if (Math.abs(dx) <= step) {
    w.x = w.targetX;
    w.walking = false;
  } else {
    w.x += Math.sign(dx) * step;
  }
}

/** Check the win condition after any lamp-room action. */
function checkWin(game) {
  const f = game.flags;
  if (f.oilFilled && f.lensClean && f.wickLit && game.screen !== 'won') {
    game.screen = 'won';
    game.selected = null;
    sfxWin();
    say(game, 'Marlow', 'She burns! The ship will see her now — you did it, Keeper!');
  }
}

// ---- Marlow: the one NPC, who remembers what you have done ----

function talkMarlow(game) {
  const f = game.flags;
  if (game.screen === 'won') {
    say(game, 'Marlow', 'Three dark nights, and you lit her on the fourth. The harbour owes you one, Keeper.');
    return;
  }
  if (f.doorOpen) {
    say(game, 'Marlow', 'In you go, then. Oil in the cupboard, matches on the desk — mind the stairs, they creak.');
    return;
  }
  if (f.hasKey) {
    say(game, 'Marlow', 'You found the key, eh? The old keeper hid it under that stone years ago. The door will open now.');
    return;
  }
  if (!f.metMarlow) {
    f.metMarlow = true;
    say(game, 'Marlow', "The lamp's been dark three nights, Wren. The supply ship comes at midnight — no light, no harbour. The keeper left his key somewhere near the door, he always did.");
    return;
  }
  say(game, 'Marlow', 'The key, Wren. Look low, near the door. Stones keep secrets better than men.');
}

// ---- Hotspot actions, one per hotspot id ----

function actCliff(game, id, item) {
  const f = game.flags;
  if (id === 'stone') {
    if (item) return say(game, 'Wren', 'Nothing to use on a stone — unless it is a key-shaped stone.');
    if (f.hasKey) return say(game, 'Wren', 'Just a loose stone now. The key is in my pocket.');
    f.hasKey = true;
    takeItem(game, 'key');
    say(game, 'Wren', 'Under the stone — a brass key, still warm from the sun. Marlow was right.');
    return;
  }
  if (id === 'marlow') {
    if (item) return say(game, 'Wren', 'Marlow has seen enough strange gifts. Best not.');
    talkMarlow(game);
    sfxClick();
    return;
  }
  if (id === 'door') {
    if (item === 'key' || (item === null && f.hasKey && !f.doorOpen)) {
      if (f.doorOpen) return goScene(game, 'room', 150);
      f.doorOpen = true;
      sfxKnock();
      say(game, 'Wren', 'The key turns with a rusty groan. The lighthouse door swings open.');
      return;
    }
    if (item) return say(game, 'Wren', `That does not belong in a door lock.`);
    if (f.doorOpen) return goScene(game, 'room', 150);
    sfxKnock();
    say(game, 'Wren', 'Locked fast. The keeper must keep his key somewhere close by.');
    return;
  }
  if (id === 'tower') {
    if (item) return say(game, 'Wren', 'The tower is stone and iron. It needs a lamp, not that.');
    say(game, 'Wren', 'The lighthouse stands dark against the dusk. Its lamp has not burned in three nights.');
    return;
  }
  if (id === 'sea') {
    if (item) return say(game, 'Wren', 'The sea takes what it is given. I will keep this.');
    say(game, 'Wren', 'Far off, a ship’s lights. The supply ship — due at midnight, with no lamp to guide her in.');
    return;
  }
}

function actRoom(game, id, item) {
  const f = game.flags;
  if (id === 'cupboard') {
    if (item) return say(game, 'Wren', 'The cupboard is for keeping things, not for using them on.');
    if (!f.roomLit) return say(game, 'Wren', 'Too dark to see inside. I need light in here first.');
    if (f.hasOil) return say(game, 'Wren', 'Empty now, save for dust and a spider who objects.');
    f.hasOil = true;
    takeItem(game, 'oil');
    say(game, 'Wren', 'The oil can — heavy, and full. One piece of the puzzle.');
    return;
  }
  if (id === 'desk') {
    if (item) return say(game, 'Wren', 'The desk is covered in old charts. Nothing fits here.');
    if (!f.roomLit) return say(game, 'Wren', 'Too dark to read anything. I need light in here first.');
    if (f.hasMatches) return say(game, 'Wren', 'Charts, a pencil stub, and the keeper’s log. “Lens sooty. Wick damp. Oil low.” — he knew.');
    f.hasMatches = true;
    takeItem(game, 'matches');
    say(game, 'Wren', 'A box of matches, dry as bone. And the keeper’s log: “Lens sooty. Wick damp. Oil low.”');
    return;
  }
  if (id === 'cloth') {
    if (item) return say(game, 'Wren', 'The cloth hangs by the door, waiting to be useful.');
    if (!f.roomLit) return say(game, 'Wren', 'Something hangs by the door, but I cannot see what in the dark.');
    if (f.hasCloth) return say(game, 'Wren', 'The hook is bare. The cloth is in my pack.');
    f.hasCloth = true;
    takeItem(game, 'cloth');
    say(game, 'Wren', 'A soft cleaning cloth. The lens upstairs has not seen one in years.');
    return;
  }
  if (id === 'hanglamp') {
    if (item === 'lantern') {
      if (f.roomLit) return say(game, 'Wren', 'The lamp is already burning. The room is warm and bright.');
      f.roomLit = true;
      sfxSolve();
      say(game, 'Wren', 'I hang my lantern on the hook — and the keeper’s room wakes up. Cupboard, desk, stairs… all here.');
      return;
    }
    if (item) return say(game, 'Wren', 'The hanging lamp only wants a flame.');
    if (f.roomLit) return say(game, 'Wren', 'My lantern burns on its hook, throwing warm light over the room.');
    say(game, 'Wren', 'A hanging lamp, cold and dark. If I had a light of my own, I could hang it here.');
    return;
  }
  if (id === 'stairsUp') {
    if (item) return say(game, 'Wren', 'The stairs lead up, not anywhere else.');
    goScene(game, 'lamp', 1080);
    say(game, 'Wren', 'Up the spiral stairs, past the sleeping gulls — the lamp room at last.');
    sfxKnock();
    return;
  }
  if (id === 'doorOut') {
    if (item) return say(game, 'Wren', 'Outside is the cliff path. This can wait.');
    goScene(game, 'cliff', 1010);
    say(game, 'Wren', 'Back out onto the cliff path. The sea air is cold after the warm room.');
    return;
  }
}

function actLamp(game, id, item) {
  const f = game.flags;
  if (id === 'lamp') {
    if (item === 'oil') {
      if (f.oilFilled) return say(game, 'Wren', 'The reservoir is already full. No more will fit.');
      f.oilFilled = true;
      sfxSolve();
      say(game, 'Wren', 'I pour the oil in, slow and steady. The reservoir is full — the lamp can drink again.');
      checkWin(game);
      return;
    }
    if (item === 'matches') {
      if (f.wickLit) return say(game, 'Wren', 'The wick is already burning. No need to waste a match.');
      if (!f.oilFilled) return say(game, 'Wren', 'The reservoir is dry — a match would only scorch the wick. It needs oil first.');
      f.wickLit = true;
      sfxSolve();
      if (!f.lensClean) {
        say(game, 'Wren', 'The wick catches! But the lens is sooty — the beam is weak and grey. The lens must be cleaned.');
      } else {
        say(game, 'Wren', 'The wick catches, the flame steadies — and the clean lens throws the light far out to sea!');
      }
      checkWin(game);
      return;
    }
    if (item) return say(game, 'Wren', 'The lamp only wants oil, a match, and a clean lens.');
    if (f.wickLit) return say(game, 'Wren', f.lensClean ? 'The lamp burns bright and true. The beam sweeps the sea.' : 'The lamp burns — but through a sooty lens, its beam is weak and grey.');
    if (f.oilFilled) return say(game, 'Wren', 'The reservoir is full, the wick is trimmed. All it needs now is a match.');
    say(game, 'Wren', 'The great lamp, cold and dark. Its reservoir is dry and its wick is unlit.');
    return;
  }
  if (id === 'lens') {
    if (item === 'cloth') {
      if (f.lensClean) return say(game, 'Wren', 'The lens already gleams. I can see my own face in it.');
      f.lensClean = true;
      sfxSolve();
      say(game, 'Wren', 'I wipe away three nights of soot. The lens gleams — it will throw the light for miles.');
      checkWin(game);
      return;
    }
    if (item) return say(game, 'Wren', 'The lens only wants a soft cloth and a patient hand.');
    if (f.lensClean) return say(game, 'Wren', 'The lens gleams, clean as a new coin.');
    say(game, 'Wren', 'The great lens, grey with soot. No light could shine clean through that.');
    return;
  }
  if (id === 'window') {
    if (item) return say(game, 'Wren', 'The window shows the sea. Nothing to use on a view.');
    say(game, 'Wren', 'Through the glass: the sea, the rocks, and the ship’s lights, closer now. Midnight is coming.');
    return;
  }
  if (id === 'stairsDown') {
    if (item) return say(game, 'Wren', 'Down is down. The stairs do not take gifts.');
    goScene(game, 'room', 1080);
    say(game, 'Wren', 'Down the spiral stairs to the keeper’s room.');
    return;
  }
}

/**
 * The one entry point for a hotspot click. `item` is the selected inventory
 * item id, or null for a plain click. Returns true when the click did
 * something (so the caller knows not to treat it as a walk).
 */
export function clickHotspot(game, id, item) {
  if (game.screen !== 'play') return false;
  game.selected = null;
  if (game.scene === 'cliff') actCliff(game, id, item);
  else if (game.scene === 'room') actRoom(game, id, item);
  else if (game.scene === 'lamp') actLamp(game, id, item);
  return true;
}

/** Start a new game from the title screen. */
export function startGame(game) {
  game.screen = 'play';
  game.scene = 'cliff';
  say(game, 'Marlow', "The lamp's been dark three nights, Wren. The supply ship comes at midnight — no light, no harbour.");
  game.flags.metMarlow = true;
}
