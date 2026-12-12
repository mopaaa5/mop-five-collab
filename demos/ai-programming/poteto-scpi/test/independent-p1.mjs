import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { setImmediate as nextTurn } from 'node:timers/promises';
import { Session } from '../src/session.ts';

const sequence = ['*IDN?', 'CONF:FREQ 1000', '*TRG', 'READ?'];
const replies = ['LAB,VIRTUAL,001,1', 'OK', 'OK', '12.5'];

// Record the exact transport and command. A duplicate open gets a fresh transport.
function rig({ delayedId, failAt, failure, closing } = {}) {
  const calls = [];
  let opens = 0;
  function open() {
    const id = ++opens;
    calls.push(id + ':open');
    return {
      async exchange(cmd, signal) {
        calls.push(id + ':' + cmd);
        assert.ok(signal instanceof AbortSignal);
        if (id === 1 && cmd === failAt) throw failure;
        if (id === 1 && cmd === '*IDN?' && delayedId) await delayedId.promise;
        return replies[sequence.indexOf(cmd)];
      },
      async close() {
        calls.push(id + ':close');
        if (id === 1 && closing) await closing.promise;
      },
    };
  }
  return { open, calls };
}

function observe(invoke) {
  const state = { pending: true };
  try {
    state.done = Promise.resolve(invoke()).then(
      () => { state.pending = false; },
      error => { state.pending = false; state.error = error; },
    );
  } catch (error) {
    state.pending = false;
    state.threw = error;
  }
  return state;
}

function reason(op) {
  if (op.pending) return 'pending';
  if ('threw' in op) return 'sync throw: ' + op.threw;
  if (!('error' in op)) return 'fulfilled';
  return op.error?.code ?? op.error?.message ?? op.error;
}

async function triggerSession(s) {
  await s.connect();
  await s.configure(1000);
  await s.trigger();
}

async function checkCleanup(failAt, rejectClose) {
  const failure = new Error('exchange failed');
  const cleanupError = new Error('delayed close failed');
  const closing = Promise.withResolvers();
  const { open, calls } = rig({ failAt, failure, closing });
  const s = new Session(open);
  const handshake = failAt === '*IDN?';
  if (!handshake) await triggerSession(s);
  const op = observe(() => handshake ? s.connect() : failAt ? s.read() : s.close());
  await nextTurn();
  const first = ['open', ...sequence.slice(0, handshake ? 1 : failAt ? 4 : 3), 'close']
    .map(action => '1:' + action);
  const during = { status: s.status, pending: op.pending, calls: [...calls] };
  const reconnect = observe(() => s.connect());
  const repeated = observe(() => s.close());
  await nextTurn();
  const blocked = [reason(reconnect), reason(repeated), s.status, [...calls]];
  if (rejectClose) closing.reject(cleanupError);
  else closing.resolve();
  await Promise.all([op.done, reconnect.done, repeated.done]);
  await nextTurn(); // Let Node report any unhandled rejection before declaring success.

  assert.deepEqual(during, { status: 'busy', pending: true, calls: first });
  assert.deepEqual(blocked, ['NEED_IDLE', 'BUSY', 'busy', first]);
  assert.equal(s.status, 'idle');
  if (rejectClose && failAt) {
    assert.ok(op.error instanceof AggregateError);
    assert.equal(op.error.errors.length, 2);
    assert.equal(op.error.errors[0], failure);
    assert.equal(op.error.errors[1], cleanupError);
  } else if (rejectClose || failAt) {
    assert.equal(op.error, rejectClose ? cleanupError : failure);
  } else {
    assert.equal(reason(op), 'fulfilled');
  }
  await s.close();
  assert.deepEqual(calls, first);
  await s.connect();
  await s.close();
  assert.equal(s.status, 'idle');
  assert.deepEqual(calls, [...first, '2:open', '2:*IDN?', '2:close']);
}

class Masked extends Session {
  get status() { return 'idle'; }
}

async function checkMask(kind, concurrent) {
  const delayedId = concurrent ? Promise.withResolvers() : null;
  const { open, calls } = rig({ delayedId });
  const s = kind === 'subclass' ? new Masked(open) : new Session(open);
  if (kind === 'instance') Object.defineProperty(s, 'status', { get: () => 'idle' });
  const first = observe(() => concurrent ? s.connect() : triggerSession(s));
  if (concurrent) await nextTurn();
  else await first.done;
  assert.equal(s.status, 'idle');
  const duplicate = observe(() => s.connect());
  await nextTurn();
  const during = [first.pending, reason(duplicate), [...calls]];
  delayedId?.resolve();
  await Promise.all([first.done, duplicate.done]);
  assert.equal(reason(first), 'fulfilled');
  const prefix = ['1:open', '1:*IDN?', '1:CONF:FREQ 1000', '1:*TRG'];
  assert.deepEqual(during, [concurrent, 'NEED_IDLE', prefix.slice(0, concurrent ? 2 : 4)]);
  if (concurrent) {
    await s.configure(1000);
    await s.trigger();
  }
  assert.equal(await s.read(), 12.5);
  await s.close();
  await s.close();
  assert.deepEqual(calls, [...prefix, '1:READ?', '1:close']);
}

const cases = new Map();
for (const failAt of [null, '*IDN?', 'READ?']) {
  for (const reject of [false, true]) {
    const name = ['P1-01', failAt ?? 'explicit', reject ? 'reject' : 'resolve'].join('/');
    cases.set(name, () => checkCleanup(failAt, reject));
  }
}
for (const kind of ['subclass', 'instance']) {
  for (const concurrent of [true, false]) {
    const name = ['P1-02', kind, concurrent ? 'connecting' : 'triggered'].join('/');
    cases.set(name, () => checkMask(kind, concurrent));
  }
}

// A leaked rejection fails its own process. No global exception or rejection handlers.
if (process.argv[2] === '--case') {
  await cases.get(process.argv[3])();
} else {
  let failed = 0;
  for (const name of cases.keys()) {
    const child = spawnSync(process.execPath,
      ['--unhandled-rejections=strict', import.meta.filename, '--case', name],
      { stdio: 'inherit', timeout: 5000 });
    if (child.error) console.error(child.error);
    if (child.status !== 0) failed++;
    console.log(child.status === 0 ? 'ok' : 'not ok', name, 'exit=' + (child.status ?? child.signal));
  }
  console.log('total=' + cases.size, 'passed=' + (cases.size - failed), 'failed=' + failed);
  process.exitCode = failed ? 1 : 0;
}
