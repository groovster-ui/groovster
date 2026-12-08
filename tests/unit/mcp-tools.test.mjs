import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  dispatch,
  getComponentTool,
  getEraSpec,
  installTool,
  findRecipeTool,
  recommendTool,
} from '../../packages/mcp/src/tools.js';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** Extract repo-relative filesystem paths (packages/...) from install step strings. */
function extractRepoPaths(steps) {
  const found = new Set();
  const re = /packages\/(?:css|elements)\/dist\/[A-Za-z0-9._/-]+\.(?:css|js)/g;
  for (const step of steps) {
    for (const m of String(step).matchAll(re)) {
      found.add(m[0]);
    }
  }
  return [...found];
}

test('recommendTool keyword routing', () => {
  const cases = [
    ['law firm luxury hotel', 'deco'],
    ['synthwave neon game night', 'neon'],
    ['neon festival outrun', 'neon'],
    ['memphis confetti postmodern', 'memphis'],
    ['groovy 70s avocado disco', 'groovy'],
    ['de stijl mondrian chair', 'de-stijl'],
    ['swiss international architecture museum', 'swiss'],
    ['editorial grid for a museum', 'swiss'],
    ['bauhaus design school furniture exhibition', 'bauhaus'],
    ['art nouveau hotel poster', 'art-nouveau'],
    ['william morris workshop', 'arts-and-crafts'],
    ['gothic revival parlor invitation', 'victorian'],
    ['scandinavian botanical pop', 'nordic'],
    ['futurist mechanical poster', 'futurist'],
    ['woodland storybook journal', 'folklore'],
    ['constructivist photomontage journal', 'constructivist'],
    ['cafe lifestyle mid-century atomic', 'mcm-atomic'],
    ['pop art halftone poster', 'pop-art'],
    ['admin settings saas dashboard', 'neutral'],
    ['something unrelated bland', 'neutral'],
  ];
  for (const [description, era] of cases) {
    const out = recommendTool({ description });
    assert.equal(out.era, era, `expected ${era} for "${description}", got ${out.era}`);
  }
  const book = recommendTool({ description: 'kelmscott press reading page' });
  assert.equal(book.era, 'arts-and-crafts');
  assert.equal(book.dialect, 'book');
  const parlor = recommendTool({ description: 'victorian parlor reading room' });
  assert.equal(parlor.era, 'victorian');
  assert.equal(parlor.dialect, 'parlor');
  const willow = recommendTool({ description: 'morris willow hanging pattern' });
  assert.equal(willow.era, 'arts-and-crafts');
  assert.equal(willow.dialect, 'willow');
});

test('recommendTool attaches a recipe without changing era routes', () => {
  const hotel = recommendTool({ description: 'boutique hotel booking' });
  assert.equal(hotel.era, 'deco');
  assert.equal(hotel.fidelityBand, 'costume');
  assert.equal(hotel.recipe.id, 'hospitality');
  assert.ok(hotel.recipe.components.includes('dialog'));
  assert.ok(hotel.recipe.sections.includes('masthead'));
  assert.ok(hotel.recipe.layout);
  assert.ok(hotel.recipe.a11y);
  assert.match(hotel.recipe.hero, /ew-hero__panel/);

  const festival = recommendTool({ description: 'retro music festival' });
  assert.equal(festival.era, 'neon');
  assert.equal(festival.recipe.id, 'event');

  const shop = recommendTool({ description: 'small ecommerce shop' });
  assert.equal(shop.recipe.id, 'commerce');
  assert.equal(shop.era, 'groovy');
  assert.equal(shop.fidelityBand, 'standard');

  const board = recommendTool({ description: 'operational dashboard' });
  assert.equal(board.era, 'neutral');
  assert.equal(board.recipe.id, 'dashboard');

  const magazine = recommendTool({ description: 'editorial magazine' });
  assert.equal(magazine.era, 'deco');
  assert.equal(magazine.recipe.id, 'editorial');

  const bland = recommendTool({ description: 'something unrelated bland' });
  assert.equal(bland.era, 'neutral');
  assert.equal(bland.recipe, null);
});

test('find_recipe ranks matches and points at packaged cards', () => {
  const hotel = findRecipeTool({ query: 'boutique hotel reservation' });
  assert.equal(hotel.recipes[0].id, 'hospitality');
  assert.equal(hotel.recipes[0].era, 'deco');
  assert.equal(hotel.recipes[0].fidelity, 'costume');
  assert.ok(hotel.recipes[0].rank > 0);
  const festival = findRecipeTool({ query: 'music festival lineup' });
  assert.equal(festival.recipes[0].id, 'event');
  assert.equal(festival.recipes[0].era, 'neon');
  const both = findRecipeTool({ query: 'festival shop' });
  assert.ok(both.recipes.length >= 2);
  assert.ok(both.recipes[0].rank >= both.recipes[1].rank);
  assert.ok(both.recipes[0].components.length > 0);
  assert.equal(both.recipes[1].components, undefined);
  assert.equal(both.recipes[1].hero, undefined);
  const architecture = findRecipeTool({ query: 'architecture firm portfolio' });
  assert.ok(architecture.recipes.length > 0, 'architecture firm portfolio should match a recipe');
  assert.equal(architecture.recipes[0].id, 'editorial');
  assert.equal(architecture.recipes[0].era, 'swiss');
  const none = findRecipeTool({ query: 'zzzz-unmatched' });
  assert.deepEqual(none.recipes, []);
  for (const recipe of [...hotel.recipes, ...festival.recipes]) {
    assert.match(recipe.card, /^data\/llms\/recipe-[a-z0-9-]+\.card\.txt$/);
    assert.ok(fs.existsSync(path.join(REPO, 'packages/mcp', recipe.card)), recipe.card);
  }
});

test('recommend card path is inside the mcp package', () => {
  const hotel = recommendTool({ description: 'boutique hotel booking' });
  assert.match(hotel.recipe.card, /^data\/llms\/recipe-hospitality\.card\.txt$/);
  assert.ok(fs.existsSync(path.join(REPO, 'packages/mcp', hotel.recipe.card)));
});

test('get_era_spec aliases', () => {
  const out = getEraSpec({ era: 'art-deco' });
  assert.equal(out.error, undefined);
  assert.equal(out.id, 'deco');
});

test('get_component aliases', () => {
  const out = getComponentTool({ name: 'textfield' });
  assert.equal(out.error, undefined);
  assert.equal(out.name, 'text-field');
});

test('get_era_spec mid-century alias', () => {
  const out = getEraSpec({ era: 'mid-century' });
  assert.equal(out.error, undefined);
  assert.equal(out.id, 'mcm-atomic');
});

test('get_era_spec pop art alias', () => {
  const out = getEraSpec({ era: 'ben-day' });
  assert.equal(out.error, undefined);
  assert.equal(out.id, 'pop-art');
});

test('unknown era / component / tool errors', () => {
  const era = getEraSpec({ era: 'not-an-era' });
  assert.ok(era.error);
  assert.match(era.error, /Unknown era/);

  const comp = getComponentTool({ name: 'not-a-widget' });
  assert.ok(comp.error);
  assert.match(comp.error, /Unknown component/);

  const unknown = dispatch('no_such_tool', {});
  assert.ok(unknown.error);
  assert.match(unknown.error, /Unknown tool/);
});

test('installTool hard widget paths resolve under repo', () => {
  const out = installTool({ name: 'tabs', target: 'npm' });
  assert.ok(Array.isArray(out.steps) && out.steps.length);
  const joined = out.steps.join('\n');
  assert.ok(joined.includes('era-elements.js'), 'hard widgets must mention era-elements.js bundle');
  assert.ok(
    !/\b(?:pnpm add|npm (?:i|install)|yarn add)\s+@groovster\b/i.test(joined),
    'must not suggest published installs'
  );

  const paths = extractRepoPaths(out.steps);
  assert.ok(paths.length >= 2, `expected multiple repo paths, got ${JSON.stringify(paths)}`);
  assert.ok(paths.includes('packages/css/dist/era-widgets.css'));
  assert.ok(paths.includes('packages/elements/dist/era-elements.js'));
  assert.match(joined, /install-app\.mjs/);
  assert.match(joined, /dist\/fonts/);
  for (const rel of paths) {
    const abs = path.join(REPO, rel);
    assert.ok(fs.existsSync(abs), `missing file for suggested path: ${rel}`);
  }
});

test('installTool button paths resolve under repo', () => {
  const out = installTool({ name: 'button', target: 'npm' });
  assert.ok(Array.isArray(out.steps) && out.steps.length);
  const joined = out.steps.join('\n');
  assert.ok(!/\b(?:pnpm add|npm (?:i|install)|yarn add)\s+@groovster\b/i.test(joined));

  const paths = extractRepoPaths(out.steps);
  assert.ok(paths.includes('packages/css/dist/era-widgets.css'));
  for (const rel of paths) {
    const abs = path.join(REPO, rel);
    assert.ok(fs.existsSync(abs), `missing file for suggested path: ${rel}`);
  }
});

test('installTool copy + registry targets still work', () => {
  const copy = installTool({ name: 'tabs', target: 'copy' });
  assert.ok(copy.steps.some((s) => s.includes('packages/css/dist/era-widgets.css')));
  assert.ok(copy.steps.some((s) => s.includes('packages/css/dist/fonts')));
  assert.ok(copy.steps.some((s) => s.includes('packages/elements/dist/era-elements.js')));
  for (const rel of extractRepoPaths(copy.steps)) {
    assert.ok(fs.existsSync(path.join(REPO, rel)), `missing: ${rel}`);
  }

  const reg = installTool({ name: 'button', target: 'registry' });
  assert.ok(reg.steps.some((s) => /shadcn@latest add/.test(s)));
  assert.ok(reg.steps.some((s) => /button\.json/.test(s)));
});
