// Boot and the one loop: the world advances in real time (Wren walks, the
// sea moves, the lamp beam sweeps) and the renderer paints what is there.
// The game moves between three screens: title, play and won.
//
// ?seed=N fixes the decorative sky, sea and stars. ?shot=start|play|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.

import { createGame, updateWalk } from './state.js';
import { createInput } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  canvas.width = 1280;
  canvas.height = 800;
}

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  fitCanvas();
  const game = stageShot(name, seed);
  // A read-only handle for tests and debugging: the live game state.
  window.__game = game;
  let painted = 0;
  function paint() {
    draw(ctx, game);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  fitCanvas();
  let game = createGame(seed);
  // A read-only handle for tests and debugging: the live game state.
  window.__game = game;
  const input = createInput(canvas, game, {
    onStart() {
      announce('Playing. The lamp is dark, and the ship comes at midnight.');
    },
    onRestart(fresh) {
      game = fresh;
      window.__game = game;
      input.setGame(game);
      announce('A new night. The lamp is dark again.');
    },
  });

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    if (game.screen === 'play') updateWalk(game, dt);
    else game.time += dt;
    draw(ctx, game);
  }

  announce('The Last Lamp. Click anywhere to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
