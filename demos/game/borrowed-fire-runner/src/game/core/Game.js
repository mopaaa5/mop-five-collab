import { CONFIG, paceAt } from '../config.js';
import { runnerObstacles } from '../obstacles/runnerObstacles.js';
import { initialState, snapshotOf } from './RunState.js';
import { createSpawner } from '../systems/Spawner.js';
import { borrow, advanceBorrow } from '../systems/BorrowFire.js';
import { updateEntities } from '../systems/Collision.js';

const immediateHudEvents = new Set([
  'start', 'pause', 'resume', 'wood', 'oil', 'hit', 'ready', 'borrow', 'debt', 'repaid', 'over'
]);

function moveRunner(s, dt, emit) {
  const remaining = s.lane * CONFIG.laneWidth - s.x;
  const movement = Math.sign(remaining) * Math.min(Math.abs(remaining), CONFIG.laneChangeSpeed * dt);
  s.x += movement;
  const tilt = movement / (CONFIG.laneChangeSpeed * dt);
  s.lean += (tilt - s.lean) * (1 - Math.exp(-CONFIG.leanResponse * dt));

  if (s.jumpBuffer > 0 && s.y === 0 && s.vy === 0) {
    s.vy = CONFIG.jumpSpeed;
    s.jumpBuffer = 0;
    emit('jump');
  }
  s.jumpBuffer = Math.max(0, s.jumpBuffer - dt);
  if (s.y > 0 || s.vy > 0) {
    s.y += s.vy * dt - 0.5 * CONFIG.gravity * dt * dt;
    s.vy -= CONFIG.gravity * dt;
    if (s.y <= 0) { s.y = 0; s.vy = 0; }
  }
}

export function createGame({ random = Math.random, onEvent: firstListener, obstacles = runnerObstacles } = {}) {
  const state = initialState();
  const observers = new Set();
  const events = new Set();
  if (firstListener) events.add(firstListener);
  const spawner = createSpawner(state, random, obstacles);
  let lastSnapshot = snapshotOf(state);
  let nextHudTime = 0;
  let hudEventPending = false;
  let disposed = false;

  function emit(type, e, details) {
    if (immediateHudEvents.has(type)) hudEventPending = true;
    if (!events.size) return;
    const info = { type, time: state.time, distance: state.distance, x: state.x, z: 0 };
    if (e) Object.assign(info, { id: e.id, kind: e.kind, lane: e.lane, x: e.x, z: e.z });
    if (details) Object.assign(info, details);
    for (const listener of events) listener(info);
  }

  function publish() {
    // Ordinary counters are sampled at most ten times a simulation second.
    // All events from a fixed step are committed together after the systems finish.
    if (!hudEventPending && state.time + 1e-9 < nextHudTime) return;
    const triggered = hudEventPending;
    hudEventPending = false;
    nextHudTime = state.time + CONFIG.hudInterval;
    if (!observers.size) return;
    const current = snapshotOf(state);
    if (triggered || Object.keys(current).some(key => current[key] !== lastSnapshot[key])) {
      lastSnapshot = current;
      for (const listener of observers) listener(current);
    }
  }

  function start() {
    Object.assign(state, initialState());
    state.mode = 'running';
    spawner.reset();
    emit('start');
    return true;
  }

  function apply(action) {
    if (action === 'confirm') {
      if (state.mode === 'ready') return start();
      if (state.mode === 'over') return start();
      return false;
    }
    if (action === 'start') return state.mode === 'ready' && start();
    if (action === 'restart') return start();
    if (action === 'togglePause') {
      action = state.mode === 'paused' ? 'resume' : 'pause';
    }
    if (action === 'resume' && state.mode === 'paused') {
      state.mode = 'running';
      emit('resume');
      return true;
    }
    if (state.mode !== 'running') return false;
    switch (action) {
      case 'pause':
        state.mode = 'paused'; emit('pause'); return true;
      case 'left':
      case 'right':
        state.lane = Math.max(-1, Math.min(1, state.lane + (action === 'left' ? -1 : 1)));
        return true;
      case 'jump':
        state.jumpBuffer = CONFIG.jumpBuffer; return true;
      case 'borrow':
        return borrow(state, emit);
      default:
        return false;
    }
  }

  function tick(dt) {
    state.time += dt;
    state.speed = state.dash > 0 ? state.dashSpeed : paceAt(state.distance);
    state.distance += state.speed * dt;
    state.hit = Math.max(0, state.hit - dt);
    moveRunner(state, dt, emit);
    spawner.fill();
    updateEntities(state, emit, obstacles);
    if (state.mode === 'running') advanceBorrow(state, dt, emit);
    publish();
  }

  return {
    state,
    dispatch(action) {
      if (disposed) return false;
      const handled = apply(action);
      if (hudEventPending) publish();
      return handled;
    },
    step(dt) {
      if (disposed || state.mode !== 'running' || !Number.isFinite(dt) || dt <= 0) return;
      // Normal RAF calls are fixed-size. Substeps also make a direct test or
      // replay call deterministic across collision, jump and dash boundaries.
      while (dt > 1e-10 && state.mode === 'running') {
        const span = Math.min(CONFIG.fixedStep, dt, state.dash > 0 ? state.dash : Infinity);
        tick(span);
        dt -= span;
      }
    },
    getSnapshot() { return snapshotOf(state); },
    subscribe(listener) {
      if (disposed) return () => {};
      observers.add(listener);
      listener(snapshotOf(state));
      return () => observers.delete(listener);
    },
    onEvent(listener) {
      if (disposed) return () => {};
      events.add(listener);
      return () => events.delete(listener);
    },
    dispose() { disposed = true; observers.clear(); events.clear(); }
  };
}
