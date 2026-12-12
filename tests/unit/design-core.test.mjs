import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, existsSync, rmSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { installSkill } from '../../scripts/install-skill.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const run = (...args) => JSON.parse(execFileSync(process.execPath, ['scripts/export-design-context.mjs', ...args], { cwd: root, encoding: 'utf8' }));
test('standalone context includes canonical design and raw tokens for each era and mode', () => {
  for (const era of run('--list')) {
    for (const mode of era.modes) {
      const result = run('--era', era.id, '--mode', mode);
      assert.equal(result.era, era.id);
      assert.equal(result.mode, mode);
      assert.ok(result.fonts && result.axes && result.guidance.good);
      assert.ok(result.tokens.tier1 && result.tokens.tier2);
      assert.equal(result.fidelity.id, 'standard');
    }
  }
});
test('design-only skill install excludes web component references', t => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'groovster-core-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const [installed] = installSkill(dir, ['codex'], { legacy: false });
  assert.ok(existsSync(path.join(installed.dest, 'design-language.json')));
  assert.ok(existsSync(path.join(installed.dest, 'platforms.md')));
  assert.ok(!existsSync(path.join(installed.dest, 'references')));
  assert.match(readFileSync(path.join(installed.dest, 'SKILL.md'), 'utf8'), /Keep the target/);
});
