import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const require = createRequire(path.join(path.dirname(fileURLToPath(import.meta.url)), '../tools/a11y/package.json'));
const { AxeBuilder } = require('@axe-core/playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sites = ['bramble-press', 'cloth-hall', 'bindery'];
const widths = [375, 1280];
const modes = ['light', 'dark'];
const bands = ['whisper', 'standard', 'costume'];
const dialects = ['', 'willow', 'book'];
const densities = ['', 'compact'];

const browser = await chromium.launch({ headless: true });
let checks = 0;
try {
  for (const site of sites) {
    for (const width of widths) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(pathToFileURL(path.join(root, 'demos/reference', site, 'index.html')).href);
      await page.evaluate(() => document.fonts.ready);
      for (const dialect of dialects) {
        for (const mode of modes) {
          for (const band of bands) {
            for (const density of densities) {
              await page.locator('[data-dialect-switch]').selectOption(dialect);
              await page.locator('[data-mode-switch]').selectOption(mode);
              await page.locator('[data-band-switch]').selectOption(band);
              await page.locator('[data-density-switch]').selectOption(density);
              const data = await page.locator('[data-era]').evaluate((el) => ({
                era: el.dataset.era,
                dialect: el.dataset.dialect || '',
                mode: el.dataset.mode,
                band: el.dataset.fidelityBand,
                density: el.dataset.density || '',
              }));
              if (data.era !== 'arts-and-crafts' || data.dialect !== dialect || data.mode !== mode || data.band !== band || data.density !== density) {
                throw new Error('skin switch failed ' + site + ' ' + JSON.stringify(data));
              }
              const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
              if (overflow) throw new Error('horizontal overflow ' + [site, width, mode, dialect || 'weave', band, density || 'comfortable'].join(' '));
              checks += 1;
            }
          }
        }
      }
      if (width === 375) {
        if (site === 'bramble-press') {
          await page.locator('#email').fill('tester@example.com');
          await page.locator('[data-newsletter] button').click();
          if (!/fictional signup/i.test(await page.locator('[data-live]').textContent())) throw new Error('newsletter missing confirmation');
        } else if (site === 'cloth-hall') {
          await page.locator('#kind').selectOption('paper');
          if (await page.locator('[data-product]:not([hidden])').count() !== 1) throw new Error('kind filter failed');
          await page.locator('#kind').selectOption('all');
          await page.locator('#stock').check();
          if (await page.locator('[data-product]:not([hidden])').count() !== 2) throw new Error('stock filter failed');
          await page.locator('#stock').uncheck();
          await page.locator('[data-add]').first().click();
          await page.locator('[data-open-cart]').click();
          if (await page.locator('#cart-dialog [data-cart-total]').textContent() !== '$36.00') throw new Error('basket total incorrect');
          await page.locator('[data-checkout]').click();
          if (await page.locator('[data-cart-count]').first().textContent() !== '0') throw new Error('basket reset failed');
        } else {
          await page.locator('[data-order-filter]').fill('ledger');
          if (await page.locator('[data-order]:not([hidden])').count() !== 1) throw new Error('job filter failed');
          await page.locator('[data-order-filter]').fill('');
          await page.locator('[data-advance]').first().click();
          if ((await page.locator('[data-status]').first().textContent()) !== 'Bound') throw new Error('job did not advance');
        }
      }
      if (width === 1280) {
        await page.locator('[data-dialect-switch]').selectOption('');
        await page.locator('[data-mode-switch]').selectOption('light');
        await page.locator('[data-band-switch]').selectOption('costume');
        await page.locator('[data-density-switch]').selectOption('');
        await page.evaluate(() => { for (const anim of document.getAnimations()) anim.finish(); });
        const violations = await new AxeBuilder({ page }).analyze();
        const serious = violations.violations.filter((item) => item.impact === 'serious' || item.impact === 'critical');
        if (serious.length) throw new Error('axe ' + site + ' ' + serious.map((item) => item.id).join(', '));
      }
      if (errors.length) throw new Error('browser errors ' + errors.join('; '));
      await context.close();
    }
  }
  console.log('PASS ' + checks + ' Arts and Crafts layout combinations; local interactions passed');
} finally {
  await browser.close();
}
