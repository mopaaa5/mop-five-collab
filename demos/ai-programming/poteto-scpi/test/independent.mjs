const nextTurn = () => new Promise(resolve => setImmediate(resolve))
const { Session } = await import(`../${process.argv[2]}/session.ts`)

function fixture(ms) {
  const ack = Promise.withResolvers()
  const wire = []
  let opens = 0
  const session = new Session(() => {
    const id = ++opens
    return {
      async exchange(cmd, signal) {
        wire.push(`${id}:${cmd}`)
        if (cmd === '*IDN?') return 'LAB,VIRTUAL,001,1'
        if (cmd === 'CONF:FREQ 1000000000') return 'OK'
        if (cmd === '*TRG') return id === 1 ? ack.promise : 'OK'
        if (cmd === 'READ?') return '42.5'
        throw Error(`Unexpected command ${cmd}`)
      },
      close() {} // A buffered reply can still arrive after close or abort.
    }
  }, ms)
  async function setup() {
    await session.connect()
    await session.configure(1_000_000_000)
  }
  return { session, setup, ack, wire }
}

async function test(name, run) {
  try {
    const [pass, details] = await run()
    console.log(`${pass ? 'PASS' : 'FAIL'} ${name} | ${details}`)
    if (!pass) process.exitCode = 1
  } catch (e) {
    console.log(`FAIL ${name} | ${e}`)
    process.exitCode = 1
  }
}

await test('overlapping triggers', async () => {
  const { session: s, setup, ack, wire } = fixture(500)
  await setup()
  const first = s.trigger()
  await nextTurn()
  const pair = Promise.allSettled([first, s.trigger()])
  ack.resolve('OK')
  const results = (await pair).map(r => r.status).join('/')
  const count = wire.filter(c => c.endsWith(':*TRG')).length
  return [results === 'fulfilled/rejected' && count === 1 && s.status === 'triggered',
    `*TRG sent=${count}, calls=${results}, state=${s.status}`]
})

await test('trigger timeout and late ACK', async () => {
  const { session: s, setup, ack, wire } = fixture(60)
  await setup()
  const [result] = await Promise.allSettled([s.trigger()])
  const timeout = `trigger=${result.status}, state=${s.status}`
  if (result.status !== 'rejected' || s.status !== 'idle' || !wire.includes('1:*TRG')) {
    ack.resolve('OK')
    return [false, timeout]
  }
  await setup()
  const before = s.status
  ack.resolve('OK')
  await nextTurn()
  const after = s.status
  const trace = `${timeout}, reconnect=${before}, after old ACK=${after}`
  if (before !== 'configured' || after !== 'configured') return [false, trace]
  await s.trigger()
  const value = await s.read()
  return [wire.includes('2:*TRG') && wire.includes('2:READ?') && value === 42.5 && s.status === 'configured',
    `${trace}, next read=${value}, final=${s.status}`]
})
