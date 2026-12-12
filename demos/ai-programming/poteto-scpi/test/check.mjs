import assert from 'node:assert/strict'
import {checkDirectories} from '../tools/check.mjs'

const rules = {
  'close-dropped': {FLOATING_CLOSE:1},
  'close-awaited': {},
  explicit:   {ANY:2},
  implicit:   {IMPLICIT_ANY:1},
  inferred:   {UNSAFE_ANY:1},
  assertion:  {DOUBLE_ASSERT:1},
  flags:      {FLAGS:1},
  direct:     {TIMER:2},
  positive:   {TIMER:1},
  key:        {TIMER:1},
  'js-only-mixed': {TIMER:1},
  unrelated:  {},
  'more-timers': {TIMER:2},
  'more-flags':  {FLAGS:2},
  'assert-parens': {DOUBLE_ASSERT:2},
  getter: {PUBLIC_STATUS:2},
  'any-source': {UNSAFE_ANY:2},
  'js-solo': {TIMER:1},
  safe: {},
  'js-safe': {}
}
const entries=Object.entries(rules)
const results=checkDirectories(entries.map(([name])=>'test/cases/'+name))
assert.equal(results.length,entries.length)
for (const [i,r] of results.entries()) {
  const [name,required]=entries[i]
  console.log(r.output)
  console.log('[checker status '+r.code+']')
  assert.equal(r.code, Object.keys(required).length ? 1 : 0, name)
  assert.ok(!r.issues.some(issue => issue.rule === 'SYNTAX'), name)
  for (const [rule,n] of Object.entries(required)) {
    const matches=r.issues.filter(issue => issue.rule===rule)
    assert.equal(matches.length,n,name+' must emit '+n+' '+rule+' diagnostic(s)')
    if (name==='js-only-mixed') {
      assert.equal(r.files.length,2)
      assert.ok(matches[0].file.endsWith('/p.mjs'))
    }
  }
}
console.log('PASS '+results.length+' checker cases')
