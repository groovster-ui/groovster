import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, existsSync, rmSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { installSkill } from '../../scripts/install-skill.mjs';
import { resolveBaseTokens, oklchToSrgb } from '../../scripts/portable-tokens.mjs';
import { packDesignCore } from '../../scripts/pack-design-core.mjs';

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
      assert.equal(result.semanticTokens.scope, 'base-era-mode');
      assert.ok(Object.keys(result.semanticTokens.resolved).length > 0, era.id + '/' + mode);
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

test('portable tokens distinguish direct values, unsupported expressions and bad references', () => {
  const t1 = { color: { fg: { $type: 'color', $value: '#123456' } } };
  const t2 = { color: {
    fg: { $type: 'color', $value: '{color.fg}' },
    mix: { $type: 'color', $value: 'color-mix(in oklch, {color.fg}, white)' },
    absent: { $type: 'color', $value: '{color.absent2}' },
    cycle: { $type: 'color', $value: '{color.cycle}' }
  } };
  const output = resolveBaseTokens(t1, t2);
  assert.deepEqual(output.resolved, { 'color.fg': '#123456' });
  assert.equal(output.unsupported['color.mix'].reason, 'unsupported-expression-or-type');
  assert.equal(output.unsupported['color.absent'].reason, 'missing-reference');
  assert.equal(output.unsupported['color.cycle'].reason, 'cyclic-reference');
});
test('context profiles are deterministic and distinguish base tokens from dialect guidance', () => {
  const args = ['--era', 'deco', '--dialect', 'streamline'];
  const compact = run(...args, '--profile', 'compact');
  const standard = run(...args);
  const comprehensive = run(...args, '--profile', 'comprehensive');
  assert.deepEqual(compact, run(...args, '--profile', 'compact'));
  assert.equal(compact.dialect.id, 'streamline');
  assert.equal(compact.semanticTokens.scope, 'base-era-mode');
  assert.equal(compact.tokens, undefined);
  assert.ok(standard.tokens.tier1);
  assert.ok(comprehensive.platformAdaptation && comprehensive.validationWorkflow);
  assert.ok(JSON.stringify(compact).length < JSON.stringify(standard).length);
  assert.ok(JSON.stringify(standard).length < JSON.stringify(comprehensive).length);
});

test('standalone bundle exports the same compact knowledge without legacy infrastructure', t => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'groovster-portable-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const bundle = packDesignCore(path.join(dir, 'core'));
  const portable = (...args) => JSON.parse(execFileSync(process.execPath, ['scripts/export-design-context.mjs', ...args], { cwd: bundle, encoding: 'utf8' }));
  assert.deepEqual(portable('--list'), run('--list'));
  const args = ['--era', 'deco', '--dialect', 'streamline', '--profile', 'compact'];
  assert.deepEqual(portable(...args), run(...args));
  for (const name of ['node_modules', 'packages', 'tools', 'demos', 'registry', 'playground', 'package.json', 'skills/groovster/references']) {
    assert.ok(!existsSync(path.join(bundle, name)), 'unexpected legacy content: ' + name);
  }
  assert.throws(() => packDesignCore(bundle), /EEXIST/);
});

test('literal OKLCH colors resolve to portable sRGB with conversion provenance', () => {
  assert.equal(oklchToSrgb('oklch(0% 0 0)').value, '#000000');
  assert.equal(oklchToSrgb('oklch(100% 0 0)').value, '#ffffff');
  assert.equal(oklchToSrgb('oklch(62.7955% 0.257683 29.2339)').value, '#ff0000');
  assert.equal(oklchToSrgb('oklch(50% 1 20)').conversion.clipped, true);
  assert.equal(oklchToSrgb('color-mix(in oklch, red, blue)'), null);
  const result = resolveBaseTokens(
    { color: { ink: { $type: 'color', $value: 'oklch(0% 0 0)' } } },
    { color: { fg: { $type: 'color', $value: '{color.ink}' } } }
  );
  assert.equal(result.resolved['color.fg'], '#000000');
  assert.equal(result.conversions['color.fg'].method, 'oklch-to-srgb-8bit');
});
