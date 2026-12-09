import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'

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

function createStall() {
  return createSoupStall(new THREE.Group(), new THREE.Group(), [])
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

test('转碗正常完成时报告 completed，动画未跑完前不完成', async () => {
  const stall = createStall()
  let finished = false
  const promise = stall.swingBowl(true)
  promise.then(() => {
    finished = true
  })
  await Promise.resolve()
  assert.equal(finished, false)
  drive(stall, 2)
  assert.deepEqual(await promise, { outcome: 'completed' })
  assert.equal(finished, true)
})

test('新的转碗取代旧的：旧的报告 superseded，新的正常完成', async () => {
  const stall = createStall()
  const older = stall.swingBowl(false)
  const newer = stall.swingBowl(true)
  assert.deepEqual(await older, { outcome: 'superseded' })
  drive(stall, 2)
  assert.deepEqual(await newer, { outcome: 'completed' })
})

test('reset 取消未完成的转碗，报告 cancelled，且不影响下一次转碗', async () => {
  const stall = createStall()
  const cancelled = stall.swingBowl(true)
  stall.reset()
  assert.deepEqual(await cancelled, { outcome: 'cancelled' })
  const next = stall.swingBowl(false)
  drive(stall, 1)
  assert.deepEqual(await next, { outcome: 'completed' })
})

test('已完成的转碗不受之后的 reset 影响', async () => {
  const stall = createStall()
  const done = stall.swingBowl(false)
  drive(stall, 1)
  assert.deepEqual(await done, { outcome: 'completed' })
  stall.reset()
  assert.deepEqual(await done, { outcome: 'completed' })
})
