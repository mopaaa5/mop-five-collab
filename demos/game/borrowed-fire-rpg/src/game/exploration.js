import { Scene, Mesh, OctahedronGeometry, MeshBasicMaterial } from 'three'
import { createRenderer } from '../core/renderer.js'
import { createCameraRig, screenToGround } from '../core/camera.js'
import { createPicker, distanceTo, nearest } from '../core/interaction.js'
import { movePlayer } from '../core/collision.js'
import { createWorld } from '../world/createWorld.js'
import { createPlayer } from '../entities/player.js'
import { config } from '../config.js'
import { npcDisplayNames, questDestinations } from './npcs/npcScene.js'

export function createExploration(canvas, { npcRegistry, npcModels } = {}) {
  // The registry is mandatory: validate before allocating any renderer or
  // scene resources so a missing dependency fails fast, never silently.
  if (!npcRegistry || typeof npcRegistry.list !== 'function') {
    throw new Error('createExploration requires an NPC registry')
  }
  if (!npcModels || typeof npcModels !== 'object') {
    throw new Error('createExploration requires NPC models')
  }
  const scene = new Scene()
  const rig = createCameraRig()
  const renderer = createRenderer(canvas, rig, config.maxPixelRatio)
  const world = createWorld(scene, { npcRegistry, npcModels })
  const names = npcDisplayNames(npcRegistry)
  // The scale weight is a non-NPC destination: it stays out of the registry
  // and is added here explicitly.
  const destinations = { ...questDestinations(npcRegistry), borrowing: 'weight' }
  const player = createPlayer()
  scene.add(player.object)
  const position = player.object.position
  const pick = createPicker()
  const weight = { id: 'weight', object: world.weight }
  const targets = [...world.npcs, weight, ...world.woods]
  const marker = new Mesh(new OctahedronGeometry(0.14), new MeshBasicMaterial({ color: 0xffca66 }))
  marker.scale.y = 1.5
  scene.add(marker)
  let angle = 0,
    slash = 0,
    time = 0

  function reset() {
    world.reset()
    player.reset()
    position.set(world.spawn.x, world.heightAt(world.spawn.x, world.spawn.z), world.spawn.z)
    angle = -1.35
    slash = 0
    time = 0
    rig.update(Infinity, position, 'play', world.endingView)
  }

  function findTarget(state) {
    if (state.stage === 'borrowing')
      return distanceTo(position, weight.object) <= config.slashRange ? weight : null
    return nearest(world.npcs, position, config.interactionDistance)
  }

  function info(state) {
    const target = findTarget(state)
    let prompt = ''
    if (!state.dialogue && !state.cinematic && target) {
      prompt = target.id === 'weight' ? '空格 · 劈砍秤砣' : 'E · 与' + names[target.id] + '交谈'
    }
    const location =
      position.x >= 10
        ? '青石山道'
        : position.z >= 6.3
          ? '渡口栈桥'
          : target?.id === 'tao'
            ? '桂枝杂货铺'
            : position.x < -3 && position.z > 1
              ? '渡口汤摊'
              : '渡口山村'
    return { prompt, location }
  }

  function face(object) {
    angle = Math.atan2(object.position.x - position.x, object.position.z - position.z)
  }

  function interact(state, quest, kind, clicked) {
    if (clicked === null) return
    if (state.stage === 'borrowing' && kind !== 'interact') {
      if (clicked && clicked.id !== 'weight') return
      face(weight.object)
      const result = quest.strike({
        inRange: distanceTo(position, weight.object) <= config.slashRange
      })
      if (result === 'hit' || result === 'early') slash = config.slashCooldown
      return
    }
    const target = clicked || findTarget(state)
    if (
      !target ||
      !names[target.id] ||
      distanceTo(position, target.object) > config.interactionDistance
    )
      return
    face(target.object)
    quest.interact(target.id)
  }

  function update(dt, state, mode, movement, quest) {
    time += dt
    const exploring = mode === 'play' && !state.cinematic && !state.dialogue && !state.ending
    const moving = exploring && (movement.x !== 0 || movement.z !== 0)
    if (moving) {
      const direction = screenToGround(movement.x, movement.z)
      movePlayer(
        world,
        position,
        direction.x * config.moveSpeed * dt,
        direction.z * config.moveSpeed * dt,
        config.playerRadius
      )
      angle = Math.atan2(direction.x, direction.z)
    }
    if (exploring && state.stage === 'gatherWood') {
      const wood = nearest(world.woods, position, config.pickupDistance)
      if (wood) quest.collect(wood.id)
    }
    slash = Math.max(0, slash - dt)
    player.update(dt, { moving, angle, slashing: slash > 0, borrowed: state.stage === 'borrowing' })
    world.update(dt, time, { pulse: state.pulse, broken: state.broken })
    const destination = targets.find((t) => t.id === destinations[state.stage])
    marker.visible = !!destination && mode === 'play' && !state.cinematic && !state.dialogue
    if (marker.visible) {
      marker.position.copy(destination.object.position)
      marker.position.y += (destination.id === 'weight' ? 3 : 2.45) + 0.1 * Math.sin(time * 2.9)
      marker.rotation.y = time * 1.3
    }
    const closeup = state.ending || state.won || state.cinematic
    const view = mode === 'menu' ? 'menu' : closeup ? 'bowl' : 'play'
    player.object.visible = !closeup
    rig.update(mode === 'menu' && time < 0.12 ? Infinity : dt, position, view, world.endingView)
    renderer.render(scene)
  }

  reset()
  return {
    reset,
    update,
    info,
    interact,
    pick(event) {
      return pick(event, canvas, rig.camera, targets)
    },
    collect: (id) => world.collectWood(id),
    bowl: (ending) => world.swingBowl(ending),
    dispose() {
      world.dispose()
      const geometry = new Set(),
        material = new Set(),
        textures = new Set()
      scene.traverse((object) => {
        if (object.geometry) geometry.add(object.geometry)
        for (const m of [object.material].flat().filter(Boolean)) {
          material.add(m)
          if (m.map) textures.add(m.map)
        }
      })
      textures.forEach((t) => t.dispose())
      geometry.forEach((g) => g.dispose())
      material.forEach((m) => m.dispose())
      renderer.dispose()
    }
  }
}
