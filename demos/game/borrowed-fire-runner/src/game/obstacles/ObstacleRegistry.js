import { takeHit } from '../systems/Lantern.js';

const contactResponses = Object.freeze({ damage: takeHit });

// Pickups share the entity ID namespace, but have their own scoring and healing rules.
export function isPickup(kind) {
  return kind === 'wood' || kind === 'oil';
}

function readDefinition(input, index) {
  const id = input?.id;
  function requireField(condition, path, expected) {
    if (!condition) throw new TypeError(`Obstacle[${index}] (${String(id)}): ${path} must be ${expected}`);
  }
  const nonempty = value => typeof value === 'string' && value.trim().length > 0 && value === value.trim();
  requireField(nonempty(id), 'id', 'a nonempty, trimmed string');
  requireField(!isPickup(id), 'id', 'distinct from the reserved pickup IDs wood and oil');

  const { spawn, collision, appearance, advance } = input;
  requireField(Number.isFinite(spawn?.weight) && spawn.weight >= 0, 'spawn.weight', 'finite and nonnegative');
  requireField(typeof spawn.initiallyActive === 'boolean', 'spawn.initiallyActive', 'boolean');
  requireField(typeof collision?.type === 'string' && Object.hasOwn(contactResponses, collision.type),
    'collision.type', 'a supported response (' + Object.keys(contactResponses).join(', ') + ')');
  const box = collision.box;
  for (const axis of ['x', 'z', 'height']) {
    requireField(Number.isFinite(box?.[axis]) && box[axis] > 0, `collision.box.${axis}`, 'finite and positive');
  }
  requireField(nonempty(appearance?.model), 'appearance.model', 'a nonempty model key');
  requireField(Number.isFinite(appearance.scale) && appearance.scale > 0, 'appearance.scale', 'finite and positive');
  if (advance !== undefined || !spawn.initiallyActive) {
    requireField(typeof advance === 'function', 'advance', 'a simulation function');
  }

  // Copy supported fields before freezing, so callers can reuse their input objects.
  return Object.freeze({
    id,
    spawn: Object.freeze({ weight: spawn.weight, initiallyActive: spawn.initiallyActive }),
    collision: Object.freeze({
      type: collision.type,
      onContact: contactResponses[collision.type],
      box: Object.freeze({ x: box.x, z: box.z, height: box.height })
    }),
    appearance: Object.freeze({ model: appearance.model, scale: appearance.scale }),
    advance
  });
}

/**
 * Constructs a read-only obstacle catalog in authored order. Box x/z are half-extents
 * in road metres; height is the clearance needed to jump over it. Model scale is
 * relative to authored size. Optional advance(state, entity, emit) runs before contact.
 * A zero weight allows scripted placement only. pick consumes one draw in [0, 1).
 */
export function createObstacleRegistry(definitions) {
  if (!Array.isArray(definitions)) throw new TypeError('Obstacle definitions must be an array');
  const byId = new Map();
  const entries = [];
  let totalWeight = 0;
  for (const [index, input] of definitions.entries()) {
    const entry = readDefinition(input, index);
    if (byId.has(entry.id)) {
      const first = entries.indexOf(byId.get(entry.id));
      throw new Error(`Duplicate obstacle id "${entry.id}" at definitions[${first}] and definitions[${index}]`);
    }
    byId.set(entry.id, entry);
    entries.push(entry);
    totalWeight += entry.spawn.weight;
  }
  if (!Number.isFinite(totalWeight) || totalWeight <= 0) {
    throw new RangeError('Obstacle spawn weights must have a positive, finite total');
  }

  return Object.freeze({
    entries: Object.freeze(entries),
    get(id) {
      if (!byId.has(id)) throw new Error(`Unknown obstacle id "${id}"`);
      return byId.get(id);
    },
    pick(random) {
      const draw = random();
      if (!Number.isFinite(draw) || draw < 0 || draw >= 1) throw new RangeError('Obstacle draw must be in [0, 1)');
      let cumulative = 0;
      for (const entry of entries) {
        cumulative += entry.spawn.weight;
        if (draw < cumulative / totalWeight) return entry;
      }
    }
  });
}
