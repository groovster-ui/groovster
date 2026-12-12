import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseArgs } from '../../scripts/install-app.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

test('published CSS ships one font tree under dist', () => {
  const pkg = JSON.parse(read('packages/css/package.json'));
  assert.deepEqual(pkg.files, ['dist', 'README.md']);
  assert.equal(pkg.style, './dist/era-widgets.css');
  assert.equal(pkg.exports['./fonts/*'], './dist/fonts/*');
});

test('HTML docs use the dist paths that exist in the packages', () => {
  for (const rel of ['docs/legacy-web.md', 'packages/css/README.md', 'docs/getting-started.md', 'docs/agents.md', 'generated/rules/AGENTS.md']) {
    const text = read(rel);
    assert.match(text, /node_modules\/@groovster\/css\/dist\/era-widgets\.css/, rel);
    assert.doesNotMatch(text, /href="node_modules\/@groovster\/css\/era-widgets\.css"/, rel);
  }
  const elements = read('packages/elements/README.md');
  assert.match(elements, /node_modules\/@groovster\/elements\/dist\/era-elements\.js/);
  assert.doesNotMatch(elements, /src="node_modules\/@groovster\/elements\/era-elements\.js"/);
  assert.equal(fs.existsSync(path.join(root, 'packages/css/dist/era-widgets.css')), true);
  assert.equal(fs.existsSync(path.join(root, 'packages/elements/dist/era-elements.js')), true);
});

test('install-app defaults to one vanilla command', () => {
  const vanilla = parseArgs(['--into', 'app']);
  assert.equal(vanilla.example, 'vanilla');
  assert.equal(vanilla.reactVersion, '');
  const react = parseArgs(['--into', 'app', '--react', '18']);
  assert.equal(react.example, 'react');
  assert.equal(react.reactVersion, '18');
  const mcp = parseArgs(['--into', 'app', '--mcp']);
  assert.equal(mcp.example, '');
  assert.equal(mcp.mcp, true);
});
