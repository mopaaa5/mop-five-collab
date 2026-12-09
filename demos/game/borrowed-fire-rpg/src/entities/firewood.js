import * as THREE from 'three'
import { batch, beam, group, mesh, oval } from '../world/modeling.js'

const emberMaterial = new THREE.MeshBasicMaterial({ color: '#f3cc71' })
const emberShape = new THREE.OctahedronGeometry(0.107, 0)
export function createFirewood(id, index) {
  const object = group()
  const bundle = group(object)
  bundle.rotation.y = index * 0.79
  oval(bundle, '#928663', 0.03, 0.061, 0, 0.56, 0.3)
  for (let i = 0; i < 7; i++) {
    const row = i < 4 ? 0 : 1,
      j = i < 4 ? i : i - 4
    const y = 0.19 + row * 0.13,
      z = (j - (row ? 1 : 1.5)) * 0.105
    const a = [-0.47 + (i % 3) * 0.055, y + 0.012, z],
      b = [0.49 - (i % 4) * 0.025, y + (i % 2) * 0.037, z + 0.036]
    beam(bundle, i % 2 ? '#91633e' : '#a77948', a, b, 0.07, 0.057, 6)
    beam(bundle, '#c29a63', [b[0] - 0.004, b[1], b[2]], [b[0] + 0.018, b[1], b[2]], 0.057, 0.056, 6)
  }
  for (const x of [-0.21, 0.21]) {
    const ring = mesh(
      bundle,
      new THREE.TorusGeometry(0.197, 0.027, 5, 9),
      '#c9ae74',
      x,
      0.225,
      0.012
    )
    ring.rotation.y = Math.PI / 2
    ring.scale.set(1.12, 0.81, 1)
  }
  batch(bundle)
  const ember = mesh(object, emberShape, emberMaterial, 0, 0.76, 0)
  return {
    id,
    object,
    update(time) {
      if (!object.visible) return
      ember.position.y = 0.72 + 0.092 * Math.sin(time * 2.3 + index * 1.25)
      ember.rotation.y = time * 1.13 + index
    }
  }
}
