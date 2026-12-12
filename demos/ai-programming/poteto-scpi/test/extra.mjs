import assert from 'node:assert/strict'
import {Session} from '../src/session.ts'
import {virtualBench} from '../src/virtual.ts'

const attempt = p => p.then(String, e=>e.message)
async function arm(s,hz) {await s.connect(); await s.configure(hz); await s.trigger()}
const turn = ()=>new Promise(r=>setImmediate(r))

{
  const b = virtualBench(true)
  const s = new Session(b.open,25)
  await arm(s,1_000_000_000)
  const first = await attempt(s.read())
  assert.equal(first,'TIMEOUT')
  assert.equal(s.status,'idle')
  assert.deepEqual(b.trace.slice(-2),['#1 ABORT','#1 CLOSE'])
  console.log('dropFirstRead:',first,s.status,b.trace.slice(-2).join(' | '))
  await arm(s,777)
  const value=await s.read()
  assert.equal(value,777)
  assert.equal(s.status,'configured')
  console.log('reconnected:',value,s.status)
  await s.close()
  const count = b.trace.length
  const denied = await Promise.all([attempt(s.configure(1)),attempt(s.trigger()),attempt(s.read())])
  assert.deepEqual(denied,['NEED_CONNECTION','NEED_CONFIG','NEED_TRIGGER'])
  assert.equal(b.trace.length,count)
  assert.equal(s.status,'idle')
  console.log('post-close:',denied.join('/'),'state='+s.status,'extraIO='+(b.trace.length-count))
  await arm(s,555)
  assert.equal(await s.read(),555)
  await s.close()
  console.log('reopen after explicit close:',b.trace.slice(-2).join(' | '))
}

{
  const b = virtualBench()
  const s = new Session(b.open)
  await s.connect()
  await s.configure(77)
  await s.trigger()
  const again=await attempt(s.trigger())
  assert.equal(again,'NEED_CONFIG')
  const [a,c] = await Promise.all([attempt(s.read()),attempt(s.read())])
  assert.deepEqual([a,c],['77','NEED_TRIGGER'])
  const count = suffix=>b.trace.filter(t=>t.endsWith(suffix)).length
  assert.equal(count('TX *TRG'),1)
  assert.equal(count('TX READ?'),1)
  assert.equal(s.status,'configured')
  console.log('repeat trigger:',again,'concurrent reads='+a+'/'+c,'TX *TRG='+count('TX *TRG'),'TX READ?='+count('TX READ?'),s.status)
  await s.close()
}

for (const outcome of ['resolve','reject']) {
  const b = virtualBench()
  const first=Promise.withResolvers(), second=Promise.withResolvers()
  let opens=0
  const s = new Session(()=>{
    const dev = b.open(), n=++opens
    return {
      async exchange(c, sig) {
        const raw=await dev.exchange(c,sig)
        if (c!=='READ?') return raw
        return n===1 ? first.promise : second.promise
      },
      async close(){ await dev.close() }
    }
  },60)
  await arm(s,10)
  await assert.rejects(s.read(),{message:'TIMEOUT'})
  assert.equal(s.status,'idle')
  await arm(s,20)
  const pending=s.read()
  assert.equal(s.status,'busy')
  await turn()
  if (outcome==='resolve') first.resolve('999')
  else first.reject(Error('OLD_IO'))
  await turn()
  assert.equal(s.status,'busy')
  second.resolve('20')
  const value=await pending
  assert.equal(value,20)
  assert.equal(s.status,'configured')
  console.log('old READ '+outcome+' during new READ: busy ->',value,s.status)
  await s.close()
}

{
  const b = virtualBench()
  let count = 0
  const s = new Session(()=>{
    const dev = b.open(), id=++count
    return {
      async exchange(c,signal) {
        const raw = await dev.exchange(c,signal)
        return c==='*TRG' && id===1 ? 'NO' : raw
      },
      async close(){await dev.close(); if (id===1) throw Error('CLOSE_FAILED')}
    }
  })
  await s.connect()
  await s.configure(1)
  let errors
  await assert.rejects(s.trigger(),e=>{
    assert(e instanceof AggregateError)
    errors=e.errors.map(x=>x.message)
    assert.deepEqual(errors,['BAD_REPLY','CLOSE_FAILED'])
    return true
  })
  assert.equal(s.status,'idle')
  await arm(s,222)
  const value=await s.read()
  assert.equal(value,222)
  assert.equal(s.status,'configured')
  console.log('async cleanup:',errors.join('+'),'-> idle ->',value,s.status)
  await s.close()
}

{
  const b = virtualBench()
  const s = new Session(b.open)
  const unsafe = s
  assert.throws(()=>{ unsafe.status='triggered' },TypeError)
  unsafe['#state']={tag:'triggered',hz:1}
  const result=await attempt(s.read())
  assert.equal(result,'NEED_TRIGGER')
  assert.equal(s.status,'idle')
  assert.deepEqual(b.trace,[])
  console.log('JS status write: TypeError; "#state" shadow:',s.status,result,'TX='+b.trace.length)
}
