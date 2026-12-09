import { CONFIG } from '../config.js';

export function createGameLoop(update, render) {
  let handle = null;
  let active = false;
  let last = null;
  let accumulator = 0;

  function frame(now) {
    if (!active) return;
    if (last !== null) {
      // A suspended tab or slow frame should never teleport through a gate.
      accumulator += Math.max(0, Math.min(0.10, (now - last) / 1000));
    }
    last = now;
    while (active && accumulator >= CONFIG.fixedStep) {
      accumulator -= CONFIG.fixedStep;
      update(CONFIG.fixedStep);
    }
    if (active) render(accumulator / CONFIG.fixedStep);
    if (active) handle = requestAnimationFrame(frame);
  }

  return {
    start() {
      if (active) return;
      active = true;
      last = null;
      accumulator = 0;
      handle = requestAnimationFrame(frame);
    },
    stop() {
      active = false;
      if (handle !== null) cancelAnimationFrame(handle);
      handle = null;
    }
  };
}
