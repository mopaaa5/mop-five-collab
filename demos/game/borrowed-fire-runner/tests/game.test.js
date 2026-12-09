import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG, paceAt } from '../src/game/config.js';
import { createGame } from '../src/game/core/Game.js';
import { createGameLoop } from '../src/game/core/GameLoop.js';
import { bindInput } from '../src/game/core/Input.js';
import { initialState } from '../src/game/core/RunState.js';
import { createSpawner } from '../src/game/systems/Spawner.js';

function run() {
  const events = [];
  const game = createGame({ random: () => 0.37, onEvent: e => events.push(e) });
  game.dispatch('start');
  return { game, s: game.state, events };
}

let id = -1;
function inject(s, kind, ahead = 0.11, lane = 0) {
  const e = {
    id: id--, kind, lane, x: CONFIG.laneWidth * lane, at: s.distance + ahead, z: -ahead,
    active: kind !== 'hand', warning: false, progress: 0, warnedAt: null
  };
  s.entities.push(e);
  return e;
}

test('start, pause, resume, confirmation, restart and cleanup preserve lifecycle', () => {
  const g = createGame();
  const views = [], events = [];
  const off = g.subscribe(v => views.push(v.mode));
  const end = g.onEvent(e => events.push(e.type));
  assert.equal(g.state.mode, 'ready');
  assert.equal(g.dispatch('left'), false);
  assert.equal(g.dispatch('confirm'), true);
  g.step(0.24);
  g.dispatch('togglePause');
  const before = g.getSnapshot();
  g.step(20);
  assert.deepEqual(g.getSnapshot(), before);
  assert.equal(g.dispatch('borrow'), false);
  assert.equal(g.dispatch('confirm'), false);
  g.dispatch('togglePause');
  g.step(0.20);
  assert.ok(g.state.distance > before.distance);
  g.dispatch('restart');
  assert.equal(g.state.distance, 0);
  assert.equal(g.state.wood, 0);
  assert.equal(g.state.mode, 'running');
  assert.equal(views[0], 'ready');
  assert.ok(views.includes('paused'));
  off(); end();
  const count = views.length;
  g.step(0.2);
  assert.equal(views.length, count);
  assert.deepEqual(events, ['start', 'pause', 'resume', 'start']);
  g.dispose();
  assert.equal(g.dispatch('pause'), false);
  assert.equal('entities' in before, false);
});

test('one key press moves one lane, lane bounds hold and jump input is buffered', () => {
  const { game: g, s, events } = run();
  g.dispatch('left'); g.dispatch('left');
  g.step(0.20);
  assert.equal(s.lane, -1);
  assert.equal(s.x, -CONFIG.laneWidth);
  g.dispatch('right'); g.dispatch('right'); g.dispatch('right');
  g.step(0.36);
  assert.equal(s.x, CONFIG.laneWidth);
  g.dispatch('jump');
  g.step(0.375);
  assert.ok(s.y > 1.9 && s.y < 2.0);
  g.dispatch('jump');
  g.step(0.33);
  assert.ok(s.y > 0 && s.y < 1);
  assert.equal(events.filter(e => e.type === 'jump').length, 1);
  g.dispatch('jump');
  g.step(0.12);
  assert.ok(s.y > 0);
  assert.equal(events.filter(e => e.type === 'jump').length, 2);
});

test('wood scores and charges one unit each, readiness fires once and oil caps at 100', () => {
  const { game: g, s, events } = run();
  assert.equal(g.dispatch('borrow'), false);
  for (let i = 0; i < 7; ++i) inject(s, 'wood');
  g.step(0.018);
  assert.equal(s.wood, 7);
  assert.equal(s.score, 70);
  assert.equal(s.energy, 6);
  assert.equal(events.filter(e => e.type === 'ready').length, 1);
  s.hp = 60;
  inject(s, 'oil'); g.step(0.02);
  assert.equal(s.hp, 78);
  inject(s, 'oil'); inject(s, 'oil'); g.step(0.02);
  assert.equal(s.hp, 100);
});

test('rocks and weights damage once per hit window; jumping clears their height', () => {
  const { game: g, s, events } = run();
  inject(s, 'rock'); inject(s, 'weight');
  g.step(0.03);
  assert.equal(s.hp, 74);
  assert.equal(events.filter(e => e.type === 'hit').length, 1);
  g.step(CONFIG.hitGrace + 0.05);
  inject(s, 'weight'); g.step(0.02);
  assert.equal(s.hp, 48);
  g.step(CONFIG.hitGrace + 0.05);
  g.dispatch('jump');
  g.step(0.32);
  inject(s, 'rock'); g.step(0.16);
  assert.equal(s.hp, 48);
});

test('a paper appears for half a second before the hand extends, leaving a readable approach', () => {
  const { game: g, s, events } = run();
  const hand = inject(s, 'hand', s.speed * 1.85);
  g.step(0.2);
  assert.equal(hand.warning, false);
  assert.equal(hand.active, false);
  g.step(0.2);
  assert.equal(hand.warning, true);
  assert.equal(hand.active, false);
  g.step(0.52);
  assert.equal(hand.active, true);
  assert.equal(hand.warning, false);
  const warning = events.find(e => e.type === 'warning' && e.id === hand.id);
  const extend = events.find(e => e.type === 'extend' && e.id === hand.id);
  assert.ok(Math.abs(extend.time - warning.time - 0.5) <= CONFIG.fixedStep);
  assert.ok(-extend.z / s.speed > 0.9);
  g.step(1.0);
  assert.equal(s.hp, 74);
  assert.equal(events.find(e => e.type === 'hit').kind, 'hand');
});

test('four-second invincible dash splits hazards in the current lane and incurs 90 metres of debt', () => {
  const { game: g, s, events } = run();
  s.energy = s.maxEnergy;
  const pace = s.speed;
  assert.ok(g.dispatch('borrow'));
  assert.equal(s.energy, 0);
  assert.ok(s.speed > 1.5 * pace);
  const split = inject(s, 'weight', 2.7);
  const other = inject(s, 'rock', 2.7, -1);
  g.step(0.02);
  assert.ok(events.some(e => e.type === 'break' && e.id === split.id));
  assert.ok(!events.some(e => e.type === 'break' && e.id === other.id));
  assert.ok(s.entities.includes(other));
  g.step(3.97);
  assert.ok(s.dash > 0);
  assert.equal(s.hp, 100);
  assert.equal(s.debt, 0);
  g.step(0.01);
  assert.equal(s.dash, 0);
  assert.ok(Math.abs(s.debt - 90) < 0.01);
  assert.ok(s.speed < pace * 1.2);
  const nextDistance = s.distance + 90;
  while (s.distance < nextDistance + 0.1 && s.mode === 'running') {
    // Follow a safe lane as the generation/effect simulation runs.
    const first = s.entities.filter(e => ['rock', 'weight', 'hand'].includes(e.kind) && e.z < -1).sort((a, b) => b.z - a.z)[0];
    if (first && Math.abs(first.z) < 12) {
      const blocked = s.entities.filter(e => e.at === first.at && ['rock', 'weight', 'hand'].includes(e.kind));
      const safe = [-1, 0, 1].find(lane => !blocked.some(e => e.lane === lane));
      if (s.lane !== safe) g.dispatch(safe > s.lane ? 'right' : 'left');
    }
    g.step(0.03);
  }
  assert.equal(s.debt, 0);
  assert.ok(events.some(e => e.type === 'repaid'));
  assert.ok(s.speed > pace);
  assert.equal(paceAt(1e7), CONFIG.topSpeed);
});

test('debt packs obstacle rows closer while preserving at least one clear lane in every gate', () => {
  function gates(debt) {
    const s = initialState();
    const spawn = createSpawner(s, () => 0.37);
    if (debt) { s.debtStart = 70; s.debtEnd = 160; }
    spawn.reset();
    for (s.distance = 1; s.distance <= 180; s.distance++) spawn.fill();
    const rows = new Map();
    for (const e of s.entities.filter(e => ['rock', 'weight', 'hand'].includes(e.kind))) {
      if (!rows.has(e.at)) rows.set(e.at, new Set());
      rows.get(e.at).add(e.lane);
    }
    for (const blocked of rows.values()) assert.ok(blocked.size <= 2);
    return [...rows.keys()].filter(at => at >= 70 && at < 160);
  }
  const regular = gates(false), debt = gates(true);
  const meanInterval = rows => (rows.at(-1) - rows[0]) / (rows.length - 1);
  assert.ok(debt.length > regular.length);
  assert.ok(meanInterval(debt) < meanInterval(regular) * 0.86);
});

test('death freezes distance, wood and score, then Enter starts a clean second run', () => {
  const { game: g, s, events } = run();
  inject(s, 'wood'); g.step(0.02);
  for (let n = 0; n < 4; ++n) {
    s.hit = 0;
    inject(s, 'rock');
    g.step(0.02);
  }
  assert.equal(s.hp, 0);
  assert.equal(s.mode, 'over');
  const score = g.getSnapshot();
  assert.equal(score.wood, 1);
  assert.equal(score.score, 10);
  g.step(8);
  assert.deepEqual(g.getSnapshot(), score);
  assert.equal(events.filter(e => e.type === 'over').length, 1);
  assert.ok(g.dispatch('confirm'));
  assert.equal(s.mode, 'running');
  assert.equal(s.hp, 100);
  assert.equal(s.distance, 0);
  assert.equal(s.wood, 0);
});

test('input uses native focused-button Enter and handles running Space without native double activation', () => {
  const listeners = new Map(), calls = [];
  const target = {
    addEventListener(name, fn) { listeners.set(name, fn); },
    removeEventListener(name) { listeners.delete(name); }
  };
  const cleanup = bindInput(target, action => { calls.push(action); return true; });
  let prevented = false;
  const evt = { target: { closest: selector => selector.includes('button') ? {} : null }, preventDefault() { prevented = true; } };
  listeners.get('keydown')({ ...evt, code: 'Enter' });
  assert.deepEqual(calls, []);
  listeners.get('keydown')({ ...evt, code: 'Space' });
  assert.deepEqual(calls, ['jump']);
  assert.equal(prevented, true);
  target.hidden = true;
  listeners.get('visibilitychange')();
  assert.equal(calls.at(-1), 'pause');
  cleanup();
  assert.equal(listeners.size, 0);
});

test('loop holds exactly one RAF, steps at fixed dt and caps suspended-tab catchup', () => {
  const clock = new Map(), steps = [];
  let id = 0;
  const beforeRAF = globalThis.requestAnimationFrame, beforeCancel = globalThis.cancelAnimationFrame;
  globalThis.requestAnimationFrame = fn => { clock.set(++id, fn); return id; };
  globalThis.cancelAnimationFrame = handle => clock.delete(handle);
  try {
    const loop = createGameLoop(dt => steps.push(dt), () => {});
    loop.start(); loop.start();
    assert.equal(clock.size, 1);
    function frame(time) {
      const [handle, callback] = [...clock][0];
      clock.delete(handle); callback(time);
    }
    frame(0); frame(1000);
    assert.ok(steps.length >= 11 && steps.length <= 12);
    assert.ok(steps.every(dt => dt === CONFIG.fixedStep));
    assert.equal(clock.size, 1);
    loop.stop(); loop.stop();
    assert.equal(clock.size, 0);
    loop.start(); frame(2000); loop.stop();
    assert.equal(clock.size, 0);
  } finally {
    if (beforeRAF === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = beforeRAF;
    if (beforeCancel === undefined) delete globalThis.cancelAnimationFrame;
    else globalThis.cancelAnimationFrame = beforeCancel;
  }
});

test('HUD samples quiet motion at most 10 Hz and publishes critical events once per fixed step', () => {
  const { game: g, s } = run();
  s.entities.length = 0;
  const publications = [];
  g.subscribe(view => publications.push({ time: s.time, view }));
  g.step(0.99);
  const quiet = publications.slice(1);
  assert.ok(quiet.length > 0 && quiet.length <= 9);
  for (let i = 1; i < quiet.length; i++) {
    assert.ok(quiet[i].time - quiet[i - 1].time >= CONFIG.hudInterval - 1e-9);
  }
  s.energy = 5;
  s.hp = 50;
  const before = publications.length;
  inject(s, 'wood'); inject(s, 'oil'); inject(s, 'rock');
  g.step(CONFIG.fixedStep);
  assert.equal(publications.length, before + 1);
  const combined = publications.at(-1).view;
  assert.equal(combined.energy, 6);
  assert.equal(combined.wood, 1);
  assert.equal(combined.hp, 42);

  const acceptedAt = s.time;
  g.dispatch('borrow');
  assert.equal(publications.at(-1).time, acceptedAt);
  assert.equal(publications.at(-1).view.dash, 4);
  g.step(CONFIG.dashDuration);
  const owing = publications.at(-1);
  assert.ok(Math.abs(owing.time - acceptedAt - CONFIG.dashDuration) < 1e-8);
  assert.equal(owing.view.dash, 0);
  assert.equal(owing.view.debt, 90);

  const preDeath = publications.length;
  s.hp = 1; s.hit = 0;
  inject(s, 'weight');
  g.step(CONFIG.fixedStep);
  assert.equal(publications.length, preDeath + 1);
  assert.equal(publications.at(-1).view.mode, 'over');
  assert.equal(publications.at(-1).view.hp, 0);
  g.dispatch('restart');
  assert.equal(publications.length, preDeath + 2);
  assert.equal(publications.at(-1).view.mode, 'running');
  assert.equal(publications.at(-1).view.distance, 0);
});
