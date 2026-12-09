import { config } from '../config.js'
import { bindInput } from '../core/input.js'
import { startLoop } from '../core/loop.js'
import { createQuestMachine } from '../quests/questMachine.js'
import { getObjective } from '../quests/questDefinitions.js'
import { createSwordChime } from '../audio/swordChime.js'
import { createExploration } from './exploration.js'
import { createNpcRegistry } from './npcs/NpcRegistry.js'
import { npcDefinitions } from './npcs/npcDefinitions.js'
import { npcCatalogs } from './npcs/npcCatalogs.js'

export function createGameSession() {
  const listeners = new Set()
  let mode = 'menu',
    paused = false,
    sound = true,
    error = ''
  let canvas, field, input, stop, audio
  let surroundings = { location: '渡口山村', prompt: '' }
  const quest = createQuestMachine({
    config,
    onChange(state) {
      if (state.won) mode = 'result'
      if (field) surroundings = field.info(state)
      publish()
    },
    onWood: (id) => field.collect(id),
    onChime: () => {
      if (sound) audio?.play()
    },
    onBowl: (ending) => field.bowl(ending)
  })

  function getSnapshot() {
    const state = quest.getState()
    return {
      ...state,
      ...surroundings,
      mode,
      paused,
      sound,
      error,
      woodGoal: config.woodGoal,
      objective: getObjective(state.stage, config, state.woodCount)
    }
  }
  function publish() {
    const snapshot = getSnapshot()
    for (const listener of listeners) listener(snapshot)
  }
  function focus() {
    canvas?.focus({ preventScroll: true })
  }
  function advance() {
    if (mode !== 'play' || paused || error) return
    input?.clear()
    quest.advance()
    focus()
  }
  function action(kind = 'action', clicked) {
    if (mode !== 'play' || paused || error) return
    const state = quest.getState()
    if (state.dialogue) {
      advance()
      return
    }
    if (state.cinematic || state.ending) return
    focus()
    field.interact(state, quest, kind, clicked)
  }
  function setPause(value) {
    if (mode !== 'play' || paused === value) return
    paused = value
    input?.clear()
    publish()
    if (!paused) focus()
  }
  function attach(element) {
    if (element === canvas) return
    if (canvas) detach()
    canvas = element
    try {
      // Composition root: assemble the NPC registry once per session and hand
      // the frozen registry plus the model directory to the scene. Assembly
      // failure throws here and surfaces as a startup error, never a silent
      // fallback to hardcoded NPC data.
      const npcRegistry = createNpcRegistry(npcDefinitions).assemble(npcCatalogs).freeze()
      field = createExploration(canvas, { npcRegistry, npcModels: npcCatalogs.models })
      audio = createSwordChime()
      input = bindInput(canvas, {
        inPlay: () => mode === 'play',
        isPaused: () => paused,
        action,
        pause: () => setPause(!paused),
        blur: () => setPause(true),
        click: (event) => action('action', field.pick(event))
      })
      stop = startLoop((dt) => {
        if (paused) return
        if (mode === 'play') quest.tick(dt)
        const state = quest.getState()
        field.update(dt, state, mode, input.movement(), quest)
        const next = field.info(quest.getState())
        if (next.location !== surroundings.location || next.prompt !== surroundings.prompt) {
          surroundings = next
          publish()
        }
      })
    } catch (cause) {
      console.error(cause)
      error = '无法启动三维场景。请在启用 WebGL 2 和硬件加速的浏览器中重新打开。'
      publish()
    }
  }
  function detach() {
    stop?.()
    input?.dispose()
    quest.reset()
    field?.dispose()
    audio?.dispose()
    canvas = field = input = audio = stop = undefined
    mode = 'menu'
    error = ''
    paused = false
  }
  function start() {
    if (!field || error) return
    if (sound) audio.unlock()
    paused = false
    mode = 'play'
    input.clear()
    field.reset()
    quest.reset()
    focus()
  }
  return {
    getSnapshot,
    attach,
    detach,
    start,
    restart: start,
    advance,
    action,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    setMove(x, z) {
      if (!paused) input?.setMove(x, z)
    },
    togglePause() {
      setPause(!paused)
    },
    toggleSound() {
      sound = !sound
      if (sound) audio?.unlock()
      publish()
      if (mode === 'play') focus()
    }
  }
}
