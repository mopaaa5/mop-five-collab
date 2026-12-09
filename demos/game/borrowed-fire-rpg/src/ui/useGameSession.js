import { onScopeDispose, shallowRef } from 'vue'

/** Vue observes compact UI snapshots; the Three scene and simulation stay outside reactivity. */
export function useGameSession(session) {
  const state = shallowRef(session.getSnapshot())
  const unsubscribe = session.subscribe((snapshot) => {
    state.value = snapshot
  })
  onScopeDispose(unsubscribe)
  return state
}
