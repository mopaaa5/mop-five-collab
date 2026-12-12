import { setTimeout as wait } from 'node:timers/promises'
import { Session } from '../src/session.ts'
import { virtualBench } from '../src/virtual.ts'

function check(name, observed, expected) {
  const matches = observed === expected
  console.log((matches ? 'PASS ' : 'FAIL ') + name + ' | ' + observed)
  if (!matches) process.exitCode = 1
}

const lab = virtualBench()
const s = new Session(lab.open)
await s.connect()
check('IDN commit', 'state=' + s.status, 'state=connected')
if (s.status === 'connected') {
  await s.configure(1234)
  await s.trigger()
  if (s.status !== 'triggered') throw Error('trigger precondition failed')
  await s.close()
  const state = s.status
  const closes = lab.trace.filter(x => x.endsWith(' CLOSE')).length
  const beforeRead = lab.trace.length
  const read = await s.read().then(String, e => e.message)
  const extraTX = lab.trace.slice(beforeRead).filter(x => x.includes(' TX ')).length
  check('close(triggered)', `state=${state}, closes=${closes}, read=${read}, extraTX=${extraTX}`,
    'state=idle, closes=1, read=NEED_TRIGGER, extraTX=0')
} else {
  await s.close()
}

let signal
const timed = new Session(() => ({
  async exchange(_, sig) {
    signal = sig
    return 'LAB,VIRTUAL,001,1'
  },
  async close() {}
}), 20)
await timed.connect()
await wait(60)
check('successful IDN after deadline', `state=${timed.status}, signal.aborted=${signal.aborted}`,
  'state=connected, signal.aborted=false')
await timed.close()
