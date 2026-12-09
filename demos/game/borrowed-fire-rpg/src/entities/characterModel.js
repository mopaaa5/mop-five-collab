import { batch, beam, box, cylinder, group, mesh, stone } from '../world/modeling.js'
import * as THREE from 'three'

const shadowMat = new THREE.MeshBasicMaterial({
  color: '#435347',
  opacity: 0.3,
  transparent: true,
  depthWrite: false
})
export function createCharacter({
  coat,
  sleeve = coat,
  pants = '#47534a',
  sash = '#b47748',
  hair = '#433e37',
  skin = '#d4a57a',
  size = 1,
  kind = 'traveler'
}) {
  const object = group(),
    rig = group(object),
    torso = group(rig, 0, 0.53, 0)
  rig.scale.setScalar(size)
  const shadow = cylinder(object, shadowMat, 0.065, 0.031, 0.016, 0.38, 0.38, 0.008, 16)
  shadow.scale.z = 0.67
  const legs = [-1, 1].map((k) => {
    const leg = group(rig, k * 0.12, 0.53, 0)
    cylinder(leg, pants, 0, -0.18, 0, 0.105, 0.079, 0.34, 6)
    box(leg, '#534a3e', 0, -0.405, 0.045, 0.145, 0.105, 0.28)
    batch(leg)
    return leg
  })
  const coatBody = cylinder(torso, coat, 0, 0.36, 0, 0.235, 0.305, 0.68, 7)
  coatBody.scale.z = 0.78
  const hem = cylinder(torso, sleeve, 0, 0.035, 0, 0.306, 0.318, 0.068, 7)
  hem.scale.z = 0.78
  const belt = cylinder(torso, sash, 0, 0.27, 0, 0.271, 0.278, 0.085, 7)
  belt.scale.z = 0.83
  beam(torso, '#d4c6a2', [-0.14, 0.674, 0.113], [0.085, 0.435, 0.213], 0.035, 0.019, 4)
  beam(torso, '#cabd9e', [0.12, 0.66, 0.118], [-0.045, 0.52, 0.19], 0.035, 0.018, 4)
  cylinder(torso, skin, 0, 0.73, 0, 0.078, 0.095, 0.16, 7)
  const head = group(torso, 0, 0.924, 0.008)
  const face = mesh(head, new THREE.DodecahedronGeometry(1, 0), skin, 0, 0.01, 0)
  face.scale.set(0.227, 0.247, 0.207)
  for (const k of [-1, 1]) {
    stone(head, skin, k * 0.192, -0.018, -0.016, 0.046, 0.072, 0.037, 0.15)
    box(head, '#514039', k * 0.085, 0.025, 0.176, 0.045, 0.02, 0.018)
    box(head, hair, k * 0.084, 0.078, 0.162, 0.061, 0.017, 0.023).rotation.z = k * 0.1
    if (kind === 'granny')
      beam(head, '#ac8265', [k * 0.105, -0.032, 0.156], [k * 0.139, -0.044, 0.131], 0.007)
  }
  stone(head, '#c9976e', 0, -0.015, 0.186, 0.034, 0.045, 0.033, 0.1)
  box(head, '#9d6751', 0, -0.092, 0.153, 0.059, 0.011, 0.018)
  const cap = mesh(head, new THREE.DodecahedronGeometry(1, 0), hair, 0, 0.138, -0.026)
  cap.scale.set(0.229, 0.157, 0.205)
  for (const k of [-1, 1]) stone(head, hair, k * 0.171, 0.051, -0.037, 0.053, 0.143, 0.13, k * 0.3)
  const arms = [-1, 1].map((k) => {
    const arm = group(rig, k * 0.226, 1.115, 0)
    beam(arm, sleeve, [0, 0, 0], [k * 0.073, -0.32, 0.035], 0.105, 0.128, 7)
    beam(arm, '#d4c29c', [k * 0.073, -0.34, 0.035], [k * 0.083, -0.38, 0.045], 0.084, 0.077, 7)
    stone(arm, skin, k * 0.084, -0.412, 0.052, 0.071, 0.08, 0.065, 0.4)
    return arm
  })
  return {
    object,
    rig,
    torso,
    head,
    arms,
    legs,
    finish() {
      batch(torso)
      for (const arm of arms) batch(arm)
    }
  }
}
