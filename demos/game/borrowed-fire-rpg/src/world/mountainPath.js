import { beam, box, group, seeded, stone } from './modeling.js'
import { grass, heightAt, pathStrip, pine } from './terrain.js'

export const trail = [
  [8.1, 1.2],
  [10.4, 0.1],
  [12.6, -2.2],
  [14.4, -4.8],
  [16.1, -6.68],
  [18.4, -8.9],
  [20.7, -11.7],
  [23.7, -14.5]
]
export const trailWidth = 4.45
export const passCenter = { x: 20.7, z: -11.7 }
export const passDirection = { x: 0.66, z: -0.7513 }
export const passRocks = [-1, 1].map((side) => ({
  x: passCenter.x + side * 1.73 * 0.7513,
  z: passCenter.z + side * 1.73 * 0.66
}))

export function nearestTrailDistance(x, z) {
  let closest = Infinity
  for (let i = 1; i < trail.length; i++) {
    const [ax, az] = trail[i - 1],
      [bx, bz] = trail[i],
      dx = bx - ax,
      dz = bz - az
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
    closest = Math.min(closest, Math.hypot(x - ax - t * dx, z - az - t * dz))
  }
  return closest
}

export function createMountainPath(parent) {
  pathStrip(parent, trail, trailWidth + 0.87, '#aaa285', 0.069)
  pathStrip(parent, trail, trailWidth, '#b5a68a', 0.092)
  for (let i = 2; i <= 19; i++) {
    const f = i / 20,
      x = 9.7 + f * 13.6,
      z = 0.7 - f * 14.3
    const step = box(
      parent,
      i % 3 ? '#acaa8e' : '#a4a28c',
      x,
      heightAt(x, z) + 0.112,
      z,
      2.19 + 0.33 * Math.sin(i * 2.3),
      0.098,
      0.31 + (i % 3) * 0.054
    )
    step.rotation.y = -0.77 + Math.sin(i) * 0.048
    step.rotation.z = 0.13
  }
  const r = seeded(83)
  for (let i = 0; i < 79; i++) {
    const f = r(),
      centerX = 9.6 + f * 15.5,
      centerZ = 0.95 - f * 16.7,
      side = i % 2 ? 1 : -1
    const offset = 3.75 + r() * 3.75,
      x = centerX + side * 0.76 * offset,
      z = centerZ + side * 0.65 * offset
    if ((x < 9 && z > -6) || nearestTrailDistance(x, z) < 2.85) continue
    const h = heightAt(x, z)
    if (i % 4 === 0) pine(parent, x, z, 0.64 + r() * 0.96, i + 7, h)
    else if (i % 3)
      stone(
        parent,
        ['#7d8b7d', '#8e9988', '#a5a28a'][i % 3],
        x,
        h + 0.21,
        z,
        0.52 + r() * 1.05,
        0.48 + r() * 0.73,
        0.58 + r() * 0.78,
        i
      )
    else grass(parent, x, z, 7, h, i + 3)
  }
  for (const [i, rock] of passRocks.entries()) {
    const side = i ? 1 : -1,
      y = heightAt(rock.x, rock.z)
    stone(parent, '#7d8c80', rock.x, y + 0.54, rock.z, 1.23, 1.15, 1.21, i * 2 + 0.5)
    stone(
      parent,
      '#94a18d',
      rock.x + side * 0.59,
      y + 0.45,
      rock.z + side * 0.41,
      1.18,
      1.04,
      1.1,
      3.1
    )
    stone(
      parent,
      '#919a83',
      rock.x + side * 1.34,
      y + 0.23,
      rock.z + side * 0.85,
      1.1,
      0.79,
      1.08,
      2.2
    )
    grass(parent, rock.x + side * 0.72, rock.z + 0.33, 5, y + 0.75, i + 7)
  }
  const rack = group(parent, 16.25, heightAt(16.25, -9), -9.23)
  for (const x of [-0.53, 0.53]) beam(rack, '#75694e', [x, 0, 0], [x, 1.1, 0], 0.067, 0.048)
  for (const y of [0.33, 0.89]) beam(rack, '#8b7a57', [-0.72, y, 0], [0.72, y, 0], 0.054)
  for (const x of [-0.31, 0, 0.31]) {
    beam(rack, '#9f9574', [x, 0.12, 0.04], [x + 0.19, 1.38, 0.1], 0.035, 0.026)
    beam(rack, '#807052', [x + 0.05, 1.09, 0.1], [x + 0.245, 1.06, 0.1], 0.027)
  }
}
