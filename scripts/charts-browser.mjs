/**
 * Paint the chart showcase in every era and check Hearth at phone and wall size.
 * Run: node scripts/charts-browser.mjs [--capture]
 */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { safePath } from '../tests/helpers/safe-path.mjs';
import { listEraIds } from '../tools/gen/src/era-catalog.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const requireA11y = createRequire(path.join(root, 'tools/a11y/package.json'));
const AxeBuilder = requireA11y('@axe-core/playwright').default;
const capture = process.argv.includes('--capture');
const outDir = path.join(root, 'generated/a11y/charts');
if (capture) fs.mkdirSync(outDir, { recursive: true });

const server = createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const file = safePath(root, pathname.replace(/^\//, ''));
  if (!file || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404);
    res.end();
    return;
  }
  const type = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.woff2': 'font/woff2',
    '.svg': 'image/svg+xml',
  }[path.extname(file)] || 'application/octet-stream';
  res.writeHead(200, { 'content-type': type });
  res.end(fs.readFileSync(file));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

function probeCharts() {
  const channel = (color) => {
    const value = color / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  const sample = document.createElement('canvas');
  sample.width = sample.height = 1;
  const sampleContext = sample.getContext('2d', { willReadFrequently: true });
  const parse = (color) => {
    if (!color || color === 'none' || color === 'transparent') return null;
    sampleContext.clearRect(0, 0, 1, 1);
    sampleContext.fillStyle = '#000';
    sampleContext.fillStyle = color;
    if (sampleContext.fillStyle === '#000000' && color !== '#000' && color !== '#000000' && color !== 'black' && color !== 'rgb(0, 0, 0)') return null;
    sampleContext.fillRect(0, 0, 1, 1);
    const data = sampleContext.getImageData(0, 0, 1, 1).data;
    if (data[3] === 0) return null;
    return { rgb: [data[0], data[1], data[2]], alpha: data[3] / 255 };
  };
  const contrast = (a, b) => {
    const lum = (rgb) => 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
    const high = Math.max(lum(a), lum(b));
    const low = Math.min(lum(a), lum(b));
    return (high + 0.05) / (low + 0.05);
  };
  const opaqueBackground = (el) => {
    let node = el;
    while (node) {
      const parsed = parse(getComputedStyle(node).backgroundColor);
      if (parsed && parsed.alpha > 0.9) return parsed.rgb;
      node = node.parentElement;
    }
    return [255, 255, 255];
  };
  const problems = [];
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) problems.push('page overflow');
  const charts = [...document.querySelectorAll('.ew-chart')];
  if (!charts.length) problems.push('no charts');
  for (const chart of charts) {
    const summary = chart.querySelector('.ew-chart__summary');
    if (!summary || !summary.textContent.trim()) problems.push('missing summary');
    if (chart.classList.contains('is-empty')) {
      const empty = chart.querySelector('.ew-chart__empty');
      if (!empty || getComputedStyle(empty).display === 'none') problems.push('empty state hidden');
      if (chart.querySelector('svg')) problems.push('empty chart still has an SVG');
      continue;
    }
    const svg = chart.querySelector('.ew-chart__svg');
    const box = svg?.getBoundingClientRect();
    if (!svg || !box || box.width < 20 || box.height < 8) problems.push('svg has no size');
    const view = svg.viewBox.baseVal;
    for (const text of svg.querySelectorAll('text')) {
      const textBox = text.getBBox();
      if (textBox.width === 0) continue;
      if (textBox.x < -2 || textBox.y < -2 || textBox.x + textBox.width > view.width + 2 || textBox.y + textBox.height > view.height + 2) {
        problems.push(`label outside ${chart.dataset.variant}: ${text.textContent}`);
      }
    }
    const ink = svg.querySelector('.ew-chart__line, .ew-chart__area, .ew-chart__bar, .ew-chart__slice, .ew-chart__gauge-value');
    if (!ink) problems.push(`no series mark in ${chart.dataset.variant}`);
    else {
      const stroke = parse(getComputedStyle(ink).stroke);
      const fill = parse(getComputedStyle(ink).fill);
      const paint = stroke && stroke.alpha > 0 ? stroke.rgb : fill?.rgb;
      if (!paint) problems.push(`series has no paint in ${chart.dataset.variant}`);
      else if (contrast(paint, opaqueBackground(svg)) < 3) problems.push(`series contrast ${chart.dataset.variant}`);
    }
    const title = chart.querySelector('.ew-chart__title');
    const titleColor = parse(getComputedStyle(title).color);
    const titleStyle = getComputedStyle(title);
    const titleHidden = titleStyle.position === 'absolute' && titleStyle.width === '1px';
    if (!titleHidden && titleColor && contrast(titleColor.rgb, opaqueBackground(title)) < 4.5) problems.push('title contrast');
  }
  const grid = document.querySelector('.app-charts');
  return {
    problems: [...new Set(problems)],
    charts: charts.length,
    columns: grid ? getComputedStyle(grid).gridTemplateColumns : '',
  };
}

const failures = [];
const browser = await chromium.launch();
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  const eras = listEraIds(root);
  assert.ok(eras.length > 0, 'The era catalog must not be empty');
  assert.equal(new Set(eras).size, eras.length, 'Era IDs must be unique');
  for (const era of eras) {
    for (const mode of ['light', 'dark']) {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`${origin}/demos/showcase/charts.html?embed=1&era=${era}&mode=${mode}&band=whisper`);
      await page.locator('.ew-chart').first().waitFor();
      assert.equal(await page.locator('[data-groovster-root]').getAttribute('data-era'), era);
      assert.equal(await page.locator('[data-groovster-root]').getAttribute('data-mode'), mode);
      const probe = await page.evaluate(probeCharts);
      if (probe.problems.length) failures.push({ era, mode, band: 'whisper', viewport: '1280x800', ...probe });
      if (capture && mode === 'light') {
        await page.screenshot({ path: path.join(outDir, `${era}-light.jpg`), type: 'jpeg', quality: 70, fullPage: true });
      }
    }
  }
  for (const [era, mode, band] of [['neon', 'dark', 'costume'], ['groovy', 'light', 'costume'], ['bauhaus', 'light', 'standard']]) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${origin}/demos/showcase/charts.html?embed=1&era=${era}&mode=${mode}&band=${band}`);
    await page.locator('.ew-chart').first().waitFor();
    const probe = await page.evaluate(probeCharts);
    if (probe.problems.length) failures.push({ era, mode, band, viewport: '390x844', ...probe });
    if (capture) await page.screenshot({ path: path.join(outDir, `${era}-${mode}-${band}-390.jpg`), type: 'jpeg', quality: 70, fullPage: false });
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  const axeResponse = await page.goto(`${origin}/demos/showcase/charts.html?embed=1&era=swiss&mode=dark&band=whisper`);
  assert.ok(axeResponse.ok());
  await page.locator('.ew-chart').first().waitFor();
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  if (axe.violations.length) failures.push({ axe: axe.violations.map((item) => ({ id: item.id, nodes: item.nodes.length, sample: item.nodes[0]?.failureSummary })) });

  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto(`${origin}/demos/apps/hearth/index.html?embed=1&era=swiss&mode=dark&band=whisper`);
    await page.locator('#readings .ew-chart').first().waitFor();
    const probe = await page.evaluate(probeCharts);
    const expected = viewport.width < 800 ? 1 : 2;
    const columns = probe.columns.split(' ').filter(Boolean).length;
    if (columns !== expected) probe.problems.push(`expected ${expected} chart columns, got ${columns}`);
    if (probe.problems.length) failures.push({ page: 'hearth', viewport: `${viewport.width}x${viewport.height}`, ...probe });
    if (capture) {
      await page.screenshot({ path: path.join(outDir, `hearth-${viewport.width}.jpg`), type: 'jpeg', quality: 70, fullPage: false });
    }
  }
  await context.close();
} finally {
  await browser.close();
  server.close();
}

if (failures.length) {
  console.error(JSON.stringify(failures, null, 2));
  process.exit(1);
}
console.log('charts ok across 12 eras, phone, and wall viewports');
