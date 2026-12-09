import test from 'node:test';
import assert from 'node:assert/strict';
import { createNpcRegistry } from '../src/game/npcs/NpcRegistry.js';
import { npcDefinitions } from '../src/game/npcs/npcDefinitions.js';
import { npcCatalogs } from '../src/game/npcs/npcCatalogs.js';
import { spawnNpcs, npcDisplayNames, questDestinations } from '../src/game/npcs/npcScene.js';
import {
  createExampleNpcDefinition,
  createExampleNpcCatalogs,
  createPureTalkNpcDefinition,
  extendNpcContent,
  withExampleNpc
} from '../src/game/npcs/npcExamples.js';

const realRegistry = () => createNpcRegistry(npcDefinitions).assemble(npcCatalogs).freeze();
const smith = () => createExampleNpcDefinition();
const smithDirs = () => createExampleNpcCatalogs();

test('spawns the real NPCs at their registered positions and facings', () => {
  const npcs = spawnNpcs(realRegistry(), npcCatalogs.models);
  assert.deepEqual(npcs.map(n => n.id), ['luo', 'tao', 'su']);
  assert.deepEqual(npcs.map(n => [n.x, n.z]), [[-5.8, 2.9], [3.4, -2.2], [17.2, -7.8]]);
  assert.deepEqual(npcs.map(n => n.object.rotation.y), [0.15, -0.18, -0.68]);
  for (const npc of npcs) assert.equal(npc.object.type, 'Group');
});

test('applies the registry facing explicitly instead of the factory rotation', () => {
  const registry = createNpcRegistry([smith()]).assemble(smithDirs()).freeze();
  const [npc] = spawnNpcs(registry, smithDirs().models);
  assert.equal(npc.object.rotation.y, 0);
  assert.equal(npc.x, 30);
  assert.equal(npc.z, 30);
});

test('throws when a registered model has no factory', () => {
  const registry = createNpcRegistry([smith()]).assemble(smithDirs()).freeze();
  assert.throws(() => spawnNpcs(registry, {}), error => error.code === 'NPC_UNRESOLVED_MODEL' && error.npcId === 'test-smith' && error.field === 'model.key');
  assert.throws(() => spawnNpcs(realRegistry(), {}), error => error.code === 'NPC_UNRESOLVED_MODEL');
});

test('derives display names for the real NPCs', () => {
  assert.deepEqual(npcDisplayNames(realRegistry()), { luo: '罗婆婆', tao: '陶桂枝', su: '苏拙' });
});

test('derives quest destinations for the real NPCs', () => {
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
  // interaction; it does not mean QuestMachine supports its dialogue yet,
  // and meetSmith is not a playable quest stage.
  const { definitions, catalogs } = withExampleNpc(npcDefinitions, npcCatalogs);
  const registry = createNpcRegistry(definitions).assemble(catalogs).freeze();
  const npcs = spawnNpcs(registry, catalogs.models);
  assert.equal(npcs.length, 4);
  assert.equal(npcs[3].id, 'test-smith');
  assert.equal(npcs[3].object.rotation.y, 0);
  assert.equal(npcDisplayNames(registry)['test-smith'], '测试铁匠');
  assert.equal(questDestinations(registry).meetSmith, 'test-smith');
  assert.deepEqual(registry.resolveQuestBinding('test-smith', 'meetSmith'), { stage: 'meetSmith', handler: 'test-smith-meet' });
});

test('extension helper does not mutate the formal content', () => {
  const { definitions, catalogs } = withExampleNpc(npcDefinitions, npcCatalogs);
  assert.notEqual(definitions, npcDefinitions);
  assert.deepEqual(definitions.map(d => d.id), ['luo', 'tao', 'su', 'test-smith']);
  assert.equal(npcDefinitions.length, 3);
  assert.notEqual(catalogs.models, npcCatalogs.models);
  assert.notEqual(catalogs.dialogues, npcCatalogs.dialogues);
  assert.equal(Object.keys(npcCatalogs.models).length, 3);
  assert.equal(npcCatalogs.models['test-placeholder'], undefined);
});

test('extension helper rejects conflicting catalog keys instead of overwriting', () => {
  assert.throws(
    () => extendNpcContent(npcDefinitions, npcCatalogs, [smith()], {
      models: { 'granny-luo': () => ({}) }, dialogues: {}, interactionHandlers: {}, questHandlers: {}
    }),
    error => error.code === 'NPC_CATALOG_KEY_CONFLICT' && error.field === 'granny-luo'
  );
  // Extending twice with the same example conflicts on its own keys.
  const once = withExampleNpc(npcDefinitions, npcCatalogs);
  assert.throws(
    () => extendNpcContent(once.definitions, once.catalogs, [smith()], smithDirs()),
    error => error.code === 'NPC_CATALOG_KEY_CONFLICT' && error.field === 'test-placeholder'
  );
  // The failed merge leaves the formal catalogs untouched.
  assert.equal(npcCatalogs.models['test-placeholder'], undefined);
});

test('production content does not include the example NPC', () => {
  assert.equal(npcDefinitions.length, 3);
  assert.equal(npcCatalogs.models['test-placeholder'], undefined);
  assert.equal(npcCatalogs.dialogues['test-dialogue'], undefined);
  assert.equal(npcCatalogs.interactionHandlers['test-talk'], undefined);
  assert.equal(npcCatalogs.questHandlers['test-smith-meet'], undefined);
});

test('a pure-talk NPC is discoverable but contributes no quest destination', () => {
  const { definitions, catalogs } = extendNpcContent(
    npcDefinitions, npcCatalogs, [createPureTalkNpcDefinition()], createExampleNpcCatalogs()
  );
  const registry = createNpcRegistry(definitions).assemble(catalogs).freeze();
  const npcs = spawnNpcs(registry, catalogs.models);
  assert.equal(npcs.length, 4);
  assert.equal(npcs[3].id, 'test-peddler');
  assert.equal(npcDisplayNames(registry)['test-peddler'], '测试货郎');
  assert.deepEqual(registry.get('test-peddler').questBindings, []);
  assert.equal(questDestinations(registry)['meetPeddler'], undefined);
  assert.equal(Object.keys(questDestinations(registry)).length, 6);
});
