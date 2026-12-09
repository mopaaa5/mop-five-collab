// Web Audio generates the metallic cue locally. Visual timing also works in silence.
export function createSwordChime() {
  let context = null
  let disposed = false

  function unlock() {
    if (disposed) return
    const AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext
    if (!AudioContextClass) return
    try {
      context ??= new AudioContextClass()
      if (context.state === 'suspended') context.resume().catch(() => {})
    } catch {
      // The browser may disable audio; visual pulses remain authoritative.
    }
  }

  function play() {
    if (!context || context.state !== 'running') return
    const time = context.currentTime
    for (const [frequency, gain, duration] of [
      [740, 0.105, 0.6],
      [1529, 0.048, 0.35],
      [2338, 0.018, 0.18]
    ]) {
      const voice = context.createOscillator()
      const envelope = context.createGain()
      voice.type = 'sine'
      voice.frequency.setValueAtTime(frequency, time)
      envelope.gain.setValueAtTime(0.0001, time)
      envelope.gain.exponentialRampToValueAtTime(gain, time + 0.008)
      envelope.gain.exponentialRampToValueAtTime(0.0001, time + duration)
      voice.connect(envelope)
      envelope.connect(context.destination)
      voice.onended = () => {
        voice.disconnect()
        envelope.disconnect()
      }
      voice.start(time)
      voice.stop(time + duration)
    }
  }

  function dispose() {
    disposed = true
    if (context && context.state !== 'closed') context.close().catch(() => {})
    context = null
  }

  return { unlock, play, dispose }
}
