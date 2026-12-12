import assert from 'node:assert/strict'
import { Session } from '../src/session.ts'
import { virtualBench } from '../src/virtual.ts'

const mode = process.argv[2] ?? 'timeout'
if (!['normal','timeout'].includes(mode)) throw Error('use normal or timeout')
const lab = virtualBench(mode === 'timeout')
const session = new Session(lab.open, 25)
const hz = 1_000_000_000

async function measure() {
  await session.connect()
  await session.configure(hz)
  await session.trigger()
  return session.read()
}

try {
  if (mode === 'timeout') {
    await assert.rejects(measure(), {message:'TIMEOUT'})
    assert.equal(session.status, 'idle')
    lab.trace.push('TIMEOUT -> idle | explicit reconnect')
  }
  const reading = await measure()
  assert.equal(reading, hz)
  assert.equal(session.status, 'configured')
  lab.trace.push('READ = ' + reading + ' Hz | ' + session.status)
} finally {
  await session.close()
  console.log(lab.trace.join('\n'))
}
