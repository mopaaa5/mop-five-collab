import assert from 'node:assert/strict'
import { Session } from '../src/session.ts'
import { virtualBench } from '../src/virtual.ts'

const hz = 1_000_000_000
const calls = ['*IDN?', 'CONF:FREQ 1000000000', '*TRG', 'READ?']
const replies = ['LAB,VIRTUAL,001,1', 'OK', 'OK', '1.00E+9']
const steps = [s => s.connect(), s => s.configure(hz), s => s.trigger(), s => s.read()]
let total = 0
async function test(name, check) {
  await check()
  console.log('ok ' + (++total) + ' - ' + name)
}

function instrument(change = () => undefined) {
  const sent = [], closed = [], signals = []
  let epoch = 0
  function open() {
    const id = ++epoch
    return {
      async exchange(cmd, signal) {
        sent.push(cmd)
        signals.push(signal)
        const index = calls.indexOf(cmd)
        assert.notEqual(index, -1)
        return change({cmd, id, signal, index}) ?? replies[index]
      },
      async close() { closed.push(id) }
    }
  }
  const s = new Session(open, 20)
  return { s, sent, closed, signals }
}

async function cycle(s) {
  for (const step of steps.slice(0,3)) await step(s)
  return s.read()
}

await test('1 GHz transcript, reconfigure, close', async () => {
  const lab = virtualBench()
  const s = new Session(lab.open)
  assert.equal(await cycle(s), hz)
  assert.deepEqual(lab.trace, calls.flatMap((c,i) =>
    ['#1 TX ' + c, '#1 RX ' + (i === 3 ? hz : replies[i])]))
  assert.equal(s.status, 'configured')
  await s.configure(25_000)
  await s.trigger()
  assert.equal(await s.read(), 25_000)
  await s.close()
  await s.close()
  assert.equal(s.status, 'idle')
  assert.equal(lab.trace.filter(x=>x.endsWith('CLOSE')).length, 1)
})

await test('illegal transitions never send a command', async () => {
  const {s, sent} = instrument()
  const stages = ['idle', 'connected', 'configured', 'triggered', 'configured']
  const allowed = [[0], [1], [1,2], [3], [1,2]]
  for (let i = 0; i < stages.length; i++) {
    assert.equal(s.status, stages[i])
    for (let j = 0; j < steps.length; j++) {
      if (allowed[i].includes(j)) continue
      await assert.rejects(steps[j](s), /NEED_/)
      assert.equal(s.status, stages[i])
      assert.deepEqual(sent, calls.slice(0,i))
    }
    if (i < steps.length) await steps[i](s)
  }
})

await test('invalid frequency and deadline rejected before I/O', async () => {
  const {s, sent} = instrument()
  for (const ms of [0, -1, 0.4, Infinity, 2**31])
    assert.throws(() => new Session(() => assert.fail(), ms), /BAD_TIMEOUT/)
  await s.connect()
  for (const value of [0, -5, 0.3, NaN, Infinity, 2**53, '1000'])
    await assert.rejects(s.configure(value), /BAD_HZ/)
  assert.deepEqual(sent, ['*IDN?'])
  assert.equal(s.status, 'connected')
})

for (const [target, name] of ['IDN','CONF','TRG','READ'].entries()) {
  await test(name + ' timeout: abort, close, explicit recovery, late reply ignored', async () => {
    const hold = Promise.withResolvers()
    const {s, sent, closed, signals} = instrument(({id,index}) =>
      id === 1 && index === target ? hold.promise : undefined)
    for (const step of steps.slice(0,target)) await step(s)
    const pending = steps[target](s)
    assert.equal(s.status, 'busy')
    await assert.rejects(s.close(), /BUSY/)
    for (const step of steps) await assert.rejects(step(s), /NEED_/)
    await assert.rejects(pending, {message:'TIMEOUT'})
    assert.equal(s.status,'idle')
    assert.equal(signals[target].aborted,true)
    assert.deepEqual(closed,[1])
    assert.deepEqual(sent,calls.slice(0,target + 1))
    await s.connect()
    await s.configure(hz)
    await s.trigger()
    hold.resolve(target === 3 ? '100' : replies[target])
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(s.status,'triggered')
    assert.equal(await s.read(),hz)
    assert.deepEqual(sent,[...calls.slice(0,target+1),...calls])
    assert.equal(s.status,'configured')
    await s.close()
    assert.deepEqual(closed,[1,2])
  })
}

await test('bad identity, ACK or reading closes the link', async () => {
  for (const [at, raw] of [[0,'OTHER'],[1,'NO'],[2,'ERR'],[3,''],[3,' '],
                           [3,'1e999'],[3,'0x10'],[3,{}],[3,'12 Hz']]) {
    const {s,closed,sent} = instrument(({index}) => index === at ? raw : undefined)
    await assert.rejects(cycle(s), at === 3 ? /BAD_READING/ : /BAD_REPLY/)
    assert.equal(s.status,'idle')
    assert.deepEqual(closed,[1])
    assert.equal(sent.length,at+1)
  }
})

await test('I/O rejection does not retry a trigger', async () => {
  const {s,closed,sent} = instrument(({index}) => {
    if (index === 2) throw new Error('LINK_LOST')
  })
  await assert.rejects(cycle(s), /LINK_LOST/)
  assert.deepEqual(sent,calls.slice(0,3))
  assert.deepEqual(closed,[1])
  assert.equal(s.status,'idle')
})

await test('sync open failure and cleanup error leave idle', async () => {
  const s = new Session(() => { throw Error('OPEN_FAILED') })
  await assert.rejects(s.connect(), /OPEN_FAILED/)
  assert.equal(s.status,'idle')
  const broken = new Session(() => ({
    exchange(){ throw Error('SEND_FAILED') },
    close(){ throw Error('CLOSE_FAILED') }
  }))
  await assert.rejects(broken.connect(), e => e instanceof AggregateError &&
    e.errors.map(c=>c.message).join(',') === 'SEND_FAILED,CLOSE_FAILED')
  assert.equal(broken.status,'idle')
})

await import('./regression.mjs')
if (!process.exitCode) console.log('PASS ' + total + ' tests + 3 directed regressions')
