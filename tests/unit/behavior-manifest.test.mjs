import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { installTool } from '../../packages/mcp/src/tools.js';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const json = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
test('behavior metadata agrees with source files, package exports, registry and MCP', () => {
  const manifest = json('spec/behavior.json');
  assert.deepEqual(json('packages/mcp/data/behavior.json'), manifest);
  const pkg = json('packages/elements/package.json');
  const seen = new Set();
  for (const { file, components } of manifest.modules) {
    assert.equal(pkg.exports['./' + file], './dist/' + file);
    assert.ok(fs.existsSync(path.join(root, 'packages/elements/dist', file)));
    for (const id of components) {
      assert.ok(!seen.has(id));
      seen.add(id);
      const registry = json('registry/r/' + id + '.json');
      assert.ok(registry.files.some((item) => item.path.endsWith('/' + file)), id);
      assert.ok(installTool({ name: id, target: 'copy' }).steps.some((step) => step.includes('dist/' + file)), id);
    }
  }
  assert.deepEqual(manifest.modules.map((m) => m.file).sort(), fs.readdirSync(path.join(root, 'packages/elements/src')).filter((name) => /^ew-.*\.js$/.test(name)).sort());
});
