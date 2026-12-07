import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, step, isWon } from '../examples/01-beginner/game-state.mjs';

test('collection is immutable and caps at target', () => {
  const start = Object.freeze(createState());
  let state = start;
  for (let i = 0; i < 5; i++) state = step(state, 'collect');
  assert.equal(state.collected, 3);
  assert.equal(start.collected, 0);
  assert.equal(isWon(state), true);
  assert.strictEqual(step(state, 'collect'), state);
});
test('unknown command preserves state and reset creates fresh state', () => {
  const state = step(createState(), 'collect');
  assert.strictEqual(step(state, 'unknown'), state);
  assert.deepEqual(step(state, 'reset'), { collected: 0, target: 3 });
  assert.notStrictEqual(createState(), createState());
});
