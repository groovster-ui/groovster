import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { firefox, webkit } from 'playwright';
import { serveFixtures } from '../helpers/fixture-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
for (const [name, engine] of [['firefox', firefox], ['webkit', webkit]]) {
  test(name + ': native controls, tabs, menu, calendar and era CSS', async () => {
    const server = await serveFixtures(root);
    const browser = await engine.launch();
    const origin = 'http://127.0.0.1:' + server.address().port;
    try {
      const page = await browser.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(origin + '/tests/elements/fixtures/lifecycle.html');
      await page.waitForFunction(() => customElements.get('ew-tabs') && document.querySelector('.ew-select__trigger'));
      await page.addStyleTag({ url: origin + '/packages/css/dist/era-widgets.css' });
      await page.evaluate(() => { document.body.dataset.era = 'deco'; document.body.dataset.mode = 'dark'; });
      await page.locator('#t-basic').focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.locator('#t-pro').getAttribute('aria-selected'), 'true');
      assert.equal(await page.locator('#p-basic').isVisible(), false);
      assert.equal(await page.locator('#p-pro').isVisible(), true);
      await page.locator('.ew-menu__trigger').focus();
      await page.keyboard.press('ArrowDown');
      assert.equal(await page.locator('.ew-menu__trigger').getAttribute('aria-expanded'), 'true');
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.ew-menu__trigger').getAttribute('aria-expanded'), 'false');
      assert.equal(await page.locator('ew-select').evaluate((element) => {
        element.querySelector('select').value = 'ca';
        return element.querySelector('.ew-select__value').textContent;
      }), 'Canada');
      assert.ok(await page.evaluate(() => getComputedStyle(document.body).getPropertyValue('--ew-color-bg-page').trim()));
      await page.goto(origin + '/tests/elements/fixtures/calendar.html');
      await page.waitForSelector('#cal .ew-calendar__day');
      await page.locator('#cal .ew-calendar__day[data-date="2026-12-06"]').focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.date), '2026-12-07');
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
      await new Promise((resolve) => server.close(resolve));
    }
  });
}
