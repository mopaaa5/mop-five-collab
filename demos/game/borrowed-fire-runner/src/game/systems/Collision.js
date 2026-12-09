import { CONFIG } from '../config.js';
import { gatherOil, takeHit } from './Lantern.js';
import { gatherWood } from './Score.js';

function updateHand(s, e, emit) {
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

export function updateEntities(s, emit) {
  const { obstacles, pickup, slash, retireBehind } = CONFIG.collision;
  for (const e of s.entities) {
    if (s.mode !== 'running') break;
    e.z = s.distance - e.at;
    if (e.kind === 'hand') updateHand(s, e, emit);
    if (e.passed || !e.active) continue;

    const dx = Math.abs(e.x - s.x);
    const box = obstacles[e.kind];
    if (!box) {
      if (dx > pickup.x || Math.abs(e.z) > pickup.z || s.y > pickup.height) continue;
      e.removed = true;
      if (e.kind === 'wood') gatherWood(s, e, emit);
      else if (e.kind === 'oil') gatherOil(s, e, emit);
      continue;
    }
    if (s.dash > 0 && dx <= slash.x && e.z >= -slash.forward && e.z <= slash.behind) {
      e.removed = true;
      emit('break', e);
    } else if (dx <= box.x && Math.abs(e.z) <= box.z && s.y < box.height) {
      takeHit(s, e, emit);
      e.passed = true;
    }
  }

  // Compact in place so renderers can keep a stable reference to the array.
  let write = 0;
  for (const e of s.entities) {
    if (!e.removed && e.z < retireBehind) s.entities[write++] = e;
  }
  s.entities.length = write;
}
