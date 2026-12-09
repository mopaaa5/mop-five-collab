/** Distances are road metres, times are seconds, and lane zero is the middle. */
export const CONFIG = {
  laneWidth: 2.35,
  laneChangeSpeed: 14.5,
  leanResponse: 14,
  gravity: 27,
  jumpSpeed: 10.25,
  jumpBuffer: 0.12,
  startSpeed: 11,
  topSpeed: 20,
  speedGainPerMetre: 0.0065,
  maxHp: 100,
  damage: 26,
  oilHeal: 18,
  hitGrace: 1.05,
  woodScore: 10,
  maxEnergy: 6,
  dashDuration: 4,
  dashMultiplier: 1.58,
  debtDistance: 90,
  debtSpacingFactor: 0.82,
  // The shortest dash covers over 69 m. Its debt gates enter the queue
  // during the dash, while they are still comfortably ahead of the player.
  lookAhead: 54,
  paperLead: 0.5,
  handArrivalLead: 1.49,
  handRise: 0.16,
  hudInterval: 0.1,
  previewLineup: [
    { kind: 'wood', id: -1, x: -0.12, z: -2.7 },
    { kind: 'wood', id: -2, x: -0.11, z: -6.3 },
    { kind: 'oil', id: -3, x: 2.35, z: -9.4 },
    { kind: 'weight', id: -4, x: -2.35, z: -11.2 },
    { kind: 'wood', id: -5, x: 0.0, z: -17.8 }
  ],
  collision: {
    pickup: { x: 0.93, z: 0.88, height: 1.70 },
    slash: { x: 1.26, forward: 3.4, behind: 1.2 },
    retireBehind: 11
  },
  spawn: {
    firstGate: 33,
    openingRows: [
      { safe: -1, blocked: [0], kind: 'rock' },
      { safe: 0, blocked: [1], kind: 'weight' },
      { safe: 1, blocked: [0], kind: 'hand' }
    ],
    gateIntervalMin: 1.53,
    gateIntervalJitter: 0.27,
    obstacleSideChance: 0.5,
    doubleObstacleChance: 0.4,
    secondWoodChance: 0.48,
    approachWoodChance: 0.35,
    woodSpacing: 3.4,
    oilEveryRows: 4,
    openingWood: [{ lane: 0, at: 8 }, { lane: 0, at: 14 }, { lane: 0, at: 20 }, { lane: -1, at: 26.5 }]
  },
  fixedStep: 1 / 120
};

export function paceAt(distance) {
  return Math.min(CONFIG.topSpeed, CONFIG.startSpeed + distance * CONFIG.speedGainPerMetre);
}
