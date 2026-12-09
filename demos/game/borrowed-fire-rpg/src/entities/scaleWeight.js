import * as THREE from 'three'
import { batch, beam, cylinder, group, mesh, stone } from '../world/modeling.js'

function block(parent) {
  // Square iron plumb weight with splayed foot, tapered shoulder and a suspension eye.
  const profile = [
    [0.81, 0.07],
    [0.94, 0.23],
    [0.84, 1.11],
    [0.51, 1.47],
    [0.38, 1.51]
  ]
  const g = new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    4,
    Math.PI / 4
  )
  mesh(parent, g, '#525e59')
  for (const [r, y] of [
    [0.95, 0.24],
    [0.9, 0.36],
    [0.64, 1.34]
  ]) {
    cylinder(parent, '#838369', 0, y, 0, r, r, 0.052, 4).rotation.y = Math.PI / 4
  }
  cylinder(parent, '#657065', 0, 1.48, 0, 0.392, 0.5, 0.095, 8)
  mesh(parent, new THREE.TorusGeometry(0.29, 0.103, 6, 12), '#505e59', 0, 1.74, 0)
  for (const k of [-1, 1])
    cylinder(parent, '#b19a69', k * 0.45, 0.69, 0.606, 0.052, 0.052, 0.025, 7).rotation.x =
      Math.PI / 2
}

export function createScaleWeight() {
  const object = group(),
    intact = group(object),
    rubble = group(object)
  const iron = group(intact)
  block(iron)
  batch(iron)
  const glimmer = new THREE.MeshBasicMaterial({ color: '#756d50', side: THREE.DoubleSide })
  const fracture = [
    [0.2, 1.44, 0.39],
    [0.058, 1.16, 0.61],
    [0.12, 0.98, 0.63],
    [-0.083, 0.83, 0.655],
    [0.007, 0.7, 0.67],
    [-0.16, 0.54, 0.68],
    [-0.12, 0.38, 0.69],
    [-0.31, 0.19, 0.7]
  ]
  for (let i = 1; i < fracture.length; i++)
    beam(intact, glimmer, fracture[i - 1], fracture[i], 0.034, 0.031, 5)
  beam(intact, glimmer, [-0.083, 0.83, 0.655], [-0.36, 0.92, 0.637], 0.021, 0.013, 4)
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4,
      r = 0.62 + (i % 4) * 0.15
    stone(
      rubble,
      i % 3 ? '#59635e' : '#929279',
      Math.cos(a) * r,
      0.13 + (i % 2) * 0.04,
      Math.sin(a) * r,
      0.21 + (i % 4) * 0.12,
      0.19 + (i % 3) * 0.11,
      0.28 + (i % 3) * 0.12,
      i
    )
  }
  const loop = mesh(rubble, new THREE.TorusGeometry(0.29, 0.1, 6, 12), '#58625a', -0.81, 0.23, 0.38)
  loop.rotation.x = 0.87
  batch(rubble)
  rubble.visible = false
  return {
    object,
    update(pulse, broken) {
      intact.visible = !broken
      rubble.visible = Boolean(broken)
      glimmer.color.set(pulse ? '#fff0a7' : '#897e61')
    }
  }
}
