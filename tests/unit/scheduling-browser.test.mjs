import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const eras = ['neutral', 'deco', 'groovy', 'mcm-atomic', 'memphis', 'neon', 'swiss', 'bauhaus', 'art-nouveau'];

function serve() {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    const file = path.join(root, url.replace(/^\//, ''));
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      res.end('missing');
      return;
    }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

test('the studio books, filters, and keeps one tree across eras', async () => {
  const server = await serve();
  const { port } = server.address();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(`http://127.0.0.1:${port}/demos/apps/scheduling/index.html`);
    await page.waitForSelector('#month .ew-calendar__day[data-date="2026-12-06"]');
    assert.match(await page.locator('#picked').innerText(), /2 on 2026-12-06/);

    await page.locator('#month .ew-calendar__day[data-date="2026-12-08"]').click();
    await page.waitForFunction(() => document.querySelector('#agenda').getAttribute('value') === '2026-12-08');
    assert.match(await page.locator('#agenda .ew-agenda__item').innerText(), /Handbuilding/);

    await page.getByRole('button', { name: 'Kiln', exact: true }).click();
    await page.waitForFunction(() => document.querySelector('#picked').textContent.includes('Nothing'));
    assert.equal(await page.locator('#agenda').evaluate((el) => el.classList.contains('is-empty')), true);

    await page.getByRole('button', { name: 'All', exact: true }).click();
    await page.locator('#who').fill('June');
    await page.locator('#time').fill('13:00');
    await page.getByRole('button', { name: 'Request hold' }).click();
    await page.waitForSelector('#hold-dialog[open]');
    assert.match(await page.locator('[data-summary]').innerText(), /fictional/i);
    await page.getByRole('button', { name: 'Close' }).click();

    const html = await page.locator('#content').innerHTML();
    for (const era of eras) {
      await page.locator(`[data-skin-era="${era}"]`).click();
      const next = await page.locator('[data-groovster-root]').evaluate((el) => el.dataset.era);
      assert.equal(next, era);
      assert.equal(await page.locator('#content').innerHTML(), html);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    assert.equal(overflow, true);
    const day = page.locator('#month .ew-calendar__day[data-date="2026-12-06"]');
    const box = await day.boundingBox();
    assert.ok(box && box.height >= 44);
    await page.getByRole('button', { name: 'Compact' }).click();
    assert.equal(await page.locator('#month').getAttribute('data-size'), 'sm');
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
});
