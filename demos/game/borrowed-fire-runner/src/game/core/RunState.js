import { CONFIG } from '../config.js';

export function initialState() {
  return {
    mode: 'ready', time: 0, distance: 0, speed: CONFIG.startSpeed,
    x: 0, y: 0, vy: 0, lane: 0, lean: 0, jumpBuffer: 0,
    hp: CONFIG.maxHp, maxHp: CONFIG.maxHp,
    wood: 0, score: 0, energy: 0, maxEnergy: CONFIG.maxEnergy,
    dash: 0, debt: 0, hit: 0, dashSpeed: 0, debtStart: -1, debtEnd: -1,
    entities: []
  };
}

/** Only quantised HUD values cross the game/UI boundary. */
export function snapshotOf(s) {
  return {
    mode: s.mode, time: Math.floor(s.time), distance: Math.floor(s.distance),
    speed: Math.round(s.speed * 10) / 10, hp: s.hp, maxHp: s.maxHp, wood: s.wood,
    score: s.score, energy: s.energy, maxEnergy: s.maxEnergy,
    dash: Math.ceil(s.dash * 10) / 10, debt: Math.max(0, Math.ceil(s.debt - 1e-8)),
    hit: Math.ceil(s.hit * 10) / 10
  };
}
