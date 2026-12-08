/**
 * Write the static chart SVG into Hearth, the chart showcase, and the Groovy gallery.
 * Run: node scripts/render-chart-fixtures.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalMarkup, hearthCharts, galleryCharts } from '../packages/charts/src/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function putMarked(html, token, block) {
  const start = `<!-- ${token} -->`;
  const end = `<!-- /${token} -->`;
  const wrapped = `${start}${block}${end}`;
  if (html.includes(start)) return html.replace(new RegExp(`${start}[\\s\\S]*?${end}`), wrapped);
  return { missing: true, wrapped };
}

function card(chart) {
  return `<article class="ew-card" data-variant="outline"><div class="ew-card__body">${chart}</div></article>`;
}

const charts = hearthCharts();
const hearthPath = path.join(root, 'demos/apps/hearth/index.html');
let hearth = fs.readFileSync(hearthPath, 'utf8');

if (!hearth.includes('href="#readings"')) {
  hearth = hearth.replace(
    '<a class="ew-link" data-variant="nav" href="#metrics">Figures</a>',
    '<a class="ew-link" data-variant="nav" href="#metrics">Figures</a>\n          <a class="ew-link" data-variant="nav" href="#readings">Readings</a>',
  );
}

for (const [token, metric, value, chart] of [
  ['indoor-spark', 'indoor', '68°F', charts.indoorSpark],
  ['draw-spark', 'draw', '1.3 kW', charts.drawSpark],
]) {
  const marked = putMarked(hearth, token, chart);
  if (typeof marked === 'string') hearth = marked;
  else {
    const needle = `<p class="site-metric" data-metric="${metric}">${value}</p>`;
    if (!hearth.includes(needle)) throw new Error(`Missing ${metric} metric`);
    hearth = hearth.replace(needle, `${needle}${marked.wrapped}`);
  }
}

const readings = `<section class="site-section" id="readings">
          <h2>Readings</h2>
          <div class="app-charts">
            ${charts.readings.map(card).join('\n            ')}
          </div>
        </section>`;
const markedReadings = putMarked(hearth, 'ew-charts', `\n        ${readings}\n        `);
if (typeof markedReadings === 'string') hearth = markedReadings;
else {
  const needle = '<section class="site-section" id="filters">';
  if (!hearth.includes(needle)) throw new Error('Missing Hearth filters section');
  hearth = hearth.replace(needle, `${markedReadings.wrapped}\n        ${needle}`);
}
fs.writeFileSync(hearthPath, hearth);

const gallery = galleryCharts().map((chart) => `        ${card(chart)}`).join('\n');
const showcase = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Charts — sample readings</title>
  <meta name="description" content="Line, area, bar, sparkline, donut, and gauge charts for a fictional house. The same SVG is painted by every era." />
  <link rel="stylesheet" href="../../packages/css/dist/era-widgets.css" />
  <link rel="stylesheet" href="../recipes/shared/shell.css" />
  <script src="../../packages/elements/dist/era-elements.js" defer></script>
  <script src="../recipes/shared/shell.js" defer></script>
</head>
<body>
  <div class="ew-root recipe-dashboard" data-groovster-root data-recipe="charts" data-era="neutral" data-mode="light" data-fidelity-band="whisper">
    <a class="ew-link site-skip" href="#content">Skip to content</a>
    <div class="site-wrap">
      <div data-skin-mount data-skin-open="false"></div>
      <header class="site-bar">
        <div>
          <p class="site-kicker">Sample readings</p>
          <h1>Charts</h1>
        </div>
      </header>
      <main id="content">
        <div class="ew-alert" data-variant="warning" role="status">
          <strong class="ew-alert__title">Fictional sensors</strong>
          <p class="ew-alert__body">These traces are calculated samples. Nothing is connected to a house.</p>
        </div>
        <section class="site-section">
          <h2>House</h2>
          <div class="site-grid site-grid--2">
${gallery}
          </div>
        </section>
      </main>
    </div>
  </div>
</body>
</html>
`;
fs.writeFileSync(path.join(root, 'demos/showcase/charts.html'), showcase);

const groovyPath = path.join(root, 'demos/showcase/groovy.html');
let groovy = fs.readFileSync(groovyPath, 'utf8');
const groovyCard = `<article class="ew-card review-third" data-component="chart"><header class="ew-card__header"><h2>chart</h2></header><div class="ew-card__body">${canonicalMarkup()}</div></article>`;
if (groovy.includes('data-component="chart"')) {
  groovy = groovy.replace(/<article class="ew-card review-third" data-component="chart">[\s\S]*?<\/article>/, groovyCard);
} else {
  const badge = '<article class="ew-card review-third" data-component="badge">';
  if (!groovy.includes(badge)) throw new Error('Groovy gallery is missing the badge card');
  groovy = groovy.replace(badge, `${groovyCard}${badge}`);
}
fs.writeFileSync(groovyPath, groovy);
console.log('Wrote Hearth readings, demos/showcase/charts.html, and the Groovy chart card.');
