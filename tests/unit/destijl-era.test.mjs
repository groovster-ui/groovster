import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

test('de-stijl spec is orthogonal, dual-mode, and has no dialects', () => {
  const spec = JSON.parse(read('spec/eras/de-stijl/era.spec.json'));
  assert.equal(spec.id, 'de-stijl');
  assert.deepEqual(spec.modes, ['light', 'dark']);
  assert.equal(spec.dialects, undefined);
  assert.deepEqual(spec.fidelity.bands.map((band) => band.id), ['whisper', 'standard', 'costume']);
  assert.ok(spec.identity.oneLiner.length <= 160);
  assert.ok(spec.card.lines.length >= 8 && spec.card.lines.length <= 20);
  assert.equal(spec.card.lines.join('\n').length <= 900, true);
  assert.equal(spec.structure.controlRadius, '0px');
  assert.equal(spec.structure.card.headerRule, false);
  for (const file of spec.tokenFiles) assert.equal(fs.existsSync(path.join(root, file)), true, file);
});

test('generated de-stijl css is local and costume-default', () => {
  const css = read('packages/css/dist/eras/de-stijl.css');
  assert.match(css, /data-era="de-stijl"/);
  assert.doesNotMatch(css, /@import|https?:/);
  assert.match(css, /Josefin Sans/);
  const card = read('generated/llms/era-de-stijl.card.txt');
  assert.ok(card.length <= 900, `card is ${card.length}`);
});

test('decorator stays rectilinear', () => {
  const source = read('tools/gen/src/destijl-decorators.js');
  assert.doesNotMatch(source, /rotate|skew|polygon|radial-gradient/);
});

test('reference pages cover every component class and stay local', () => {
  const pages = ['stijlhuis', 'plane-member', 'atelier-ledger'].map((site) =>
    read(`demos/reference/${site}/index.html`)
  );
  const union = pages.join('\n');
  for (const html of pages) {
    assert.doesNotMatch(html, /https?:/);
    assert.match(html, /data-mode-switch/);
    assert.match(html, /data-band-switch/);
    assert.match(html, /data-density-switch/);
    assert.match(html, /data-fidelity-band="(costume|whisper|standard)"/);
    assert.match(html, /class="ew-button"/);
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
  }
  const missing = [];
  for (const file of fs.readdirSync(path.join(root, 'spec/components')).filter((name) => name.endsWith('.json'))) {
    const { className } = JSON.parse(read(`spec/components/${file}`));
    const pattern = new RegExp(`(?:^|[^\\w-])${className}(?:[^\\w-]|$)`);
    if (!pattern.test(union)) missing.push(className);
  }
  assert.deepEqual(missing, []);
});
