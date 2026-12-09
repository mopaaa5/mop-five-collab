// Scene assembly helpers: derive runtime NPC data from the frozen registry.
// These helpers do not touch the DOM or a Three.js scene: spawnNpcs only calls
// model factories and applies placement, the caller positions objects in the
// world. That keeps them directly coverable by Node tests.

export function spawnNpcs(registry, models) {
  if (!registry || typeof registry.list !== 'function') {
    throw new Error('spawnNpcs requires an NPC registry')
  }
  if (!models || typeof models !== 'object') {
    throw new Error('spawnNpcs requires a models directory')
  }
  return registry.list().map((definition) => {
    const factory = models[definition.model.key]
    if (typeof factory !== 'function') {
      const error = new Error(`Missing NPC model factory for ${definition.model.key}`)
      Object.assign(error, {
        code: 'NPC_UNRESOLVED_MODEL',
        npcId: definition.id,
        field: 'model.key',
        value: definition.model.key,
        message: error.message
      })
      throw error
    }
    const object = factory()
    // The registry is the single source of truth for facing: apply it
    // explicitly instead of relying on the factory's baked rotation.
    object.rotation.y = definition.placement.facing
    return { id: definition.id, object, x: definition.placement.x, z: definition.placement.z }
  })
}

export function npcDisplayNames(registry) {
  return Object.fromEntries(registry.list().map((definition) => [definition.id, definition.displayName]))
}

export function questDestinations(registry) {
  const destinations = {}
  for (const definition of registry.list()) {
    for (const binding of definition.questBindings) {
      destinations[binding.stage] = definition.id
    }
  }
  return destinations
}
