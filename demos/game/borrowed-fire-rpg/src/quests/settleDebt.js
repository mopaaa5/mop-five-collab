import { grannyLuo } from '../dialogue/grannyLuo.js'

export function beginSettlement({ speak, turnBowl, enter }) {
  speak(grannyLuo.returning, () => {
    enter('turningBowl')
    turnBowl(true, () => {
      enter('finalWords')
      speak(grannyLuo.last, () => enter('complete'))
    })
  })
}
