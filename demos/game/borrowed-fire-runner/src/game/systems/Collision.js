import { CONFIG } from '../config.js';
import { isPickup } from '../obstacles/ObstacleRegistry.js';
import { runnerObstacles } from '../obstacles/runnerObstacles.js';
import { gatherOil } from './Lantern.js';
import { gatherWood } from './Score.js';

export function updateEntities(s, emit, registry = runnerObstacles) {
  const { pickup, slash, retireBehind } = CONFIG.collision;
  for (const e of s.entities) {
    if (s.mode !== 'running') break;
    e.z = s.distance - e.at;
    const obstacle = isPickup(e.kind) ? null : registry.get(e.kind);
    obstacle?.advance?.(s, e, emit);
    if (e.passed || !e.active) continue;

    const dx = Math.abs(e.x - s.x);
    if (!obstacle) {
      if (dx > pickup.x || Math.abs(e.z) > pickup.z || s.y > pickup.height) continue;
      e.removed = true;
      if (e.kind === 'wood') gatherWood(s, e, emit);
      else if (e.kind === 'oil') gatherOil(s, e, emit);
      continue;
    }
    const box = obstacle.collision.box;
    if (s.dash > 0 && dx <= slash.x && e.z >= -slash.forward && e.z <= slash.behind) {
      e.removed = true;
      emit('break', e);
    } else if (dx <= box.x && Math.abs(e.z) <= box.z && s.y < box.height) {
      obstacle.collision.onContact(s, e, emit);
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
