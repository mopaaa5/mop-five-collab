import { CONFIG } from '../config.js';
import { createObstacleRegistry } from './ObstacleRegistry.js';

function advanceDebtHand(s, e, emit) {
  if (e.warnedAt == null && e.z >= -s.speed * CONFIG.handArrivalLead) {
    e.warnedAt = s.time;
    e.warning = true;
    emit('warning', e);
  }
  if (e.warnedAt == null) return;
  const age = s.time - e.warnedAt;
  e.warningProgress = Math.min(1, age / CONFIG.paperLead);
  if (age + 1e-8 < CONFIG.paperLead) return;
  if (!e.active) emit('extend', e);
  e.warning = false;
  e.active = true;
  e.progress = Math.min(1, Math.max(0, (age - CONFIG.paperLead) / CONFIG.handRise));
}

// Authored order also defines the original equal-weight random intervals.
export const runnerObstacles = createObstacleRegistry([
  {
    id: 'rock',
    spawn: { weight: 1, initiallyActive: true },
    collision: { type: 'damage', box: { x: 0.84, z: 0.76, height: 1.10 } },
    appearance: { model: 'boulder', scale: 1 }
  },
  {
    id: 'weight',
    spawn: { weight: 1, initiallyActive: true },
    collision: { type: 'damage', box: { x: 0.82, z: 0.60, height: 1.24 } },
    appearance: { model: 'scaleWeight', scale: 1 }
  },
  {
    id: 'hand',
    spawn: { weight: 1, initiallyActive: false },
    collision: { type: 'damage', box: { x: 0.94, z: 0.63, height: 1.50 } },
    appearance: { model: 'debtHand', scale: 1 },
    advance: advanceDebtHand
  }
]);
