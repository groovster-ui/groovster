import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CRAFTS_PRIMITIVES, craftsArtwork, craftsDecoratorCss } from '../../tools/gen/src/crafts-decorators.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('Arts and Crafts is a printed title page with two dialects', () => {
  const era = JSON.parse(read('spec/eras/arts-and-crafts/era.spec.json'));
  assert.equal(era.id, 'arts-and-crafts');
  assert.deepEqual(era.dialects.map((item) => item.id), ['willow', 'book']);
  assert.deepEqual(era.fidelity.bands.map((item) => item.id), ['whisper', 'standard', 'costume']);
  assert.deepEqual(era.modes, ['light', 'dark']);
  assert.ok(era.card.lines.join('\n').length <= 900, 'MCP card budget');
  assert.ok(era.identity.oneLiner.length <= 160);
  for (const file of era.tokenFiles) assert.ok(fs.existsSync(path.join(root, file)), file);
});

test('six original prints, distinct in silhouette, with no remote asset', () => {
  assert.equal(CRAFTS_PRIMITIVES.length, 6);
  assert.equal(new Set(CRAFTS_PRIMITIVES).size, 6);
  const art = craftsArtwork();
  const marks = [];
  for (const name of CRAFTS_PRIMITIVES) {
    assert.ok(art[name].light.includes('<svg'), name);
    assert.notEqual(art[name].light, art[name].dark, name + ' dark');
    marks.push(art[name].light);
  }
  assert.equal(new Set(marks).size, 6);
  const css = craftsDecoratorCss();
  assert.equal((css.match(/data:image\/svg\+xml/g) || []).length >= 8, true);
  assert.ok(!/@import\b|https?:\/\/|javascript:/.test(css));
  assert.ok(css.includes('data-fidelity-band="whisper"'));
  assert.ok(css.includes('data-fidelity-band="standard"'));
  assert.ok(css.includes('[data-dialect="willow"]'));
  assert.ok(css.includes('[data-dialect="book"]'));
  assert.ok(css.includes('[data-density="compact"]'));
  const ids = fs.readdirSync(path.join(root, 'spec/components')).filter((file) => file.endsWith('.json'));
  assert.ok(ids.length >= 46);
  for (const file of ids) {
    const { className } = JSON.parse(read(`spec/components/${file}`));
    assert.ok(css.includes('.' + className), file);
  }
});

for (const site of ['bramble-press', 'cloth-hall', 'bindery']) {
  test(site + ' is a self-contained Arts and Crafts reference', () => {
    const html = read('demos/reference/' + site + '/index.html');
    for (const str of ['data-era="arts-and-crafts"', 'data-dialect-switch', 'data-mode-switch', 'data-band-switch', 'data-density-switch', 'class="ew-button"', 'aria-live', '<label', '<h1']) {
      assert.ok(html.includes(str), str);
    }
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
    assert.ok(!/https?:\/\//.test(html), 'remote URL');
  });
}

test('reference scripts stay local', () => {
  const js = read('demos/reference/crafts.js');
  assert.ok(!/\b(import|export)\b|fetch\s*\(|XMLHttpRequest/.test(js));
  const css = read('demos/reference/crafts.css');
  assert.ok(!/@import\b|url\(["']?https?:/.test(css));
});
