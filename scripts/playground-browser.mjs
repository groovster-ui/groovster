import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { safePath } from '../tests/helpers/safe-path.mjs';
import { writePlayground } from './playground-catalog.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shots = path.join(root, 'playground/shots');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

async function assertFrameSize(page, selector, width, height) {
  const size = await page.locator(selector).evaluate((frame) => {
    const rect = frame.getBoundingClientRect();
    return { width: rect.width, height: rect.height, innerWidth: frame.contentWindow.innerWidth, innerHeight: frame.contentWindow.innerHeight };
  });
  assert.ok(Math.abs(size.width - width) < 2 && Math.abs(size.height - height) < 2, JSON.stringify(size));
  assert.ok(size.innerWidth <= width && size.innerWidth > width - 24, JSON.stringify(size));
  assert.ok(size.innerHeight <= height && size.innerHeight > height - 24, JSON.stringify(size));
}

const externalBase = process.env.PLAYGROUND_BASE || '';
let server;
if (!externalBase) {
  writePlayground(root, { GIT_SHA: 'abc1234def5678', GIT_BRANCH: 'playground-test', SOURCE_DATE: '2026-01-02T03:04:05Z' });
  server = createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/healthz') {
      res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-cache, must-revalidate', 'x-content-type-options': 'nosniff' });
      res.end('ok\n');
      return;
    }
    if (url.pathname === '/') {
      res.writeHead(302, { location: '/playground/', 'cache-control': 'no-cache, must-revalidate' });
      res.end();
      return;
    }
    let file = safePath(root, decodeURIComponent(url.pathname.replace(/^\//, '')));
    if (file && fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('not found'); return; }
    res.writeHead(200, {
      'content-type': types[path.extname(file)] || 'application/octet-stream',
      'cache-control': 'no-cache, must-revalidate',
      'x-content-type-options': 'nosniff',
    });
    res.end(fs.readFileSync(file));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
}
const base = externalBase || `http://127.0.0.1:${server.address().port}`;
fs.mkdirSync(shots, { recursive: true });

const browser = await chromium.launch();
const problems = [];
try {
  const catalog = await (await fetch(new URL('/playground/catalog.json', base))).json();
  const deploy = await (await fetch(new URL('/playground/deploy.json', base))).json();
  assert.equal(catalog.demos.length, deploy.demoCount);
  assert.equal(catalog.eras.length, deploy.eraCount);
  const css = await fetch(new URL('/packages/css/dist/era-widgets.css', base));
  assert.match(css.headers.get('cache-control') || '', /no-cache/);
  const html = await fetch(new URL('/playground/', base));
  assert.match(html.headers.get('cache-control') || '', /no-cache/);
  const redirect = await fetch(new URL('/', base), { redirect: 'manual' });
  assert.ok(redirect.status === 302 || redirect.status === 301);

  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(base).origin });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  await page.goto(`${base}/playground/`);
  await page.locator('#pg-grid article').first().waitFor();
  assert.match(await page.locator('#pg-meta').textContent(), new RegExp(deploy.shortSha));
  assert.equal(await page.locator('h1').textContent(), 'Playground');
  await page.getByRole('link', { name: 'Open Style Lab' }).waitFor();
  await page.screenshot({ path: path.join(shots, 'catalog-desktop.png') });

  await page.locator('#pg-q').fill('zzzz-no-such-demo');
  await page.waitForFunction(() => document.querySelector('#pg-empty') && !document.querySelector('#pg-empty').hidden);
  await page.locator('#pg-q').fill('Style Lab');
  await page.waitForFunction(() => [...document.querySelectorAll('#pg-grid article')].some((card) => card.dataset.demoId === 'demos/showcase/style-lab.html'));
  await page.locator('#pg-q').fill('');
  await page.locator('#pg-category').selectOption('showcases');
  await page.waitForFunction(() => [...document.querySelectorAll('#pg-grid article')].every((card) => card.dataset.demoId.startsWith('demos/showcase/')));
  await page.locator('#pg-category').selectOption('all');
  await page.locator('#pg-era').selectOption('bauhaus');
  const bauhausIds = await page.locator('#pg-grid article').evaluateAll((nodes) => nodes.map((node) => node.dataset.demoId));
  assert.equal(bauhausIds.includes('demos/nouveau-sites/salon/index.html'), false);
  assert.ok(bauhausIds.some((id) => id.includes('bauhaus')));
  await page.locator('#pg-era').selectOption('all');

  for (const [name, width, height] of [['tablet', 768, 1024], ['mobile', 390, 844]]) {
    await page.setViewportSize({ width, height });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(overflow <= 1, `${name} catalog overflow ${overflow}`);
    await page.screenshot({ path: path.join(shots, `catalog-${name}.png`) });
  }
  await page.setViewportSize({ width: 1280, height: 800 });

  const compare = `${base}/playground/compare.html?demo=demos/apps/mail/index.html&demoB=demos/apps/mail/index.html&layout=split&link=0&era=nordic&eraB=deco&mode=light&modeB=dark&band=whisper&bandB=costume&density=compact&densityB=comfortable&viewport=mobile`;
  await page.goto(compare);
  await page.frameLocator('#pg-left').locator('[data-groovster-root]').waitFor();
  await page.frameLocator('#pg-right').locator('[data-groovster-root]').waitFor();
  assert.equal(await page.frameLocator('#pg-left').locator('[data-groovster-root]').getAttribute('data-era'), 'nordic');
  assert.equal(await page.frameLocator('#pg-left').locator('[data-groovster-root]').getAttribute('data-density'), 'compact');
  assert.equal(await page.frameLocator('#pg-left').locator('[data-groovster-root]').getAttribute('data-fidelity-band'), 'whisper');
  assert.equal(await page.frameLocator('#pg-right').locator('[data-groovster-root]').getAttribute('data-era'), 'deco');
  assert.equal(await page.frameLocator('#pg-right').locator('[data-groovster-root]').getAttribute('data-mode'), 'dark');
  await assertFrameSize(page, '#pg-left', 390, 844);
  await page.reload();
  await page.frameLocator('#pg-left').locator('[data-era="nordic"]').waitFor();
  await page.locator('#pg-era').selectOption('swiss');
  await page.frameLocator('#pg-left').locator('[data-era="swiss"]').waitFor();
  await page.locator('#pg-viewport').selectOption('custom');
  await page.locator('#pg-width').fill('640');
  await page.locator('#pg-height').fill('480');
  await page.waitForFunction(() => {
    const frame = document.querySelector('#pg-left');
    return frame.getBoundingClientRect().width === 640 && frame.getBoundingClientRect().height === 480;
  });
  await assertFrameSize(page, '#pg-left', 640, 480);

  await page.locator('#pg-demo-b').selectOption('demos/apps/folio/index.html');
  await page.locator('#pg-link').check();
  await page.frameLocator('#pg-right').locator('[data-era="swiss"]').waitFor();
  assert.match(await page.locator('#pg-right').getAttribute('src'), /folio/);
  await page.screenshot({ path: path.join(shots, 'compare-split.png') });

  await page.goto(`${base}/playground/compare.html?demo=demos/reference/groovy-home/index.html&era=nordic&mode=dark&band=whisper&viewport=desktop`);
  await page.frameLocator('#pg-left').locator('[data-era="groovy"]').waitFor();
  assert.equal(await page.locator('#pg-era').isDisabled(), true);
  assert.match(await page.locator('#pg-note').textContent(), /Authored for/);
  assert.equal((await page.locator('#pg-left').getAttribute('src')).includes('era='), false);
  assert.match(await page.locator('#pg-left').getAttribute('src'), /mode=dark/);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/playground/compare.html?demo=demos/apps/mail/index.html&viewport=mobile&era=neutral&mode=light&band=whisper`);
  await page.frameLocator('#pg-left').locator('[data-groovster-root]').waitFor();
  const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(mobileOverflow <= 1, `compare mobile overflow ${mobileOverflow}`);
  await page.screenshot({ path: path.join(shots, 'compare-mobile.png') });
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.goto(`${base}/playground/frame.html?demo=demos/reference/groovy-home/index.html&mode=dark&band=costume`);
  await page.frameLocator('#pg-frame').locator('[data-era="groovy"]').waitFor();
  assert.match(await page.locator('#pg-frame').getAttribute('src'), /mode=dark/);
  assert.match(await page.locator('#pg-exit').getAttribute('href'), /compare\.html/);
  await page.screenshot({ path: path.join(shots, 'frame-groovy-home.png') });
  assert.ok(catalog.components?.length >= 40);
  const bands = [...new Set(catalog.eras.flatMap((era) => (era.bands || []).map((band) => band.id)))];
  const dialectEra = catalog.eras.find((era) => era.dialects.length >= 2);
  await page.goto(`${base}/playground/workbench.html`);
  await page.frameLocator('#pg-strip iframe').first().locator('#pg-specimen').waitFor();
  const opening = await page.locator('#pg-strip iframe').count();
  assert.equal(opening, Math.min(3, catalog.eras.length));
  assert.ok(opening < catalog.eras.length);
  assert.match(await page.locator('#pg-count').textContent(), /Comparing 3 of/);
  const openingEras = await page.locator('#pg-strip iframe').evaluateAll((frames) => frames.map((frame) => frame.contentDocument?.querySelector('#pg-specimen')?.dataset.era));
  assert.deepEqual(openingEras, catalog.eras.slice(0, 3).map((era) => era.id));
  await page.screenshot({ path: path.join(shots, 'workbench-eras.png') });

  await page.locator('#pg-component').selectOption('button');
  await page.locator('#pg-state').selectOption('disabled');
  await page.frameLocator('#pg-strip iframe').first().locator('button:disabled').waitFor();
  assert.match(await page.locator('#pg-source').textContent(), /class="ew-button"/);
  assert.match(await page.locator('#pg-spec').textContent(), /Button/);
  await page.locator('#pg-variant').selectOption('ghost');
  await page.frameLocator('#pg-strip iframe').first().locator('.ew-button[data-variant="ghost"]:disabled').waitFor();
  await page.locator('#pg-copy').click();
  await page.waitForFunction(() => document.querySelector('#pg-copy-status').textContent.includes('Copied'));
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /class="ew-button"/);
  const shared = page.url();
  await page.reload();
  assert.equal(page.url(), shared);
  await page.frameLocator('#pg-strip iframe').first().locator('.ew-button[data-variant="ghost"]:disabled').waitFor();

  await page.locator('#pg-axis-mode').check();
  await page.waitForFunction(() => document.querySelectorAll('#pg-strip iframe').length === 2);
  const modes = await page.locator('#pg-strip iframe').evaluateAll((frames) => frames.map((frame) => new URL(frame.src, location.href).searchParams.get('mode')));
  assert.deepEqual(modes, ['light', 'dark']);
  await page.locator('#pg-axis-density').check();
  await page.waitForFunction(() => document.querySelectorAll('#pg-strip iframe').length === 2);
  const densities = await page.locator('#pg-strip iframe').evaluateAll((frames) => frames.map((frame) => new URL(frame.src, location.href).searchParams.get('density')));
  assert.deepEqual(densities, ['comfortable', 'compact']);
  await page.locator('#pg-axis-band').check();
  await page.waitForFunction((count) => document.querySelectorAll('#pg-strip iframe').length === count, bands.length);

  await page.goto(`${base}/playground/workbench.html?subject=component&component=button&axis=dialect&era=${encodeURIComponent(dialectEra.id)}`);
  await page.waitForFunction((count) => document.querySelectorAll('#pg-strip iframe').length === count, dialectEra.dialects.length + 1);
  await page.reload();
  await page.waitForFunction((count) => document.querySelectorAll('#pg-strip iframe').length === count, dialectEra.dialects.length + 1);
  assert.match(page.url(), /axis=dialect/);

  await page.goto(`${base}/playground/workbench.html?subject=component&component=button&axis=era&mode=dark`);
  await page.locator('[data-lock="mode"]').click();
  assert.equal(await page.locator('#pg-mode-look').isDisabled(), true);
  assert.match(page.url(), /lock=mode/);
  await page.locator('#pg-axis-band').check();
  await page.waitForFunction((count) => document.querySelectorAll('#pg-strip iframe').length === count, bands.length);
  const lockedModes = await page.locator('#pg-strip iframe').evaluateAll((frames) => frames.map((frame) => new URL(frame.src, location.href).searchParams.get('mode')));
  assert.ok(lockedModes.every((mode) => mode === 'dark'));
  await page.reload();
  await page.waitForFunction(() => document.querySelector('#pg-mode-look')?.disabled === true);
  assert.equal(await page.locator('#pg-mode-look').isDisabled(), true);
  await page.locator('#pg-mode-look').evaluate((el) => {
    el.disabled = false;
    el.value = 'light';
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  const stillLocked = await page.locator('#pg-strip iframe').evaluateAll((frames) => frames.map((frame) => new URL(frame.src, location.href).searchParams.get('mode')));
  assert.ok(stillLocked.every((mode) => mode === 'dark'));

  await page.locator('#pg-axis-viewport').check();
  await page.frameLocator('#pg-strip iframe').nth(0).locator('#pg-specimen').waitFor();
  await page.frameLocator('#pg-strip iframe').nth(1).locator('#pg-specimen').waitFor();
  await page.frameLocator('#pg-strip iframe').nth(2).locator('#pg-specimen').waitFor();
  await assertFrameSize(page, '#pg-strip .pg-pane:nth-child(1) iframe', 390, 844);
  await assertFrameSize(page, '#pg-strip .pg-pane:nth-child(2) iframe', 768, 1024);
  await assertFrameSize(page, '#pg-strip .pg-pane:nth-child(3) iframe', 1280, 800);

  await page.locator('#pg-axis-era').check();
  await page.locator('#pg-pick-all').click();
  await page.waitForFunction((count) => document.querySelectorAll('#pg-strip iframe').length === count, catalog.eras.length);
  const every = await page.evaluate(() => ({
    page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    strip: document.querySelector('#pg-strip').scrollWidth - document.querySelector('#pg-strip').clientWidth,
  }));
  assert.ok(every.page <= 1, `workbench every-era overflow ${every.page}`);
  assert.ok(every.strip > 1, 'every era stays in a sideways row');

  const siteEras = catalog.eras.slice(0, 3).map((era) => era.id);
  await page.goto(`${base}/playground/workbench.html?subject=site&demo=${encodeURIComponent('demos/apps/mail/index.html')}&axis=era&pick=${siteEras.join(',')}`);
  for (const [index, era] of siteEras.entries()) {
    await page.frameLocator('#pg-strip iframe').nth(index).locator(`[data-era="${era}"]`).waitFor();
  }
  const siteUrl = page.url();
  await page.reload();
  assert.equal(page.url(), siteUrl);

  await page.goto(`${base}/playground/workbench.html?subject=site&demo=${encodeURIComponent('demos/apps-dense/mail/index.html')}&axis=mode&review=diff`);
  await page.locator('#pg-review canvas').waitFor();
  assert.match(await page.locator('#pg-review-note').textContent(), /% of pixels differ/);
  await page.locator('input[name="review"][value="overlay"]').check();
  await page.locator('.pg-overlay-top').waitFor();
  await page.locator('#pg-reveal').evaluate((el) => {
    el.value = '80';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  assert.equal(await page.locator('.pg-overlay').evaluate((el) => getComputedStyle(el).getPropertyValue('--pg-reveal').trim()), '20%');
  await page.locator('input[name="review"][value="pair"]').check();
  await page.locator('.pg-review-pair img').nth(1).waitFor();
  await page.screenshot({ path: path.join(shots, 'workbench-review.png') });
  await page.locator('input[name="review"][value="live"]').check();
  await page.locator('#pg-live iframe').nth(1).waitFor();

  const full = await page.locator('#pg-strip [data-fullscreen]').first().getAttribute('href');
  await page.goto(new URL(full, page.url()).href);
  await page.frameLocator('#pg-frame').locator('[data-groovster-root]').waitFor();
  assert.match(await page.locator('#pg-exit').getAttribute('href'), /workbench\.html/);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${base}/playground/workbench.html?subject=component&component=button&axis=era`);
  await page.frameLocator('#pg-strip iframe').first().locator('#pg-specimen').waitFor();
  const workbenchOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(workbenchOverflow <= 1, `workbench mobile overflow ${workbenchOverflow}`);
  await page.screenshot({ path: path.join(shots, 'workbench-mobile.png') });
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.goto(`${base}/demos/showcase/style-lab.html`);
  await page.locator('#stage[data-ready="true"]').waitFor();
  await page.screenshot({ path: path.join(shots, 'style-lab.png') });

  await page.goto(`${base}/demos/apps-dense/home/index.html?embed=1&era=nordic&mode=dark&band=costume&density=comfortable`);
  await page.locator('[data-era="nordic"]').waitFor();
  assert.equal(await page.locator('.dense-switch').count(), 0);
  await page.goto(`${base}/demos/apps-dense/home/index.html`);
  await page.locator('.dense-switch').waitFor();
  assert.equal(await page.locator('[data-groovster-root]').getAttribute('data-era'), 'bauhaus');
  await context.close();

  const sweep = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const probe = await sweep.newPage();
  probe.setDefaultTimeout(20000);
  const bucket = [];
  probe.on('pageerror', (error) => bucket.push(`pageerror ${error.message}`));
  probe.on('console', (message) => { if (message.type() === 'error') bucket.push(`console ${message.text()}`); });
  probe.on('response', (response) => {
    const url = response.url();
    if (response.status() < 400 || !url.startsWith(base) || url.endsWith('/favicon.ico')) return;
    bucket.push(`${response.status()} ${url}`);
  });
  for (const demo of catalog.demos) {
    bucket.length = 0;
    const response = await probe.goto(`${base}${demo.path}`, { waitUntil: 'load' });
    if (response?.status() !== 200) bucket.push(`status ${response?.status()}`);
    if (demo.id === 'demos/showcase/style-lab.html') await probe.locator('#stage[data-ready="true"]').waitFor();
    if (bucket.length) problems.push({ id: demo.id, errors: bucket.slice(0, 8) });
  }
  await sweep.close();
  if (problems.length) {
    console.error(JSON.stringify(problems, null, 2));
    assert.equal(problems.length, 0);
  }
  console.log(`playground browser ok ${catalog.demos.length} demos`);
} finally {
  await browser.close();
  if (server) await new Promise((resolve) => server.close(resolve));
}
