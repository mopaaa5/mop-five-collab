import { beam, box, cylinder, group, oval, triangles } from './modeling.js'

const timber = '#614e3d',
  dark = '#45483f'
export function tiledRoof(parent, width, depth, eave, rise, tint = '#586765') {
  const roof = group(parent)
  const w = width / 2,
    d = depth / 2
  const point = (u, v, side) => [
    u * (w - 0.63 * (1 - v)),
    eave + rise * (1 - v) ** 1.55 + 0.32 * Math.abs(u) ** 4 * (0.35 + 0.65 * v),
    side * v * d
  ]
  const strips = Math.max(12, Math.round(width * 3))
  for (const side of [1, -1]) {
    const field = []
    for (let i = 0; i < strips; i++) {
      const u = -1 + (2 * i) / strips,
        u2 = -1 + (2 * (i + 1)) / strips
      for (let j = 0; j < 4; j++) {
        const v = j / 4,
          v2 = (j + 1) / 4
        field.push(
          point(u, v, side),
          point(u2, v2, side),
          point(u2, v, side),
          point(u, v, side),
          point(u, v2, side),
          point(u2, v2, side)
        )
      }
    }
    triangles(roof, field, tint)
    for (let i = 0; i <= strips; i++) {
      const u = -1 + (2 * i) / strips
      for (let j = 1; j <= 4; j++) {
        const a = point(u, (j - 1) / 4, side),
          b = point(u, j / 4, side)
        a[1] += 0.018
        b[1] += 0.018
        beam(roof, i % 4 === 0 ? '#707b71' : '#626f68', a, b, 0.033, 0.037, 5)
      }
      if (i < strips) {
        const a = point(u, 1, side),
          b = point(-1 + (2 * (i + 1)) / strips, 1, side)
        beam(roof, '#424f4c', a, b, 0.075, 0.075)
      }
    }
  }
  for (const end of [-1, 1]) {
    const mid = point(end, 0, 1),
      front = point(end, 1, 1),
      back = point(end, 1, -1)
    const x = (w - 0.07) * end
    triangles(roof, [mid, back, [x, eave, 0], mid, [x, eave, 0], front], '#66746a')
    for (const side of [-1, 1]) {
      for (let j = 1; j <= 4; j++) {
        const a = point(end, (j - 1) / 4, side),
          b = point(end, j / 4, side)
        beam(roof, '#859086', a, b, 0.075, 0.075, 6)
      }
    }
    beam(roof, '#79867e', mid, [mid[0] + end * 0.27, mid[1] + 0.23, mid[2]], 0.095, 0.057)
  }
  beam(roof, '#818c80', point(-1, 0, 1), point(1, 0, 1), 0.105, 0.105, 8)
  return roof
}

function windowPanel(g, x, y, z, w, h) {
  box(g, '#514a38', x, y, z, w + 0.12, h + 0.12, 0.1)
  box(g, '#b39767', x, y, z + 0.065, w, h, 0.045)
  for (let i = 0; i < 5; i++) box(g, timber, x - w / 2 + (i * w) / 4, y, z + 0.105, 0.047, h, 0.035)
  for (let i = 0; i < 4; i++) box(g, timber, x, y + h * (-0.5 + i / 3), z + 0.107, w, 0.047, 0.04)
  for (const k of [-1, 1]) {
    const bar = box(g, '#745d3e', x + w * k * 0.19, y, z + 0.115, 0.036, h * 0.66, 0.03)
    bar.rotation.z = (k * Math.PI) / 4
  }
}

export function house(parent, x, z, w, d, h, variant = 0) {
  const g = group(parent, x, 0, z)
  oval(g, '#8e936f', 0.28, 0.018, -0.35, w * 0.65, d * 0.67)
  box(g, '#888675', 0, 0.14, 0, w + 0.34, 0.3, d + 0.3)
  box(g, ['#d6c6a1', '#c8bd99', '#d9c7a3'][variant % 3], 0, h / 2 + 0.26, 0, w, h, d)
  box(g, '#94896c', 0, 0.48, 0, w + 0.04, 0.23, d + 0.06)
  const front = d / 2 + 0.026
  for (let i = 0; i < 5; i++)
    box(g, timber, -w / 2 + (i * w) / 4, h / 2 + 0.23, front, 0.11, h + 0.04, 0.16)
  for (const side of [-1, 1]) {
    box(g, timber, (w / 2) * side, h * 0.52, -d / 2, 0.15, h + 0.32, 0.18)
    box(g, timber, (w / 2) * side, h + 0.14, 0, 0.18, 0.16, d + 0.18)
    box(g, '#9d8c6d', (w / 2) * side, 0.67, 0, 0.08, 0.07, d)
  }
  box(g, timber, 0, h + 0.16, 0, w + 0.34, 0.17, d + 0.17)
  const doorW = w * 0.22
  box(g, '#564b3b', 0, 1.05, front + 0.02, doorW, 1.73, 0.08)
  for (let i = 0; i < 5; i++)
    box(
      g,
      i % 2 ? '#735b40' : '#806344',
      doorW * (-0.4 + i * 0.2),
      1.03,
      front + 0.1,
      doorW * 0.185,
      1.65,
      0.03
    )
  box(g, timber, 0, 1.9, front + 0.1, doorW + 0.22, 0.13, 0.11)
  box(g, '#af976e', 0, 0.18, front + 0.28, doorW + 0.72, 0.28, 0.75)
  windowPanel(g, -w * 0.315, h * 0.54 + 0.25, front + 0.05, w * 0.23, h * 0.43)
  windowPanel(g, w * 0.318, h * 0.54 + 0.25, front + 0.05, w * 0.22, h * 0.43)
  tiledRoof(g, w + 1.1, d + 1.01, h + 0.16, 1 + (w - 4) * 0.12, variant % 2 ? '#596967' : '#62716a')
  return g
}

export function jar(parent, x, y, z, scale = 1, color = '#946d4d') {
  const g = group(parent, x, y, z)
  g.scale.setScalar(scale)
  cylinder(g, color, 0, 0.2, 0, 0.31, 0.18, 0.39, 9)
  cylinder(g, color, 0, 0.46, 0, 0.2, 0.31, 0.15, 9)
  cylinder(g, '#574d40', 0, 0.545, 0, 0.19, 0.2, 0.055, 9)
  return g
}

export function crate(parent, x, y, z, s = 1) {
  const g = group(parent, x, y, z)
  box(g, '#987953', 0, 0.27 * s, 0, s, 0.54 * s, 0.7 * s)
  for (const sx of [-0.45, 0.45])
    box(g, '#b28c59', sx * s, 0.27 * s, 0.36 * s, 0.09 * s, 0.54 * s, 0.07 * s)
  for (const yy of [0.1, 0.29, 0.46])
    box(g, '#765f45', 0, yy * s, 0.36 * s, 0.9 * s, 0.021 * s, 0.03 * s)
  return g
}

export function rail(parent, a, b, high = 0.6) {
  const length = Math.hypot(a[0] - b[0], a[1] - b[1]),
    count = Math.ceil(length / 1.35)
  for (let i = 0; i <= count; i++) {
    const f = i / count,
      x = a[0] * (1 - f) + b[0] * f,
      z = a[1] * (1 - f) + b[1] * f
    beam(parent, '#827359', [x, 0, z], [x + 0.035, high + 0.15, z - 0.04], 0.068, 0.052)
  }
  for (const y of [0.28, high])
    beam(parent, '#9b885e', [a[0], y, a[1]], [b[0], y, b[1]], 0.048, 0.045)
}

export function fabric(parent, points, color) {
  const verts = []
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1],
      [c, d] = points[i]
    verts.push(a, c, b, b, c, d)
  }
  return triangles(parent, verts, color)
}
