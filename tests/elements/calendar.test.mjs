import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serveFixtures } from '../helpers/fixture-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('calendar keyboard, leap days, ranges, slots, and locale labels', async () => {
  const server = await serveFixtures(root);
  const { port } = server.address();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${port}/tests/elements/fixtures/calendar.html`);
    await page.waitForFunction(() => customElements.get('ew-calendar') && document.querySelector('#cal .ew-calendar__day'));

    const localToday = await page.evaluate(() => {
      const now = new Date();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      return `${now.getFullYear()}-${month}-${day}`;
    });
    const todayCell = page.locator(`#cal .ew-calendar__day[data-date="${localToday}"]`);
    if (await todayCell.count()) {
      assert.equal(await todayCell.getAttribute('aria-current'), 'date');
      assert.match(await todayCell.getAttribute('aria-label'), /today/);
    }

    const selected = page.locator('#cal .ew-calendar__day[data-date="2026-12-06"]');
    assert.equal(await selected.getAttribute('aria-pressed'), 'true');
    assert.match(await selected.getAttribute('aria-label'), /2 events/);
    await selected.focus();
    await page.keyboard.press('ArrowRight');
    const focused = await page.evaluate(() => document.activeElement?.dataset.date);
    assert.equal(focused, '2026-12-07');
    assert.equal(await page.locator('#cal .ew-calendar__day[data-date="2026-12-07"]').getAttribute('aria-disabled'), 'true');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#cal').getAttribute('value'), '2026-12-06');

    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Home');
    const home = await page.evaluate(() => document.activeElement?.dataset.date);
    assert.equal(home, '2026-12-06');

    const leap = await page.locator('#leap .ew-calendar__day[data-date="2024-02-29"]').count();
    const common = await page.locator('#common .ew-calendar__day[data-date="2023-02-29"]').count();
    assert.equal(leap, 1);
    assert.equal(common, 0);
    assert.equal(await page.locator('#monday .ew-calendar__grid th').first().getAttribute('abbr'), 'Monday');

    const start = page.locator('#range .ew-calendar__day[data-date="2026-12-08"]');
    const end = page.locator('#range .ew-calendar__day[data-date="2026-12-10"]');
    await start.click();
    await end.click();
    assert.equal(await page.locator('#from').inputValue(), '2026-12-08');
    assert.equal(await page.locator('#to').inputValue(), '2026-12-10');
    assert.equal(await page.locator('#range .ew-calendar__day[data-date="2026-12-09"]').getAttribute('data-in-range'), 'true');

    const slot = page.locator('#time .ew-time-picker__slot').first();
    await slot.focus();
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.locator('#clock').inputValue(), '10:30');
    assert.equal(await page.locator('#time .ew-time-picker__slot').nth(1).getAttribute('aria-selected'), 'true');

    assert.equal(await page.locator('#agenda').evaluate((el) => el.classList.contains('is-empty')), true);
    assert.equal(await page.locator('#agenda .ew-agenda__empty').isVisible(), true);
    assert.match(await page.locator('#agenda .ew-agenda__title').innerText(), /décembre/i);
    assert.match(await page.locator('#fr .ew-calendar__month option[value="1"]').innerText(), /janvier/i);

    const weekDay = page.locator('#week .ew-week__day[data-date="2026-12-06"]');
    await weekDay.focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.evaluate(() => document.activeElement?.dataset.date), '2026-12-07');
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
});

test('a January ISO date stays January in a timezone behind UTC', async () => {
  const server = await serveFixtures(root);
  const { port } = server.address();
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ timezoneId: 'Pacific/Honolulu' });
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:${port}/tests/elements/fixtures/calendar.html`);
    await page.waitForSelector('#fr .ew-calendar__day[data-date="2026-01-01"]');
    const label = await page.locator('#fr .ew-calendar__day[data-date="2026-01-01"]').getAttribute('aria-label');
    assert.match(label, /1 janvier 2026|janvier/i);
    assert.doesNotMatch(label, /décembre/i);
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
});

test('date range and time picker reconnect without duplicate change events', async () => {
  const server = await serveFixtures(root);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}/tests/elements/fixtures/calendar.html`);
    await page.waitForSelector('#range .ew-calendar__day');
    await page.waitForSelector('#time .ew-time-picker__slot[role="option"]');
    const counts = await page.evaluate(() => {
      const range = document.querySelector('#range');
      const time = document.querySelector('#time');
      for (const element of [range, time]) {
        const parent = element.parentNode;
        for (let i = 0; i < 3; i++) { element.remove(); parent.append(element); }
      }
      let rangeChanges = 0;
      let timeChanges = 0;
      range.addEventListener('change', (event) => { if (event.target === range) rangeChanges++; });
      time.addEventListener('change', (event) => { if (event.target === time) timeChanges++; });
      range.querySelector('ew-calendar').dispatchEvent(new Event('change', { bubbles: true }));
      time.querySelector('.ew-time-picker__slot').click();
      return { rangeChanges, timeChanges };
    });
    assert.deepEqual(counts, { rangeChanges: 1, timeChanges: 1 });
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
});
