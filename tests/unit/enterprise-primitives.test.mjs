import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const dir = path.join('spec/components');
const specs = Object.fromEntries(
  fs.readdirSync(dir).filter((name) => name.endsWith('.json')).map((name) => {
    const spec = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
    return [spec.id, spec];
  })
);

test('new primitives are specified separately from composed patterns', () => {
  for (const id of ['accordion', 'tree', 'combobox', 'number-field', 'stepper', 'file-drop', 'timeline', 'progress']) {
    assert.ok(specs[id], id);
    assert.ok(specs[id].canonicalHtml.length <= 600, id);
  }
  assert.equal(specs.command, undefined);
  assert.equal(specs['notification-center'], undefined);
  assert.equal(specs.accordion.behavior, 'css-only');
  assert.match(specs.accordion.canonicalHtml, /<details\b/);
  assert.equal(specs.tree.behavior, 'web-component');
  assert.match(specs.tree.canonicalHtml, /role="tree"/);
  assert.match(specs.combobox.canonicalHtml, /role="combobox"/);
  assert.doesNotMatch(specs.combobox.canonicalHtml, /<select\b/);
  assert.match(specs['number-field'].canonicalHtml, /type="number"/);
  assert.match(specs['file-drop'].canonicalHtml, /type="file"/);
  assert.match(specs.progress.canonicalHtml, /<progress\b/);
  assert.match(specs.stepper.canonicalHtml, /aria-current="step"/);
  assert.match(specs.timeline.canonicalHtml, /<time\b/);
  assert.match(specs.split.canonicalHtml, /ew-split__side/);
  assert.doesNotMatch(specs.split.canonicalHtml, /ew-split__separator/);
  assert.equal(specs.meter.id, 'meter');
});
