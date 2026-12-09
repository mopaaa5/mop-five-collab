import * as THREE from 'three';
import { createWorkshop } from '../entities/materials.js';
import { createPlayer, animatePlayer } from '../entities/Player.js';
import { createFirewood } from '../entities/Firewood.js';
import { createLampOil } from '../entities/LampOil.js';
import { createBoulder } from '../entities/Boulder.js';
import { createScaleWeight } from '../entities/ScaleWeight.js';
import { createDebtHand, animateDebtHand } from '../entities/DebtHand.js';

const factories = { wood: createFirewood, oil: createLampOil, rock: createBoulder, weight: createScaleWeight, hand: createDebtHand };
const previewLineup = [
  { kind: 'wood', id: -1, x: -0.12, z: -2.7 },
  { kind: 'wood', id: -2, x: -0.11, z: -6.3 },
  { kind: 'oil', id: -3, x: 2.35, z: -9.4 },
  { kind: 'weight', id: -4, x: -2.35, z: -11.2 },
  { kind: 'wood', id: -5, x: 0.0, z: -17.8 }
];

export function createActors(scene) {
  const kit = createWorkshop();
  const container = new THREE.Group();
  container.name = '少年与山道拾物';
  scene.add(container);
  const player = createPlayer(kit);
  const shadow = kit.shadow(1.29, 1.01);
  container.add(shadow, player);
  const live = new Map();
  const spare = new Map(Object.keys(factories).map(kind => [kind, []]));
  let frame = 0;

  function acquire(entity) {
    const object = spare.get(entity.kind).pop() || factories[entity.kind](kit);
    if (!object.parent) container.add(object);
    object.visible = true;
    object.userData.kind = entity.kind;
    live.set(entity.id, object);
    return object;
  }

  function positionItem(entity, time) {
    const obj = live.get(entity.id) || acquire(entity);
    obj.userData.frame = frame;
    obj.position.set(entity.x, 0, entity.z);
    const body = obj.userData.body;
    switch (entity.kind) {
      case 'rock':
        body.rotation.set(entity.z * 0.72, entity.id * 0.17, Math.sin(entity.z * 0.5) * 0.10);
        body.position.y = 0.651 + Math.abs(Math.sin(entity.z * 0.93)) * 0.062;
        break;
      case 'wood':
        body.position.y = 0.109 + Math.sin(time * 2.6 + entity.id * 1.3) * 0.055;
        body.rotation.y = -0.49 + Math.sin(time * 1.8 + entity.id) * 0.13;
        break;
      case 'oil':
        body.position.y = 0.10 + Math.sin(time * 2.5 + entity.id) * 0.075;
        body.rotation.y = Math.sin(time * 1.85) * 0.38;
        break;
      case 'weight':
        body.rotation.y = -0.27;
        break;
      case 'hand': {
        if (!entity.warning && !entity.active) {
          obj.visible = false;
          break;
        }
        obj.visible = true;
        animateDebtHand(obj, entity, time);
        break;
      }
    }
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
    for (const entity of preview ? previewLineup : state.entities) positionItem(entity, time);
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
