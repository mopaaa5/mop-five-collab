import { Session, type Link } from '../src/session.ts'
const wire: Link = {
  async exchange() { return 'LAB,VIRTUAL,001,1' },
  async close() { throw Error('ASYNC_CLOSE_FAILED') }
}
const session = new Session(()=>wire)
await session.connect()
try {
  await session.close()
  console.log('close returned status='+session.status)
} catch (e) { console.log('caught close:',e) }
