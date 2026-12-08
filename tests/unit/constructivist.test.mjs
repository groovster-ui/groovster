import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEraCatalog } from '../../tools/gen/src/era-catalog.js';
import { additionalEraCss } from '../../tools/gen/src/additional-era-decorators.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('constructivist is a construction, not a recolor of the neighboring families', () => {
  const era = loadEraCatalog().find((item) => item.id === 'constructivist');
  const futurist = loadEraCatalog().find((item) => item.id === 'futurist');
  const bauhaus = loadEraCatalog().find((item) => item.id === 'bauhaus');
  assert.ok(era);
  assert.equal(era.structure.button.shadow, 'none');
  assert.match(futurist.structure.button.shadow, /3px 3px 0/);
  assert.equal(era.structure.switch.thumbRadius, '999px');
  assert.equal(era.structure.switch.trackRadius, '0px');
  assert.equal(bauhaus.structure.switch.thumbRadius, '0px');
  assert.ok(era.card.lines.join('\n').length < 900);
  assert.deepEqual(era.dialects.map((item) => item.id), ['spatial', 'typographic', 'montage']);

  const css = additionalEraCss('constructivist');
  assert.match(css, /112deg/);
  assert.match(css, /border-radius:\s*50%/);
  assert.match(css, /inset /);
  assert.doesNotMatch(css, /transform:\s*rotate/);
  assert.doesNotMatch(css, /3px 3px 0/);
  assert.doesNotMatch(css, /@import\b|url\(["']?https?:/i);
  for (const file of ['spatial.svg', 'montage.svg']) {
    const svg = fs.readFileSync(path.join(root, 'spec/eras/constructivist/assets', file), 'utf8');
    assert.doesNotMatch(svg, /<text|hammer|sickle|star|fist|flag|slogan/i);
    assert.match(svg, /<svg/);
  }
  for (const file of [
    'packages/css/fonts/ArchivoBlack-Regular.woff2',
    'packages/css/fonts/SourceSans3-Regular.woff2',
    'packages/css/fonts/SourceSans3-Bold.woff2',
    'packages/css/fonts/SourceCodePro-Regular.woff2',
  ]) {
    assert.ok(fs.existsSync(path.join(root, file)), file);
  }
});

test('constructivist sites keep one title and the shared markup', () => {
  for (const id of ['sheet', 'assembly', 'press']) {
    const html = fs.readFileSync(path.join(root, 'demos/constructivist', id, 'index.html'), 'utf8');
    assert.equal(html.match(/<h1\b/g).length, 1, id);
    assert.match(html, /data-era="constructivist"/);
    assert.doesNotMatch(html, /https?:\/\//);
    assert.doesNotMatch(html, /outline:\s*none/);
  }
});
