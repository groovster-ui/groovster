import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serveFixtures } from '../tests/helpers/fixture-server.mjs';

const require = createRequire(path.join(path.dirname(fileURLToPath(import.meta.url)), '../tools/a11y/package.json'));
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shots = process.argv.includes('--shots');
const fullViewports = process.argv.includes('--full-viewports');
const viewports = fullViewports
  ? [[320, 720], [390, 844], [430, 932], [768, 1024], [844, 390], [1024, 768], [1440, 900], [1920, 1080]]
  : [[1280, 900], [390, 844]];
let measuredCases = 0;

const APPS = [
  {
    id: 'waxroom',
    path: '/demos/apps/waxroom/index.html',
    eras: ['groovy', 'mcm-atomic', 'neon', 'memphis', 'swiss'],
    hash: '#album/sill-salt',
  },
  {
    id: 'quarto',
    path: '/demos/apps/quarto/index.html',
    eras: ['deco', 'art-nouveau', 'swiss', 'folklore', 'futurist'],
    hash: '#issue',
  },
  {
    id: 'vitrine',
    path: '/demos/apps/vitrine/index.html',
    eras: ['memphis', 'groovy', 'deco', 'art-nouveau', 'swiss'],
    hash: '#catalog',
  },
];


async function overflow(page) {
  return page.evaluate(() => {
    const found = [];
    const view = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > view + 1) found.push(`scroll ${document.documentElement.scrollWidth}>${view}`);
    const h1 = document.querySelectorAll('h1');
    if (h1.length !== 1) found.push(`h1 ${h1.length}`);
    return found;
  });
}

async function shot(page, app, era, mode, band, width) {
  if (!shots) return;
  const dir = path.join(root, 'demos/apps', app, 'baselines');
  fs.mkdirSync(dir, { recursive: true });
  const suffix = !fullViewports ? (width < 800 ? '-390' : '') : `-${width}x${page.viewportSize().height}`;
  const name = `${app}-${era}-${mode}-${band}${suffix}.jpg`;
  await page.screenshot({ path: path.join(dir, name), type: 'jpeg', quality: 55 });
}

const failures = [];
const server = await serveFixtures(root);
const { port } = server.address();
const browser = await chromium.launch();
const page = await browser.newContext().then((context) => context.newPage());

try {
  await page.addInitScript(() => {
    sessionStorage.clear();
  });

  // Reference anchor CTAs must retain the same foreground as equivalent buttons.
  await page.goto(`http://127.0.0.1:${port}/demos/reference/grand-meridian/index.html`, { waitUntil: 'networkidle' });
  for (const mode of ['light', 'dark']) {
    for (const band of ['whisper', 'standard', 'costume']) {
      const mismatches = await page.evaluate(({ mode, band }) => {
        document.documentElement.dataset.mode = mode;
        document.documentElement.dataset.fidelityBand = band;
        return [...document.querySelectorAll('.ew-hero__cta a.ew-button')].filter((link) => {
          const probe = document.createElement('button');
          probe.className = link.className;
          if (link.dataset.variant) probe.dataset.variant = link.dataset.variant;
          probe.style.position = 'absolute';
          probe.style.visibility = 'hidden';
          link.after(probe);
          const mismatch = getComputedStyle(link).color !== getComputedStyle(probe).color;
          probe.remove();
          return mismatch;
        }).map((link) => link.textContent.trim());
      }, { mode, band });
      if (mismatches.length) failures.push(`grand-meridian ${mode} ${band} CTA color mismatch: ${mismatches.join(', ')}`);
    }
  }

  await page.goto(`http://127.0.0.1:${port}/demos/apps/waxroom/index.html?embed=1#album/sill-salt`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-ready="true"]');
  await page.getByRole('button', { name: 'Play album' }).click();
  await page.waitForFunction(() => document.getElementById('transport-play')?.getAttribute('aria-pressed') === 'true');
  await page.waitForFunction(() => !document.getElementById('transport-clock')?.textContent?.startsWith('0:00'), null, { timeout: 3000 });
  if (await page.locator('audio, video').count()) failures.push('waxroom has a media element');
  await page.getByRole('button', { name: 'Queue Bowl on the sill' }).click();
  await page.locator('[data-nav="queue"]').click();
  await page.getByRole('heading', { name: 'Queue' }).waitFor();
  await page.locator('[data-nav="playlists"]').click();
  await page.getByRole('button', { name: 'New playlist' }).click();
  await page.locator('#playlist-name').fill('Coast set');
  await page.getByRole('button', { name: 'Create playlist' }).click();
  await page.waitForFunction(() => [...document.querySelectorAll('h2')].some((heading) => heading.textContent === 'Coast set'));
  await page.locator('#wax-search').fill('lantern');
  await page.waitForTimeout(100);
  const status = await page.locator('#wax-status').innerText();
  if (!/album/i.test(status)) failures.push(`waxroom search status ${status}`);
  await page.getByRole('radio', { name: 'Dense' }).click();
  const density = await page.locator('[data-recipe="waxroom"]').getAttribute('data-density');
  if (density !== 'compact') failures.push(`waxroom density ${density}`);

  await page.goto(`http://127.0.0.1:${port}/demos/apps/quarto/index.html?embed=1#issue`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-ready="true"]');
  await page.getByRole('button', { name: 'Craft' }).click();
  await page.waitForFunction(() => document.querySelector('[data-story-card][data-topic="rooms"]')?.hidden === true);
  if (await page.locator('[data-story-card][data-topic="craft"]').isHidden()) failures.push('quarto craft story hidden');
  await page.getByRole('link', { name: "The printer's window" }).first().click();
  await page.locator('#story-printer').waitFor({ state: 'visible' });
  await page.locator('#story-printer [data-bookmark="printer"]').click();
  await page.waitForFunction(() => document.querySelector('#story-printer [data-bookmark="printer"]')?.getAttribute('aria-pressed') === 'true');
  await page.goto(`http://127.0.0.1:${port}/demos/apps/quarto/index.html?embed=1#bookmarks`);
  await page.waitForSelector('[data-ready="true"]');
  if (!(await page.getByRole('link', { name: "The printer's window" }).count())) failures.push('quarto bookmark missing');
  await page.locator('#quarto-search').fill('salt');
  await page.waitForFunction(() => location.hash === '#issue' || location.hash === '');
  const saltHidden = await page.locator('[data-story-card][data-search*="salt"]').first().isHidden();
  if (saltHidden) failures.push('quarto search hid the salt essay');

  await page.goto(`http://127.0.0.1:${port}/demos/apps/vitrine/index.html?embed=1`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-ready="true"]');
  const emptyShown = await page.evaluate(() => getComputedStyle(document.getElementById('shop-empty')).display !== 'none');
  if (emptyShown) failures.push('vitrine empty state visible while objects match');
  await page.locator('label.ew-checkbox', { hasText: 'Ceramic' }).click();
  await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-product="cedar-lamp"]')).display === 'none' && getComputedStyle(document.querySelector('[data-product="sill-bowl"]')).display !== 'none');
  await page.getByRole('button', { name: 'View Sill bowl' }).click();
  await page.getByRole('radio', { name: 'Ink' }).check();
  const inkPrice = await page.locator('#product-price').innerText();
  if (!inkPrice.includes('52')) failures.push(`vitrine ink price ${inkPrice}`);
  await page.getByRole('radio', { name: /Ochre/ }).check();
  if (await page.locator('#product-add').isEnabled()) failures.push('vitrine allowed an out-of-stock glaze');
  await page.getByRole('radio', { name: 'Ink' }).check();
  await page.locator('#product-add').click();
  await page.waitForFunction(() => document.getElementById('cart-count')?.textContent === '1');
  await page.locator('#open-cart').click();
  await page.locator('#open-checkout').click();
  await page.locator('#buyer-name').fill('N. Hale');
  await page.locator('#buyer-email').fill('hale@example.com');
  await page.locator('#buyer-address').fill('1 Cedar Stair');
  await page.locator('#buyer-card').fill('0000');
  await page.getByRole('checkbox', { name: /fictional and charges nothing/ }).check();
  await page.getByRole('button', { name: 'Place fictional order' }).click();
  const recorded = await page.locator('#checkout-status').innerText();
  if (!/No payment is taken/i.test(recorded)) failures.push(`vitrine checkout ${recorded}`);
  if (await page.locator('#cart-count').innerText() !== '0') failures.push('vitrine cart was not cleared');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await page.waitForFunction(() => !document.getElementById('checkout-dialog')?.open);
  await page.locator('label.ew-checkbox', { hasText: 'Ceramic' }).click();
  await page.locator('label.ew-checkbox', { hasText: 'In stock only' }).scrollIntoViewIfNeeded();
  await page.locator('label.ew-checkbox', { hasText: 'In stock only' }).click();
  await page.waitForFunction(() => document.querySelector('[data-category][value="ceramic"]').checked === false
    && document.getElementById('shop-stock').checked === true
    && getComputedStyle(document.querySelector('[data-product="night-tray"]')).display === 'none'
    && getComputedStyle(document.querySelector('[data-product="sill-bowl"]')).display !== 'none');

  for (const app of APPS) {
    await page.goto(`http://127.0.0.1:${port}${app.path}?embed=1${app.hash}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-ready="true"]');
    for (const era of app.eras) {
      for (const mode of ['light', 'dark']) {
        for (const band of ['whisper', 'standard', 'costume']) {
          await page.evaluate(({ era, mode, band }) => {
            const node = document.querySelector('[data-groovster-root]');
            node.dataset.era = era;
            node.dataset.mode = mode;
            node.dataset.fidelityBand = band;
          }, { era, mode, band });
          for (const [width, height] of viewports) {
            await page.setViewportSize({ width, height });
            measuredCases++;
            await page.evaluate(() => document.fonts.ready);
            if (app.id === 'quarto' && era === 'folklore' && band === 'costume') {
              const plate = await page.locator('#masthead .ew-hero__stage').boundingBox();
              if (!plate || plate.width > 441 || plate.height < 1 || Math.abs(plate.width / plate.height - 2) > 0.03) {
                failures.push(`quarto folklore ${mode} ${width} illustration plate proportions`);
              }
            }
            if (app.id === 'waxroom' || app.id === 'vitrine') {
              const numericIssues = await page.evaluate((id) => {
                const selector = id === 'waxroom' ? '.ref-player .ew-slider__value' : '.ew-price';
                const nodes = [...document.querySelectorAll(selector)];
                const visible = nodes.filter((node) => node.getClientRects().length);
                if (!visible.length) return ['missing numeric fixtures'];
                return visible.filter((node) => {
                  const css = getComputedStyle(node);
                  return !css.fontVariantNumeric.includes('tabular-nums') ||
                    !css.fontVariantNumeric.includes('lining-nums');
                }).map((node) => node.id || node.textContent.trim());
              }, app.id);
              if (numericIssues.length) failures.push(`${app.id} ${era} ${mode} ${band} ${width} numeric typography: ${numericIssues.join(', ')}`);
            }
            const found = await overflow(page);
            if (found.length) failures.push(`${app.id} ${era} ${mode} ${band} ${width} ${found.join('; ')}`);
            if (band === 'costume' && (mode === 'dark' || mode === 'light')) await shot(page, app.id, era, mode, band, width);
          }
        }
      }
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    const violations = await new AxeBuilder({ page }).analyze().then((result) =>
      result.violations.filter((item) => item.impact === 'serious' || item.impact === 'critical').map((item) => `${item.id}: ${item.nodes?.[0]?.target?.join(' ')}`));
    if (violations.length) failures.push(`${app.id} axe ${violations.join(' | ')}`);
  }
} finally {
  await browser.close();
  server.close();
}

const expectedCases = APPS.reduce((sum, app) => sum + app.eras.length, 0) * 2 * 3 * viewports.length;
if (measuredCases !== expectedCases) failures.push(`reference coverage ${measuredCases}/${expectedCases}`);
console.log(`reference viewport coverage: ${measuredCases}/${expectedCases}`);

if (failures.length) {
  for (const failure of failures) console.error(failure);
  console.error(`${failures.length} reference check(s) failed`);
  process.exit(1);
}
console.log(`reference applications passed${shots ? ' with screenshots' : ''}`);
