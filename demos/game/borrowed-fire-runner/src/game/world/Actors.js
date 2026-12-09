import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { createWorkshop } from '../entities/materials.js';
import { createPlayer, animatePlayer } from '../entities/Player.js';
import { createFirewood } from '../entities/Firewood.js';
import { createLampOil } from '../entities/LampOil.js';
import { runnerObstacles } from '../obstacles/runnerObstacles.js';
import { obstacleModels } from './obstacleModels.js';

const pickupViews = {
  wood: {
    create: createFirewood,
    scale: 1,
    update(object, entity, time) {
      const body = object.userData.body;
      body.position.y = 0.109 + Math.sin(time * 2.6 + entity.id * 1.3) * 0.055;
      body.rotation.y = -0.49 + Math.sin(time * 1.8 + entity.id) * 0.13;
    }
  },
  oil: {
    create: createLampOil,
    scale: 1,
    update(object, entity, time) {
      const body = object.userData.body;
      body.position.y = 0.10 + Math.sin(time * 2.5 + entity.id) * 0.075;
      body.rotation.y = Math.sin(time * 1.85) * 0.38;
    }
  }
};

export function createActors(scene, obstacles = runnerObstacles, models = obstacleModels) {
  const views = new Map(Object.entries(pickupViews));
  for (const { id, appearance } of obstacles.entries) {
    const model = Object.hasOwn(models, appearance.model) && models[appearance.model];
    if (typeof model?.create !== 'function' || typeof model?.update !== 'function') {
      throw new Error(`Obstacle "${id}": appearance.model "${appearance.model}" needs create and update functions`);
    }
    views.set(id, { create: model.create, update: model.update, scale: appearance.scale });
  }
  for (const { kind } of CONFIG.previewLineup) {
    if (!views.has(kind)) throw new Error(`Unknown actor kind "${kind}" in previewLineup`);
  }
  const kit = createWorkshop();
  const container = new THREE.Group();
  container.name = '少年与山道拾物';
  scene.add(container);
  const player = createPlayer(kit);
  const shadow = kit.shadow(1.29, 1.01);
  container.add(shadow, player);
  const live = new Map();
  const spare = new Map([...views.keys()].map(kind => [kind, []]));
  let frame = 0;

  function acquire(entity, view) {
    let object = spare.get(entity.kind).pop();
    if (!object) {
      object = view.create(kit);
      object.scale.multiplyScalar(view.scale);
      container.add(object);
    }
    object.visible = true;
    object.userData.kind = entity.kind;
    live.set(entity.id, object);
    return object;
  }

  function positionItem(entity, time) {
    const view = views.get(entity.kind);
    if (!view) throw new Error(`Unknown actor kind "${entity.kind}"`);
    const obj = live.get(entity.id) || acquire(entity, view);
    obj.userData.frame = frame;
    obj.position.set(entity.x, 0, entity.z);
    view.update(obj, entity, time);
  }

  function update(state, idleTime = 0) {
    frame++;
    const preview = state.mode === 'ready';
    const portrait = globalThis.innerWidth < globalThis.innerHeight;
    const time = preview ? idleTime : state.time;
    const x = preview ? (portrait ? 0.82 : 1.28) : state.x;
    const z = preview ? (portrait ? 0.83 : 1.22) : 0;
    const scale = preview ? (portrait ? 1.29 : 1.46) : 1;
    const y = preview ? 0 : state.y;
    player.position.set(x, y, z);
    player.scale.setScalar(scale);
    player.rotation.y = preview ? -2.48 : 0;
    animatePlayer(player, state, time, preview);
    shadow.position.set(x, 0.036, z);
    const footprint = scale * Math.max(0.49, 1 - y * 0.19);
    shadow.scale.set(1.38 * footprint, 1, 1.02 * footprint);
    for (const entity of preview ? CONFIG.previewLineup : state.entities) positionItem(entity, time);
    for (const [id, obj] of live) {
      if (obj.userData.frame === frame) continue;
      obj.visible = false;
      spare.get(obj.userData.kind).push(obj);
      live.delete(id);
    }
  }

  return {
    update,
    dispose() {
      scene.remove(container);
      container.clear();
      live.clear();
      spare.clear();
      kit.dispose();
    }
  };
}
