import { validateNpcDefinition, validateNpcAssembly } from './npcContracts.js';

function clone(value) {
  if (Array.isArray(value)) return Object.freeze(value.map(clone));
  if (value && typeof value === 'object') return Object.freeze(Object.fromEntries(Object.entries(value).map(([k, v]) => [k, clone(v)])));
  return value;
}

export function createNpcRegistry(initialDefinitions = []) {
  if (!Array.isArray(initialDefinitions)) throw new TypeError('NPC definitions must be an array');
  const byId = new Map();
  let frozen = false;
  const registry = {
    register(definition) {
      if (frozen) throw new Error('NPC registry is frozen');
      const entry = validateNpcDefinition(definition);
      if (byId.has(entry.id)) {
        const error = new Error(`Duplicate NPC id ${entry.id}`);
        Object.assign(error, { code: 'NPC_DUPLICATE_ID', npcId: entry.id, field: 'id', value: entry.id, message: error.message });
        throw error;
      }
      byId.set(entry.id, entry);
      return registry;
    },
    assemble(directories) {
      if (frozen) throw new Error('NPC registry is frozen');
      for (const entry of byId.values()) validateNpcAssembly(entry, directories);
      return registry;
    },
    freeze() { frozen = true; return registry; },
    get(id) { return byId.has(id) ? clone(byId.get(id)) : undefined; },
    list() { return Object.freeze([...byId.values()].map(clone)); },
    findQuestTarget(stage) { for (const entry of byId.values()) if (entry.questBindings.some(binding => binding.stage === stage)) return clone(entry); return undefined; },
    getInteraction(id) { const entry = byId.get(id); return entry ? clone(entry.interaction) : undefined; },
    resolveQuestBinding(id, stage) { const entry = byId.get(id); if (!entry) return undefined; const binding = entry.questBindings.find(item => item.stage === stage); return binding ? clone(binding) : undefined; }
  };
  for (const definition of initialDefinitions) registry.register(definition);
  return Object.freeze(registry);
}

export { validateNpcDefinition, validateNpcAssembly };
