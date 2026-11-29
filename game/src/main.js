// Ashfall Arena: boot and the fixed-timestep game loop.
// One file, one job: wire the canvas, input, engine and renderer together.

import { VIEW_H, VIEW_W } from './config.js';
import { Engine } from './engine.js';
import { Input } from './input.js';
import { render } from './render.js';
import { buildShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const engine = new Engine();
const input = new Input();
input.attach();

if (shotName) {
  // Staged capture: build one exact frame, draw it once, and stop. No loop,
  // so the captured pixels depend only on the fixed seed and tick counts.
  buildShot(engine, shotName);
  render(ctx, engine);
  document.title = 'SHOT-READY';
} else {
  let last = performance.now();
  let acc = 0;
  const STEP_MS = 1000 / 60;
  function frame(now) {
    requestAnimationFrame(frame);
    let elapsed = now - last;
    last = now;
    if (elapsed > 250) elapsed = 250;
    acc += elapsed;
    while (acc >= STEP_MS) {
      acc -= STEP_MS;
      engine.step(input);
    }
    render(ctx, engine);
  }
  requestAnimationFrame(frame);
}
