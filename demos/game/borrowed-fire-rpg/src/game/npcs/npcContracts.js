function fail(code, npcId, field, value, message) {
  const error = new Error(`${message} (NPC ${String(npcId)}, ${field}, value ${String(value)})`);
  Object.assign(error, { code, npcId, field, value, message: error.message });
  throw error;
}

const nonempty = value => typeof value === 'string' && value.trim().length > 0 && value === value.trim();
const finite = value => Number.isFinite(value);

export function validateNpcDefinition(input) {
  const npcId = input?.id;
  const requireField = (condition, field, value, code = 'NPC_MISSING_FIELD') => {
    if (!condition) fail(code, npcId, field, value, `Invalid NPC definition`);
  };
  requireField(nonempty(npcId), 'id', npcId);
  requireField(nonempty(input?.displayName), 'displayName', input?.displayName);
  requireField(nonempty(input?.model?.key), 'model.key', input?.model?.key);
  requireField(finite(input?.placement?.x), 'placement.x', input?.placement?.x, 'NPC_INVALID_PLACEMENT');
  requireField(finite(input?.placement?.z), 'placement.z', input?.placement?.z, 'NPC_INVALID_PLACEMENT');
  requireField(finite(input?.placement?.facing), 'placement.facing', input?.placement?.facing, 'NPC_INVALID_PLACEMENT');
  requireField(nonempty(input?.interaction?.type), 'interaction.type', input?.interaction?.type, 'NPC_INVALID_INTERACTION');
  requireField(finite(input?.interaction?.range) && input.interaction.range > 0, 'interaction.range', input?.interaction?.range, 'NPC_INVALID_INTERACTION');
  requireField(nonempty(input?.interaction?.handler), 'interaction.handler', input?.interaction?.handler, 'NPC_INVALID_INTERACTION');
  requireField(nonempty(input?.dialogue?.script), 'dialogue.script', input?.dialogue?.script);
  requireField(Array.isArray(input?.questBindings), 'questBindings', input?.questBindings);
  const bindings = [];
  const stages = new Map();
  input.questBindings.forEach((binding, index) => {
    requireField(nonempty(binding?.stage), `questBindings[${index}].stage`, binding?.stage);
    requireField(nonempty(binding?.handler), `questBindings[${index}].handler`, binding?.handler);
    if (stages.has(binding.stage) && stages.get(binding.stage) !== binding.handler) {
      fail('NPC_DUPLICATE_QUEST_BINDING', npcId, `questBindings[${index}].stage`, binding.stage, 'Conflicting quest binding');
    }
    stages.set(binding.stage, binding.handler);
    bindings.push(Object.freeze({ stage: binding.stage, handler: binding.handler }));
  });
  return Object.freeze({
    id: npcId,
    displayName: input.displayName,
    model: Object.freeze({ key: input.model.key }),
    placement: Object.freeze({ x: input.placement.x, z: input.placement.z, facing: input.placement.facing }),
    interaction: Object.freeze({ type: input.interaction.type, range: input.interaction.range, handler: input.interaction.handler }),
    dialogue: Object.freeze({ script: input.dialogue.script }),
    questBindings: Object.freeze(bindings)
  });
}

function has(directory, key) {
  return directory != null && (typeof directory === 'object' || typeof directory === 'function') && key in directory;
}

export function validateNpcAssembly(definition, directories = {}) {
  const npc = definition;
  if (!has(directories.models ?? directories.modelFactories, npc.model.key)) fail('NPC_UNRESOLVED_MODEL', npc.id, 'model.key', npc.model.key, 'Unresolved model factory');
  if (!has(directories.dialogues ?? directories.dialogueDefinitions, npc.dialogue.script)) fail('NPC_UNRESOLVED_DIALOGUE', npc.id, 'dialogue.script', npc.dialogue.script, 'Unresolved dialogue definition');
  if (!has(directories.interactionHandlers ?? directories.handlers, npc.interaction.handler)) fail('NPC_UNRESOLVED_HANDLER', npc.id, 'interaction.handler', npc.interaction.handler, 'Unresolved interaction handler');
  for (const binding of npc.questBindings) {
    if (!has(directories.questHandlers ?? directories.handlers, binding.handler)) fail('NPC_UNRESOLVED_HANDLER', npc.id, `questBindings[${npc.questBindings.indexOf(binding)}].handler`, binding.handler, 'Unresolved quest handler');
  }
  return npc;
}
