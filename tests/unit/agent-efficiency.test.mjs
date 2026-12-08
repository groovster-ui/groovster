import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { measure } from '../../benchmarks/agent-efficiency/measure.mjs';
import { getComponentTool, listComponentsTool } from '../../packages/mcp/src/tools.js';
import { validateMarkup } from '../../packages/mcp/src/validate.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const before = JSON.parse(fs.readFileSync(path.join(root, 'benchmarks/agent-efficiency/results/before.json'), 'utf8'));

test('skill context drops the full anatomy catalog', () => {
  const report = measure();
  const editorial = report.briefs.find((brief) => brief.id === 'editorial');
  assert.ok(editorial.conditions.skill.bytes < before.skillDirectedBytes.editorial);
  assert.equal(
    editorial.conditions.skill.files.some((file) => file.endsWith('anatomy.md')),
    false,
  );
  assert.ok(editorial.conditions.skill.files.some((file) => file.endsWith('recipes.txt')));
  assert.ok(editorial.conditions.skill.files.some((file) => file.endsWith('llms/link.md')));
  assert.ok(editorial.conditions.skill.files.some((file) => file.endsWith('hero.md')));
  const dashboard = report.briefs.find((brief) => brief.id === 'dashboard');
  assert.equal(
    dashboard.conditions.skill.files.some((file) => file.endsWith('hero.md')),
    false,
  );
  assert.equal(
    editorial.conditions.skillMcp.files.some((file) => file.endsWith('editorial.md') || file.endsWith('anatomy.md')),
    false,
  );
  assert.ok(editorial.conditions.mcp.bytes < before.skillDirectedBytes.editorial);
  assert.ok(editorial.conditions.skillMcp.bytes < before.skillDirectedBytes.editorial);
});

test('briefs route to a recipe and the recipe fidelity', () => {
  const report = measure();
  const byId = Object.fromEntries(report.briefs.map((brief) => [brief.id, brief.route]));
  assert.equal(byId.marketing.recipe, 'marketing');
  assert.equal(byId.marketing.fidelityBand, 'costume');
  assert.equal(byId.messaging.recipe, 'chat');
  assert.equal(byId.booking.recipe, 'hospitality');
  assert.equal(byId.booking.fidelityBand, 'costume');
  assert.equal(byId.booking.era, 'deco');
  assert.equal(byId.dashboard.recipe, 'dashboard');
  assert.equal(byId.dashboard.fidelityBand, 'whisper');
  assert.equal(byId.commerce.recipe, 'commerce');
  assert.equal(byId.editorial.recipe, 'editorial');
  assert.equal(byId.editorial.fidelityBand, 'costume');
  assert.equal(before.routes['marketing landing page'].recipe, null);
  assert.equal(before.routes['messaging interface'].recipe, null);
  assert.equal(before.routes['booking application for a hotel'].fidelityBand, 'whisper');
});

test('component discovery and validation replies stay short', () => {
  const listed = listComponentsTool();
  assert.equal(listed.components.includes('<'), false);
  assert.ok(listed.components.includes('button'));
  assert.ok(JSON.stringify(listed).length < 800);
  const button = listComponentsTool({ query: 'button' });
  assert.equal(button.matches[0].id, 'button');
  assert.match(button.matches[0].html, /ew-button/);
  assert.equal(button.matches[1]?.html, undefined);
  const unknown = getComponentTool({ name: 'not-a-widget' });
  assert.ok(unknown.change.length < 180, unknown.change);
  const hero = validateMarkup('<div data-era="swiss" class="ew-hero"><h1>Title</h1></div>', 'swiss');
  assert.equal(hero.fixes.some((fix) => fix.includes('ew-hero')), false);
});

test('reference pages satisfy their recipe checks', () => {
  const report = measure();
  for (const brief of report.briefs) {
    if (brief.referenceDemo.pass == null) continue;
    assert.equal(brief.referenceDemo.pass, true, `${brief.id} ${JSON.stringify(brief.referenceDemo.missing)} ${JSON.stringify(brief.referenceDemo.validateFixes)}`);
  }
  assert.ok(report.css.selectiveSwissMarketingBytes < report.css.fullBundleBytes / 5);
});

test('recorded labels separate heuristic tokens from model tokens', () => {
  const report = measure();
  assert.match(report.labels.heuristicTokens, /Not a model tokenizer/);
  assert.equal(report.labels.visualQuality, 'not scored');
  assert.match(report.briefs[0].conditions.tailwind.note, /not vendored/);
});
