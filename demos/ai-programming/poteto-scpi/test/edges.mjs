import assert from 'node:assert/strict'
import { Session } from '../src/session.ts'
import { virtualBench } from '../src/virtual.ts'
import { setImmediate as turn } from 'node:timers/promises'

const b = virtualBench()
const s = new Session(b.open)
await s.connect()
await s.configure(100)
await s.trigger()
Object.defineProperty(s, 'status', { value: 'idle', configurable: true })
const masked = await s.connect().then(() => 'fulfilled', e => e.message)
Reflect.deleteProperty(s, 'status')
const after = s.status
const read = await s.read().then(String, e => e.message)
await s.close()
const ids = b.trace.filter(x => x.endsWith('TX *IDN?')).length
const closes = b.trace.filter(x => x.endsWith(' CLOSE')).length
console.log('own data property: connect='+masked+' state='+after+' read='+read+' IDN='+ids+' close='+closes)
if (masked !== 'NEED_IDLE' || after !== 'triggered' || read !== '100' || ids !== 1 || closes !== 1)
  process.exitCode = 1

const started = Promise.withResolvers()
const release = Promise.withResolvers()
const fault = Error('CLOSE_FAILED')
let signal, settled = false
const slow = new Session(() => ({
  async exchange(_, sig) { signal = sig; return new Promise(() => {}) },
  async close() { started.resolve(); await release.promise }
}), 15)
const op = slow.connect().then(() => assert.fail('unexpected success'), error => { settled = true; return error })
await started.promise
await turn()
console.log('on timeout: aborted='+signal.aborted+' cleanup='+slow.status+' settled='+settled)
const state = slow.status, early = settled
release.reject(fault)
const error = await op
await turn()
assert.equal(state,'busy')
assert.equal(early,false)
assert.ok(error instanceof AggregateError)
assert.equal(error.errors[0],signal.reason)
assert.equal(error.errors[0].message,'TIMEOUT')
assert.equal(error.errors[1],fault)
assert.equal(slow.status,'idle')
console.log('timeout rejection: '+error.errors.map(e=>e.message).join('+')+' state='+slow.status)
