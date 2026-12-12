import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const mutations = [
  ['wrong-idn-commit', 'src/session.ts',
    "{ tag: 'connected', link }, undefined", "{ tag: 'triggered', link, hz: 1 }, undefined",
    'FAIL IDN commit | state=triggered'],
  ['skip-close', 'src/session.ts',
    "if (s.tag === 'idle') return", "if (s.tag === 'idle' || s.tag === 'triggered') return",
    'FAIL close(triggered) | state=triggered, closes=0, read=1234, extraTX=1'],
  ['leak-success-timer', 'src/deadline.ts',
    '} finally {\n    clearTimeout(timer)', '} catch (e) {\n    clearTimeout(timer)\n    throw e',
    'FAIL successful IDN after deadline | state=connected, signal.aborted=true']
]

function run(cwd, args, expectedExit = 0) {
  const r = spawnSync(process.execPath, args, { cwd, encoding: 'utf8', timeout: 30_000 })
  if (r.error) throw r.error
  console.log('$ node ' + args.join(' ') + ' [exit ' + r.status + ']')
  process.stdout.write(r.stdout)
  process.stderr.write(r.stderr)
  assert.equal(r.status, expectedExit)
  assert.equal(r.stderr, '')
  return r.stdout.trim().split(/\r?\n/)
}

console.log('CONTROL')
const control = run(root, ['test/regression.mjs'])
assert.equal(control.length, 3)
assert.ok(control.every(line => line.startsWith('PASS ')))
let killed = 0
for (const [name, path, from, to, failure] of mutations) {
  const tmp = mkdtempSync(join(root, '.mut-'))
  try {
    console.log('MUTANT ' + name)
    for (const f of ['src', 'tools', 'test', 'tsconfig.json', 'package.json'])
      cpSync(join(root, f), join(tmp, f), { recursive: true })
    const file = join(tmp, path)
    const text = readFileSync(file, 'utf8').replaceAll('\r\n', '\n')
    assert.equal(text.split(from).length, 2, name + ' requires exactly one matching site')
    const mutant = text.replace(from, to)
    assert.notEqual(mutant, text)
    writeFileSync(file, mutant)
    run(tmp, ['../node_modules/typescript/bin/tsc', '-p', 'tsconfig.json', '--pretty', 'false'])
    run(tmp, ['tools/check.mjs', 'src'])
    const observations = run(tmp, ['test/regression.mjs'], 1)
    assert.ok(observations.includes(failure), 'Missing expected observation: ' + failure)
    console.log('KILLED ' + name)
    killed++
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
}
assert.equal(killed, 3)
console.log('PASS mutants killed=' + killed + '/' + mutations.length)
