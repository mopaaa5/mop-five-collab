import {Session} from '../src/session.ts'
import {virtualBench} from '../src/virtual.ts'
const lab = virtualBench()
const secret = lab.open()
const adapter = {
  exchange: (cmd, signal) => secret.exchange(cmd, signal),
  close: () => secret.close()
}
const s = new Session(() => adapter)
await s.connect()
await s.configure(1000)
await secret.exchange('CONF:FREQ 777', new AbortController().signal)
await s.trigger()
console.log('LIMIT untrusted raw backend | configured=1000 underlying=777 read='+await s.read())
await s.close()
