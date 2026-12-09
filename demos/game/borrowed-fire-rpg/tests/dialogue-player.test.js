import test from 'node:test'
import assert from 'node:assert/strict'
import { createDialoguePlayer } from '../src/dialogue/dialoguePlayer.js'

// One explicit advance consumes one line, including the final acknowledgement.
function lines(count) {
  return Array.from({ length: count }, (_, index) => ({
    speaker: '罗婆婆',
    text: `第${index + 1}句`
  }))
}

function readAll(player) {
  while (player.current()) assert.equal(player.advance(), true)
}

test('重开丢弃未读完的对白，其 finish 回调永不触发', () => {
  const player = createDialoguePlayer()
  let finished = 0
  assert.equal(player.start(lines(3), () => {
    finished += 1
  }), true)
  assert.equal(player.advance(), true)
  player.reset()
  assert.equal(player.current(), null)
  assert.equal(finished, 0)
})

test('重开后可以开始新对白；旧回调零次，新回调恰好一次', () => {
  const player = createDialoguePlayer()
  let finishedA = 0
  let finishedB = 0
  assert.equal(player.start(lines(3), () => {
    finishedA += 1
  }), true)
  assert.equal(player.advance(), true)
  player.reset()
  assert.equal(player.start(lines(2), () => {
    finishedB += 1
  }), true)
  readAll(player)
  assert.equal(finishedA, 0)
  assert.equal(finishedB, 1)
})

test('已有对白时再次开始被拒绝，原对白不受影响', () => {
  const player = createDialoguePlayer()
  let finishedA = 0
  let finishedB = 0
  assert.equal(player.start(lines(2), () => {
    finishedA += 1
  }), true)
  assert.equal(player.start(lines(2), () => {
    finishedB += 1
  }), false)
  assert.equal(player.current().text, '第1句')
  readAll(player)
  assert.equal(finishedA, 1)
  assert.equal(finishedB, 0)
})

test('空对白无法开始，无对白时推进返回 false', () => {
  const player = createDialoguePlayer()
  assert.equal(player.start([], () => {}), false)
  assert.equal(player.advance(), false)
  assert.equal(player.current(), null)
})
