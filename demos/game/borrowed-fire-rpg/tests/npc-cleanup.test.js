import test from 'node:test';
import assert from 'node:assert/strict';
import { createNpcRegistry } from '../src/game/npcs/NpcRegistry.js';
import { npcDefinitions } from '../src/game/npcs/npcDefinitions.js';
import { npcCatalogs } from '../src/game/npcs/npcCatalogs.js';
import { questDestinations } from '../src/game/npcs/npcScene.js';
import { createExploration } from '../src/game/exploration.js';
import { createWorld } from '../src/world/createWorld.js';

const realRegistry = () => createNpcRegistry(npcDefinitions).assemble(npcCatalogs).freeze();

test('createExploration requires a registry and models before allocating anything', () => {
  // No canvas is passed: the registry error must surface before any
  // renderer, scene, or listener is created.
  assert.throws(() => createExploration(null, {}), /requires an NPC registry/);
  assert.throws(() => createExploration(null), /requires an NPC registry/);
  assert.throws(() => createExploration(null, { npcRegistry: realRegistry() }), /requires NPC models/);
  assert.throws(() => createExploration(null, { npcRegistry: {}, npcModels: {} }), /requires an NPC registry/);
});

test('createWorld requires a registry and models before creating the scene', () => {
  // The fake scene object is never touched: validation runs first.
  assert.throws(() => createWorld({}, {}), /requires an NPC registry/);
  assert.throws(() => createWorld({}), /requires an NPC registry/);
  assert.throws(() => createWorld({}, { npcRegistry: realRegistry() }), /requires NPC models/);
  assert.throws(() => createWorld({}, { npcRegistry: {}, npcModels: {} }), /requires an NPC registry/);
});

test('the real NPCs still assemble unchanged with no fallback left', () => {
  const registry = realRegistry();
  assert.equal(registry.list().length, 3);
  assert.deepEqual(questDestinations(registry), {
    meetLuo: 'luo',
    deliverWood: 'luo',
    returnLuo: 'luo',
    askTao: 'tao',
    meetSu: 'su',
    retrySu: 'su'
  });
  // The scale weight is a non-NPC destination and stays out of the registry.
  assert.equal(questDestinations(registry).borrowing, undefined);
});
