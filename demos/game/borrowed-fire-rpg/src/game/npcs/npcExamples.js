// Runtime extension example: how a new NPC joins the registry without
// touching production content. Nothing here is wired into the game session:
// createGameSession still assembles only the three formal NPCs. The example
// proves the extension path (register -> assemble -> freeze -> spawn and
// discover); it does not make meetSmith a playable quest stage, and
// QuestMachine does not execute the example dialogue yet. The example
// placement (30, 30) is not a verified walkable location on the map.

import { config } from '../../config.js'

export function createExampleNpcDefinition() {
  return {
    id: 'test-smith',
    displayName: '测试铁匠',
    model: { key: 'test-placeholder' },
    placement: { x: 30, z: 30, facing: 0 },
    interaction: { type: 'dialogue', range: config.interactionDistance, handler: 'test-talk' },
    dialogue: { script: 'test-dialogue' },
    questBindings: [{ stage: 'meetSmith', handler: 'test-smith-meet' }]
  }
}

export function createPureTalkNpcDefinition() {
  return {
    id: 'test-peddler',
    displayName: '测试货郎',
    model: { key: 'test-placeholder' },
    placement: { x: 32, z: 28, facing: 1.2 },
    interaction: { type: 'dialogue', range: config.interactionDistance, handler: 'test-talk' },
    dialogue: { script: 'test-dialogue' },
    questBindings: []
  }
}

export function createExampleNpcCatalogs() {
  return {
    models: {
      // The factory owns appearance only: spawnNpcs overwrites the baked
      // rotation with the registered facing (999 here proves the overwrite).
      'test-placeholder': () => ({ rotation: { y: 999 } })
    },
    dialogues: { 'test-dialogue': {} },
    interactionHandlers: { 'test-talk': () => {} },
    questHandlers: { 'test-smith-meet': () => {} }
  }
}

const catalogDirectories = ['models', 'dialogues', 'interactionHandlers', 'questHandlers']

// Merge extra NPC definitions and catalogs onto base content without
// mutating either side. A catalog key that already exists in the base fails
// explicitly instead of being silently overwritten; a duplicate NPC id is
// still caught by registry validation at register time.
export function extendNpcContent(definitions, catalogs, extraDefinitions, extraCatalogs) {
  const mergedCatalogs = { ...(catalogs ?? {}) }
  for (const directory of catalogDirectories) {
    const base = catalogs?.[directory] ?? {}
    const extra = extraCatalogs?.[directory] ?? {}
    for (const key of Object.keys(extra)) {
      if (key in base) {
        const error = new Error(`Duplicate NPC catalog key ${key} in ${directory}`)
        Object.assign(error, {
          code: 'NPC_CATALOG_KEY_CONFLICT',
          directory,
          field: key,
          value: key,
          message: error.message
        })
        throw error
      }
    }
    mergedCatalogs[directory] = { ...base, ...extra }
  }
  return {
    definitions: [...(definitions ?? []), ...(extraDefinitions ?? [])],
    catalogs: mergedCatalogs
  }
}

export function withExampleNpc(definitions, catalogs) {
  return extendNpcContent(definitions, catalogs, [createExampleNpcDefinition()], createExampleNpcCatalogs())
}
