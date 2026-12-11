import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { access, mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import test from 'node:test';
import { listEraIds } from '../../tools/gen/src/era-catalog.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const run = (...args) => promisify(execFile)(process.execPath,
  ['scripts/export-era.mjs', ...args], { cwd: root, timeout: 45000 });

test('lists the full catalog and rejects invalid settings before launch', async () => {
  const catalog = JSON.parse((await run('--list')).stdout);
  assert.deepEqual(catalog.map(({ id }) => id), listEraIds(root));
  await assert.rejects(run('--era', 'neon', '--dialect', 'not-valid', '--out', 'unused'),
    /Invalid dialect/);
});

test('exports each catalog era with resolved colors, fonts and an exact viewport', async (t) => {
  const catalog = JSON.parse((await run('--list')).stdout);
  const out = await mkdtemp(path.join(os.tmpdir(), 'groovster-export-'));
  t.after(() => rm(out, { recursive: true, force: true }));
  for (const { id, modes, dialects } of catalog) {
    const mode = modes.at(-1);
    const dialect = dialects[0];
    const args = dialect ? ['--dialect', dialect] : [];
    await run('--era', id, '--mode', mode, ...args, '--fidelity', 'standard',
      '--viewport', '640x480', '--out', out);
    const exported = JSON.parse(await readFile(path.join(out, 'theme.json')));
    assert.equal(exported.era, id);
    assert.equal(exported.mode, mode);
    assert.equal(exported.dialect, dialect ?? null);
    assert.equal(exported.fidelity, 'standard');
    assert.equal(exported.designLanguage.fidelity.id, 'standard');
    assert.equal(exported.designLanguage.dialect?.id, dialect);
    assert.ok(exported.designLanguage.guidance.composition);
    assert.match(exported.colors['--ew-color-bg-page'].srgb, /^#[a-f0-9]{6}$/);
    assert.ok(exported.fonts['--ew-font-body']);
    assert.ok(exported.fontFaces.length);
    for (const face of exported.fontFaces)
      for (const source of face.sources) await access(path.join(root, source));
    const png = await readFile(path.join(out, exported.preview));
    assert.equal(png.toString('ascii', 1, 4), 'PNG');
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [640, 480]);
    if (id === 'neon' && mode === 'dark' && dialect === 'synthwave') {
      assert.equal(exported.colors['--ew-color-bg-page'].srgb, '#0d0221');
      assert.equal(exported.colors['--ew-color-action-bg'].srgb, '#ff2a6d');
    }
  }
});

test('exports portable design without a browser', async (t) => {
  const out = await mkdtemp(path.join(os.tmpdir(), 'groovster-design-'));
  t.after(() => rm(out, { recursive: true, force: true }));
  await run('--era', 'deco', '--dialect', 'streamline', '--fidelity', 'standard', '--design-only', '--out', out);
  const data = JSON.parse(await readFile(path.join(out, 'design.json')));
  assert.equal(data.era, 'deco');
  assert.equal(data.dialect.id, 'streamline');
  assert.equal(data.fidelity.id, 'standard');
  assert.ok(data.guidance.good);
  await assert.rejects(access(path.join(out, 'preview.png')), { code: 'ENOENT' });
});
