import { Session } from '../src/session.ts'
import { virtualBench } from '../src/virtual.ts'
import assert from 'node:assert/strict'
const signal = new AbortController().signal
async function result(p) {
  try { return String(await p) } catch (e) { return e.message }
}
function check(label, actual, expected) {
  const ok = actual === expected
  console.log((ok ? 'PASS ' : 'FAIL ') + label + ' | ' + actual)
  if (!ok) process.exitCode = 1
}
for (const cmd of ['CONF:FREQ 777', '*TRG']) {
  const lab = virtualBench()
  const raw = lab.open()
  const s = new Session(() => raw)
  const send = raw.exchange.bind(raw)
  const stop = raw.close.bind(raw)
  await s.connect()
  await s.configure(1000)
  const external = await result(send(cmd, signal))
  const own = await result(s.trigger())
  const read = await result(s.read())
  const trgs = lab.trace.filter(x=>x.endsWith('TX *TRG')).length
  check('external '+cmd, 'alias='+external+' own='+own+' value='+read+' TX(*TRG)='+trgs,
    'alias=LINK_TRANSFERRED own=undefined value=1000 TX(*TRG)=1')
  const denied = await result(stop())
  await s.close()
  check('external close', 'alias='+denied+' closes='+lab.trace.filter(x=>x.endsWith(' CLOSE')).length,
    'alias=LINK_TRANSFERRED closes=1')
}
{
  let sends = 0, closes = 0
  const shared = { async exchange(){sends++;return 'LAB,VIRTUAL,001,1'}, async close(){closes++} }
  const a = new Session(()=>shared)
  const b = new Session(()=>shared)
  await a.connect()
  const conflict = await result(b.connect())
  check('duplicate factory object', 'second='+conflict+' sends='+sends+' closes='+closes,
    'second=LINK_ALREADY_USED sends=1 closes=0')
  await a.close()
  await b.close()
  check('single release', String(closes),'1')
  check('no stale reuse', await result(a.connect()),'LINK_ALREADY_USED')
}
{
  const lab = virtualBench()
  const raw = lab.open()
  await raw.exchange('*IDN?', signal)
  const s = new Session(()=>raw)
  const response = await result(s.connect())
  check('previous manual use', response+' '+lab.trace.length, 'LINK_ALREADY_USED 2')
  await raw.close()
  assert.equal(s.status,'idle')
}
