import assert from 'node:assert/strict';
import test from 'node:test';
import { moveIndex } from '../../packages/elements/src/keyboard.mjs';
test('roving focus handles wrapping, boundaries, unsupported keys and empty lists', () => {
  assert.equal(moveIndex('ArrowLeft', 0, 3, 'ArrowLeft', 'ArrowRight'), 2);
  assert.equal(moveIndex('ArrowRight', 2, 3, 'ArrowLeft', 'ArrowRight'), 0);
  assert.equal(moveIndex('Home', 2, 3, 'ArrowLeft', 'ArrowRight'), 0);
  assert.equal(moveIndex('End', 0, 3, 'ArrowLeft', 'ArrowRight'), 2);
  assert.equal(moveIndex('Tab', 0, 3, 'ArrowLeft', 'ArrowRight'), -1);
  assert.equal(moveIndex('ArrowLeft', -1, 3, 'ArrowLeft', 'ArrowRight'), -1);
  assert.equal(moveIndex('ArrowLeft', 0, 0, 'ArrowLeft', 'ArrowRight'), -1);
});
