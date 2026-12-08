/**
 * Render a style-lab contact sheet for every era.
 * Usage: node scripts/era-contact-sheet.mjs [out-dir]
 * Writes PNGs. Does not update baselines.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { listEraIds } from '../tools/gen/src/era-catalog.js';
import { serveFixtures } from '../tests/helpers/fixture-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.resolve(process.argv[2] || path.join(root, 'docs/quality-audit/shots'));

const server = await serveFixtures(root, { directoryIndex: true });
const base = `http://127.0.0.1:${server.address().port}`;
fs.mkdirSync(outDir, { recursive: true });

const eras = listEraIds(root);
const focus = ['nordic', 'futurist', 'folklore'];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
await page.goto(`${base}/demos/showcase/style-lab.html`, { waitUntil: 'networkidle' });
await page.locator('#stage[data-ready="true"]').waitFor();
await page.evaluate(() => document.fonts.ready);
await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });

async function shoot(name) {
  await page.locator('#status').waitFor();
  const hero = page.locator('#stage .ew-hero');
  const box = await hero.boundingBox();
  if (!box) throw new Error(`hero missing for ${name}`);
  const height = Math.min(720, box.height + 280);
  await page.screenshot({
    path: path.join(outDir, `${name}.png`),
    clip: {
      x: Math.max(0, box.x),
      y: Math.max(0, box.y),
      width: Math.min(1200, box.width),
      height,
    },
  });
}

async function apply({ era, mode, band, density = '' }) {
  await page.selectOption('#era', era);
  await page.selectOption('#dialect', '');
  await page.selectOption('#mode', mode);
  await page.selectOption('#fidelity', band);
  await page.selectOption('#density', density);
  await page.locator('#status', { hasText: era }).waitFor();
  await page.evaluate(() => document.fonts.ready);
}

try {
  for (const era of eras) {
    await apply({ era, mode: 'light', band: 'costume' });
    await shoot(`${era}-light-costume-desktop`);
  }
  for (const era of focus) {
    await apply({ era, mode: 'dark', band: 'costume' });
    await shoot(`${era}-dark-costume-desktop`);
    await apply({ era, mode: 'light', band: 'whisper' });
    await shoot(`${era}-light-whisper-desktop`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  for (const era of focus) {
    await apply({ era, mode: 'light', band: 'costume' });
    await shoot(`${era}-light-costume-mobile`);
  }
  console.log(`wrote ${eras.length + focus.length * 3} shots to ${outDir}`);
} finally {
  await browser.close();
  server.close();
}
