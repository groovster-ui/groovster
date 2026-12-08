import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const requireA11y = createRequire(path.join(root, 'tools/a11y/package.json'));
const AxeBuilder = requireA11y('@axe-core/playwright').default;

function serve() {
  const types = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.woff2': 'font/woff2',
  };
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
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

test('enterprise primitives honor keyboard and native controls', async () => {
  const server = await serve();
  const { port } = server.address();
  const browser = await chromium.launch();
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:${port}/tests/elements/fixtures/enterprise.html`);
    await page.waitForFunction(() => customElements.get('ew-tree') && customElements.get('ew-combobox'));

    await page.evaluate(() => {
      const host = document.querySelector('#org-tree');
      host.innerHTML = `
        <div class="ew-tree__item" role="treeitem" aria-expanded="false" aria-selected="false" aria-label="Acme">
          <span class="ew-tree__label" aria-hidden="true">Acme</span>
          <div class="ew-tree__group" role="group">
            <div class="ew-tree__item" role="treeitem" aria-selected="false">Studio</div>
            <div class="ew-tree__item" role="treeitem" aria-selected="false">Field</div>
          </div>
        </div>`;
    });
    await page.waitForFunction(() => {
      const item = document.querySelector('#org-tree [role="treeitem"][aria-expanded]');
      return item && item.tabIndex === 0;
    });
    await page.locator('#org-tree [role="treeitem"][aria-expanded]').focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(
      await page.locator('#org-tree [role="treeitem"][aria-expanded]').getAttribute('aria-expanded'),
      'true'
    );
    await page.keyboard.press('ArrowRight');
    const child = page.locator('#org-tree [role="treeitem"][aria-expanded] [role="treeitem"]').first();
    assert.equal(await child.evaluate((el) => document.activeElement === el), true);
    await page.keyboard.press('Enter');
    assert.equal(await child.getAttribute('aria-selected'), 'true');
    assert.equal(
      await page.locator('#org-tree [role="group"]').evaluate((el) => el.hidden),
      false
    );
    await page.evaluate(() => {
      document.querySelector('#org-tree').replaceChildren();
    });

    const combo = await page.evaluate(() => {
      const input = document.querySelector('#who');
      input.focus();
      input.value = 'ada';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      const options = [...document.querySelectorAll('.ew-combobox__option')].map((option) => ({
        text: option.textContent.trim(),
        hidden: option.hidden,
      }));
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      return { options, value: input.value, expanded: input.getAttribute('aria-expanded') };
    });
    assert.deepEqual(combo.options, [
      { text: 'Ada Lovelace', hidden: false },
      { text: 'Grace Hopper', hidden: true },
    ]);
    assert.equal(combo.value, 'Ada Lovelace');
    assert.equal(combo.expanded, 'false');

    const number = await page.evaluate(() => {
      const host = document.querySelector('ew-number-field');
      const input = host.querySelector('input');
      const down = host.querySelector('[data-step="down"]');
      const up = host.querySelector('[data-step="up"]');
      const atMin = down.disabled;
      up.click();
      up.click();
      const topped = input.value;
      const upDisabled = up.disabled;
      down.click();
      return { atMin, topped, upDisabled, value: input.value };
    });
    assert.equal(number.atMin, true);
    assert.equal(number.topped, '3');
    assert.equal(number.upDisabled, true);
    assert.equal(number.value, '2');

    const file = await page.evaluate(() => {
      const input = document.querySelector('#policy');
      const transfer = new DataTransfer();
      transfer.items.add(new File(['a,b'], 'people.csv', { type: 'text/csv' }));
      input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return document.querySelector('.ew-file-drop__files').textContent;
    });
    assert.match(file, /people\.csv/);

    const split = await page.evaluate(() => {
      const separator = document.querySelector('.ew-split__separator');
      separator.focus();
      separator.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      const host = document.querySelector('ew-split');
      return {
        now: separator.getAttribute('aria-valuenow'),
        side: host.style.getPropertyValue('--ew-split-side'),
      };
    });
    assert.equal(split.now, '34');
    assert.equal(split.side, '34%');

    const accordion = await page.evaluate(() => {
      const billing = document.querySelectorAll('.ew-accordion__trigger')[1];
      billing.click();
      return billing.parentElement.open;
    });
    assert.equal(accordion, true);

    const bar = await page.locator('#job').evaluate((el) => getComputedStyle(el).height);
    assert.equal(bar, '8px');

    for (const mode of ['light', 'dark']) {
      await page.locator('.ew-root').evaluate((el, next) => {
        el.dataset.mode = next;
      }, mode);
      const violations = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      assert.deepEqual(
        violations.violations.map((item) => item.id),
        [],
        `${mode} ${violations.violations.map((item) => item.id).join(',')}`
      );
    }
  } finally {
    await context.close();
    await browser.close();
    server.close();
  }
});

test('directory admin filters, sorts, selects, and walks a workflow', async () => {
  const server = await serve();
  const { port } = server.address();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(`http://127.0.0.1:${port}/demos/apps-dense/admin/index.html`);
    await page.waitForSelector('#user-table tbody tr');
    assert.equal(await page.locator('#user-table tbody tr').count(), 4);

    await page.locator('#people-filter').fill('ops');
    await page.waitForFunction(() => document.querySelectorAll('#user-table tbody tr').length === 2);
    await page.locator('#people-filter').fill('');

    await page.locator('#dept-tree').getByRole('treeitem', { name: 'Studio' }).click();
    await page.waitForFunction(() => document.querySelectorAll('#user-table tbody tr').length === 2);

    await page.locator('#dept-tree').getByRole('treeitem', { name: 'All' }).click();
    await page.waitForFunction(() => document.querySelectorAll('#user-table tbody tr').length === 4);
    await page.locator('th[data-sort="name"] button').click();
    assert.match(await page.locator('#user-table tbody tr').first().textContent(), /Radia/);

    await page.locator('#user-table tbody tr').first().click();
    assert.equal(await page.locator('#detail-title').textContent(), 'Radia Perlman');
    await page.locator('#role-input').fill('Editor');
    await page.locator('#role-input').press('Enter');
    await page.waitForFunction(() => document.querySelector('#status').textContent.includes('Editor'));

    await page.locator('#select-page').check();
    await page.locator('#bulk-suspend').click();
    assert.match(await page.locator('#status').textContent(), /Suspended 4/);

    await page.locator('#open-command').click();
    await page.locator('#command-input').fill('invite');
    await page.locator('#command-input').press('Enter');
    assert.equal(await page.locator('#invite-dialog').evaluate((el) => el.open), true);
    await page.locator('#invite-name').fill('Test Person');
    await page.locator('#invite-next').click();
    await page.locator('#invite-next').click();
    assert.match(await page.locator('#invite-review').textContent(), /Test Person/);
    await page.locator('#invite-dialog [method="dialog"] button').click();

    await page.locator('a[href="#settings"]').click();
    await page.locator('#settings-filter').fill('seat');
    assert.equal(await page.locator('[data-setting="access"]').evaluate((el) => el.hidden), true);
    assert.equal(await page.locator('[data-setting="billing"]').evaluate((el) => el.hidden), false);
    await page.locator('[aria-label="Increase seat cap"]').click();
    assert.equal(await page.locator('#seat-cap').inputValue(), '7');

    await page.setViewportSize({ width: 390, height: 844 });
    const narrow = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1
    );
    assert.equal(narrow, true);
  } finally {
    await browser.close();
    server.close();
  }
});
