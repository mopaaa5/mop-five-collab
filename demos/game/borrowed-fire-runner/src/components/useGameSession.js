import { readonly, shallowRef } from 'vue'
import { createGame } from '../game/core/Game.js'
import { runnerObstacles } from '../game/obstacles/runnerObstacles.js'
import { createGameLoop } from '../game/core/GameLoop.js'
import { bindInput } from '../game/core/Input.js'
import { createScene } from '../game/world/Scene.js'
import { createActors } from '../game/world/Actors.js'
import { createEffects } from '../game/world/Effects.js'

// One bridge per mounted app. Only the small HUD projection enters Vue.
export function useGameSession(obstacles = runnerObstacles) {
  const game = createGame({ obstacles })
  const hud = shallowRef(game.getSnapshot())
  const error = shallowRef('')
  let disposeView = null
  let resizeView = null
  let blocked = false

  function dispatch(action) {
    return !blocked && !error.value && Boolean(disposeView) && game.dispatch(action)
  }

  function mount(canvas) {
    if (disposeView) return
    const cleanup = []
    const dispose = () => {
      while (cleanup.length) cleanup.pop()()
      resizeView = null
      disposeView = null
    }
    try {
      const world = createScene(canvas)
      cleanup.push(() => world.dispose())
      const actors = createActors(world.scene, obstacles)
      cleanup.push(() => actors.dispose())
      const effects = createEffects(world.scene)
      cleanup.push(() => effects.dispose())
      let idleTime = 0
      const stopEvents = game.onEvent(event => {
        if (event.type === 'start') effects.reset()
        effects.event(event)
      })
      cleanup.push(stopEvents, game.subscribe(next => { hud.value = next }))
      const loop = createGameLoop(dt => {
        if (game.state.mode === 'ready') idleTime += dt
        if (game.state.mode === 'running') effects.update(dt)
        game.step(dt)
      }, () => {
        const s = game.state
        world.update(s.distance, s.mode === 'ready' ? idleTime : s.time, s)
        actors.update(s, idleTime)
        world.render()
      })
      cleanup.push(bindInput(window, dispatch))
      cleanup.push(() => loop.stop())
      resizeView = (width, height) => world.resize(width, height)
      disposeView = dispose
      resizeView(canvas.clientWidth, canvas.clientHeight)
      loop.start()
    } catch (cause) {
      dispose()
      error.value = '山道画面未能启动。请使用支持 WebGL 2 的浏览器，并检查硬件加速设置。'
      console.error('山道渲染初始化失败', cause)
    }
  }
  return {
    hud: readonly(hud), error: readonly(error), mount, dispatch,
    resize(width, height) { if (width > 0 && height > 0) resizeView?.(width, height) },
    blockInput(value) { blocked = value },
    unmount() { disposeView?.(); game.dispose() },
  }
}
