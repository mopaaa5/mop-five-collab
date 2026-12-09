import test from 'node:test'
import assert from 'node:assert/strict'
import { config } from '../src/config.js'
import { createQuestMachine } from '../src/quests/questMachine.js'

function readConversation(game) {
  const first = game.getState().dialogue
  assert.ok(first, 'a conversation is open')
  for (let index = first.index; index <= first.total; index++) {
    assert.equal(game.getState().dialogue.index, index)
    assert.equal(game.advance(), true)
  }
}

function talk(game, person) {
  assert.equal(game.interact(person), true)
  readConversation(game)
}

async function acceptErrand(game) {
  assert.equal(game.interact('luo'), true)
  await Promise.resolve()
  readConversation(game)
  assert.equal(game.getState().stage, 'gatherWood')
}

async function borrowSword(game) {
  await acceptErrand(game)
  for (let id = 0; id < config.woodGoal; id++) assert.equal(game.collect(id), true)
  talk(game, 'luo')
  talk(game, 'tao')
  talk(game, 'su')
  assert.equal(game.getState().stage, 'borrowing')
}

// Keep the real game configured as shipped, but allow the test to finish the bowl animation.
function endingFixture() {
  let reveal
  const game = createQuestMachine({
    config,
    onBowl(ending) {
      if (ending)
        return new Promise((resolve) => {
          reveal = resolve
        })
    }
  })
  return {
    game,
    revealNote() {
      reveal()
    }
  }
}

async function returnToStall(game) {
  await borrowSword(game)
  game.tick(config.firstChimeDelay)
  assert.equal(game.strike({ inRange: true }), 'hit')
  assert.equal(game.getState().dialogue.text, '借的东西，要还的。')
  readConversation(game)
  talk(game, 'luo')
  assert.equal(game.getState().stage, 'turningBowl')
}

test('接差、拾柴、交柴、打听须依次完成，同一柴捆只记一次', async () => {
  const removed = []
  const game = createQuestMachine({ config, onWood: (id) => removed.push(id) })
  assert.equal(game.collect(0), false)
  talk(game, 'su')
  assert.equal(game.getState().stage, 'meetLuo')
  await acceptErrand(game)
  for (let id = 0; id < config.woodGoal; id++) {
    assert.equal(game.collect(id), true)
    assert.equal(game.collect(id), false)
    assert.equal(game.getState().woodCount, id + 1)
  }
  assert.deepEqual(
    removed,
    Array.from({ length: config.woodGoal }, (_, id) => id)
  )
  assert.equal(game.getState().stage, 'deliverWood')
  talk(game, 'tao')
  assert.equal(game.getState().stage, 'deliverWood')
  talk(game, 'luo')
  assert.equal(game.getState().stage, 'askTao')
  talk(game, 'su')
  assert.equal(game.getState().debt, false)
  assert.equal(game.getState().stage, 'askTao')
  talk(game, 'tao')
  assert.equal(game.getState().stage, 'meetSu')
  talk(game, 'su')
  assert.equal(game.getState().stage, 'borrowing')
  assert.equal(game.getState().woodCount, config.woodGoal)
})

test('超时后可再借；债目只有一笔，听到剑鸣且靠近才能击破', async () => {
  let debtEntries = 0
  let previousDebt = false
  let chimes = 0
  let breaks = 0
  const game = createQuestMachine({
    config,
    onChange(state) {
      if (state.debt && !previousDebt) debtEntries += 1
      previousDebt = state.debt
    },
    onChime() {
      chimes += 1
    },
    onBreak() {
      breaks += 1
    }
  })
  await borrowSword(game)
  game.tick(config.borrowDuration)
  assert.equal(game.getState().stage, 'retrySu')
  assert.equal(game.getState().borrowRemaining, 0)
  assert.equal(game.getState().debtText, '欠苏拙：剑意一回')
  assert.equal(game.strike({ inRange: true }), 'inactive')
  talk(game, 'su')
  assert.equal(game.getState().borrowRemaining, config.borrowDuration)
  assert.equal(debtEntries, 1)

  const beforeChime = Math.min(config.slashCooldown / 2, config.firstChimeDelay / 2)
  game.tick(config.firstChimeDelay - beforeChime)
  assert.equal(game.getState().pulse, false)
  assert.equal(game.strike({ inRange: true }), 'early')
  assert.equal(game.strike({ inRange: true }), 'cooldown')
  game.tick(beforeChime + config.hitWindow / 4)
  assert.equal(chimes, 1)
  assert.equal(game.getState().pulse, true)
  assert.equal(game.strike({ inRange: false }), 'far')
  game.tick(config.hitWindow)
  assert.equal(game.getState().pulse, false)
  assert.equal(game.strike({ inRange: true }), 'early')
  game.tick(config.chimePeriod - config.hitWindow)
  assert.equal(chimes, 2)
  assert.equal(game.getState().pulse, true)
  assert.equal(game.strike({ inRange: true }), 'hit')
  assert.equal(game.strike({ inRange: true }), 'inactive')
  assert.equal(breaks, 1)
  assert.equal(game.getState().broken, true)
})

test('转碗露出欠条后才显示末句，确认末句后结算并可重开', async () => {
  const { game, revealNote } = endingFixture()
  await returnToStall(game)
  assert.equal(game.getState().cinematic, true)
  assert.equal(game.getState().dialogue, null)
  assert.equal(game.advance(), false)
  revealNote()
  await Promise.resolve()
  assert.equal(game.getState().dialogue.text, '这回，汤趁热喝。')
  assert.equal(game.getState().won, false)
  assert.equal(game.advance(), true)
  const result = game.getState()
  assert.equal(result.stage, 'complete')
  assert.equal(result.won, true)
  assert.equal(result.woodCount, config.woodGoal)
  assert.ok(result.elapsed > 0)
  game.tick(5)
  assert.equal(game.getState().elapsed, result.elapsed)
  game.reset()
  const fresh = createQuestMachine({ config }).getState()
  assert.deepEqual(game.getState(), fresh)
})

test('重开后才完成的旧转碗动画不会污染新一局', async () => {
  const { game, revealNote } = endingFixture()
  await returnToStall(game)
  game.reset()
  await acceptErrand(game)
  revealNote()
  await Promise.resolve()
  assert.equal(game.getState().stage, 'gatherWood')
  assert.equal(game.getState().dialogue, null)
  assert.equal(game.getState().debt, false)
  assert.equal(game.collect('new-run-wood'), true)
})

test('演出失败（同步抛错）仍继续末句，读完末句才结算', async () => {
  const game = createQuestMachine({
    config,
    onBowl(ending) {
      if (ending) throw new Error('bowl animation failed')
    }
  })
  await borrowSword(game)
  game.tick(config.firstChimeDelay)
  assert.equal(game.strike({ inRange: true }), 'hit')
  assert.equal(game.getState().dialogue.text, '借的东西，要还的。')
  readConversation(game)
  talk(game, 'luo')
  // 同步抛错时延续在同一次推进里就跑完：已进入末句对白。
  assert.equal(game.getState().stage, 'finalWords')
  assert.equal(game.getState().cinematic, false)
  assert.equal(game.getState().dialogue.text, '这回，汤趁热喝。')
  assert.equal(game.getState().won, false)
  assert.equal(game.advance(), true)
  assert.equal(game.getState().stage, 'complete')
  assert.equal(game.getState().won, true)
  assert.equal(game.advance(), false)
})

test('演出失败（异步拒绝）仍继续末句，读完末句才结算', async () => {
  const game = createQuestMachine({
    config,
    onBowl(ending) {
      if (ending) return Promise.reject(new Error('bowl animation failed'))
    }
  })
  await returnToStall(game)
  await Promise.resolve()
  await Promise.resolve()
  assert.equal(game.getState().cinematic, false)
  assert.equal(game.getState().dialogue.text, '这回，汤趁热喝。')
  assert.equal(game.advance(), true)
  assert.equal(game.getState().stage, 'complete')
})

test('开场转碗失败也不卡住接差：对白继续，读完进入拾柴', async () => {
  const game = createQuestMachine({
    config,
    onBowl() {
      throw new Error('bowl animation failed')
    }
  })
  assert.equal(game.interact('luo'), true)
  await Promise.resolve()
  await Promise.resolve()
  assert.equal(game.getState().cinematic, false)
  assert.ok(game.getState().dialogue)
  readConversation(game)
  assert.equal(game.getState().stage, 'gatherWood')
})

test('被取代的转碗不推进任务，也不清除当前演出状态', async () => {
  const game = createQuestMachine({
    config,
    onBowl(ending) {
      if (ending) return Promise.resolve({ outcome: 'superseded' })
    }
  })
  await returnToStall(game)
  await Promise.resolve()
  assert.equal(game.getState().stage, 'turningBowl')
  assert.equal(game.getState().cinematic, true)
  assert.equal(game.getState().dialogue, null)
  assert.equal(game.getState().won, false)
  game.reset()
  assert.deepEqual(game.getState(), createQuestMachine({ config }).getState())
})

test('被取消的转碗不推进任务，重开后可恢复', async () => {
  const game = createQuestMachine({
    config,
    onBowl(ending) {
      if (ending) return Promise.resolve({ outcome: 'cancelled' })
    }
  })
  await returnToStall(game)
  await Promise.resolve()
  assert.equal(game.getState().stage, 'turningBowl')
  assert.equal(game.getState().cinematic, true)
  assert.equal(game.getState().dialogue, null)
  game.reset()
  assert.deepEqual(game.getState(), createQuestMachine({ config }).getState())
})

test('显式 completed 结果正常推进结算', async () => {
  let reveal
  const game = createQuestMachine({
    config,
    onBowl(ending) {
      if (ending)
        return new Promise((resolve) => {
          reveal = () => resolve({ outcome: 'completed' })
        })
    }
  })
  await returnToStall(game)
  assert.equal(game.getState().cinematic, true)
  reveal()
  await Promise.resolve()
  assert.equal(game.getState().dialogue.text, '这回，汤趁热喝。')
  assert.equal(game.advance(), true)
  assert.equal(game.getState().stage, 'complete')
})
