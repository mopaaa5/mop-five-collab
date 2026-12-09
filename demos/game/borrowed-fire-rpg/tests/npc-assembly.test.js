import test from 'node:test';
import assert from 'node:assert/strict';
import { createNpcRegistry } from '../src/game/npcs/NpcRegistry.js';
import { npcDefinitions } from '../src/game/npcs/npcDefinitions.js';
import { npcCatalogs } from '../src/game/npcs/npcCatalogs.js';
import { spawnNpcs, npcDisplayNames, questDestinations } from '../src/game/npcs/npcScene.js';

const realRegistry = () => createNpcRegistry(npcDefinitions).assemble(npcCatalogs).freeze();
const smith = () => ({ id: 'test-smith', displayName: '测试铁匠', model: { key: 'test-placeholder' }, placement: { x: 30, z: 30, facing: 0.5 }, interaction: { type: 'dialogue', range: 2, handler: 'talk' }, dialogue: { script: 'test-smith-greeting' }, questBindings: [{ stage: 'meetSmith', handler: 'greetSmith' }] });
const smithDirs = { models: { 'test-placeholder': () => ({ rotation: { y: 999 } }) }, interactionHandlers: { talk() {} }, dialogues: { 'test-smith-greeting': {} }, questHandlers: { greetSmith() {} } };

test('spawns the real NPCs at their registered positions and facings', () => {
  const npcs = spawnNpcs(realRegistry(), npcCatalogs.models);
  assert.deepEqual(npcs.map(n => n.id), ['luo', 'tao', 'su']);
  assert.deepEqual(npcs.map(n => [n.x, n.z]), [[-5.8, 2.9], [3.4, -2.2], [17.2, -7.8]]);
  assert.deepEqual(npcs.map(n => n.object.rotation.y), [0.15, -0.18, -0.68]);
  for (const npc of npcs) assert.equal(npc.object.type, 'Group');
});

test('applies the registry facing explicitly instead of the factory rotation', () => {
  const registry = createNpcRegistry([smith()]).assemble(smithDirs).freeze();
  const [npc] = spawnNpcs(registry, smithDirs.models);
  assert.equal(npc.object.rotation.y, 0.5);
  assert.equal(npc.x, 30);
  assert.equal(npc.z, 30);
});

test('throws when a registered model has no factory', () => {
  const registry = createNpcRegistry([smith()]).assemble(smithDirs).freeze();
  assert.throws(() => spawnNpcs(registry, {}), error => error.code === 'NPC_UNRESOLVED_MODEL' && error.npcId === 'test-smith' && error.field === 'model.key');
  assert.throws(() => spawnNpcs(realRegistry(), {}), error => error.code === 'NPC_UNRESOLVED_MODEL');
});

test('derives display names matching the former hardcoded table', () => {
  assert.deepEqual(npcDisplayNames(realRegistry()), { luo: '罗婆婆', tao: '陶桂枝', su: '苏拙' });
});

test('derives quest destinations matching the former hardcoded table', () => {
  assert.deepEqual(questDestinations(realRegistry()), {
    meetLuo: 'luo',
    deliverWood: 'luo',
    returnLuo: 'luo',
    askTao: 'tao',
    meetSu: 'su',
    retrySu: 'su'
  });
});

test('placeholder NPC extension reaches scene creation and interaction discovery', () => {
  // This proves a new NPC can be spawned in the scene and discovered for
  // interaction; it does not mean QuestMachine supports its dialogue yet.
  const merged = {
    models: { ...npcCatalogs.models, ...smithDirs.models },
    interactionHandlers: { ...npcCatalogs.interactionHandlers, ...smithDirs.interactionHandlers },
    dialogues: { ...npcCatalogs.dialogues, ...smithDirs.dialogues },
    questHandlers: { ...npcCatalogs.questHandlers, ...smithDirs.questHandlers }
  };
  const registry = createNpcRegistry([...npcDefinitions, smith()]).assemble(merged).freeze();
  const npcs = spawnNpcs(registry, merged.models);
  assert.equal(npcs.length, 4);
  assert.equal(npcs[3].id, 'test-smith');
  assert.equal(npcDisplayNames(registry)['test-smith'], '测试铁匠');
  assert.equal(questDestinations(registry).meetSmith, 'test-smith');
});
