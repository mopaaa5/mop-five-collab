import test from 'node:test';
import assert from 'node:assert/strict';
import { createNpcRegistry } from '../src/game/npcs/NpcRegistry.js';
import { npcDefinitions } from '../src/game/npcs/npcDefinitions.js';
import { npcCatalogs } from '../src/game/npcs/npcCatalogs.js';
import { config } from '../src/config.js';
import { createGrannyLuo } from '../src/entities/grannyLuo.js';
import { createTaoGuizhi } from '../src/entities/taoGuizhi.js';
import { createSuZhuo } from '../src/entities/suZhuo.js';
import { grannyLuo } from '../src/dialogue/grannyLuo.js';
import { taoGuizhi } from '../src/dialogue/taoGuizhi.js';
import { suZhuo } from '../src/dialogue/suZhuo.js';

import { createExampleNpcDefinition, createExampleNpcCatalogs, createPureTalkNpcDefinition } from '../src/game/npcs/npcExamples.js';

const npc = () => createExampleNpcDefinition();
const dirs = createExampleNpcCatalogs();

test('registers and queries a frozen NPC definition', () => { const r = createNpcRegistry([npc()]).assemble(dirs).freeze(); assert.deepEqual(r.get('test-smith'), npc()); assert.equal(r.getInteraction('test-smith').handler, 'test-talk'); assert.equal(r.findQuestTarget('meetSmith').id, 'test-smith'); assert.equal(r.resolveQuestBinding('test-smith', 'meetSmith').handler, 'test-smith-meet'); });
test('rejects duplicate and malformed definitions', () => { assert.throws(() => createNpcRegistry([npc(), npc()]), e => e.code === 'NPC_DUPLICATE_ID'); for (const [mutate, code] of [[d => delete d.displayName, 'NPC_MISSING_FIELD'], [d => delete d.model.key, 'NPC_MISSING_FIELD'], [d => d.placement.x = Infinity, 'NPC_INVALID_PLACEMENT'], [d => delete d.dialogue.script, 'NPC_MISSING_FIELD'], [d => d.questBindings.push({ stage: 'meetSmith', handler: 'other' }), 'NPC_DUPLICATE_QUEST_BINDING']]) { const d = npc(); mutate(d); assert.throws(() => createNpcRegistry([d]), e => e.code === code); } });
test('rejects unresolved assembly references', () => { for (const [mutate, code] of [[d => delete d.model.key, 'NPC_MISSING_FIELD'], [d => d.model.key = 'missing', 'NPC_UNRESOLVED_MODEL'], [d => d.dialogue.script = 'missing', 'NPC_UNRESOLVED_DIALOGUE'], [d => d.questBindings[0].handler = 'missing', 'NPC_UNRESOLVED_HANDLER']]) { const d = npc(); mutate(d); if (code === 'NPC_MISSING_FIELD') assert.throws(() => createNpcRegistry([d]), e => e.code === code); else assert.throws(() => createNpcRegistry([d]).assemble(dirs), e => e.code === code); } });
test('freezing prevents registration and mutation', () => { const r = createNpcRegistry([npc()]).assemble(dirs).freeze(); assert.throws(() => r.register({}), /frozen/); const copy = r.get('test-smith'); assert.throws(() => { copy.placement.x = 4; }, TypeError); assert.equal(r.get('test-smith').placement.x, 30); });

test('registers a pure-talk NPC with no quest bindings', () => {
  const r = createNpcRegistry([createPureTalkNpcDefinition()]).assemble(dirs).freeze();
  assert.deepEqual(r.get('test-peddler').questBindings, []);
  assert.equal(r.getInteraction('test-peddler').handler, 'test-talk');
  assert.equal(r.findQuestTarget('meetSmith'), undefined);
  assert.equal(r.resolveQuestBinding('test-peddler', 'meetSmith'), undefined);
});

test('registers and assembles all real NPC definitions', () => {
  const r = createNpcRegistry(npcDefinitions).assemble(npcCatalogs).freeze();
  const expectedModels = { luo: ['granny-luo', createGrannyLuo], tao: ['tao-guizhi', createTaoGuizhi], su: ['su-zhuo', createSuZhuo] };
  const expectedDialogues = { luo: ['grannyLuo', grannyLuo], tao: ['taoGuizhi', taoGuizhi], su: ['suZhuo', suZhuo] };
  for (const [id, [modelKey, factory]] of Object.entries(expectedModels)) {
    assert.equal(r.get(id).model.key, modelKey);
    assert.equal(npcCatalogs.models[modelKey], factory);
  }
  for (const [id, [script, dialogue]] of Object.entries(expectedDialogues)) {
    assert.equal(r.get(id).dialogue.script, script);
    assert.equal(npcCatalogs.dialogues[script], dialogue);
  }
});

test('queries real NPCs and protects nested copies after freeze', () => {
  const r = createNpcRegistry(npcDefinitions).assemble(npcCatalogs).freeze();
  assert.deepEqual(r.get('luo').placement, { x: -5.8, z: 2.9, facing: 0.15 });
  assert.deepEqual(r.get('tao').placement, { x: 3.4, z: -2.2, facing: -0.18 });
  assert.deepEqual(r.get('su').placement, { x: 17.2, z: -7.8, facing: -0.68 });
  assert.equal(r.get('luo').interaction.range, 2.15);
  assert.equal(r.get('luo').interaction.range, config.interactionDistance);
  const copy = r.get('luo');
  assert.throws(() => { copy.placement.x = 99; }, TypeError);
  assert.throws(() => { copy.questBindings.push({ stage: 'x', handler: 'y' }); }, TypeError);
  assert.equal(r.get('luo').placement.x, -5.8);
});

test('routes every real quest stage and rejects cross-NPC combinations', () => {
  const r = createNpcRegistry(npcDefinitions).assemble(npcCatalogs);
  for (const [id, stage, handler] of [['luo', 'meetLuo', 'luo-meet'], ['luo', 'deliverWood', 'luo-delivery'], ['luo', 'returnLuo', 'luo-settlement'], ['tao', 'askTao', 'tao-inquiry'], ['su', 'meetSu', 'su-meet'], ['su', 'retrySu', 'su-retry']]) {
    assert.equal(r.findQuestTarget(stage).id, id);
    assert.deepEqual(r.resolveQuestBinding(id, stage), { stage, handler });
  }
  assert.equal(r.resolveQuestBinding('tao', 'meetLuo'), undefined);
  assert.equal(r.resolveQuestBinding('su', 'askTao'), undefined);
});

test('delegates interaction and quest handlers exactly once', () => {
  const calls = [];
  const quest = { interact: id => calls.push(id) };
  npcCatalogs.interactionHandlers['npc-talk'](quest, 'luo');
  for (const [handler, id] of [['luo-meet', 'luo'], ['luo-delivery', 'luo'], ['luo-settlement', 'luo'], ['tao-inquiry', 'tao'], ['su-meet', 'su'], ['su-retry', 'su']]) npcCatalogs.questHandlers[handler](quest, 'ignored');
  assert.deepEqual(calls, ['luo', 'luo', 'luo', 'luo', 'tao', 'su', 'su']);
});

test('reports each missing real assembly binding', () => {
  for (const [directory, key, code, npcId, field] of [
    ['models', 'granny-luo', 'NPC_UNRESOLVED_MODEL', 'luo', 'model.key'],
    ['dialogues', 'grannyLuo', 'NPC_UNRESOLVED_DIALOGUE', 'luo', 'dialogue.script'],
    ['interactionHandlers', 'npc-talk', 'NPC_UNRESOLVED_HANDLER', 'luo', 'interaction.handler'],
    ['questHandlers', 'luo-meet', 'NPC_UNRESOLVED_HANDLER', 'luo', 'questBindings[0].handler']
  ]) {
    const catalogs = { ...npcCatalogs, [directory]: { ...npcCatalogs[directory] } };
    delete catalogs[directory][key];
    assert.throws(() => createNpcRegistry(npcDefinitions).assemble(catalogs), error => error.code === code && error.npcId === npcId && error.field === field && error.message.includes(key));
  }
});
