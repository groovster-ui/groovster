import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCatalog } from '../../scripts/playground-catalog.mjs';
import {
  comparisonLabel,
  defaultState,
  diffImageData,
  panesFor,
  parseWorkbench,
  serializeWorkbench,
  specimenHref,
  stateMutations,
} from '../../playground/workbench-state.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const catalog = buildCatalog(root);

test('the opening comparison is a short era list', () => {
  const state = defaultState(catalog);
  assert.equal(state.axis, 'era');
  assert.equal(state.pick.length, 3);
  assert.ok(state.pick.length < catalog.eras.length);
  assert.match(comparisonLabel(state, catalog), /^Comparing 3 of \d+ eras\.$/);
  const panes = panesFor(state, catalog);
  assert.deepEqual(panes.map((pane) => pane.look.era), state.pick);
  assert.deepEqual(panes.map((pane) => pane.size), [[1280, 360], [1280, 360], [1280, 360]]);
});

test('a shared link round-trips and locks stay sorted', () => {
  const state = defaultState(catalog);
  state.subject = 'site';
  state.axis = 'mode';
  state.mode = 'dark';
  state.lock = ['density', 'band'];
  state.pick = ['dark', 'light'];
  state.review = 'overlay';
  state.reviewOpen = true;
  state.focus = 1;
  const again = parseWorkbench(new URLSearchParams(serializeWorkbench(state)), catalog);
  assert.equal(again.subject, 'site');
  assert.equal(again.axis, 'mode');
  assert.equal(again.mode, 'dark');
  assert.deepEqual(again.lock, ['band', 'density']);
  assert.deepEqual(again.pick, ['dark', 'light']);
  assert.equal(again.review, 'overlay');
  assert.equal(again.reviewOpen, true);
  assert.equal(again.focus, 1);
  const panes = panesFor(again, catalog);
  assert.deepEqual(panes.map((pane) => pane.look.mode), ['dark', 'light']);
  assert.ok(panes.every((pane) => pane.look.density === 'comfortable'));
});

test('unknown values fall back and dialect pick includes the default', () => {
  const era = catalog.eras.find((item) => item.dialects.length >= 2);
  const params = new URLSearchParams(`subject=nope&component=missing&axis=dialect&era=${era.id}&pick=default,${era.dialects[0].id},not-a-dialect&band=nope`);
  const state = parseWorkbench(params, catalog);
  assert.equal(state.subject, 'component');
  assert.equal(state.component, catalog.components[0].id);
  assert.equal(state.era, era.id);
  assert.equal(state.pick[0], '');
  assert.equal(state.pick.includes(era.dialects[0].id), true);
  assert.equal(state.pick.includes('not-a-dialect'), false);
  assert.notEqual(state.band, 'nope');
});

test('viewport panes use the three preview sizes', () => {
  const state = parseWorkbench(new URLSearchParams('subject=component&component=button&axis=viewport'), catalog);
  const panes = panesFor(state, catalog);
  assert.deepEqual(panes.map((pane) => pane.size), [[390, 844], [768, 1024], [1280, 800]]);
  assert.ok(panes.every((pane) => pane.look.era === state.era));
});

test('specimen links carry the selected state and omit the default dialect', () => {
  const href = specimenHref('button', { era: 'neutral', mode: 'dark', band: 'whisper', dialect: '', density: 'compact' }, { state: 'disabled', variant: 'ghost' });
  assert.match(href, /^specimen\.html\?/);
  assert.match(href, /component=button/);
  assert.match(href, /state=disabled/);
  assert.match(href, /variant=ghost/);
  assert.match(href, /density=compact/);
  assert.equal(href.includes('dialect='), false);
});

test('state selectors map onto markup changes', () => {
  assert.equal(stateMutations(':disabled, [aria-disabled=true]', 'disabled').disabled, true);
  assert.equal(stateMutations('[data-loading=true]', 'loading').loading, true);
  assert.equal(stateMutations(':checked, [aria-checked=true]', 'checked').checked, true);
  assert.equal(stateMutations(':hover', 'hover').hover, true);
  assert.equal(stateMutations(':focus-visible', 'focus-visible').focus, true);
  assert.equal(stateMutations(':focus-visible', 'focus-visible').hover, false);
  assert.equal(stateMutations('', 'rest').disabled, false);
});

test('visual difference marks samples above the threshold', () => {
  const left = new Uint8ClampedArray([0, 0, 0, 255, 10, 10, 10, 255]);
  const right = new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255]);
  const diff = diffImageData(left, right, 24);
  assert.equal(diff.total, 2);
  assert.equal(diff.changed, 1);
  assert.equal(diff.pixels[4], 220);
  assert.equal(diff.pixels[0], 0);
});
