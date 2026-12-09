import { grannyLuo } from '../dialogue/grannyLuo.js'

export function createWoodTally(goal) {
  const collected = new Set()
  return {
    get count() {
      return collected.size
    },
    get full() {
      return collected.size >= goal
    },
    take(id) {
      if (id == null || collected.size >= goal || collected.has(id)) return false
      collected.add(id)
      return true
    },
    reset() {
      collected.clear()
    }
  }
}

export function luoEncounter(stage, goal) {
  switch (stage) {
    case 'meetLuo':
      return { lines: grannyLuo.welcome(goal), next: 'gatherWood' }
    case 'gatherWood':
      return { lines: grannyLuo.gathering(goal) }
    case 'deliverWood':
      return { lines: grannyLuo.delivery, next: 'askTao' }
    case 'askTao':
      return { lines: grannyLuo.afterDelivery }
    default:
      return { lines: grannyLuo.waiting }
  }
}
