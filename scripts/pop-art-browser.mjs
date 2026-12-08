/** Pop Art pages: widths, modes, bands, density, keyboard, and axe. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { safePath } from '../tests/helpers/safe-path.mjs';
import { inspectPopArtPage } from '../tests/pop-art/probes.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const requireA11y = createRequire(path.join(root, 'tools/a11y/package.json'));
const AxeBuilder = requireA11y('@axe-core/playwright').default;
const server = createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const file = safePath(root, pathname.replace(/^\//, ''));
  if (!file || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404);
    res.end();
    return;
  }
  const type = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2' }[path.extname(file)] || 'application/octet-stream';
  res.writeHead(200, { 'content-type': type });
  res.end(fs.readFileSync(file));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const report = { cases: [], interactions: [], errors: [] };
const capture = process.argv.includes('--capture');
const out = path.join(root, 'demos/reference/shots/pop-art');
if (capture) fs.mkdirSync(out, { recursive: true });
const pages = [
  ['marquee', '/demos/reference/pop-art-marquee/index.html'],
  ['counter', '/demos/reference/pop-art-counter/index.html'],
  ['desk', '/demos/reference/pop-art-desk/index.html'],
  ['gallery', '/demos/showcase/pop-art.html'],
];
let browser;
try {
  browser = await chromium.launch();
  report.engine = browser.version();
  for (const [site, url] of pages) {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', (error) => report.errors.push(error.message));
    page.on('request', (request) => {
      if (!request.url().startsWith(origin) && !request.url().startsWith('data:')) report.errors.push(`Network asset: ${request.url()}`);
    });
    await page.goto(origin + url);
    for (const width of [320, 390, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      for (const mode of ['light', 'dark']) {
        for (const band of ['costume', 'standard', 'whisper']) {
          await page.locator('[data-mode-switch]').selectOption(mode);
          await page.locator('[data-band-switch]').selectOption(band);
          await page.locator('[data-density-switch]').selectOption('comfortable');
          await page.emulateMedia({ reducedMotion: 'reduce' });
          const probe = await page.evaluate(inspectPopArtPage);
          probe.site = site;
          if (width === 390 || width === 1280) {
            const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
            probe.axe = audit.violations.map((item) => ({ id: item.id, nodes: item.nodes.length }));
          }
          report.cases.push(probe);
          if (capture && width === 1280 && (band === 'costume' || band === 'whisper')) {
            await page.screenshot({ path: path.join(out, `${site}-${mode}-${band}.jpg`), type: 'jpeg', quality: 80 });
          }
        }
      }
    }
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      for (const mode of ['light', 'dark']) {
        for (const band of ['costume', 'whisper']) {
          await page.locator('[data-mode-switch]').selectOption(mode);
          await page.locator('[data-band-switch]').selectOption(band);
          await page.locator('[data-density-switch]').selectOption('compact');
          const probe = await page.evaluate(inspectPopArtPage);
          probe.site = site;
          report.cases.push(probe);
        }
      }
    }
    if (site === 'gallery') {
      await page.locator('[data-density-switch]').selectOption('comfortable');
      await page.locator('[data-band-switch]').selectOption('costume');
      await page.locator('.ew-checkbox__control').press('Space');
      await page.locator('#t-basic').click();
      await page.locator('#t-basic').press('ArrowRight');
      if (await page.locator('#t-pro').getAttribute('aria-selected') !== 'true') report.errors.push('Tab arrow did not select Pro');
      await page.locator('#vol').press('Home');
      await page.locator('#vol').press('ArrowRight');
      if ((await page.locator('.ew-slider__value').textContent()) !== '1') report.errors.push('Slider did not step to 1');
      await page.locator('.ew-menu__trigger').press('Enter');
      if (await page.locator('.ew-menu__trigger').getAttribute('aria-expanded') !== 'true') report.errors.push('Menu did not open');
      await page.locator('.ew-menu__item').first().press('Escape');
      await page.getByRole('button', { name: 'Open dialog', exact: true }).click();
      if (!(await page.locator('#sample-dialog').evaluate((el) => el.open))) report.errors.push('Dialog did not open');
      await page.keyboard.press('Escape');
      await page.locator('.ew-popover__trigger').click();
      if (!(await page.locator('#pop-1').evaluate((el) => el.matches(':popover-open')))) report.errors.push('Popover did not open');
      await page.keyboard.press('Escape');
      await page.locator('.ew-switch__control').press('Space');
      report.interactions.push({ pass: true });
    }
    if (site === 'counter') {
      await page.locator('[data-filter-cat]').selectOption('print');
      if (!(await page.locator('[data-cat="object"]').first().isHidden())) report.errors.push('Print filter left objects visible');
      await page.locator('[data-add]').last().click();
      if (!/1 in the fictional cart/.test(await page.locator('[data-cart]').textContent())) report.errors.push('Cart did not count the print');
    }
    if (site === 'desk') {
      await page.locator('[data-job-query]').fill('LE-204');
      if (!(await page.locator('[data-jobs] tbody tr').nth(1).isHidden())) report.errors.push('Job search left the second row visible');
      await page.locator('[data-job-status]').selectOption('hold');
      await page.locator('[data-job-query]').fill('');
      if (await page.locator('[data-status="hold"]').isHidden()) report.errors.push('Hold filter hid the hold row');
    }
    await context.close();
  }
  const failed = report.cases.filter((item) => item.errors.length || item.axe?.length);
  console.log(JSON.stringify({
    cases: report.cases.length,
    axeAudits: report.cases.filter((item) => item.axe).length,
    failed: failed.length,
    errors: report.errors,
    interactions: report.interactions,
  }, null, 2));
  if (failed.length) console.error(JSON.stringify(failed.slice(0, 8), null, 2));
  assert.equal(failed.length, 0);
  assert.deepEqual(report.errors, []);
} finally {
  if (browser) await browser.close();
  server.close();
}
