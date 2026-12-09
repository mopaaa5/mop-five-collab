import * as THREE from 'three'
import {
  batch,
  beam,
  box,
  cylinder,
  group,
  labelTexture,
  lantern,
  mesh,
  plaque,
  stone
} from './modeling.js'
import { fabric, jar } from './architecture.js'

function paperTexture() {
  return labelTexture(
    (ctx, w, h) => {
      ctx.fillStyle = '#e9d29c'
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = '#a78e69'
      ctx.lineWidth = 3
      ctx.strokeRect(8, 8, w - 16, h - 16)
      ctx.fillStyle = '#54412d'
      ctx.font = 'bold 102px "Noto Serif CJK SC", "Songti SC",SimSun,serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('七十文', w * 0.5, h * 0.49)
      ctx.strokeStyle = '#a43f30'
      ctx.lineWidth = 8
      ctx.beginPath()
      ctx.moveTo(38, h * 0.68)
      ctx.lineTo(w - 39, h * 0.33)
      ctx.stroke()
      ctx.font = '31px serif'
      ctx.fillStyle = '#a43f30'
      ctx.fillText('清', w * 0.87, h * 0.75)
    },
    432,
    184
  )
}

function bowlModel(g, s = 1) {
  const profile = [
    [0.13, 0],
    [0.14, 0.048],
    [0.23, 0.073],
    [0.31, 0.16],
    [0.35, 0.225],
    [0.355, 0.25],
    [0.32, 0.25],
    [0.285, 0.17],
    [0.19, 0.106],
    [0.045, 0.08]
  ]
  // A chip and three indigo brush marks make the half-turn visible even without text.
  const outer = new THREE.LatheGeometry(
    profile.map(([r, h]) => new THREE.Vector2(r * s, h * s)),
    24
  )
  const points = outer.getAttribute('position')
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      y = points.getY(i),
      z = points.getZ(i)
    if (y > 0.215 * s && z > 0.25 * s && Math.abs(x) < 0.11 * s) {
      points.setY(i, y - 0.065 * s * (1 - Math.abs(x) / (0.11 * s)))
    }
  }
  outer.computeVertexNormals()
  mesh(g, outer, '#dad2b3')
  for (const a of [0.85, 1.12, 1.39]) {
    const r = 0.341 * s,
      dx = Math.sin(a),
      dz = Math.cos(a)
    beam(
      g,
      '#748783',
      [r * dx, 0.19 * s, r * dz],
      [(r + 0.01 * s) * Math.sin(a + 0.105), 0.22 * s, (r + 0.01 * s) * Math.cos(a + 0.105)],
      0.012 * s,
      0.008 * s
    )
  }
  const broth = cylinder(g, '#ac814d', 0, 0.195 * s, 0, 0.297 * s, 0.28 * s, 0.008 * s, 18)
  for (let i = 0; i < 3; i++)
    stone(
      g,
      '#748355',
      0.11 * s * Math.cos(i * 2),
      0.202 * s,
      0.11 * s * Math.sin(i * 2),
      0.045 * s,
      0.009 * s,
      0.028 * s,
      i
    )
  return broth
}

export function createSoupStall(statics, dynamic, obstacles) {
  const x = -7.25,
    z = 0.02
  const shop = group(statics, x, 0, z)
  for (const sx of [-1.56, 1.56])
    for (const sz of [-0.95, 0.86]) {
      beam(shop, '#6a5038', [sx, 0.01, sz], [sx, 2.71, sz], 0.083, 0.065)
      box(shop, '#9c8968', sx, 0.12, sz, 0.29, 0.23, 0.27)
    }
  beam(shop, '#6b5139', [-1.8, 2.64, 0.87], [1.84, 2.64, 0.87], 0.075)
  const panels = 8
  for (let i = 0; i < panels; i++) {
    const ax = -1.91 + (i * 3.82) / panels,
      bx = -1.91 + ((i + 1) * 3.82) / panels
    const roofColor = i % 4 === 0 ? '#bc8054' : ['#b56c46', '#b87649', '#b2784f'][i % 3]
    fabric(
      shop,
      [
        [
          [ax, 2.65, -1.22],
          [bx, 2.65, -1.22]
        ],
        [
          [ax, 3.1, -0.46],
          [bx, 3.1, -0.46]
        ],
        [
          [ax, 2.83, 0.22],
          [bx, 2.83, 0.22]
        ],
        [
          [ax, 2.62, 1.14],
          [bx, 2.62, 1.14]
        ],
        [
          [ax, 2.37 + 0.04 * Math.sin(i), 1.17],
          [bx, 2.37 + 0.04 * Math.sin(i + 1), 1.17]
        ]
      ],
      roofColor
    )
  }
  plaque(shop, '渡 口 汤 摊', -0.05, 2.05, 0.915, 1.72, 0.4, '#4f503b', '#f2d9a7')
  lantern(shop, -1.47, 2.24, 1.17, 0.81)
  box(shop, '#7c6146', 0, 0.55, 0.78, 3.43, 0.92, 0.77)
  for (let i = 0; i < 12; i++)
    box(
      shop,
      i % 3 === 0 ? '#92734e' : '#9d8057',
      -1.55 + i * 0.28,
      0.53,
      1.178,
      0.256,
      0.76,
      0.036
    )
  box(shop, '#826747', 0, 0.13, 1.2, 3.44, 0.1, 0.083)
  box(shop, '#ab8d63', 0, 1.025, 0.83, 3.58, 0.15, 1.0)
  for (let i = 0; i < 3; i++) {
    const b = group(shop, -1.26 + i * 0.23, 1.106, 0.77)
    bowlModel(b, 0.49)
  }
  const pot = group(shop, -0.65, 1.1, 0.79)
  cylinder(pot, '#554f42', 0, 0.2, 0, 0.32, 0.19, 0.4, 10)
  cylinder(pot, '#4b4940', 0, 0.42, 0, 0.32, 0.34, 0.065, 10)
  cylinder(pot, '#9e7b4e', 0, 0.46, 0, 0.275, 0.275, 0.02)
  beam(pot, '#8f7853', [0.06, 0.43, 0], [0.31, 0.91, -0.1], 0.034)
  jar(shop, -1.93, 0.0, 0.12, 1.12, '#87684e')
  jar(shop, -1.88, 0, 0.74, 0.68, '#937454')
  const seat = group(shop, -2.65, 0, 1.9)
  box(seat, '#987d54', 0, 0.48, 0, 1.25, 0.12, 0.43)
  for (const xx of [-0.43, 0.43]) box(seat, '#745f46', xx, 0.25, 0, 0.14, 0.48, 0.31)
  obstacles.push({ minX: x - 1.73, maxX: x + 1.73, minZ: z - 0.97, maxZ: z + 1.3 })
  const bowl = group(dynamic, x + 1.04, 1.11, z + 0.93)
  bowlModel(bowl, 1.14)
  batch(bowl)
  const note = mesh(
    dynamic,
    new THREE.PlaneGeometry(0.92, 0.44),
    new THREE.MeshBasicMaterial({ map: paperTexture(), side: THREE.DoubleSide }),
    x + 0.97,
    1.107,
    z + 1.0
  )
  note.rotation.x = -Math.PI / 2
  note.rotation.z = -0.07
  note.visible = false
  const vapor = group(dynamic, x - 0.65, 1.57, z + 0.79)
  const vaporMaterial = new THREE.MeshBasicMaterial({
    color: '#e7e6d8',
    transparent: true,
    opacity: 0.29,
    depthWrite: false
  })
  for (let i = 0; i < 5; i++)
    mesh(vapor, new THREE.IcosahedronGeometry(1, 0), vaporMaterial).scale.setScalar(0.001)
  let elapsed = 0,
    action = null
  function swingBowl(ending = false) {
    // A newer swing supersedes the pending one: its promise settles as
    // 'superseded', never as a completion, so the quest cannot advance on a
    // swing that is no longer running.
    if (action) action.resolve({ outcome: 'superseded' })
    elapsed = 0
    const from = bowl.rotation.y
    return new Promise((resolve) => {
      action = { from, ending, resolve }
    })
  }
  function update(dt, time) {
    for (let i = 0; i < vapor.children.length; i++) {
      const t = (time * 0.35 + i * 0.19) % 1,
        p = vapor.children[i]
      p.position.set(0.11 * Math.sin(t * 7 + i) + t * 0.11, t * 0.97, 0.04 * Math.sin(t * 5))
      p.scale.setScalar(0.035 + 0.13 * Math.sin(t * Math.PI))
    }
    if (!action) return
    elapsed += dt
    const t = Math.min(1, elapsed / (action.ending ? 1.55 : 0.78)),
      ease = t * t * (3 - 2 * t)
    bowl.rotation.y = action.from + ease * Math.PI
    bowl.position.x = x + 1.04 - (action.ending ? 0.87 * ease : 0)
    bowl.position.y = 1.11 + Math.sin(ease * Math.PI) * 0.095
    if (action.ending && ease > 0.13) note.visible = true
    if (t >= 1) {
      const { resolve } = action
      action = null
      resolve({ outcome: 'completed' })
    }
  }
  function reset() {
    if (action) {
      // A reset cancels the pending swing instead of completing it.
      action.resolve({ outcome: 'cancelled' })
      action = null
    }
    bowl.rotation.y = 0
    bowl.position.set(x + 1.04, 1.11, z + 0.93)
    note.visible = false
  }
  return { swingBowl, update, reset, endingView: { x: x + 0.92, y: 1.11, z: z + 1.0 } }
}
