import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chartGeometry } from '../../packages/charts/src/geometry.mjs';
import { genComponentCss } from '../../tools/gen/src/component-css.js';
import { recipeCard } from '../../tools/gen/src/recipes.js';
import {
  airSpec,
  batterySpec,
  canonicalMarkup,
  canonicalSpec,
  emptySpec,
  energySpec,
  mixSpec,
  renderChart,
  temperatureSpec,
} from '../../packages/charts/src/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

test('canonical chart matches the geometry helper and the agent budget', () => {
  const html = canonicalMarkup();
  const spec = JSON.parse(read('spec/components/chart.json'));
  assert.equal(spec.canonicalHtml, html);
  assert.ok(html.length <= 600, `canonical HTML is ${html.length}`);
  assert.match(html, /data-variant="line"/);
  assert.match(html, /Indoor is 68°F now, between 64 and 71°F/);
  const geometry = chartGeometry(canonicalSpec());
  const ys = geometry.series[0].points.map((point) => point.sy);
  assert.ok(ys[2] < ys[3] && ys[3] < ys[0] && ys[0] < ys[1], 'higher temperatures sit higher on the chart');
});

test('temperature bands and the outdoor series share the indoor scale', () => {
  const spec = temperatureSpec();
  const geometry = chartGeometry(spec);
  assert.equal(geometry.series.length, 2);
  const indoor = geometry.series[0].points;
  const outdoor = geometry.series[1].points;
  assert.ok(Math.min(...outdoor.map((point) => point.sy)) > Math.max(...indoor.map((point) => point.sy)));
  const heat = geometry.bands.find((band) => band.id === 'heat');
  const cool = geometry.bands.find((band) => band.id === 'cool');
  const at = (value) => {
    const { plot, yDomain } = geometry;
    const span = yDomain.max - yDomain.min;
    return plot.y + plot.h - ((value - yDomain.min) / span) * plot.h;
  };
  assert.ok(Math.abs(heat.y - at(66)) < 0.01);
  assert.ok(Math.abs(heat.y + heat.height - at(62)) < 0.01);
  assert.ok(Math.abs(cool.y - at(78)) < 0.01);
  assert.match(spec.summary, /68°F/);
  assert.match(spec.summary, /66°F and below/);
  assert.match(spec.summary, /74°F and above/);
});

test('bars, donut, and gauge keep the sample magnitudes', () => {
  const energy = chartGeometry(energySpec());
  const bars = energy.series[0].bars;
  const friday = bars.find((bar) => bar.label === 'Fri');
  const tuesday = bars.find((bar) => bar.label === 'Tue');
  assert.ok(friday.height > tuesday.height);
  const mix = chartGeometry(mixSpec());
  assert.equal(mix.total, 15.1);
  assert.equal(mix.slices.length, 3);
  assert.match(mix.slices[0].d, /^M/);
  const air = chartGeometry(airSpec());
  assert.match(air.valueArc, /^M28 /);
  assert.ok(air.valueArc.length > 0);
  assert.equal(air.marks.length, 2);
  const battery = chartGeometry(batterySpec());
  const door = battery.series[0].bars[0];
  const thermostat = battery.series[0].bars[3];
  assert.equal(door.tone, 'low');
  assert.ok(thermostat.width > door.width * 4);
});

test('an empty chart has a summary and no graphic', () => {
  const html = renderChart(emptySpec());
  assert.match(html, /class="ew-chart is-empty"/);
  assert.match(html, /No readings yet/);
  assert.equal(html.includes('<svg'), false);
  assert.equal(chartGeometry(emptySpec()).empty, true);
});

test('chart CSS uses era tokens and does not invent a palette', () => {
  const spec = JSON.parse(read('spec/components/chart.json'));
  const css = genComponentCss(spec);
  assert.match(css, /\.ew-chart__line/);
  assert.match(css, /--ew-color-action-bg/);
  assert.match(css, /--ew-font-body/);
  assert.match(css, /--ew-structure-surface-radius/);
  assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}/);
  assert.match(css, /forced-colors: active/);
});

test('the dashboard card still names chart inside its budget', () => {
  const recipe = JSON.parse(read('spec/recipes/dashboard.json'));
  assert.ok(recipe.components.optional.includes('chart'));
  const card = `GENERATED FILE — do not edit. Source: spec/recipes/. Run: pnpm gen\n\n${recipeCard(recipe)}`;
  assert.ok(card.length <= 2200, `dashboard card is ${card.length}`);
  assert.match(card, /Optional: menu, chart/);
});

test('shipped pages keep the calculated temperature path', () => {
  const html = renderChart(temperatureSpec());
  const pathData = html.match(/data-series="indoor"[^>]*><path class="ew-chart__line" d="([^"]+)"/)[1];
  for (const file of ['demos/apps/hearth/index.html', 'demos/showcase/charts.html']) {
    assert.match(read(file), new RegExp(pathData.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
  assert.match(read('demos/showcase/charts.html'), /class="ew-chart is-empty"/);
  assert.match(read('demos/showcase/groovy.html'), /data-component="chart"/);
});
