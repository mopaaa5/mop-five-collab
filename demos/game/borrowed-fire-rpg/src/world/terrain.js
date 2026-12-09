import * as THREE from 'three'
import { beam, box, cylinder, group, oval, seeded, stone, triangles } from './modeling.js'

export const heightAt = (x, z) => Math.min(4.6, Math.max(0, (x - 10) * 0.25))
export const bankAt = (x) => 7.9 + Math.sin(x * 0.15) * 0.77 + Math.sin(x * 0.37 + 0.4) * 0.19

export function pathStrip(parent, points, width, color, lift = 0.09) {
  const vertices = [],
    sections = []
  points.forEach(([x, z], i) => {
    const before = points[Math.max(i - 1, 0)],
      after = points[Math.min(i + 1, points.length - 1)]
    const dx = after[0] - before[0],
      dz = after[1] - before[1],
      mag = Math.hypot(dx, dz) || 1
    const nx = ((-dz / mag) * width) / 2,
      nz = ((dx / mag) * width) / 2
    sections.push([
      [x + nx, heightAt(x + nx, z + nz) + lift, z + nz],
      [x - nx, heightAt(x - nx, z - nz) + lift, z - nz]
    ])
  })
  for (let i = 1; i < sections.length; i++) {
    const [a, b] = sections[i - 1],
      [c, d] = sections[i]
    vertices.push(a, c, b, b, c, d)
  }
  return triangles(parent, vertices, color)
}

export function pine(parent, x, z, size = 1, seed = 1, y = heightAt(x, z)) {
  const g = group(parent, x, y, z)
  g.scale.setScalar(size)
  oval(g, '#858e67', 0.37, 0.017, -0.18, 1.0, 0.68)
  beam(g, '#664d37', [0, 0, 0], [0.025, 2.7, -0.04], 0.16, 0.07)
  const colors = seed % 3 ? ['#3d6555', '#537b60', '#638668'] : ['#365c51', '#466e5a', '#597c64']
  for (let i = 0; i < 3; i++) {
    const foliage = cylinder(
      g,
      colors[i],
      0.07 * Math.sin(seed + i),
      1.75 + i * 0.66,
      -0.05 * i,
      0,
      1.18 - i * 0.23,
      1.7 - i * 0.18,
      7
    )
    foliage.rotation.y = seed + i * 1.8
  }
  return g
}

export function orchard(
  parent,
  x,
  z,
  size,
  seed,
  palette = ['#6a854c', '#809053', '#9a9e5f'],
  y = heightAt(x, z)
) {
  const g = group(parent, x, y, z)
  g.scale.setScalar(size)
  const r = seeded(seed)
  oval(g, '#858d68', 0.47, 0.023, -0.21, 1.56, 1.1)
  beam(g, '#71533c', [0, 0, 0], [-0.11, 1.8, 0.1], 0.18, 0.11)
  for (let i = 0; i < 6; i++) {
    const angle = i * 2.4 + seed,
      radius = i === 5 ? 0.09 : 0.65 + r() * 0.43
    const bx = Math.cos(angle) * radius,
      bz = Math.sin(angle) * radius,
      by = 2.22 + r() * 0.36 + (i === 5 ? 0.66 : 0)
    beam(g, '#795b40', [-0.09, 1.2, 0.04], [bx, by, bz], 0.075, 0.025)
    stone(
      g,
      palette[i % 3],
      bx,
      by + 0.12,
      bz,
      1.1 + r() * 0.23,
      0.86 + r() * 0.27,
      1 + r() * 0.27,
      i + 0.4
    )
  }
}

export function grass(parent, x, z, n = 5, y = heightAt(x, z), seed = 1) {
  const r = seeded(seed),
    vs = []
  for (let i = 0; i < n; i++) {
    const sx = x + (r() - 0.5) * 0.42,
      sz = z + (r() - 0.5) * 0.38,
      h = 0.16 + r() * 0.23
    vs.push([sx - 0.035, y, sz], [sx + 0.045, y, sz + 0.035], [sx + 0.08, y + h, sz - 0.045])
  }
  triangles(parent, vs, '#728154')
}

function peak(parent, x, z, width, height, depth, color, seed) {
  const r = seeded(seed),
    levels = [[], [], [], []],
    sides = 9
  const lean = (r() - 0.5) * 0.55
  for (let i = 0; i < sides; i++) {
    const a = (i * Math.PI * 2) / sides,
      radial = 0.84 + r() * 0.3
    ;[1, 0.72, 0.4, 0.08].forEach((s, j) => {
      const yy = [-2, height * 0.34, height * 0.69, height][j] + r() * height * 0.1
      levels[j].push([
        x + (Math.cos(a) * s * radial + lean * j * 0.23) * width,
        yy,
        z + Math.sin(a) * s * radial * depth
      ])
    })
  }
  const verts = []
  for (let j = 1; j < 4; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides
      verts.push(
        levels[j - 1][i],
        levels[j][i],
        levels[j - 1][k],
        levels[j - 1][k],
        levels[j][i],
        levels[j][k]
      )
    }
  verts.push(
    ...Array.from({ length: sides }, (_, i) => [
      levels[3][i],
      levels[3][(i + 1) % sides],
      [x + lean * 0.7 * width, height * 1.13, z]
    ]).flat()
  )
  triangles(parent, verts, color)
}

function shoreline(parent) {
  const ground = [],
    face = []
  for (let x = -100; x < 100; x += 2) {
    const z1 = bankAt(x),
      z2 = bankAt(x + 2)
    const a = [x, heightAt(x, z1), z1],
      b = [x + 2, heightAt(x + 2, z2), z2]
    ground.push([x, heightAt(x, -90), -90], a, b, [x, heightAt(x, -90), -90], b, [
      x + 2,
      heightAt(x + 2, -90),
      -90
    ])
    face.push(a, [x, -0.99, z1 + 0.45], b, b, [x, -0.99, z1 + 0.45], [x + 2, -0.99, z2 + 0.45])
  }
  triangles(parent, ground, '#9b9f70')
  triangles(parent, face, '#817355')
  box(parent, '#598f8c', 0, -1.12, 45, 230, 0.18, 98)
  const random = seeded(65)
  for (let i = 0; i < 290; i++) {
    const x = (random() - 0.5) * 120,
      z = bankAt(x) + random() * 26 + 0.65
    const w = 0.15 + random() * 1.25
    oval(
      parent,
      ['#86aea0', '#729f98', '#abbeaa'][i % 3],
      x,
      -1.017 + random() * 0.003,
      z,
      w,
      0.014 + random() * 0.036
    )
  }
  for (let x = -42; x < 44; x += 0.85 + random() * 0.9) {
    const z = bankAt(x)
    stone(
      parent,
      ['#97a18a', '#778f82', '#6e8478'][Math.floor(random() * 3)],
      x,
      -0.63,
      z + 0.31,
      0.47 + random(),
      0.32 + random() * 0.27,
      0.45 + random() * 0.32,
      random() * 8
    )
    if ((x < -10 || x > 4) && random() > 0.44) {
      for (let i = 0; i < 5; i++) {
        const nx = x + (random() - 0.5) * 0.5,
          nz = z + (random() - 0.5) * 0.4,
          y = heightAt(x, z)
        beam(
          parent,
          '#a69c64',
          [nx, y - 0.26, nz],
          [nx + 0.14, y + 0.63 + random() * 0.36, nz],
          0.024,
          0.012
        )
      }
    }
  }
}

export function createTerrain(scene, parent) {
  const rand = seeded(3592)
  scene.background = new THREE.Color('#cbd8c8')
  scene.fog = new THREE.FogExp2('#cbd8c8', 0.014)
  const hemi = new THREE.HemisphereLight('#fff3d6', '#b5b79a', 1.75)
  const sun = new THREE.DirectionalLight('#ffdfa6', 2.0)
  sun.position.set(-18, 28, 13)
  const fill = new THREE.DirectionalLight('#c1d9db', 0.36)
  fill.position.set(16, 10, -15)
  parent.add(hemi, sun, fill)
  shoreline(parent)
  for (let i = 0; i < 17; i++) {
    const x = -98 + i * 11.9
    peak(
      parent,
      x,
      -55 - rand() * 16,
      8 + rand() * 9,
      10 + rand() * 15,
      7 + rand() * 6,
      ['#87a69a', '#91afa0', '#78988b'][i % 3],
      i * 8 + 3
    )
  }
  for (let i = 0; i < 18; i++) {
    const x = -79 + i * 8.8
    peak(
      parent,
      x,
      -28 - rand() * 12,
      6 + rand() * 7,
      6 + rand() * 10,
      4 + rand() * 6,
      ['#618579', '#769384', '#7f9984'][i % 3],
      i * 11 + 17
    )
  }
  for (let i = 0; i < 100; i++) {
    const x = (rand() - 0.5) * 110,
      z = -15 - rand() * 14
    if (x > 12 && x < 32 && z > -20) continue
    pine(parent, x, z, 0.7 + rand() * 1.15, i)
  }
  for (let i = 0; i < 11; i++) {
    const x = -29 + rand() * 12,
      z = -13 + rand() * 15
    if (i % 3 === 0) orchard(parent, x, z, 1.3 + rand(), i + 21)
    else pine(parent, x, z, 0.95 + rand() * 1.3, i + 88)
  }
  pathStrip(
    parent,
    [
      [-22, 1],
      [-13, 1.6],
      [-7, 2],
      [-2, 1.5],
      [3, 0.5],
      [8, 1],
      [11, -0.3]
    ],
    3.45,
    '#c1ad82',
    0.045
  )
  pathStrip(
    parent,
    [
      [-2, 2],
      [-2.1, 4.5],
      [-2.9, 7.7]
    ],
    2.02,
    '#baa680',
    0.053
  )
  pathStrip(
    parent,
    [
      [-11, -0.5],
      [-9, -3],
      [-4, -3.4],
      [0, -3.2],
      [5, -2]
    ],
    1.62,
    '#b4a47a',
    0.054
  )
  pathStrip(
    parent,
    [
      [1, 1.6],
      [2, -0.3],
      [3, -2]
    ],
    2.8,
    '#c5ae85',
    0.055
  )
  const r = seeded(442)
  for (let i = 0; i < 160; i++) {
    const x = -16 + r() * 32,
      z = -9 + r() * 15
    if (
      Math.abs(z - 1.3) < 1.35 ||
      (x > -0.5 && x < 6 && z < 1.8) ||
      (x < -4 && x > -8 && z < 4 && z > 0)
    )
      continue
    if (i % 3) grass(parent, x, z, 4, heightAt(x, z), i)
    else
      stone(
        parent,
        '#9d9d83',
        x,
        heightAt(x, z) + 0.027,
        z,
        0.17 + r() * 0.26,
        0.07 + r() * 0.12,
        0.16 + r() * 0.21,
        i % 4
      )
  }
}
