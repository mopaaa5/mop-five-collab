import { suZhuo } from '../dialogue/suZhuo.js'

export function suEncounter(stage) {
  switch (stage) {
    case 'meetSu':
      return { lines: suZhuo.offer, next: 'borrowing' }
    case 'retrySu':
      return { lines: suZhuo.retry, next: 'borrowing' }
    case 'returnLuo':
      return { lines: suZhuo.farewell }
    default:
      return { lines: suZhuo.early }
  }
}

// All times are on the simulation clock. A missed frame never replays old chimes.
export function createBorrowAttempt(config) {
  let age = 0
  let pulse = false
  let lastBeat = -1
  let readyAt = 0

  function reset() {
    age = 0
    pulse = false
    lastBeat = -1
    readyAt = 0
  }

  function tick(dt) {
    age = Math.min(age + dt, config.borrowDuration)
    const sinceFirstChime = age - config.firstChimeDelay
    const beat = Math.floor(sinceFirstChime / config.chimePeriod)
    const beatAge = sinceFirstChime - beat * config.chimePeriod
    pulse = age < config.borrowDuration && sinceFirstChime >= 0 && beatAge < config.hitWindow
    const chime = pulse && beat !== lastBeat
    if (chime) lastBeat = beat
    return chime
  }

  function strike(inRange) {
    if (!inRange) return 'far'
    if (age < readyAt) return 'cooldown'
    const nextBeat =
      config.firstChimeDelay +
      (Math.floor((age - config.firstChimeDelay) / config.chimePeriod) + 1) * config.chimePeriod
    // Even an early swing just before a chime can recover for that cue.
    readyAt = Math.min(age + config.slashCooldown, Math.max(config.firstChimeDelay, nextBeat))
    return pulse ? 'hit' : 'early'
  }

  return {
    reset,
    tick,
    strike,
    get remaining() {
      return Math.max(0, config.borrowDuration - age)
    },
    get pulse() {
      return pulse
    }
  }
}
