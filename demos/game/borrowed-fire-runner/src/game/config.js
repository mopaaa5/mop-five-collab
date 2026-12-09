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
  collision: {
    obstacles: {
      rock:   { x: 0.84, z: 0.76, height: 1.10 },
      weight: { x: 0.82, z: 0.60, height: 1.24 },
      hand:   { x: 0.94, z: 0.63, height: 1.50 }
    },
    pickup: { x: 0.93, z: 0.88, height: 1.70 },
    slash: { x: 1.26, forward: 3.4, behind: 1.2 },
    retireBehind: 11
  },
  spawn: {
    firstGate: 33,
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
