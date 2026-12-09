import { box, stone, triangles } from '../world/modeling.js'
import { createCharacter } from './characterModel.js'

export function createTaoGuizhi() {
  const c = createCharacter({
    coat: '#ad784c',
    sleeve: '#bd8a56',
    sash: '#4d6f63',
    pants: '#52665d',
    hair: '#483f33',
    size: 1.01
  })
  stone(c.head, '#9b6653', 0, 0.18, -0.065, 0.235, 0.094, 0.19, 0.7)
  stone(c.head, '#b38366', -0.17, 0.13, -0.12, 0.085, 0.062, 0.07, 0.4)
  triangles(
    c.head,
    [
      [-0.16, 0.15, -0.11],
      [-0.27, 0.14, -0.18],
      [-0.23, -0.04, -0.16]
    ],
    '#b58268'
  )
  box(c.torso, '#658173', 0.015, 0.15, 0.231, 0.32, 0.3, 0.033)
  box(c.arms[0], '#4d5142', -0.08, -0.36, 0.122, 0.19, 0.31, 0.045).rotation.z = -0.16
  c.arms[0].rotation.x = -0.38
  c.arms[1].rotation.z = 0.24
  c.object.rotation.y = -0.18
  c.finish()
  return c.object
}
