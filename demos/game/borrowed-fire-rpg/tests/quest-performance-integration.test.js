import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { config } from '../src/config.js'
import { createQuestMachine } from '../src/quests/questMachine.js'

// M3-B — 任务／演出集成验证：末句顺序、重开与迟到回调。
//
// 与 M3-A 的区别：这里接的是真实的 soupStall，转碗动画由真实 update()
// 驱动播完，不再用手工控制的 onBowl 桩；验证的是真实演出结果如何驱动
// 真实任务状态。只加测试、不碰生产代码；若验证发现 bug，只记录、
// 不在本轮修。
//
// 定稿说明（与 ChatGPT 在原 M2/M3 对话里确认，带三处修正）：
// 1. 不叫“会话级端到端”：测试把 QuestMachine 直接接到 SoupStall，绕过了
//    createGameSession → exploration → world 的转发链，不证明整条会话
//    链路或浏览器行为。
// 2. M3-B-02 的重开时序必须是确定性的：先 reset、确认新局初始状态，
//    再 flush 旧 Promise 延续，让旧延续在新世代已经开始之后才跑。
// 3. M3-B-03 的收窄：QuestMachine 的公开接口在同一世代内发不出两个
//    并发转碗（interact 在 cinematic 时拒绝；turnBowl 只在开场与结算
//    各调一次且顺序执行），所以第二转 B 由测试直接调 stall.swingBowl()
//    发起，只验证真实汤摊的取代结果如何影响真实任务状态；同世代操作
//    归属仍由 M3-A 的单元测试覆盖，不为此暴露私有函数或改生产代码。
// 现有 41 项测试一条不删、不改弱；本轮只新增三个集成场景。

// The stall draws its debt-note texture on a canvas, and Node has no DOM.
// Install a minimal document stub before importing the stall module; the
// stub only needs to absorb the 2d drawing calls.
function createContextStub() {
  return new Proxy(
    {},
    {
      get: () => () => {},
      set: () => true
    }
  )
}
globalThis.document = {
  createElement: () => ({
    width: 0,
    height: 0,
    getContext: () => createContextStub()
  })
}

const { createSoupStall } = await import('../src/world/soupStall.js')

async function flush(times = 3) {
  for (let i = 0; i < times; i++) await Promise.resolve()
}

// Drive the stall's update loop for the given seconds; the ending swing
// takes 1.55 s and the opening swing 0.78 s.
function drive(stall, seconds) {
  let time = 0
  const step = 0.05
  for (let elapsed = 0; elapsed < seconds; elapsed += step) {
    time += step
    stall.update(step, time)
  }
}

// Drive the stall until the given swing promise settles (bounded; no
// real-time sleeps). Returns the seconds driven in this call.
async function driveUntilSettled(stall, promise) {
  let settled = false
  promise.then(() => {
    settled = true
  })
  await flush()
  let driven = 0
  while (!settled && driven < 5) {
    drive(stall, 0.05)
    driven += 0.05
    await flush()
  }
  assert.equal(settled, true, 'swing did not settle within the bounded drive')
  return driven
}

function createHarness() {
  const stall = createSoupStall(new THREE.Group(), new THREE.Group(), [])
  const bowlCalls = []
  const stages = []
  let lastBowlPromise = null
  const game = createQuestMachine({
    config,
    onChange(state) {
      const last = stages[stages.length - 1]
      if (last !== state.stage) stages.push(state.stage)
    },
    onBowl(ending) {
      bowlCalls.push(ending)
      lastBowlPromise = stall.swingBowl(ending)
      return lastBowlPromise
    }
  })
  return {
    stall,
    game,
    bowlCalls,
    stages,
    lastBowlPromise() {
      return lastBowlPromise
    }
  }
}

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

async function acceptErrand(harness) {
  const { game, stall } = harness
  assert.equal(game.interact('luo'), true)
  // The opening swing is a real animation: drive it to completion, then
  // the encounter dialogue appears.
  drive(stall, 1)
  await flush()
  assert.deepEqual(await harness.lastBowlPromise(), { outcome: 'completed' })
  readConversation(game)
  assert.equal(game.getState().stage, 'gatherWood')
}

async function borrowSword(harness) {
  const { game } = harness
  await acceptErrand(harness)
  for (let id = 0; id < config.woodGoal; id++) assert.equal(game.collect(id), true)
  talk(game, 'luo')
  talk(game, 'tao')
  talk(game, 'su')
  assert.equal(game.getState().stage, 'borrowing')
}

// Drive a fresh quest to the settlement bowl: the returning dialogue is
// read first, and only then does exactly one ending swing start.
async function reachSettlementBowl(harness) {
  const { game } = harness
  await borrowSword(harness)
  game.tick(config.firstChimeDelay)
  assert.equal(game.strike({ inRange: true }), 'hit')
  assert.equal(game.getState().dialogue.text, '借的东西，要还的。')
  readConversation(game)
  const callsBefore = harness.bowlCalls.length
  assert.equal(game.interact('luo'), true)
  // The returning dialogue is open; the bowl must not have started yet.
  assert.equal(harness.bowlCalls.length, callsBefore)
  assert.equal(game.getState().stage, 'returnLuo')
  assert.equal(game.getState().cinematic, false)
  readConversation(game)
  // Finishing the returning dialogue starts exactly one ending swing.
  assert.equal(harness.bowlCalls.length, callsBefore + 1)
  assert.equal(harness.bowlCalls[callsBefore], true)
  assert.equal(game.getState().stage, 'turningBowl')
  assert.equal(game.getState().cinematic, true)
  assert.equal(game.getState().dialogue, null)
}

// Finish the pending ending swing and read the final words to completion.
async function finishSettlement(harness) {
  const { game, stall } = harness
  await driveUntilSettled(stall, harness.lastBowlPromise())
  assert.deepEqual(await harness.lastBowlPromise(), { outcome: 'completed' })
  assert.equal(game.getState().stage, 'finalWords')
  assert.equal(game.getState().dialogue.text, '这回，汤趁热喝。')
  assert.equal(game.getState().won, false)
  assert.equal(game.advance(), true)
  assert.equal(game.getState().stage, 'complete')
  assert.equal(game.getState().won, true)
}

test('M3-B-01 真实转碗动画保住末句顺序：动画播完才进末句，读完末句才结算', async () => {
  const harness = createHarness()
  const { game, stall } = harness
  await reachSettlementBowl(harness)
  // Partial animation: the ending swing (1.55 s) is still running.
  let endingSettled = false
  harness.lastBowlPromise().then(() => {
    endingSettled = true
  })
  drive(stall, 1)
  await flush()
  assert.equal(endingSettled, false)
  assert.equal(game.getState().stage, 'turningBowl')
  assert.equal(game.getState().dialogue, null)
  assert.equal(game.getState().cinematic, true)
  // Drive to the real completion boundary, not an arbitrary amount of time.
  const driven = await driveUntilSettled(stall, harness.lastBowlPromise())
  assert.ok(1 + driven >= 1.5, `ending swing settled after ${1 + driven}s of driving`)
  assert.deepEqual(await harness.lastBowlPromise(), { outcome: 'completed' })
  assert.equal(game.getState().stage, 'finalWords')
  assert.equal(game.getState().dialogue.text, '这回，汤趁热喝。')
  assert.equal(game.getState().won, false)
  // More animation updates while the final words are unread change nothing.
  drive(stall, 1)
  await flush()
  assert.equal(game.getState().stage, 'finalWords')
  assert.equal(game.getState().dialogue.text, '这回，汤趁热喝。')
  // Finishing the final words settles the quest exactly once.
  assert.equal(game.advance(), true)
  assert.equal(game.getState().stage, 'complete')
  assert.equal(game.getState().won, true)
  assert.equal(harness.stages.filter((stage) => stage === 'complete').length, 1)
  assert.deepEqual(harness.stages.slice(-3), ['turningBowl', 'finalWords', 'complete'])
})

test('M3-B-02 重开隔离新世代：旧转碗迟到结果不污染新一局', async () => {
  const harness = createHarness()
  const { game, stall } = harness
  await reachSettlementBowl(harness)
  // Partially advance the old ending swing, then restart mid-performance.
  drive(stall, 0.5)
  await flush()
  assert.equal(game.getState().stage, 'turningBowl')
  // Reset first and confirm the new quest's initial state; only then flush
  // the old promise continuation, so the race is deterministic.
  game.reset()
  stall.reset()
  assert.deepEqual(game.getState(), createQuestMachine({ config }).getState())
  await flush(5)
  assert.equal(game.getState().stage, 'meetLuo')
  assert.equal(game.getState().dialogue, null)
  assert.equal(game.getState().cinematic, false)
  assert.equal(game.getState().won, false)
  assert.deepEqual(await harness.lastBowlPromise(), { outcome: 'cancelled' })
  // Progress the new quest to settlement with real animations.
  const stagesBefore = harness.stages.length
  await reachSettlementBowl(harness)
  await finishSettlement(harness)
  const freshStages = harness.stages.slice(stagesBefore)
  assert.equal(freshStages.filter((stage) => stage === 'complete').length, 1)
  assert.deepEqual(freshStages.slice(-3), ['turningBowl', 'finalWords', 'complete'])
})

test('M3-B-03 真实汤摊取代旧转碗：旧转碗不推进任务，新转碗的完成也不越俎代庖', async () => {
  const harness = createHarness()
  const { game, stall } = harness
  // Operation A: the quest-owned opening swing at meetLuo.
  assert.equal(game.interact('luo'), true)
  assert.equal(game.getState().cinematic, true)
  const swingA = harness.lastBowlPromise()
  // Operation B supersedes A at the stall level (see the file header for
  // why B cannot be quest-owned in the same generation).
  const swingB = stall.swingBowl(true)
  assert.deepEqual(await swingA, { outcome: 'superseded' })
  await flush()
  // A advanced nothing and cleared nothing: the quest still waits.
  assert.equal(game.getState().stage, 'meetLuo')
  assert.equal(game.getState().dialogue, null)
  assert.equal(game.getState().cinematic, true)
  assert.equal(game.getState().won, false)
  // B runs as a real animation; partial updates change nothing.
  let bSettled = false
  swingB.then(() => {
    bSettled = true
  })
  drive(stall, 0.5)
  await flush()
  assert.equal(bSettled, false)
  assert.equal(game.getState().stage, 'meetLuo')
  assert.equal(game.getState().dialogue, null)
  // Finish B: it completes, but it carries no quest continuation, so the
  // quest must not advance on it either.
  await driveUntilSettled(stall, swingB)
  assert.deepEqual(await swingB, { outcome: 'completed' })
  await flush()
  assert.equal(game.getState().stage, 'meetLuo')
  assert.equal(game.getState().dialogue, null)
  assert.equal(game.getState().cinematic, true)
  assert.equal(game.getState().won, false)
  // Reset, then keep updating: no late callback may settle anything.
  game.reset()
  stall.reset()
  drive(stall, 1)
  await flush()
  assert.equal(game.getState().stage, 'meetLuo')
  assert.equal(game.getState().dialogue, null)
  assert.equal(game.getState().cinematic, false)
  assert.equal(game.getState().won, false)
  assert.equal(harness.stages.filter((stage) => stage === 'complete').length, 0)
  assert.equal(harness.stages[harness.stages.length - 1], 'meetLuo')
})
