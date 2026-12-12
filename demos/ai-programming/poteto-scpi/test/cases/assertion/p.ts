import type {State} from '../../../src/session.ts'
const forged = {tag:'triggered'} as unknown as State
console.log('asserted:', JSON.stringify(forged))
