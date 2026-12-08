import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildSelective } from '../../scripts/build-selective.mjs';
test('selective build includes transitive component CSS and only required scripts and fonts', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'groovster-selective-'));
  try {
    const manifest = buildSelective({ eras: ['deco'], components: ['button', 'date-range'], outDir: out });
    assert.deepEqual(manifest.eras, ['deco']);
    assert.ok(manifest.components.includes('calendar'));
    assert.deepEqual(manifest.modules, ['ew-calendar.js']);
    assert.ok(manifest.bytes.css < 631623);
    assert.ok(manifest.bytes.js < 62907);
    const css = fs.readFileSync(path.join(out, 'groovster.css'), 'utf8');
    assert.doesNotMatch(css, /@import\b/);
    assert.match(css, /\.ew-button/);
    assert.ok(manifest.fonts.length);
    for (const font of manifest.fonts) assert.ok(fs.existsSync(path.join(out, 'fonts', font)));
    assert.throws(() => buildSelective({ eras: ['unknown'], outDir: out }), /valid eras/);
    assert.throws(() => buildSelective({ eras: ['deco'], components: ['unknown'], outDir: out }), /Unknown component/);
  } finally { fs.rmSync(out, { recursive: true, force: true }); }
});
