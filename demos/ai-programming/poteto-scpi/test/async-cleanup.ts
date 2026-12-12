import { Session, type Link } from '../src/session.ts'
const wire: Link = {
  async exchange() { throw Error('SEND_FAILED') },
  async close() { throw Error('ASYNC_CLOSE_FAILED') }
}
const session = new Session(()=>wire)
try { await session.connect() }
catch (e) { console.log('caught='+(e instanceof Error ? e.message : e), 'status='+session.status) }
