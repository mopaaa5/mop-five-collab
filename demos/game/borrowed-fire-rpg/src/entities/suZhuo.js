import { beam, box, stone } from '../world/modeling.js'
import { createCharacter } from './characterModel.js'

export function createSuZhuo() {
  const c = createCharacter({
    coat: '#597575',
    sleeve: '#81928b',
    sash: '#454e48',
    pants: '#495a59',
    hair: '#36443f',
    size: 1.11
  })
  stone(c.head, '#414c43', 0, 0.25, -0.11, 0.104, 0.118, 0.101, 0.15)
  beam(c.head, '#bca579', [-0.13, 0.27, -0.12], [0.15, 0.27, -0.1], 0.017)
  beam(c.torso, '#46544e', [-0.24, 0, -0.13], [0.24, 0.8, -0.128], 0.062, 0.051, 5)
  beam(c.torso, '#b29b66', [0.2, 0.77, -0.136], [0.31, 0.72, -0.131], 0.041)
  beam(c.torso, '#6f4e36', [0.24, 0.8, -0.128], [0.34, 1.0, -0.125], 0.036)
  box(c.torso, '#afb8a6', 0.054, 0.204, 0.228, 0.06, 0.32, 0.027).rotation.z = -0.12
  c.arms[0].rotation.x = -0.11
  c.arms[1].rotation.x = -0.17
  c.object.rotation.y = -0.68
  c.finish()
  return c.object
}
