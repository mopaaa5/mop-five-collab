import { createDialoguePlayer } from '../dialogue/dialoguePlayer.js'
import { suZhuo } from '../dialogue/suZhuo.js'
import { DEBT_LABEL } from './questDefinitions.js'
import { luoEncounter, createWoodTally } from './gatherFirewood.js'
import { taoEncounter } from './askAround.js'
import { createBorrowAttempt, suEncounter } from './borrowFire.js'
import { beginSettlement } from './settleDebt.js'

export function createQuestMachine({ config, onChange, onChime, onBowl, onWood, onBreak }) {
  const dialogue = createDialoguePlayer()
  const tally = createWoodTally(config.woodGoal)
  const attempt = createBorrowAttempt(config)
  let stage = 'meetLuo'
  let elapsed = 0
  let debt = false
  let broken = false
  let cinematic = false
  let hint = ''
  let hintUntil = 0
  let generation = 0
  let bowlOperation = 0

  function getState() {
    const borrowing = stage === 'borrowing'
    return {
      stage,
      elapsed,
      debt,
      broken,
      cinematic,
      hint,
      debtText: debt ? DEBT_LABEL : '',
      woodCount: tally.count,
      dialogue: dialogue.current(),
      borrowRemaining: borrowing ? attempt.remaining : 0,
      pulse: borrowing && attempt.pulse,
      ending: stage === 'turningBowl' || stage === 'finalWords',
      won: stage === 'complete'
    }
  }

  function publish() {
    onChange?.(getState())
  }

  function enter(next) {
    stage = next
    hint = ''
    if (next === 'borrowing') {
      debt = true
      attempt.reset()
    }
  }

  function message(text) {
    hint = text
    hintUntil = elapsed + 2.4
  }

  function speak(lines, after) {
    dialogue.start(lines, after)
    hint = ''
  }

  function speakEncounter(encounter) {
    speak(encounter.lines, encounter.next ? () => enter(encounter.next) : undefined)
  }

  async function turnBowl(ending, after) {
    // The operation token distinguishes this swing from any newer swing in
    // the same generation; the generation distinguishes it from a swing
    // started before a restart. Both guards are needed: a superseded swing
    // must neither advance the quest nor clear a newer swing's cinematic
    // state. The performance reports its outcome as
    // { outcome: 'completed' | 'superseded' | 'cancelled' }; a bare
    // resolution (no outcome) still means completed. A failure, reported by
    // a throw or a rejected promise, is recoverable: the dialogue continues
    // exactly once, and settlement still waits for the final words.
    const currentGeneration = generation
    const operation = ++bowlOperation
    let outcome = 'completed'
    cinematic = true
    publish()
    try {
      const result = await onBowl?.(ending)
      if (result && typeof result.outcome === 'string') outcome = result.outcome
    } catch (error) {
      console.warn('转碗动画中断，继续当前对白。', error)
      outcome = 'failed'
    }
    if (currentGeneration !== generation || operation !== bowlOperation) return
    if (outcome !== 'completed' && outcome !== 'failed') return
    cinematic = false
    after()
    publish()
  }

  function interact(npcId) {
    if (stage === 'complete' || cinematic || dialogue.current()) return false
    if (!['luo', 'tao', 'su'].includes(npcId)) return false
    if (stage === 'borrowing') {
      message('剑意正在消散。到秤砣跟前，等裂纹亮起。')
    } else if (npcId === 'luo' && stage === 'meetLuo') {
      turnBowl(false, () => speakEncounter(luoEncounter('meetLuo', config.woodGoal)))
      return true
    } else if (npcId === 'luo' && stage === 'returnLuo') {
      beginSettlement({ speak, turnBowl, enter })
    } else if (npcId === 'luo') {
      speakEncounter(luoEncounter(stage, config.woodGoal))
    } else if (npcId === 'tao') {
      speakEncounter(taoEncounter(stage))
    } else {
      speakEncounter(suEncounter(stage))
    }
    publish()
    return true
  }

  function advance() {
    if (cinematic || !dialogue.advance()) return false
    publish()
    return true
  }

  function collect(id) {
    if (stage !== 'gatherWood' || cinematic || dialogue.current() || !tally.take(id)) return false
    onWood?.(id)
    if (tally.full) {
      enter('deliverWood')
      message('干柴齐了。回汤摊，婆婆还等着生火。')
    }
    publish()
    return true
  }

  function strike({ inRange } = {}) {
    if (stage !== 'borrowing') return 'inactive'
    const result = attempt.strike(inRange)
    if (result === 'hit') {
      broken = true
      enter('returnLuo')
      onBreak?.()
      speak(suZhuo.afterStrike)
    } else if (result === 'far') {
      message('太远了。再靠近秤砣几步。')
    } else if (result === 'early') {
      message('剑锋擦过灰石。等下一声，纹亮再劈。')
    } else {
      return result
    }
    publish()
    return result
  }

  function tick(dt) {
    if (!Number.isFinite(dt) || dt <= 0 || stage === 'complete') return
    elapsed += dt
    let changed = false
    if (hint && elapsed >= hintUntil) {
      hint = ''
      changed = true
    }
    if (stage === 'borrowing') {
      const oldSeconds = Math.ceil(attempt.remaining)
      const oldPulse = attempt.pulse
      const chime = attempt.tick(dt)
      if (chime) onChime?.()
      changed ||= oldPulse !== attempt.pulse || oldSeconds !== Math.ceil(attempt.remaining)
      if (attempt.remaining === 0) {
        enter('retrySu')
        message('剑意已散。找苏拙再试，这笔债只记一次。')
        changed = true
      }
    }
    if (changed) publish()
  }

  function reset() {
    generation += 1
    dialogue.reset()
    tally.reset()
    attempt.reset()
    elapsed = 0
    debt = false
    broken = false
    cinematic = false
    hintUntil = 0
    enter('meetLuo')
    publish()
  }

  return { getState, interact, advance, collect, strike, tick, reset }
}
