import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { popArtSheetSvg, popArtDividerSvg } from '../../tools/gen/src/pop-art-decorators.js';

const read = (p) => fs.readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

test('Pop Art stays offline and inside the agent card budget', () => {
  const era = JSON.parse(read('spec/eras/pop-art/era.spec.json'));
  assert.equal(era.fonts.display, 'Lilita One');
  assert.equal(era.fonts.body, 'Source Sans 3');
  assert.ok(read('generated/llms/era-pop-art.card.txt').length <= 900);
  const css = read('packages/css/dist/eras/pop-art.css');
  assert.ok(!/@import\b|url\(["']?https?:/.test(css));
  assert.match(css, /radial-gradient/);
  assert.doesNotMatch(css, /border-radius:\s*999px/);
  assert.ok(fs.existsSync(new URL('../../packages/css/fonts/LilitaOne-Regular.woff2', import.meta.url)));
});

test('The print sheet is deterministic halftone geometry without text or images', () => {
  const art = popArtSheetSvg();
  assert.equal(art, popArtSheetSvg());
  assert.match(art, /<pattern/);
  assert.match(art, /patternTransform="rotate\(15\)"/);
  assert.match(art, /patternTransform="rotate\(45\)"/);
  assert.match(art, /<circle/);
  assert.doesNotMatch(art, /<text|<image|<foreignObject/);
  assert.doesNotMatch(popArtDividerSvg(), /<text|<image/);
});

test('Reference pages cover the era and the gallery lists every component', () => {
  const specs = fs.readdirSync(new URL('../../spec/components/', import.meta.url)).filter((name) => name.endsWith('.json'));
  const gallery = read('demos/showcase/pop-art.html');
  for (const spec of specs) assert.ok(gallery.includes(`data-component="${spec.slice(0, -5)}"`), spec);
  assert.equal((gallery.match(/data-component=/g) || []).length, specs.length);
  for (const page of ['pop-art-marquee', 'pop-art-counter', 'pop-art-desk']) {
    const html = read(`demos/reference/${page}/index.html`);
    assert.match(html, /data-era="pop-art"/);
    assert.match(html, /data-density-switch/);
    assert.match(html, /Fictional|fictional/);
  }
  const layout = read('demos/reference/pop-art.css');
  assert.doesNotMatch(layout, /data-era|data-mode|data-fidelity|#[0-9a-f]{3,8}\b|url\(|box-shadow|border-radius/i);
  assert.doesNotMatch(read('demos/reference/pop-art.js'), /fetch\s*\(|XMLHttpRequest/);
});
