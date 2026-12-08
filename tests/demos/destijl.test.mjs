/**
 * De Stijl reference demos.
 * 3 sites × 5 widths × 2 modes × 3 fidelity bands = 90 combinations,
 * plus density, cart, visit dialog, and ledger resolution.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { chromium } from 'playwright';
import { expect } from 'playwright/test';
import { safePath } from '../helpers/safe-path.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SITES = ['stijlhuis', 'plane-member', 'atelier-ledger'];
const WIDTHS = [320, 375, 768, 1024, 1440];
const MODES = ['light', 'dark'];
const BANDS = ['whisper', 'standard', 'costume'];
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

assert.equal(SITES.length * WIDTHS.length * MODES.length * BANDS.length, 90);

let server;
let port;
let browser;

function startServer() {
  const httpServer = http.createServer((req, res) => {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    const file = safePath(root, decodeURIComponent(url.pathname).replace(/^\/+/, ''));
    if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => {
    httpServer.listen(0, '127.0.0.1', () => resolve(httpServer));
  });
}

test.before(async () => {
  server = await startServer();
  port = server.address().port;
  browser = await chromium.launch({ headless: true });
});

test.after(async () => {
  await browser?.close();
  server?.close();
});

async function openDemo(site, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(`http://127.0.0.1:${port}/demos/reference/${site}/index.html`, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-era]').waitFor({ state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
  return { page, errors };
}

test('each De Stijl demo keeps mode, fidelity, and layout across 90 combinations', { timeout: 180_000 }, async () => {
  let checks = 0;
  for (const site of SITES) {
    for (const width of WIDTHS) {
      const { page, errors } = await openDemo(site, width);
      try {
        for (const mode of MODES) {
          for (const band of BANDS) {
            const where = `${site} at ${width}px / ${mode} / ${band}`;
            await page.locator('[data-mode-switch]').selectOption(mode);
            await page.locator('[data-band-switch]').selectOption(band);
            const rootNode = page.locator('[data-era]');
            await expect.poll(async () => rootNode.getAttribute('data-mode')).toBe(mode);
            await expect.poll(async () => rootNode.getAttribute('data-fidelity-band')).toBe(band);
            const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
            assert.equal(overflow, false, `${where}: page overflows horizontally`);
            checks += 1;
          }
        }
        assert.deepEqual(errors, [], `${site} at ${width}px browser errors: ${errors.join('; ')}`);
      } finally {
        await page.close();
      }
    }
  }
  assert.equal(checks, 90);
});

test('density switch changes the atelier board', { timeout: 30_000 }, async () => {
  const { page, errors } = await openDemo('atelier-ledger', 1024);
  try {
    await page.locator('[data-density-switch]').selectOption('comfortable');
    await expect.poll(async () => page.locator('[data-era]').getAttribute('data-density')).toBe('comfortable');
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test('costume stage is visible and whisper stage is hidden', { timeout: 30_000 }, async () => {
  const { page } = await openDemo('stijlhuis', 1024);
  try {
    await page.locator('[data-band-switch]').selectOption('costume');
    await expect.poll(async () => page.locator('.ew-hero__stage').evaluate((node) => getComputedStyle(node).display)).not.toBe('none');
    await page.locator('[data-band-switch]').selectOption('whisper');
    await expect.poll(async () => page.locator('.ew-hero__stage').evaluate((node) => getComputedStyle(node).display)).toBe('none');
  } finally {
    await page.close();
  }
});

test('stijlhuis visit dialog opens', { timeout: 30_000 }, async () => {
  const { page, errors } = await openDemo('stijlhuis', 375);
  try {
    await page.locator('[data-open-dialog="visit-dialog"]').click();
    await expect.poll(async () => page.locator('#visit-dialog').evaluate((node) => node.open)).toBe(true);
    await page.locator('#visit-dialog [data-close]').first().click();
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test('plane-member cart adds the armchair price', { timeout: 30_000 }, async () => {
  const { page, errors } = await openDemo('plane-member', 375);
  try {
    await page.locator('[data-buy="640"]').click();
    await expect.poll(async () => page.locator('[data-cart]').textContent()).toBe('$640.00');
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test('atelier ledger resolve marks the first joint Resolved', { timeout: 30_000 }, async () => {
  const { page, errors } = await openDemo('atelier-ledger', 375);
  try {
    await page.locator('[data-resolve]').first().click();
    await expect.poll(async () => page.locator('[data-status]').first().textContent()).toBe('Resolved');
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test('stijlhuis filter keeps the alphabet note', { timeout: 30_000 }, async () => {
  const { page, errors } = await openDemo('stijlhuis', 375);
  try {
    await page.locator('.ew-filter-group summary').click();
    await page.locator('[data-filter]').fill('alphabet');
    await expect.poll(async () => page.locator('[data-filterable]:visible').count()).toBe(1);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});
