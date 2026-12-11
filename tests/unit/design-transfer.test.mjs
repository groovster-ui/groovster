import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const run = (script, ...args) => execFileSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8' });
test('transfer packets isolate treatment and report only measured pairs', t => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'groovster-transfer-'));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));
  const plan = path.join(tmp, 'plan.json');
  const dir = path.join(tmp, 'runs');
  writeFileSync(plan, run('scripts/design-transfer-eval.mjs'));
  run('scripts/prepare-design-transfer.mjs', '--plan', plan, '--out', dir);
  const control = path.join(dir, 'model-1-web-control');
  const treatment = path.join(dir, 'model-1-web-groovster');
  assert.doesNotMatch(readFileSync(path.join(control, 'prompt.md'), 'utf8'), /Stepped silhouettes/);
  assert.match(readFileSync(path.join(treatment, 'prompt.md'), 'utf8'), /Stepped silhouettes/);
  const report = () => JSON.parse(run('scripts/report-design-transfer.mjs', '--dir', dir));
  assert.equal(report().foundRuns, 30);
  assert.equal(report().completed, 0);
  assert.equal(report().pairedComparisons.length, 0);
  for (const [folder, score] of [[control, 3], [treatment, 4]]) {
    const file = path.join(folder, 'result.json');
    const entry = JSON.parse(readFileSync(file, 'utf8'));
    Object.assign(entry, { status: 'completed', modelVersion: 'test-model', targetVersion: 'test-target', artifacts: ['fixture.png'], reviewerScores: [{ authenticity: score }] });
    writeFileSync(file, JSON.stringify(entry));
  }
  const measured = report();
  assert.equal(measured.completed, 2);
  assert.equal(measured.pairedComparisons[0].delta.authenticity, 1);
  assert.equal(measured.pairedComparisons[0].delta.composition, null);
});
