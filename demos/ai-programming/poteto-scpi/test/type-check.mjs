import ts from 'typescript'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'

const opts = ts.parseJsonConfigFileContent(
  ts.readConfigFile('tsconfig.json', ts.sys.readFile).config, ts.sys, process.cwd()
).options
const host = ts.createCompilerHost(opts)
const original = host.getSourceFile.bind(host)
const internal = [
  ['valid shape', 'const good: State = {tag:"triggered", link: wire, hz:1000}', 0],
  ['readonly discriminant', 'function retag(s:State) { s.tag = "triggered" }', 2540],
  ['missing frequency', 'const noHz:State = {tag:"triggered",link:wire}', 2322],
  ['missing link', 'const noWire:State = {tag:"triggered",hz:1}', 2322],
  ['idle link', 'const idleWire:State = {tag:"idle",link:wire}', 2322],
  ['busy frequency', 'const busyHz:State = {tag:"busy",hz:1}', 2322],
  ['connected frequency', 'const connectedHz:State = {tag:"connected",link:wire,hz:1}', 2322],
  ['visible alias', 'const wide:{tag:"idle",link:Link}={tag:"idle",link:wire}; const alias:State=wide',2322],
  ['readonly frequency','function change(s:State) { if(s.tag==="triggered") s.hz=2 }',2540],
  ['async close allowed', 'const asyncClose:Link={...wire, async close(){}}',0],
  ['sync close rejected','const syncClose:Link={...wire, close(){}}',2322],
  ['awaitable Session.close', 'const closing:Promise<void>=session.close()',0],
  ['runtime transition guard', 'const possible:Promise<void>=session.trigger()',0],
  ['private field', 'session.#state={tag:"idle"}',18013]
]
const api = [
  ['private State', 'import type { State } from "../src/session.ts"',2459],
  ['readonly status','session.status="idle"',2540],
  ['Hz parameter','session.configure("1000")',2345]
]
const modulePath = resolve('src/session.ts')
const publicPath = resolve('test/public-probes.ts')
const expectations = new Map()
function overlay(path, prefix, tests) {
  const lines = prefix.split('\n')
  for (const [label, line, code] of tests) {
    expectations.set(path+'#'+lines.length,[label,code])
    lines.push(line)
  }
  return lines.join('\n')
}
const files = new Map([
 [modulePath,overlay(modulePath,readFileSync(modulePath,'utf8')+
  '\ndeclare const wire: Link, session: Session', internal)],
 [publicPath,overlay(publicPath,'import type { Session } from "../src/session.ts"\ndeclare const session: Session',api)]
])
host.getSourceFile = (file, lang, ...args) => files.has(resolve(file))
  ? ts.createSourceFile(file,files.get(resolve(file)),lang,true)
  : original(file,lang,...args)
const program = ts.createProgram(Array.from(files.keys()),opts,host)
const diags = new Map()
for (const d of ts.getPreEmitDiagnostics(program)) {
  const key = d.file && resolve(d.file.fileName)+'#'+d.file.getLineAndCharacterOfPosition(d.start).line
  if (!expectations.has(key) || diags.has(key)) throw new Error('unexpected TS'+d.code+' '+key+' '+ts.flattenDiagnosticMessageText(d.messageText,' '))
  diags.set(key,d.code)
}
let failed = 0
for (const [key,[name,expected]] of expectations) {
  const actual = diags.get(key) ?? 0
  if (actual!==expected) failed++
  console.log((actual===expected?'PASS ':'FAIL ')+name+' | '+(actual?'TS'+actual:'allowed')+
   (actual===expected?'':' expected='+(expected?'TS'+expected:'allowed')))
}
console.log('type probes: '+(expectations.size-failed)+'/'+expectations.size)
if(failed) process.exitCode=1
