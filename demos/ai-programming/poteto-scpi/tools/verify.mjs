import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const cwd = fileURLToPath(new URL('../', import.meta.url))
let count = 0
function run(args, status = 0, fragments = []) {
  console.log('\n$ node --unhandled-rejections=strict ' + args.join(' '))
  const child = spawnSync(process.execPath, ['--unhandled-rejections=strict', ...args], {
    cwd, encoding:'utf8', timeout: args[0]==='tools/mutate.mjs' ? 180_000 : 60_000
  })
  if (child.error) throw child.error
  process.stdout.write(child.stdout)
  process.stderr.write(child.stderr)
  console.log('[exit ' + child.status + ']')
  assert.equal(child.status, status)
  assert.equal(child.stderr, '')
  for (const marker of fragments) assert.ok(child.stdout.includes(marker), marker)
  count++
  return child.stdout
}

console.log('Node '+process.version+' | TypeScript '+ts.version)
assert.equal(ts.version,'5.9.3')
const red=run(['tools/check.mjs','baseline'], 1, ['FAIL baseline',' FLAGS ->',' UNSAFE_ANY ->'])
assert.equal(red.match(/ ANY ->/g)?.length,4)
assert.equal(red.match(/ TIMER ->/g)?.length,2)
run(['tools/check.mjs','src'],0,['PASS src','0 violations'])
run(['test/check.mjs'],0,['PASS 20 checker cases'])
run(['node_modules/typescript/bin/tsc','-p','tsconfig.json','--pretty','false'])
run(['test/type-check.mjs'],0,['type probes: 17/17'])
run(['tools/probe.mjs','baseline'],1,['late #1 = 100 | configured','NEED_TRIGGER | FAIL'])
run(['tools/probe.mjs','src'],0,['late #1 = 100 | triggered','200 | configured'])
run(['test/session.mjs'],0,['PASS 10 tests'])
run(['test/independent.mjs','baseline'],1,['FAIL overlapping triggers | *TRG sent=2','FAIL trigger timeout'])
run(['test/independent.mjs','src'],0,['PASS overlapping triggers','PASS trigger timeout'])
run(['test/async-close.ts'],0,['caught close: Error: ASYNC_CLOSE_FAILED'])
run(['test/async-cleanup.ts'],0,['caught=COMMAND_AND_CLOSE_FAILED status=idle'])
run(['test/independent-p1.mjs'],0,['total=10 passed=10 failed=0'])
run(['test/edges.mjs'],0,['IDN=1 close=1','cleanup=busy settled=false','TIMEOUT+CLOSE_FAILED state=idle'])
run(['test/ownership.mjs'],0,['alias=LINK_TRANSFERRED','TX(*TRG)=1','second=LINK_ALREADY_USED'])
run(['test/extra.mjs'],0,['old READ reject during new READ: busy -> 20','old READ resolve during new READ: busy -> 20'])
run(['tools/demo.mjs','normal'],0,['READ = 1000000000 Hz'])
run(['tools/demo.mjs','timeout'],0,['#1 ABORT','#1 CLOSE','#2 TX *TRG','READ = 1000000000 Hz'])
run(['tools/mutate.mjs'],0,['KILLED wrong-idn-commit','KILLED skip-close','KILLED leak-success-timer','PASS mutants killed=3/3'])
console.log('\nPASS '+count+' verification commands | expected red controls confirmed | mutants 3/3')
