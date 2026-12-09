import { CONFIG, paceAt } from '../config.js';

const LANES = [-1, 0, 1];
const HAZARDS = ['rock', 'weight', 'hand'];
const FIRST_ROWS = [
  { safe: -1, blocked: [0], kind: 'rock' },
  { safe: 0, blocked: [1], kind: 'weight' },
  { safe: 1, blocked: [0], kind: 'hand' }
];

export function createSpawner(s, random) {
  const settings = CONFIG.spawn;
  let nextId = 0;
  let row = 0;
  let nextAt = settings.firstGate;
  let lastSafe = 0;

  function put(kind, lane, at) {
    s.entities.push({
      id: ++nextId, kind, lane, x: lane * CONFIG.laneWidth,
      at, z: s.distance - at, removed: false, passed: false,
      warning: false, active: kind !== 'hand', progress: kind === 'hand' ? 0 : 1,
      warnedAt: null
    });
  }

  function fill() {
    while (nextAt <= s.distance + CONFIG.lookAhead) {
      const at = nextAt;
      const fixed = FIRST_ROWS[row];
      const safe = fixed ? fixed.safe : LANES[Math.floor(random() * LANES.length)];
      const candidates = LANES.filter(lane => lane !== safe);
      if (!fixed && random() < settings.obstacleSideChance) candidates.reverse();
      const blocked = fixed ? fixed.blocked : candidates.slice(0, random() < settings.doubleObstacleChance ? 2 : 1);
      for (const lane of blocked) {
        const kind = fixed ? fixed.kind : HAZARDS[Math.floor(random() * HAZARDS.length)];
        put(kind, lane, at);
      }

      // Mark a traversable route through every gate. No hazard can spawn
      // in its safe lane, even on a debt section with two blocked lanes.
      const oil = (row + 1) % settings.oilEveryRows === 0;
      put(oil ? 'oil' : 'wood', safe, at);
      if (!oil && (fixed || random() < settings.secondWoodChance)) {
        put('wood', safe, at + settings.woodSpacing);
      }
      if (!fixed && safe !== lastSafe && random() < settings.approachWoodChance) {
        put('wood', safe, at - settings.woodSpacing);
      }
      lastSafe = safe;
      const interval = paceAt(at) * (settings.gateIntervalMin + random() * settings.gateIntervalJitter);
      // Include the first gate that would ordinarily land beyond the start
      // of the debt section. This avoids a long normal-spacing transition.
      const debtGate = s.debtEnd > 0 && at + interval >= s.debtStart && at < s.debtEnd;
      nextAt += interval * (debtGate ? CONFIG.debtSpacingFactor : 1);
      row += 1;
    }
  }

  function reset() {
    row = 0;
    nextAt = settings.firstGate;
    lastSafe = 0;
    for (const { lane, at } of settings.openingWood) put('wood', lane, at);
    fill();
  }

  return { reset, fill };
}
