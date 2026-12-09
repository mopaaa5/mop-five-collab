import { CONFIG } from '../config.js';

export function gatherWood(s, entity, emit) {
  const before = s.energy;
  s.wood += 1;
  s.score += CONFIG.woodScore;
  s.energy = Math.min(s.maxEnergy, s.energy + 1);
  emit('wood', entity, { amount: CONFIG.woodScore });
  if (s.energy === s.maxEnergy && before !== s.maxEnergy) emit('ready', entity);
}
