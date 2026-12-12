import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { eraSwitchEntries, listEraIds } from '../../tools/gen/src/era-catalog.js';
import { loadRecipes } from '../../tools/gen/src/recipes.js';
import { TOOL_DEFS } from '../../packages/mcp/src/tools.js';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function read(rel) {
  return fs.readFileSync(path.join(REPO, rel), 'utf8');
}

test('legacy web reference catalogs follow spec/eras, spec/components, and spec/recipes', () => {
  const eras = listEraIds(REPO);
  const components = fs.readdirSync(path.join(REPO, 'spec/components')).filter((name) => name.endsWith('.json'));
  const recipes = fs.readdirSync(path.join(REPO, 'spec/recipes')).filter((name) => name.endsWith('.json')).map((name) => name.slice(0, -5)).sort();
  const skill = read('benchmarks/agent-efficiency/legacy-skill.md');
  const eraLine = skill.split('\n').find((line) => line.startsWith('Eras:'));
  assert.ok(eraLine, 'skill is missing the Eras line');
  for (const id of eras) assert.match(eraLine, new RegExp(`\`${id}\``));
  const recipeLine = skill.split('\n').find((line) => line.includes('Pick one recipe:'));
  for (const id of recipes) assert.match(recipeLine, new RegExp(`\`${id}\``));

  const readme = read('docs/legacy-web.md');
  assert.match(readme, new RegExp(`\\(${components.length}\\)`));
  assert.match(readme, new RegExp(`\\(${recipes.length}\\)`));
  assert.doesNotMatch(readme, /Twenty-one components/);
  assert.doesNotMatch(readme, /six tools/);
  const toolNames = TOOL_DEFS.map((tool) => tool.name);
  for (const name of toolNames) assert.match(readme, new RegExp(`\`${name}\``));
  assert.match(read('packages/mcp/README.md'), /find_recipe/);
  assert.match(read('docs/agents.md'), /find_recipe/);
  assert.match(read('llms.txt'), /find_recipe/);
  assert.doesNotMatch(read('registry/README.md'), /six hero widgets/);
  assert.doesNotMatch(read('packages/mcp/src/validate.js'), /21 components/);

  const switchEras = [...read('demos/apps-dense/shared/switch.js').matchAll(/\["([a-z0-9-]+)","([^"]+)"\]/g)].map((match) => [match[1], match[2]]);
  assert.deepEqual(switchEras, eraSwitchEntries(REPO));
  for (const id of eras) assert.match(read('demos/recipes/shared/shell.js'), new RegExp(`"${id}"`));
});

test('recipe era ids exist, and the newer families are reachable from a recipe', () => {
  const ids = new Set(listEraIds(REPO));
  const named = new Set();
  for (const recipe of loadRecipes()) {
    for (const id of [...recipe.eras.recommended, ...recipe.eras.alsoFits, ...recipe.eras.avoid]) {
      assert.ok(ids.has(id), `${recipe.id} names unknown era ${id}`);
      named.add(id);
    }
  }
  for (const id of ['nordic', 'futurist', 'folklore', 'arts-and-crafts', 'victorian']) {
    assert.ok(named.has(id), `${id} is missing from every recipe`);
  }
});
