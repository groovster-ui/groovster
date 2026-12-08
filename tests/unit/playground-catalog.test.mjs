import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCatalog, buildDeploy, chooseReviewPlates, isExcluded, listDemoFiles, writePlayground } from '../../scripts/playground-catalog.mjs';
import { previewQuery } from '../../playground/preview-url.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('demo discovery follows the demos tree and skips baselines', () => {
  const catalog = buildCatalog(root);
  const ids = catalog.demos.map((demo) => demo.id).sort();
  assert.deepEqual(ids, listDemoFiles(root));
  assert.equal(ids.includes('demos/showcase/style-lab.html'), true);
  assert.equal(ids.some((id) => id.includes('/baselines/')), false);
  assert.equal(isExcluded('demos/apps-dense/baselines/home-neutral-light.jpg', ['**/baselines/**']), true);
  assert.equal(catalog.demos.find((demo) => demo.id === 'demos/showcase/style-lab.html').featured, true);
  assert.equal(catalog.demos.find((demo) => demo.id === 'demos/showcase/style-lab.html').controls.era, 'page');
});

test('eras and dialects come from the spec catalog', () => {
  const catalog = buildCatalog(root);
  const specIds = fs.readdirSync(path.join(root, 'spec/eras'))
    .filter((name) => fs.existsSync(path.join(root, 'spec/eras', name, 'era.spec.json')))
    .sort();
  assert.deepEqual(catalog.eras.map((era) => era.id), specIds);
  const neon = catalog.eras.find((era) => era.id === 'neon');
  assert.equal(neon.name, 'Neon');
  assert.ok(neon.dialects.some((dialect) => dialect.id === 'miami'));
  const nordic = catalog.eras.find((era) => era.id === 'nordic');
  assert.ok(nordic.dialects.length > 0);
});

test('query controls follow the embedding scripts and fixed sites stay authored', () => {
  const catalog = buildCatalog(root);
  const mail = catalog.demos.find((demo) => demo.id === 'demos/apps/mail/index.html');
  const dense = catalog.demos.find((demo) => demo.id === 'demos/apps-dense/home/index.html');
  const groovy = catalog.demos.find((demo) => demo.id === 'demos/reference/groovy-home/index.html');
  const salon = catalog.demos.find((demo) => demo.id === 'demos/nouveau-sites/salon/index.html');
  const maison = catalog.demos.find((demo) => demo.id === 'demos/reference/maison-botanique/index.html');
  assert.equal(mail.controls.era, 'query');
  assert.equal(mail.controls.embed, true);
  assert.equal(dense.controls.density, 'query');
  assert.equal(groovy.controls.mode, 'query');
  assert.equal(groovy.controls.fidelity, 'query');
  assert.notEqual(groovy.controls.era, 'query');
  assert.equal(groovy.authored.era, 'groovy');
  assert.equal(salon.authored.era, 'art-nouveau');
  assert.notEqual(salon.controls.era, 'query');
  assert.equal(maison.controls.dialect, 'page');
  assert.equal(maison.controls.mode, 'page');
  assert.notEqual(maison.controls.era, 'query');
  const excluded = buildCatalog(root, { exclude: ['demos/smoke/index.html'], overrides: { 'demos/viral/index.html': { title: 'Viral override' } } });
  assert.equal(excluded.demos.some((demo) => demo.id === 'demos/smoke/index.html'), false);
  assert.equal(excluded.demos.find((demo) => demo.id === 'demos/viral/index.html').title, 'Viral override');
});

test('preview urls only carry controls the demo accepts', () => {
  const look = { era: 'nordic', mode: 'dark', band: 'whisper', dialect: 'miami', density: 'compact' };
  const queryDemo = { path: '/demos/apps/mail/index.html', controls: { era: 'query', mode: 'query', fidelity: 'query', dialect: 'query', density: 'query', embed: true } };
  const fixed = { path: '/demos/reference/groovy-home/index.html', controls: { era: false, mode: 'query', fidelity: 'query', dialect: false, density: false, embed: false } };
  const href = previewQuery(queryDemo, look);
  assert.match(href, /embed=1/);
  assert.match(href, /era=nordic/);
  assert.match(href, /mode=dark/);
  assert.match(href, /band=whisper/);
  assert.match(href, /dialect=miami/);
  assert.match(href, /density=compact/);
  const fixedHref = previewQuery(fixed, look);
  assert.equal(fixedHref.includes('era='), false);
  assert.match(fixedHref, /mode=dark/);
  assert.match(fixedHref, /band=whisper/);
  assert.equal(previewQuery(queryDemo, { ...look, dialect: '' }).includes('dialect='), false);
});

test('deployment metadata records the build identity', () => {
  const catalog = buildCatalog(root);
  const deploy = buildDeploy(root, catalog, {
    GIT_SHA: 'abc1234def5678',
    GIT_BRANCH: 'main',
    SOURCE_DATE: '2026-01-02T03:04:05Z',
  });
  assert.equal(deploy.shortSha, 'abc1234');
  assert.equal(deploy.commitUrl, 'https://github.com/groovster-ui/groovster/commit/abc1234def5678');
  assert.equal(deploy.demoCount, catalog.demos.length);
  assert.equal(deploy.eraCount, catalog.eras.length);
  assert.equal(buildDeploy(root, catalog, { GIT_SHA: 'local', GIT_BRANCH: 'dev', SOURCE_DATE: 'unknown' }).commitUrl, null);
});

test('components and era briefs come from the specs', () => {
  const catalog = buildCatalog(root);
  const files = fs.readdirSync(path.join(root, 'spec/components')).filter((name) => name.endsWith('.json'));
  assert.equal(catalog.components.length, files.length);
  const button = catalog.components.find((item) => item.id === 'button');
  const spec = JSON.parse(fs.readFileSync(path.join(root, 'spec/components/button.json'), 'utf8'));
  assert.equal(button.canonicalHtml, spec.canonicalHtml);
  assert.ok(button.states.some((state) => state.name === 'disabled' && state.selector.includes(':disabled')));
  assert.deepEqual(button.variant.values, spec.variants.variant.values);
  const neon = catalog.eras.find((era) => era.id === 'neon');
  const neonSpec = JSON.parse(fs.readFileSync(path.join(root, 'spec/eras/neon/era.spec.json'), 'utf8'));
  assert.equal(neon.summary, neonSpec.identity.oneLiner);
  assert.ok(neon.bands.some((band) => band.id === 'whisper'));
  assert.ok(neon.modes.includes('dark'));
});

test('review plates keep one light/dark pair and drop filesystem paths', () => {
  const pair = chooseReviewPlates([
    'mail-art-nouveau-light.jpg',
    'mail-art-nouveau-dark.jpg',
    'mail-neutral-light.jpg',
    'mail-neutral-dark.jpg',
    'mail-neutral-light-390.jpg',
    'market-neutral-light.jpg',
  ], 'mail', ['art-nouveau', 'neutral'], 'neutral');
  assert.deepEqual(pair.map((plate) => plate.mode), ['light', 'dark']);
  assert.equal(pair[0].era, 'neutral');
  const hyphen = chooseReviewPlates([
    'mail-art-nouveau-dark.jpg',
    'mail-art-nouveau-light.jpg',
  ], 'mail', ['art-nouveau', 'neutral'], 'art-nouveau');
  assert.equal(hyphen[0].era, 'art-nouveau');
  const { catalog } = writePlayground(root, { GIT_SHA: 'abc1234def5678', GIT_BRANCH: 'test', SOURCE_DATE: '2026-01-02T03:04:05Z' });
  const mail = catalog.demos.find((demo) => demo.id === 'demos/apps-dense/mail/index.html');
  assert.equal(mail.plates.length, 2);
  assert.deepEqual(mail.plates.map((plate) => plate.mode).sort(), ['dark', 'light']);
  assert.equal(mail.plates.some((plate) => plate.source), false);
  assert.equal('thumbnailSource' in mail, false);
  assert.equal(catalog.demos.reduce((sum, demo) => sum + demo.plates.length, 0) <= 48, true);
  for (const plate of mail.plates) {
    assert.equal(fs.existsSync(path.join(root, 'playground/review', path.basename(plate.url))), true);
  }
});

test('the portal does not hardcode the era list', () => {
  const source = fs.readFileSync(path.join(root, 'playground/playground.js'), 'utf8');
  assert.doesNotMatch(source, /art-nouveau|mcm-atomic|folklore|futurist/);
});
