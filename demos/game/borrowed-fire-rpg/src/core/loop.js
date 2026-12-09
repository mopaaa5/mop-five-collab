// Active game time follows frames. Returning from a background tab never skips a cue.
export function startLoop(frame) {
  let previous = null
  let handle = 0
  function run(now) {
    const dt = previous === null ? 0 : Math.min((now - previous) / 1000, 0.1)
    previous = now
    frame(dt)
    handle = requestAnimationFrame(run)
  }
  handle = requestAnimationFrame(run)
  return () => cancelAnimationFrame(handle)
}
