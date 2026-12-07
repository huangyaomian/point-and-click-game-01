// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh game, using the same action functions a human
// click calls, so every frame is what a real game really looks like — and
// the same seed always gives the same frame.
//
//   start — the first scene: Wren on the cliff path, Marlow talking, the
//           pack holding the letter and the lantern.
//   play  — mid-game: the keeper's room, lit, with the key, the oil can,
//           the matches and the cloth already found, the lamp room ahead.
//   end   — the victory screen: the lamp lit, the lens clean, the ship safe.

import { clickHotspot, createGame, startGame } from './state.js';

/** The scripted clicks that reach the keeper's room, lamp unlit. */
function reachLampRoom(game) {
  clickHotspot(game, 'stone', null); // find the brass key
  clickHotspot(game, 'door', 'key'); // unlock the door
  clickHotspot(game, 'door', null); // step inside
  clickHotspot(game, 'hanglamp', 'lantern'); // hang the lantern, light the room
  clickHotspot(game, 'cupboard', null); // take the oil can
  clickHotspot(game, 'desk', null); // take the matches
  clickHotspot(game, 'cloth', null); // take the cleaning cloth
  clickHotspot(game, 'stairsUp', null); // climb to the lamp room
}

/** The full playthrough, through to the lit lamp. */
function playToWin(game) {
  reachLampRoom(game);
  clickHotspot(game, 'lens', 'cloth'); // clean the sooty lens
  clickHotspot(game, 'lamp', 'oil'); // fill the reservoir
  clickHotspot(game, 'lamp', 'matches'); // light the wick — the lamp burns
}

/**
 * Set `game` to the named scene (start, play or end; any other name is
 * start) and return the game to draw.
 */
export function stageShot(name, seed) {
  const game = createGame(seed);
  if (name !== 'play' && name !== 'end') {
    game.screen = 'play';
    game.scene = 'cliff';
    startGame(game);
    return game;
  }
  game.screen = 'play';
  game.scene = 'cliff';
  startGame(game);
  if (name === 'play') {
    reachLampRoom(game);
    // A mid-puzzle thought line, so the play shot shows dialogue too.
    game.dialogue = {
      speaker: 'Wren',
      text: 'Oil, matches, cloth — all here. Now the lamp: fill it, clean the lens, and light the wick.',
    };
    game.wren.x = 700;
    game.wren.targetX = 700;
    return game;
  }
  playToWin(game);
  return game;
}
