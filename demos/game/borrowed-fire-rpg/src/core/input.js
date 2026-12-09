const moves = new Map([
  ['KeyW', [0, -1]],
  ['ArrowUp', [0, -1]],
  ['KeyS', [0, 1]],
  ['ArrowDown', [0, 1]],
  ['KeyA', [-1, 0]],
  ['ArrowLeft', [-1, 0]],
  ['KeyD', [1, 0]],
  ['ArrowRight', [1, 0]]
])

export function bindInput(canvas, controls) {
  const held = new Set()
  let touchX = 0,
    touchZ = 0
  function clear() {
    held.clear()
    touchX = 0
    touchZ = 0
  }
  function keyDown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return
    if (!controls.inPlay()) return
    if (event.code === 'Escape') {
      event.preventDefault()
      if (!event.repeat) controls.pause()
      return
    }
    if (controls.isPaused() || /^(BUTTON|INPUT|TEXTAREA|SELECT|A)$/.test(event.target?.tagName))
      return
    if (moves.has(event.code)) {
      event.preventDefault()
      held.add(event.code)
    } else if (['KeyE', 'Space', 'Enter'].includes(event.code)) {
      event.preventDefault()
      if (!event.repeat) controls.action(event.code === 'KeyE' ? 'interact' : 'action')
    }
  }
  function keyUp(event) {
    held.delete(event.code)
  }
  function click(event) {
    if (event.button === 0 && controls.inPlay() && !controls.isPaused()) controls.click(event)
  }
  function blur() {
    clear()
    controls.blur()
  }
  function visibility() {
    if (document.hidden) blur()
  }
  addEventListener('keydown', keyDown)
  addEventListener('keyup', keyUp)
  addEventListener('blur', blur)
  document.addEventListener('visibilitychange', visibility)
  canvas.addEventListener('click', click)
  return {
    clear,
    setMove(x, z) {
      touchX = x
      touchZ = z
    },
    movement() {
      let x = touchX,
        z = touchZ
      for (const key of held) {
        const v = moves.get(key)
        x += v[0]
        z += v[1]
      }
      const norm = Math.max(1, Math.hypot(x, z))
      return { x: x / norm, z: z / norm }
    },
    dispose() {
      clear()
      removeEventListener('keydown', keyDown)
      removeEventListener('keyup', keyUp)
      removeEventListener('blur', blur)
      document.removeEventListener('visibilitychange', visibility)
      canvas.removeEventListener('click', click)
    }
  }
}
