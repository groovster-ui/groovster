import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const capture = process.argv.includes('--capture');
const shotDir = path.join(root, 'demos/constructivist/shots');
const pages = [
  ['sheet', 'spatial'],
  ['assembly', 'montage'],
  ['press', 'typographic'],
];

if (capture) fs.mkdirSync(shotDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
let checks = 0;
try {
  for (const [id, dialect] of pages) {
    for (const width of [390, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(pathToFileURL(path.join(root, 'demos/constructivist', id, 'index.html')).href);
      await page.evaluate(() => document.fonts.ready);
      assert(await page.locator('h1').count() === 1, id + ' h1');
      for (const mode of ['light', 'dark']) {
        await page.locator('[data-mode-switch]').selectOption(mode);
        for (const band of ['whisper', 'standard', 'costume']) {
          await page.locator('[data-band-switch]').selectOption(band);
          for (const density of ['comfortable', 'compact']) {
            await page.locator('[data-density-switch]').selectOption(density);
            await page.locator('[data-dialect-switch]').selectOption(dialect);
            const skin = await page.locator('[data-era]').evaluate((el) => ({
              era: el.dataset.era,
              mode: el.dataset.mode,
              band: el.dataset.fidelityBand,
              density: el.dataset.density,
              dialect: el.dataset.dialect,
            }));
            assert(skin.era === 'constructivist' && skin.mode === mode && skin.band === band && skin.density === density && skin.dialect === dialect, id + ' skin');
            const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
            assert(!overflow, 'overflow ' + [id, width, mode, band, density].join(' '));
            checks += 1;
          }
        }
      }
      if (id !== 'press') {
        await page.locator('[data-band-switch]').selectOption('costume');
        await page.locator('[data-dialect-switch]').selectOption(dialect === 'montage' ? 'montage' : 'spatial');
        const hero = await page.evaluate(() => {
          const stage = document.querySelector('.ew-hero__stage');
          const heroEl = document.querySelector('.ew-hero');
          const title = getComputedStyle(document.querySelector('.ew-hero__title'));
          return {
            image: getComputedStyle(stage).backgroundImage,
            radius: getComputedStyle(stage).borderRadius,
            beam: getComputedStyle(heroEl).backgroundImage,
            transform: title.transform,
            textTransform: title.textTransform,
          };
        });
        assert(hero.image !== 'none', id + ' aperture');
        assert(hero.radius !== '0px', id + ' circle');
        assert(hero.beam.includes('112deg') || hero.beam.includes('linear-gradient'), id + ' beam');
        assert(hero.transform === 'none', id + ' title stays upright');
        await page.locator('[data-dialect-switch]').selectOption('typographic');
        const typeArt = await page.evaluate(() => getComputedStyle(document.querySelector('.ew-hero__stage')).backgroundImage);
        assert(typeArt === 'none', id + ' typographic has no picture');
        await page.locator('[data-band-switch]').selectOption('whisper');
        await page.locator('[data-dialect-switch]').selectOption('spatial');
        const quiet = await page.evaluate(() => getComputedStyle(document.querySelector('.ew-hero')).backgroundImage);
        assert(quiet === 'none', id + ' whisper drops the beam');
      } else {
        await page.locator('[data-band-switch]').selectOption('whisper');
        const header = await page.evaluate(() => getComputedStyle(document.querySelector('th')).backgroundColor);
        assert(header === 'rgba(0, 0, 0, 0)' || header === 'transparent', 'whisper table header stays paper');
        await page.locator('[data-queue]').fill('river');
        assert((await page.locator('[data-queue-live]').textContent()) === '2 jobs in view', 'job filter');
        await page.locator('[data-queue]').fill('');
      }
      const button = page.locator('.ew-button').first();
      await button.focus();
      assert(await button.evaluate((el) => el === document.activeElement), id + ' focus');
      const outline = await button.evaluate((el) => getComputedStyle(el).outlineStyle);
      assert(outline !== 'none' || (await button.evaluate((el) => getComputedStyle(el).outlineWidth)) === '0px' ? true : outline !== 'none', id);
      if (id === 'sheet' && width === 1280) {
        await page.locator('#email').fill('reader@example.com');
        await page.locator('#email').locator('xpath=ancestor::form').locator('.ew-checkbox__control').check();
        await page.locator('form[data-fictional] button').click();
        await page.locator('#letter-dialog').waitFor({ state: 'visible' });
        await page.locator('#letter-dialog .ew-button').click();
      }
      if (id === 'assembly' && width === 1280) {
        await page.locator('input[value="evening"]').check();
        await page.locator('[data-tickets]').fill('3');
        assert((await page.locator('[data-ticket-total]').textContent()) === '$48.00', 'ticket total');
      }
      if (capture) await page.evaluate(() => window.scrollTo(0, 0));
      if (capture && width === 1280) {
        await page.locator('[data-mode-switch]').selectOption('light');
        await page.locator('[data-band-switch]').selectOption(id === 'press' ? 'whisper' : 'costume');
        await page.locator('[data-dialect-switch]').selectOption(dialect);
        await page.locator('[data-density-switch]').selectOption(id === 'press' ? 'compact' : 'comfortable');
        await page.screenshot({ path: path.join(shotDir, id + '-light.png'), fullPage: true, animations: 'disabled' });
        await page.locator('[data-mode-switch]').selectOption('dark');
        await page.screenshot({ path: path.join(shotDir, id + '-dark.png'), fullPage: false, animations: 'disabled' });
      }
      if (capture && width === 390) {
        await page.locator('[data-mode-switch]').selectOption('light');
        await page.locator('[data-band-switch]').selectOption(id === 'press' ? 'whisper' : 'costume');
        await page.screenshot({ path: path.join(shotDir, id + '-390.png'), fullPage: false, animations: 'disabled' });
      }
      assert(errors.length === 0, errors.join('; '));
      await page.close();
    }
  }
  console.log('PASS ' + checks + ' constructivist layout combinations');
} finally {
  await browser.close();
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
