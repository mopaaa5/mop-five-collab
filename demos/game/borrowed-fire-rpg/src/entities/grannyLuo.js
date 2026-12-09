import { beam, box, cylinder, stone } from '../world/modeling.js'
import { createCharacter } from './characterModel.js'

export function createGrannyLuo() {
  const c = createCharacter({
    coat: '#7f6e69',
    sleeve: '#76635e',
    sash: '#ac8c64',
    pants: '#52605b',
    hair: '#9b9e91',
    skin: '#cba584',
    size: 0.89,
    kind: 'granny'
  })
  stone(c.head, '#b5b7a7', 0, 0.21, -0.175, 0.14, 0.135, 0.142, 0.17)
  beam(c.head, '#8d754a', [-0.14, 0.21, -0.19], [0.17, 0.29, -0.16], 0.024, 0.012)
  box(c.torso, '#bdab85', 0.005, 0.203, 0.232, 0.3, 0.38, 0.033)
  const arm = c.arms[1]
  beam(arm, '#8d7956', [0.077, -0.44, 0.04], [0.14, -0.08, 0.32], 0.023)
  const ladle = cylinder(arm, '#846b4f', 0.14, -0.08, 0.34, 0.086, 0.064, 0.046, 8)
  ladle.rotation.x = 0.54
  c.arms[1].rotation.x = -0.32
  c.object.rotation.y = 0.15
  c.finish()
  return c.object
}
