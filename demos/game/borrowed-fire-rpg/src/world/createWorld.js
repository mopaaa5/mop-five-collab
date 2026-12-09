import { group, batch } from './modeling.js'
import { createTerrain, heightAt } from './terrain.js'
import { createVillage } from './village.js'
import { createSoupStall } from './soupStall.js'
import { createGeneralStore } from './generalStore.js'
import {
  createMountainPath,
  nearestTrailDistance,
  trailWidth,
  passCenter,
  passDirection,
  passRocks
} from './mountainPath.js'
import { createGrannyLuo } from '../entities/grannyLuo.js'
import { createTaoGuizhi } from '../entities/taoGuizhi.js'
import { createSuZhuo } from '../entities/suZhuo.js'
import { createFirewood } from '../entities/firewood.js'
import { createScaleWeight } from '../entities/scaleWeight.js'
import { spawnNpcs } from '../game/npcs/npcScene.js'

const woodSites = [
  [-9.8, 4.4],
  [-11.4, 1.4],
  [-9.8, -1.25],
  [-3.7, -2.7],
  [-0.25, -0.5],
  [1.3, 3.6],
  [5.6, 2.2],
  [7.7, -2.25],
  [9.1, 4.1],
  [0, 5.3]
]
const bounds = { minX: -13.25, maxX: 25.85, minZ: -16.7, maxZ: 10.32 }

export function createWorld(scene, { npcRegistry, npcModels } = {}) {
  const root = group(scene),
    fixed = group(root),
    live = group(root),
    obstacles = []
  createTerrain(scene, fixed)
  createVillage(fixed, obstacles)
  createGeneralStore(fixed, obstacles)
  createMountainPath(fixed)
  const stall = createSoupStall(fixed, live, obstacles)
  batch(fixed)
  // When the composition root passes a registry, NPCs come from it; a missing
  // model binding throws here instead of silently falling back.
  // TODO(M2-cleanup): remove the legacy hardcoded spawn once every caller
  // passes a registry.
  const npcs = npcRegistry
    ? spawnNpcs(npcRegistry, npcModels)
    : [
        { id: 'luo', object: createGrannyLuo(), x: -5.8, z: 2.9 },
        { id: 'tao', object: createTaoGuizhi(), x: 3.4, z: -2.2 },
        { id: 'su', object: createSuZhuo(), x: 17.2, z: -7.8 }
      ]
  for (const { object, x, z } of npcs) {
    object.position.set(x, heightAt(x, z) + 0.095, z)
    live.add(object)
  }
  const woods = woodSites.map(([x, z], i) => {
    const wood = createFirewood('wood-' + (i + 1), i)
    wood.object.position.set(x, heightAt(x, z), z)
    live.add(wood.object)
    return wood
  })
  const scale = createScaleWeight()
  scale.object.position.set(20.7, heightAt(20.7, -11.7) + 0.12, -11.7)
  live.add(scale.object)
  let isBroken = false

  function walkable(x, z, r = 0.28) {
    const village = x >= bounds.minX + r && x <= 11.15 - r && z >= -7.85 + r && z <= 6.55 - r
    const pier = x >= -4.33 + r && x <= -2.17 - r && z >= 6.0 && z <= 10.32 - r
    const path = nearestTrailDistance(x, z) <= trailWidth / 2 - r
    if (!(village || pier || path)) return false
    for (const rock of passRocks) {
      if (Math.hypot(x - rock.x, z - rock.z) < 0.92 + r) return false
    }
    const alongPass = (x - passCenter.x) * passDirection.x + (z - passCenter.z) * passDirection.z
    if (!isBroken && alongPass > -0.77 - r) return false
    return true
  }
  function update(dt, time, { pulse = false, broken = false } = {}) {
    isBroken = broken
    scale.update(pulse, broken)
    stall.update(dt, time)
    for (const wood of woods) wood.update(time)
  }
  function collectWood(id) {
    const wood = woods.find((item) => item.id === id)
    if (wood) wood.object.visible = false
  }
  function reset() {
    isBroken = false
    scale.update(false, false)
    stall.reset()
    for (const wood of woods) wood.object.visible = true
  }
  function dispose() {
    stall.reset()
    const textures = new Set(),
      materials = new Set(),
      geometries = new Set()
    root.traverse((node) => {
      if (!node.isMesh) return
      geometries.add(node.geometry)
      for (const mat of [].concat(node.material)) {
        materials.add(mat)
        if (mat.map) textures.add(mat.map)
      }
    })
    for (const resource of [...textures, ...materials, ...geometries]) resource.dispose()
    root.removeFromParent()
  }
  return {
    spawn: { x: -2.5, z: 3.7 },
    bounds,
    walkable,
    heightAt,
    obstacles,
    npcs,
    woods,
    weight: scale.object,
    endingView: stall.endingView,
    update,
    collectWood,
    swingBowl: stall.swingBowl,
    reset,
    dispose
  }
}
