import * as THREE from 'three'
import { config } from '../config.js'
import { batch, beam, box, cylinder, group, lantern, stone, triangles } from '../world/modeling.js'
import { createCharacter } from './characterModel.js'

export function createPlayer() {
  const c = createCharacter({
    coat: '#456c69',
    sleeve: '#557c73',
    sash: '#a9563f',
    pants: '#485353',
    hair: '#403e37',
    size: 0.94
  })
  cylinder(c.head, '#a65c48', 0, 0.143, 0, 0.213, 0.212, 0.057, 9).scale.z = 0.91
  stone(c.head, '#48433a', -0.026, 0.235, -0.085, 0.097, 0.1, 0.099, 0.5)
  triangles(
    c.head,
    [
      [-0.16, 0.15, -0.09],
      [-0.28, 0.16, -0.16],
      [-0.25, 0.017, -0.12]
    ],
    '#ad6045'
  )
  box(c.torso, '#98764e', 0, 0.32, -0.217, 0.37, 0.45, 0.16)
  for (const x of [-0.13, 0.14]) beam(c.torso, '#a08555', [x, 0.63, -0.22], [x, 0.28, 0.22], 0.027)
  for (let i = 0; i < 4; i++)
    beam(
      c.torso,
      i % 2 ? '#886848' : '#a28458',
      [-0.16 + i * 0.097, 0.06, -0.28],
      [-0.24 + i * 0.119, 0.75 + Math.sin(i * 3.3) * 0.09, -0.28],
      0.051,
      0.035
    )
  beam(c.arms[0], '#6d583d', [-0.07, -0.4, 0.045], [-0.07, -0.56, 0.13], 0.025)
  lantern(c.arms[0], -0.07, -0.61, 0.13, 0.39)
  const blade = group(c.arms[1], 0.085, -0.415, 0.09)
  beam(blade, '#d3ad68', [0, -0.03, 0], [0, 0.105, 0], 0.028)
  beam(blade, '#f5d899', [-0.087, 0.1, 0], [0.09, 0.1, 0], 0.026)
  triangles(
    blade,
    [
      [0, 0.105, -0.029],
      [-0.049, 0.14, 0],
      [0.0, 1.08, 0.015],
      [0, 0.105, -0.029],
      [0, 1.08, 0.015],
      [0.049, 0.14, 0]
    ],
    '#ffe7a3'
  )
  // The borrowed blade has its own batch so its visibility can follow the debt trial.
  blade.removeFromParent()
  c.finish()
  c.arms[1].add(blade)
  batch(blade)
  blade.visible = false
  blade.rotation.x = 0.93
  const arcVertices = []
  for (let i = 0; i < 15; i++) {
    const a = -1.2 + i * 0.11,
      b = a + 0.11
    const section = (u, width) => [
      Math.sin(u) * (1.02 - width),
      0.97 + u * 0.18,
      Math.cos(u) * (1.02 - width)
    ]
    const wa = 0.088 * Math.sin((i / 15) * Math.PI),
      wb = 0.088 * Math.sin(((i + 1) / 15) * Math.PI)
    arcVertices.push(
      section(a, 0),
      section(b, 0),
      section(a, wa),
      section(a, wa),
      section(b, 0),
      section(b, wb)
    )
  }
  const arcMat = new THREE.MeshBasicMaterial({
    color: '#ffdfa0',
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false
  })
  const arc = triangles(c.rig, arcVertices, arcMat)
  arc.visible = false
  let phase = 0,
    slashTime = 0
  return {
    object: c.object,
    update(dt, { moving, angle, slashing, borrowed }) {
      phase += dt * (moving ? 10 : 2.3)
      if (Number.isFinite(angle)) c.rig.rotation.y = angle
      const step = moving ? Math.sin(phase) * 0.51 : 0
      c.legs[0].rotation.x = step
      c.legs[1].rotation.x = -step
      c.arms[0].rotation.x = -step * 0.58
      slashTime = slashing ? slashTime + dt : 0
      const stroke = Math.min(1, slashTime / config.slashCooldown)
      c.arms[1].rotation.x = slashing ? -1.64 + stroke * 0.78 : step * 0.64
      c.arms[1].rotation.z = slashing ? -0.94 + stroke * 1.62 : 0
      c.arms[1].rotation.y = slashing ? -1.05 + stroke * 2.2 : 0
      arc.visible = Boolean(slashing && stroke > 0.08 && stroke < 0.93)
      arc.rotation.y = -0.24 + stroke * 1.46
      arcMat.opacity = 0.78 * Math.sin(stroke * Math.PI)

      c.torso.position.y =
        0.53 + (moving ? Math.abs(Math.cos(phase)) * 0.036 : Math.sin(phase) * 0.009)
      blade.visible = Boolean(borrowed || slashing)
    },
    reset() {
      phase = 0
      slashTime = 0
      c.rig.rotation.y = 0
      blade.visible = false
      arc.visible = false
      c.torso.position.y = 0.53
      for (const limb of [...c.legs, ...c.arms]) limb.rotation.set(0, 0, 0)
    }
  }
}
