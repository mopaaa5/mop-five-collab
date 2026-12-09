import { beam, lantern, plaque, stone } from './modeling.js'
import { crate, fabric, house, jar } from './architecture.js'

export function createGeneralStore(parent, obstacles) {
  const x = 3.45,
    z = -5.48,
    w = 5.03,
    d = 3.88
  const g = house(parent, x, z, w, d, 2.64, 1)
  const front = d / 2
  for (const side of [-1, 1]) {
    const ax = side * 2.3
    beam(g, '#6e523b', [ax, 0, front + 0.91], [ax, 2.2, front + 0.91], 0.063, 0.051)
    beam(g, '#796245', [ax, 2.65, front], [ax, 2.15, front + 1.18], 0.052)
    lantern(g, side * 1.98, 2.27, front + 0.14, 0.87)
  }
  for (let i = 0; i < 11; i++) {
    const a = -2.49 + i * 0.454,
      b = a + 0.454
    const color = i % 2 === 0 ? '#8b9c88' : '#748f80'
    fabric(
      g,
      [
        [
          [a, 2.5, front + 0.1],
          [b, 2.5, front + 0.1]
        ],
        [
          [a, 2.19, front + 0.75],
          [b, 2.19, front + 0.75]
        ],
        [
          [a, 2.13, front + 1.23],
          [b, 2.13, front + 1.23]
        ],
        [
          [a, 1.91 + (i % 2) * 0.055, front + 1.24],
          [b, 1.97 - (i % 2) * 0.045, front + 1.24]
        ]
      ],
      color
    )
  }
  plaque(g, '桂 枝 杂 货', 0, 2.47, front + 0.155, 1.88, 0.45)
  beam(g, '#66533e', [2.34, 2.62, 0.46], [2.93, 2.62, 2.02], 0.061)
  plaque(g, '杂货', 2.86, 2.13, 2.04, 0.51, 0.93, '#ac694d', '#f3deb1')
  for (const sx of [-1.39, 1.43]) {
    crate(g, sx, 0, front + 0.51, 1.22)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 2; j++) {
        const tint = sx > 0 ? ['#bc8d4e', '#c79b52', '#b0874a'] : ['#cc9a55', '#b87746', '#c78c4f']
        stone(
          g,
          tint[i % 3],
          sx + (i - 1.5) * 0.21,
          0.73 + (i % 2) * 0.035,
          front + 0.48 + (j - 0.5) * 0.26,
          0.146,
          0.13,
          0.14,
          i + j
        )
      }
  }
  jar(g, -2.5, 0, front + 0.38, 1.16)
  obstacles.push({
    minX: x - w / 2 - 0.07,
    maxX: x + w / 2 + 0.07,
    minZ: z - d / 2 - 0.14,
    maxZ: z + d / 2 + 0.47
  })
}
