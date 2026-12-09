import { beam, box, cylinder, group, lantern, plaque, stone, triangles } from './modeling.js'
import { house, jar, rail, fabric } from './architecture.js'
import { orchard } from './terrain.js'

function jetty(parent, x, z) {
  const g = group(parent, x, 0, z)
  for (let i = 0; i < 14; i++)
    box(g, i % 3 === 0 ? '#a3855f' : '#947e60', 0, -0.05, i * 0.3, 2.17, 0.17, 0.282)
  for (let i = 0; i < 4; i++)
    for (const side of [-1, 1]) {
      beam(g, '#6f614c', [side, -1.56, i * 1.2], [side, 0.34, i * 1.2], 0.1, 0.083)
      cylinder(g, '#bc9c6e', side, 0.29, i * 1.2, 0.092, 0.092, 0.12)
    }
  const pole = [-1, 0.2, 2.8]
  beam(g, '#6e5b42', pole, [-1, 2.55, 2.8], 0.075, 0.048)
  beam(g, '#76624b', [-1.4, 2.45, 2.8], [-0.45, 2.45, 2.8], 0.048)
  lantern(g, -0.53, 2.08, 2.8, 0.74)
}

function boat(parent, x, z, ang) {
  const g = group(parent, x, -0.96, z)
  g.rotation.y = ang
  const levels = [
    [-2.05, 0.05, 0.36],
    [-1.48, 0.45, 0.18],
    [-0.7, 0.57, 0.14],
    [0.65, 0.57, 0.15],
    [1.5, 0.41, 0.22],
    [2.08, 0.035, 0.58]
  ]
  const faces = []
  for (let i = 1; i < levels.length; i++) {
    const [a, aw, ay] = levels[i - 1],
      [b, bw, by] = levels[i]
    for (const k of [-1, 1]) {
      faces.push(
        [a, ay, k * aw],
        [b, by, k * bw],
        [a, 0.01, k * aw * 0.55],
        [a, 0.01, k * aw * 0.55],
        [b, by, k * bw],
        [b, 0.01, k * bw * 0.55]
      )
      beam(g, '#b89a6b', [a, ay, k * aw], [b, by, k * bw], 0.045)
    }
  }
  triangles(g, faces, '#75583e')
  box(g, '#94785a', 0, 0.1, 0, 2.98, 0.13, 0.78)
  for (const xx of [-0.95, 0.13, 0.97]) box(g, '#755e43', xx, 0.225, 0, 0.19, 0.08, 0.91)
  beam(g, '#ab8a58', [-1.52, 0.47, -0.78], [1.2, 0.19, 0.76], 0.043)
  stone(g, '#a78554', 0.36, 0.32, -0.1, 0.31, 0.2, 0.33)
}

export function createVillage(parent, obstacles) {
  const homes = [
    [-7.7, -5.35, 5.0, 3.75, 2.43, 0],
    [-0.85, -8.75, 4.02, 3.05, 2.42, 1],
    [-13.3, -2.65, 3.7, 3.12, 2.1, 2],
    [7.55, -9.18, 3.72, 3.28, 2.38, 1]
  ]
  for (const [x, z, w, d, h, v] of homes) {
    house(parent, x, z, w, d, h, v)
    obstacles.push({
      minX: x - w / 2 - 0.06,
      maxX: x + w / 2 + 0.06,
      minZ: z - d / 2 - 0.08,
      maxZ: z + d / 2 + 0.14
    })
  }
  for (const [x, z, s] of [
    [-4.88, -4.17, 1],
    [-5.35, -3.74, 0.78],
    [-11.55, -2.98, 0.93],
    [6, -7.28, 0.92]
  ])
    jar(parent, x, 0, z, s)
  rail(parent, [-11.3, -3.0], [-10.55, -4.1])
  rail(parent, [-2.8, -6.85], [-1.9, -6.85])
  rail(parent, [5.15, -6.79], [8.9, -6.79])
  orchard(parent, -11.48, -5.91, 1.52, 2, ['#a2633f', '#ba7443', '#cd8e4d'])
  orchard(parent, -3.7, -6.86, 1.22, 9, ['#9c6f3f', '#b68546', '#c59b52'])
  orchard(parent, 8.93, -5.65, 1.55, 47)
  orchard(parent, -14.3, 5.55, 1.81, 13, ['#546d4b', '#668052', '#849257'])
  orchard(parent, 12.3, 5.21, 1.45, 88, ['#986a3b', '#b38143', '#c39b52'])
  // A short line of airing cloth breaks up the plaster facades behind the square.
  beam(parent, '#75654b', [-4.87, 0.03, -5.37], [-4.85, 2.48, -5.41], 0.056, 0.031)
  beam(parent, '#77684a', [-4.85, 2.4, -5.41], [-2.9, 2.27, -5.91], 0.019, 0.014, 5)
  for (let i = 0; i < 3; i++) {
    const x = -4.71 + i * 0.56,
      y = 2.34 - i * 0.035,
      z = -5.43 - i * 0.15
    fabric(
      parent,
      [
        [
          [x, y, z],
          [x + 0.39, y - 0.025, z - 0.105]
        ],
        [
          [x + 0.045, y - 0.32, z + 0.025],
          [x + 0.405, y - 0.38, z - 0.094]
        ],
        [
          [x - 0.043, y - 0.64, z + 0.08],
          [x + 0.43, y - 0.72, z - 0.08]
        ]
      ],
      ['#9a6651', '#dccea9', '#82988a'][i]
    )
  }
  jetty(parent, -3.25, 6.28)
  boat(parent, -5.84, 10.4, -0.24)
  boat(parent, 4.2, 11.58, 0.33)
  const sign = group(parent, 7.52, 0, 0.97)
  beam(sign, '#6d5841', [0, 0, 0], [-0.025, 1.37, 0.04], 0.089, 0.069)
  box(sign, '#816744', -0.04, 1.11, 0, 1.25, 0.43, 0.15).rotation.z = 0.055
  plaque(sign, '山 道', -0.04, 1.13, 0.081, 0.93, 0.31, '#89704e', '#f2d6a2')
}
