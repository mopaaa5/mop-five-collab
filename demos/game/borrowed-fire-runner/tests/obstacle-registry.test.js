import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from 'three';
import { createGame } from '../src/game/core/Game.js';
import { initialState } from '../src/game/core/RunState.js';
import { createObstacleRegistry } from '../src/game/obstacles/ObstacleRegistry.js';
import { runnerObstacles } from '../src/game/obstacles/runnerObstacles.js';
import { createSpawner } from '../src/game/systems/Spawner.js';
import { createActors } from '../src/game/world/Actors.js';

// Test-only content. The wide box lets a player in the middle hit the barrier
// in the next lane, proving Collision reads this definition's dimensions.
function dummyBarrier() {
  return {
    id: 'dummy-barrier',
    spawn: { weight: 1, initiallyActive: true },
    collision: { type: 'damage', box: { x: 3, z: 3.7, height: 1 } },
    appearance: { model: 'boulder', scale: 1.5 }
  };
}

test('registration rejects duplicate IDs and IDs owned by pickups', () => {
  const dummy = dummyBarrier();
  assert.throws(() => createObstacleRegistry([dummy, dummy]), /dummy-barrier/);
  for (const id of ['wood', 'oil']) {
    assert.throws(() => createObstacleRegistry([{ ...dummy, id }]), new RegExp(id));
  }
});

test('registration rejects missing fields and invalid values before starting a run', () => {
  const cases = [
    [d => { delete d.id; }, /id/i],
    [d => { delete d.spawn; }, /spawn\.weight/],
    [d => { delete d.spawn.weight; }, /weight/i],
    [d => { delete d.spawn.initiallyActive; }, /initiallyActive/],
    [d => { d.spawn.weight = -1; }, /weight/i],
    [d => { d.spawn.initiallyActive = false; }, /advance/],
    [d => { delete d.collision; }, /collision\.type/],
    [d => { delete d.collision.type; }, /type/i],
    [d => { d.collision.type = 'typo'; }, /type/i],
    [d => { delete d.collision.box.z; }, /box\.z/],
    [d => { d.collision.box.x = Infinity; }, /box\.x/],
    [d => { d.collision.box.height = 0; }, /height/i],
    [d => { delete d.appearance.model; }, /model/i],
    [d => { delete d.appearance; }, /appearance\.model/],
    [d => { d.appearance.scale = NaN; }, /scale/i]
  ];
  for (const [invalidate, diagnostic] of cases) {
    const draft = dummyBarrier();
    invalidate(draft);
    assert.throws(() => createObstacleRegistry([draft]), diagnostic);
  }
});

test('registered definitions survive changes to the source and expose read-only views', () => {
  const draft = dummyBarrier();
  const definitions = [draft];
  const registry = createObstacleRegistry(definitions);
  definitions.length = 0;
  draft.collision.box.x = 0.25;
  draft.appearance.model = 'something-else';
  const entry = registry.get('dummy-barrier');
  assert.equal(entry.collision.box.x, 3);
  assert.equal(entry.appearance.model, 'boulder');
  assert.throws(() => { entry.spawn.weight = 10; }, TypeError);
  assert.throws(() => { entry.collision.box.z = 1; }, TypeError);
  assert.throws(() => { registry.entries.pop(); }, TypeError);
  assert.equal(registry.pick(() => 0), entry);
  assert.throws(() => registry.get('missing'), /missing/);
});

test('spawn weights select registered intervals and leave scripted obstacles out of random draws', () => {
  const make = (id, weight) => {
    const entry = dummyBarrier();
    entry.id = id;
    entry.spawn.weight = weight;
    return entry;
  };
  const registry = createObstacleRegistry([make('rare', 1), make('scripted', 0), make('common', 3)]);
  assert.equal(registry.get('scripted').spawn.weight, 0);
  for (const [draw, expected] of [[0, 'rare'], [0.249, 'rare'], [0.25, 'common'], [0.999, 'common']]) {
    assert.equal(registry.pick(() => draw).id, expected);
  }
  for (const invalid of [null, NaN, -1, 1]) {
    assert.throws(() => registry.pick(() => invalid), RangeError);
  }
});

test('actors report an unbound appearance at setup', () => {
  const dummy = dummyBarrier();
  dummy.appearance.model = 'unboundModel';
  const registry = createObstacleRegistry([...runnerObstacles.entries, dummy]);
  assert.throws(() => createActors(new Scene(), registry), /unboundModel/);
});

test('default obstacle rows and random draw count match the pre-registry run', () => {
  const registry = runnerObstacles;
  assert.deepEqual(registry.entries.map(entry => entry.id), ['rock', 'weight', 'hand']);
  assert.throws(() => registry.get('dummy-barrier'), /dummy-barrier/);
  const state = initialState();
  let seed = 17;
  let draws = 0;
  const spawner = createSpawner(state, () => {
    draws++;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  });
  spawner.reset();
  state.distance = 68;
  spawner.fill();
  const hazards = state.entities.filter(e => e.kind !== 'wood' && e.kind !== 'oil');
  assert.deepEqual(hazards.map(e => [e.kind, e.lane, Number(e.at.toFixed(3))]), [
    ['rock', 0, 33], ['weight', 1, 50.893], ['hand', 0, 70.739],
    ['hand', 0, 89.695], ['rock', 1, 89.695], ['rock', 1, 109.163], ['hand', -1, 109.163]
  ]);
  assert.equal(draws, 18);
});

test('a test-only registration reaches generation, collision and presentation', t => {
  const registry = createObstacleRegistry([...runnerObstacles.entries, dummyBarrier()]);
  const events = [];
  const game = createGame({ obstacles: registry, random: () => 0.99, onEvent: e => events.push(e) });
  t.after(() => game.dispose());
  game.dispatch('start');
  let barrier;
  for (let frame = 0; frame < 360 && !barrier; frame++) {
    game.step(1 / 60);
    barrier = game.state.entities.find(e => e.kind === 'dummy-barrier');
  }
  assert.ok(barrier, 'Spawner emitted the newly registered content after the opening rows');
  assert.equal(barrier.lane, -1);

  const scene = new Scene();
  const actors = createActors(scene, registry);
  t.after(() => actors.dispose());
  actors.update(game.state);
  let model;
  scene.traverse(object => {
    if (object.userData.kind === barrier.kind) model = object;
  });
  assert.ok(model);
  assert.deepEqual(model.scale.toArray(), [1.5, 1.5, 1.5]);
  assert.deepEqual(model.position.toArray(), [barrier.x, 0, barrier.z]);
  assert.equal(model.userData.body.rotation.x, barrier.z * 0.72);

  // Let the same spawned instance approach a stationary player on its own.
  for (let frame = 0; frame < 480 && !barrier.passed; frame++) game.step(1 / 60);
  const hit = events.find(e => e.type === 'hit' && e.id === barrier.id);
  assert.ok(hit);
  assert.equal(hit.kind, 'dummy-barrier');
  assert.ok(hit.z < -3 && hit.z >= -3.7);
  assert.equal(game.state.lane, 0);
});
