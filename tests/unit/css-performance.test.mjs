import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkAgainstBudget } from '../../scripts/performance-metrics.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('the full bundle and selective CSS stay within the performance budget', () => {
  const result = checkAgainstBudget();
  assert.deepEqual(result.failures, []);
});

test('selective era and component files stay usable without the full bundle', () => {
  const bundle = fs.readFileSync(path.join(root, 'packages/css/dist/era-widgets.css'), 'utf8');
  const memphis = fs.readFileSync(path.join(root, 'packages/css/dist/eras/memphis.css'), 'utf8');
  const button = fs.readFileSync(path.join(root, 'packages/css/dist/button.css'), 'utf8');

  assert.equal(bundle.includes('@import'), false);
  assert.equal((bundle.match(/@font-face/g) || []).length, 42);
  assert.equal(bundle.includes('--ew-spec-'), false);
  assert.match(memphis, /@font-face/);
  assert.match(memphis, /\[data-era="memphis"\]/);
  assert.match(memphis, /ew-dots/);
  assert.match(button, /prefers-reduced-motion:\s*reduce/);
  assert.equal(button.includes('--ew-spec-'), false);
});
