import { Session } from '../../../src/session.ts'
import { virtualBench } from '../../../src/virtual.ts'
const s = new Session(virtualBench().open)
const unsafe: any = s
try { unsafe.status = 'triggered' } catch (e) { console.log('any.status:', e instanceof TypeError ? 'TypeError' : e) }
unsafe['#state'] = {tag:'triggered', hz:42}
console.log('fake slot='+unsafe['#state'].tag, 'real='+s.status)
