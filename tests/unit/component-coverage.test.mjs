import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { loadEraCatalog } from '../../tools/gen/src/era-catalog.js';
import { BANDS, DENSITIES, MODES, WIDTHS, axes, loadComponents, skinsFor, runCoverage, coverageFingerprint, coverageRegressions } from '../../scripts/component-coverage.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('component coverage matrix names every era, dialect, and axis', async () => {
  const eras = loadEraCatalog(root);
  const components = loadComponents(root);
  const skins = skinsFor(eras);
  const dialects = eras.reduce((count, era) => count + (era.dialects || []).length, 0);
  assert.equal(skins.length, eras.length + dialects);
  assert.equal(axes().length, MODES.length * BANDS.length * DENSITIES.length * WIDTHS.length);
  const archived = JSON.parse(fs.readFileSync(path.join(root, 'docs/quality-audit/component-coverage/report.json'), 'utf8'));
  const eraIds = eras.map((era) => era.id);
  const componentIds = components.map((component) => component.id);
  const dialectIds = skins.filter((skin) => skin.dialect).map((skin) => `${skin.era}/${skin.dialect}`);
  // The committed contact sheets are a historical audit, not a source of truth
  // for current coverage. If catalog dimensions changed, measure the current
  // matrix in Chromium rather than inventing or accepting stale measurements.
  const expected = skins.length * components.length * axes().length;
  const fresh = archived.fingerprint === coverageFingerprint()
    && JSON.stringify(archived.eras) === JSON.stringify(eraIds)
    && JSON.stringify(archived.components) === JSON.stringify(componentIds)
    && JSON.stringify(archived.dialects) === JSON.stringify(dialectIds)
    && JSON.stringify(archived.axes) === JSON.stringify(axes())
    && archived.counts.expected === expected;
  let report = archived;
  if (!fresh) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'groovster-coverage-'));
    try {
      report = await runCoverage(tmp, { reportOnly: true });
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }
  assert.deepEqual(report.dialects, dialectIds);
  assert.deepEqual(report.axes, axes());
  assert.deepEqual(report.eras, eras.map((era) => era.id));
  assert.deepEqual(report.components, components.map((component) => component.id));
  assert.equal(report.counts.skins, skins.length);
  assert.equal(report.counts.expected, skins.length * components.length * axes().length);
  assert.equal(report.counts.cells, report.counts.expected);
  const baseline = JSON.parse(fs.readFileSync(path.join(root, 'spec/budgets/coverage-known-issues.json'), 'utf8'));
  assert.deepEqual(coverageRegressions(report, baseline), [], 'New component coverage failures compared to reviewed baseline');
  for (const name of ['identity', 'dark', 'whisper', 'standard', 'compact', 'mobile', 'mobile-dark']) {
    assert.ok(fs.existsSync(path.join(root, 'docs/quality-audit/component-coverage/sheets', name, 'button.png')), name);
  }
});

test('coverage comparison detects new issue types and increased focus misses', () => {
  const baseline = { issues: [{ cell: 'a', empty: true }], focusMisses: [{ cell: 'b' }] };
  const current = { issues: [{ cell: 'a', empty: true, overflow: true }], focusMisses: [{ cell: 'b' }, { cell: 'b' }] };
  assert.deepEqual(coverageRegressions(current, baseline), ['a|overflow', 'b|focus|2']);
});

test('targeted component coverage reports only the selected axes and components', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'groovster-subset-'));
  try {
    const selectedAxes = axes().filter(axis => axis.mode === 'dark' && axis.band === 'whisper' && axis.density === '' && axis.width === 390);
    const report = await runCoverage(tmp, { reportOnly: true, componentIds: ['button'], selectedAxes, allFocus: true });
    assert.deepEqual(report.axes, selectedAxes);
    assert.deepEqual(report.focusAxes, selectedAxes);
    assert.deepEqual(report.components, ['button']);
    assert.equal(report.counts.cells, report.counts.skins);
    assert.equal(report.counts.cells, report.counts.expected);
    await assert.rejects(runCoverage(tmp, { componentIds: ['not-a-component'], selectedAxes }), /Invalid or empty/);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});
