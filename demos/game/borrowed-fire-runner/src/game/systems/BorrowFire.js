import { CONFIG, paceAt } from '../config.js';

export function borrow(s, emit) {
  if (s.energy < s.maxEnergy || s.dash > 0) return false;
  s.energy = 0;
  s.dash = CONFIG.dashDuration;
  s.dashSpeed = paceAt(s.distance) * CONFIG.dashMultiplier;
  s.speed = s.dashSpeed;
  // A second loan can be taken once charged. Any unpaid metres carry over.
  const unpaid = s.debt;
  s.debt = 0;
  s.debtStart = s.distance + s.dashSpeed * s.dash;
  s.debtEnd = s.debtStart + unpaid + CONFIG.debtDistance;
  emit('borrow');
  return true;
}

export function advanceBorrow(s, dt, emit) {
  if (s.dash > 0) {
    s.dash = Math.max(0, s.dash - dt);
    if (s.dash < 1e-8) {
      s.dash = 0;
      s.debt = Math.max(0, s.debtEnd - s.distance);
      s.speed = paceAt(s.distance);
      emit('debt');
    }
  } else if (s.debt > 0) {
    s.debt = Math.max(0, s.debtEnd - s.distance);
    if (s.debt === 0) {
      s.debtStart = -1;
      s.debtEnd = -1;
      emit('repaid');
    }
  }
}
