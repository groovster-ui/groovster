import test from 'node:test';
import assert from 'node:assert/strict';
import { validateMarkup } from '../../packages/mcp/src/validate.js';
import { loadEras } from '../../packages/mcp/src/load-spec.js';

test('unknown era — exact fix message', () => {
  const out = validateMarkup('<div/>', 'nope', { detail: 'full' });
  assert.equal(out.pass, false);
  const change = `change era to one of: ${loadEras().map((era) => era.id).join(', ')}`;
  assert.ok(out.fixes.includes(change), `fixes missing: ${change}`);
  assert.ok(out.issues.some((i) => i.change === change));
});

test('missing data-era — exact fix message', () => {
  const out = validateMarkup('<div><button type="button" class="ew-button">x</button></div>', 'deco', {
    detail: 'full',
  });
  assert.equal(out.pass, false);
  const change = 'change wrapping element to include data-era="deco" (keep ew-* classes unchanged)';
  assert.ok(out.fixes.includes(change), `fixes missing: ${change}`);
  assert.ok(out.issues.some((i) => i.change === change));
});

test('div role=button — exact fix message', () => {
  const out = validateMarkup(
    '<div data-era="neutral"><div role="button" class="ew-button">Go</div></div>',
    'neutral',
    { detail: 'full' }
  );
  assert.equal(out.pass, false);
  const change = 'change element to <button type="button" class="ew-button">';
  assert.ok(out.fixes.includes(change), `fixes missing: ${change}`);
  assert.ok(out.issues.some((i) => i.change === change));
});

test('dialog not on <dialog> — exact fix message', () => {
  const out = validateMarkup('<div data-era="neutral" class="ew-dialog">Hi</div>', 'neutral', {
    detail: 'full',
  });
  assert.equal(out.pass, false);
  const change = 'change root to <dialog class="ew-dialog">';
  assert.ok(out.fixes.includes(change), `fixes missing: ${change}`);
  assert.ok(out.issues.some((i) => i.change === change));
});

test('unknown ew-* classes — exact fix message', () => {
  const out = validateMarkup('<div data-era="neutral" class="ew-foobar">x</div>', 'neutral', {
    detail: 'full',
  });
  assert.equal(out.pass, false);
  const match = out.fixes.find((f) => f.startsWith('change ew-foobar to ew-'));
  assert.ok(match, `expected a short class fix, got ${JSON.stringify(out.fixes)}`);
  assert.ok(match.length < 180, match);
  assert.ok((match.match(/ew-[a-z0-9-]+/g) || []).length <= 4, match);
  assert.ok(out.issues.some((i) => i.change === match));
});

test('unlabeled text field — exact fix message', () => {
  const out = validateMarkup(
    '<div data-era="neutral" class="ew-text-field"><input class="ew-text-field__control" /></div>',
    'neutral',
    { detail: 'full' }
  );
  assert.equal(out.pass, false);
  const change = 'change markup to include <label class="ew-text-field__label" for="…">';
  assert.ok(out.fixes.includes(change), `fixes missing: ${change}`);
  assert.ok(out.issues.some((i) => i.change === change));
});

test('valid markup returns no issues', () => {
  const out = validateMarkup(
    '<div data-era="deco"><button type="button" class="ew-button">Save</button></div>',
    'deco',
    { detail: 'full' }
  );
  assert.equal(out.pass, true);
  assert.deepEqual(out.fixes, []);
  assert.equal(out.issues?.length ?? 0, 0);
});

test('component validation scopes labels and controls to each instance', () => {
  const html = '<div data-era=neutral><div class=ew-text-field><label>Good</label><input></div><div class=ew-text-field><input></div><button>Other</button><div role=button class=ew-button>Bad</div></div>';
  const result = validateMarkup(html, 'neutral', { detail: 'full' });
  assert.equal(result.pass, false);
  assert.ok(result.issues.some((issue) => issue.problem === 'TextField missing label'));
  assert.ok(result.fixes.includes('change element to <button type="button" class="ew-button">'));
});
test('markup scanning ignores comments, scripts and class-name prefixes', () => {
  const result = validateMarkup('<div data-era=neutral><!-- <div class="ew-dialog">fake</div> --><script>const x = "<div class=ew-dialog>";</script><span class="ew-text-field__control">x</span></div>', 'neutral', { detail: 'full' });
  assert.equal(result.pass, true);
});
