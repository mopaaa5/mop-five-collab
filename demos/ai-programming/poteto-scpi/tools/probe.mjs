import assert from 'node:assert/strict'
const variant = process.argv[2]
assert.ok(['baseline', 'src'].includes(variant))
const { Session } = await import('../' + variant + '/session.ts')
const old = Promise.withResolvers()
let opens = 0
const s = new Session(() => {
  const generation = ++opens
  return {
    exchange: async cmd => {
      if (cmd === '*IDN?') return 'LAB,VIRTUAL,001,1'
      if (cmd === 'READ?') return generation === 1 ? old.promise : '200'
      return 'OK'
    },
    async close() {}
  }
}, 15)
async function arm() {
  await s.connect()
  await s.configure(1_000_000_000)
  await s.trigger()
}
await arm()
await assert.rejects(s.read(), /TIMEOUT/)
console.log('first READ? -> TIMEOUT | ' + s.status)
await arm()
console.log('new *TRG -> ' + s.status)
old.resolve('100')
await new Promise(resolve => setImmediate(resolve))
console.log('late #1 = 100 | ' + s.status)
try {
  const value = await s.read()
  assert.equal(value, 200)
  assert.equal(s.status, 'configured')
  console.log('second READ? -> ' + value + ' | ' + s.status)
} catch (e) {
  console.log('second READ? -> ' + e.message + ' | FAIL')
  process.exitCode = 1
}
