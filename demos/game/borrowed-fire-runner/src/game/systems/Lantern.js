import { CONFIG } from '../config.js';

export function gatherOil(s, entity, emit) {
  const before = s.hp;
  s.hp = Math.min(s.maxHp, s.hp + CONFIG.oilHeal);
  emit('oil', entity, { amount: s.hp - before });
}

export function takeHit(s, entity, emit) {
  if (s.dash > 0 || s.hit > 0) return false;
  s.hp = Math.max(0, s.hp - CONFIG.damage);
  s.hit = CONFIG.hitGrace;
  emit('hit', entity);
  if (s.hp === 0) {
    s.mode = 'over';
    emit('over');
  }
  return true;
}
