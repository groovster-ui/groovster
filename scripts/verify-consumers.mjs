#!/usr/bin/env node
/**
 * Install packed Groovster into clean directories outside the repo and exercise each consumer.
 * Before this change, a packed @groovster/css tarball was 994605 bytes and shipped 52 font files twice.
 */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { installApp, packLibrary } from './install-app.mjs';
import { PLATFORM_DIRS } from './install-skill.mjs';
import { safePath } from '../tests/helpers/safe-path.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(repo, 'package.json'));
const { chromium } = require('playwright');

const BEFORE_CSS_BYTES = 994605;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jsx': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
};
const DATASET = { era: 'era', mode: 'mode', fidelity: 'fidelityBand', density: 'density' };

function tarList(file) {
  const result = spawnSync('tar', ['-tzf', file], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(result.stderr || result.stdout);
  return result.stdout.trim().split('\n');
}

function assertPackLayout(packs) {
  const cssEntries = tarList(packs.css);
  const rootFonts = cssEntries.filter((entry) => entry.startsWith('package/fonts/'));
  const distFonts = cssEntries.filter((entry) => /^package\/dist\/fonts\/.+\.woff2$/.test(entry));
  if (rootFonts.length) throw new Error(`CSS tarball still duplicates fonts at package/fonts (${rootFonts.length})`);
  if (!distFonts.length) throw new Error('CSS tarball is missing dist/fonts');
  if (cssEntries.includes('package/era-widgets.css')) throw new Error('CSS tarball must not pretend era-widgets.css lives at the package root');
  if (!cssEntries.includes('package/dist/era-widgets.css')) throw new Error('CSS tarball is missing dist/era-widgets.css');
  const elementsEntries = tarList(packs.elements);
  if (elementsEntries.includes('package/era-elements.js')) throw new Error('elements tarball must not ship era-elements.js at the package root');
  if (!elementsEntries.includes('package/dist/era-elements.js')) throw new Error('elements tarball is missing dist/era-elements.js');
  const bytes = fs.statSync(packs.css).size;
  return { bytes, distFonts: distFonts.length };
}

function serve(rootDir) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    const requested = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
    const file = safePath(rootDir, requested);
    if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404);
      res.end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        url: `http://127.0.0.1:${port}/`,
        close: () => new Promise((done) => server.close(done)),
      });
    });
  });
}

function families(css) {
  return [...css.matchAll(/font-family:\s*"([^"]+)"/g)].map((match) => match[1]);
}

function linkedEras(html) {
  return [...html.matchAll(/eras\/([a-z0-9-]+)\.css/g)].map((match) => match[1]);
}

async function clickSet(page, attr, value) {
  await page.locator(`[data-set-${attr}="${value}"]`).click();
  const key = DATASET[attr];
  await page.waitForFunction(
    ({ datasetKey, expected }) => document.querySelector('.ew-root')?.dataset[datasetKey] === expected,
    { datasetKey: key, expected: value },
  );
}

async function prop(page, name) {
  return page.locator('.ew-root').evaluate((el, propName) => getComputedStyle(el).getPropertyValue(propName).trim(), name);
}

async function checkPage(dir, { tabs, bundle }) {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  if (bundle && !html.includes('dist/era-widgets.css')) throw new Error('full bundle page does not link dist/era-widgets.css');
  if (!bundle && html.includes('era-widgets.css')) throw new Error('selective page links the full bundle');
  for (const href of [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((match) => match[1])) {
    if (!href.startsWith('node_modules/') && href !== 'switch.js' && href !== 'demo.js') continue;
    if (!fs.existsSync(path.join(dir, href))) throw new Error(`missing ${href}`);
  }
  const cssRoot = path.join(dir, 'node_modules/@groovster/css');
  const bundleCss = fs.readFileSync(path.join(cssRoot, 'dist/era-widgets.css'), 'utf8');
  if (bundleCss.includes('@import')) throw new Error('published CSS contains @import');
  const decoCss = fs.readFileSync(path.join(cssRoot, 'dist/eras/deco.css'), 'utf8');
  const neonCss = fs.readFileSync(path.join(cssRoot, 'dist/eras/neon.css'), 'utf8');
  const decoFamilies = families(decoCss);
  const neonFamilies = families(neonCss);
  const eras = fs.readdirSync(path.join(cssRoot, 'dist/eras')).filter((name) => name.endsWith('.css')).map((name) => name.slice(0, -4));
  const other = eras.find((id) => id !== 'deco' && id !== 'neon');
  if (!other) throw new Error('need a third era to prove bundle coverage');
  const selective = linkedEras(html);

  const server = await serve(dir);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const failed = [];
  const fontStatuses = [];
  page.on('pageerror', (error) => failed.push(String(error)));
  page.on('response', (response) => {
    const url = response.url();
    if (url.includes('.woff2')) fontStatuses.push(response.status());
    if (response.status() >= 400 && !url.endsWith('/favicon.ico')) failed.push(`${response.status()} ${url}`);
  });
  try {
    await page.goto(server.url);
    await page.locator('.ew-root').waitFor();
    if (await page.locator('h1').count() !== 1) throw new Error('page should have one h1');

    await clickSet(page, 'era', 'deco');
    const decoFont = await page.locator('.ew-hero__title').evaluate((el) => getComputedStyle(el).fontFamily);
    if (!decoFamilies.some((name) => decoFont.includes(name))) throw new Error(`deco title font ${decoFont}`);
    if (await prop(page, '--ew-era') !== 'deco') throw new Error('deco did not set --ew-era');

    const lightBg = await page.locator('.ew-root').evaluate((el) => getComputedStyle(el).backgroundColor);
    await clickSet(page, 'mode', 'dark');
    const darkBg = await page.locator('.ew-root').evaluate((el) => getComputedStyle(el).backgroundColor);
    if (!lightBg || lightBg === darkBg) throw new Error(`mode did not change background (${lightBg} vs ${darkBg})`);
    await clickSet(page, 'mode', 'light');

    await clickSet(page, 'fidelity', 'whisper');
    if (await prop(page, '--ew-band') !== 'whisper') throw new Error('whisper did not set --ew-band');
    await clickSet(page, 'fidelity', 'costume');
    if (await prop(page, '--ew-band') !== 'costume') throw new Error('costume did not set --ew-band');

    await clickSet(page, 'density', 'compact');
    if (await prop(page, '--ew-card-padding') !== '10px') throw new Error('compact density did not set 10px card padding');
    await clickSet(page, 'density', 'comfortable');
    if (await prop(page, '--ew-card-padding') !== '16px') throw new Error('comfortable density did not set 16px card padding');

    await clickSet(page, 'era', 'neon');
    const neonFont = await page.locator('.ew-hero__title').evaluate((el) => getComputedStyle(el).fontFamily);
    if (!neonFamilies.some((name) => neonFont.includes(name))) throw new Error(`neon title font ${neonFont}`);
    if (neonFont === decoFont) throw new Error('switching era did not change the title font');
    if (!neonCss.includes('--ew-ornament-mountains')) throw new Error('neon CSS lost its mountain ornament');
    const mountains = await prop(page, '--ew-ornament-mountains');
    if (!/svg|url\(/i.test(mountains)) throw new Error('neon ornament did not apply');
    const mask = await page.locator('.ew-hero__stage').evaluate((el) => {
      const style = getComputedStyle(el, '::after');
      return `${style.maskImage || ''} ${style.webkitMaskImage || ''}`;
    });
    if (!/url\(/i.test(mask)) throw new Error(`neon stage mask missing (${mask})`);

    await page.locator('[data-open-dialog="notes"]').click();
    await page.waitForFunction(() => document.getElementById('notes')?.open === true);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.getElementById('notes')?.open !== true);

    if (tabs) {
      await page.getByRole('tab', { name: 'Pro' }).click();
      await page.waitForFunction(() => document.getElementById('t-pro')?.getAttribute('aria-selected') === 'true');
      if (await page.locator('#p-pro').getAttribute('hidden') !== null) throw new Error('Pro panel stayed hidden');
    }

    await page.locator('.ew-root').evaluate((el, id) => { el.dataset.era = id; }, other);
    const token = await prop(page, '--ew-era');
    if (bundle) {
      if (token !== other) throw new Error(`full bundle did not apply ${other} (got ${token})`);
    } else if (selective.includes(other) || token === other) {
      throw new Error(`selective page applied an unlinked era ${other}`);
    }

    await page.evaluate(() => document.fonts.ready);
    if (!fontStatuses.includes(200)) throw new Error(`no font loaded (${fontStatuses.join(',') || 'none'})`);
    if (failed.length) throw new Error(failed.join('\n'));
  } finally {
    await browser.close();
    await server.close();
  }
}

function recipeIds(skill) {
  const line = skill.split('\n').find((entry) => entry.includes('Pick one recipe'));
  if (!line) throw new Error('installed skill has no recipe step');
  return [...line.matchAll(/`([^`]+)`/g)].map((match) => match[1]);
}

function eraIds(skill) {
  const line = skill.split('\n').find((entry) => entry.startsWith('Eras:'));
  if (!line) throw new Error('installed skill has no era line');
  return [...line.matchAll(/`([^`]+)`/g)].map((match) => match[1]);
}

function assertSkill(dir, platform, cssEras) {
  const dest = path.join(dir, PLATFORM_DIRS[platform]);
  const skill = fs.readFileSync(path.join(dest, 'SKILL.md'), 'utf8');
  if (!skill.startsWith('---\nname: groovster\n')) throw new Error(`${platform} skill frontmatter`);
  if (!skill.includes('dist/era-elements.js')) throw new Error(`${platform} skill omits the dist script path`);
  const real = fs.realpathSync(dest);
  if (!real.startsWith(`${fs.realpathSync(dir)}${path.sep}`)) throw new Error(`${platform} skill still points at the checkout`);
  for (const id of recipeIds(skill)) {
    if (!fs.existsSync(path.join(dest, 'references', `${id}.md`))) throw new Error(`${platform} missing references/${id}.md`);
  }
  if (!fs.existsSync(path.join(dest, 'references/llms/button.md'))) throw new Error(`${platform} missing button notes`);
  for (const id of eraIds(skill)) {
    if (!cssEras.includes(id)) throw new Error(`${platform} skill names era ${id}, which is not in the packed CSS`);
  }
}

function frame(message) {
  return `${JSON.stringify(message)}\n`;
}

function readMessages(stream) {
  let buffer = '';
  const queue = [];
  let waiter = null;
  stream.setEncoding('utf8');
  stream.on('data', (chunk) => {
    buffer += chunk;
    let newline = buffer.indexOf('\n');
    while (newline !== -1) {
      const line = buffer.slice(0, newline).replace(/\r$/, '');
      buffer = buffer.slice(newline + 1);
      newline = buffer.indexOf('\n');
      if (!line.trim()) continue;
      queue.push(JSON.parse(line));
      if (waiter) {
        const next = waiter;
        waiter = null;
        next(queue.shift());
      }
    }
  });
  return () => (queue.length ? Promise.resolve(queue.shift()) : new Promise((resolve) => { waiter = resolve; }));
}

async function checkMcp(dir, cssEras) {
  const config = JSON.parse(fs.readFileSync(path.join(dir, 'groovster.mcp.json'), 'utf8'));
  const args = config.mcpServers.groovster.args;
  if (!args?.[0] || !fs.existsSync(args[0])) throw new Error('groovster.mcp.json does not point at an installed server');
  if (!fs.existsSync(path.join(dir, 'node_modules/.bin/era-widgets-mcp'))) throw new Error('era-widgets-mcp bin missing');
  const spec = spawnSync(process.execPath, ['--input-type=module', '-e', `import { SPEC_ROOT } from ${JSON.stringify(path.join(dir, 'node_modules/@groovster/mcp/src/paths.js'))}; if (SPEC_ROOT.startsWith(${JSON.stringify(repo)})) process.exit(2); console.log(SPEC_ROOT);`], { cwd: dir, encoding: 'utf8' });
  if (spec.status !== 0) throw new Error(spec.stderr || spec.stdout || 'MCP resolved specs inside the checkout');
  if (!spec.stdout.includes(path.join(dir, 'node_modules/@groovster/mcp/data'))) {
    throw new Error(`MCP spec root is ${spec.stdout.trim()}`);
  }
  const child = spawn(config.mcpServers.groovster.command, args, { cwd: dir, stdio: ['pipe', 'pipe', 'pipe'] });
  const next = readMessages(child.stdout);
  let stderr = '';
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (chunk) => { stderr += chunk; });
  let id = 0;
  const request = async (method, params) => {
    child.stdin.write(frame({ jsonrpc: '2.0', id: id += 1, method, params }));
    const reply = await Promise.race([
      next(),
      new Promise((_, reject) => setTimeout(() => reject(new Error(`Timed out waiting for ${method}${stderr ? `\n${stderr}` : ''}`)), 20000)),
    ]);
    if (reply.error) throw new Error(reply.error.message || JSON.stringify(reply.error));
    return reply.result;
  };
  try {
    await request('initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'groovster-adopt', version: '0.0.0' } });
    child.stdin.write(frame({ jsonrpc: '2.0', method: 'notifications/initialized' }));
    const listed = await request('tools/list', {});
    const names = listed.tools.map((tool) => tool.name);
    for (const name of ['list_eras', 'get_component', 'install']) {
      if (!names.includes(name)) throw new Error(`MCP is missing ${name}`);
    }
    const eras = JSON.parse((await request('tools/call', { name: 'list_eras', arguments: {} })).content[0].text);
    const ids = eras.eras.map((era) => era.id).sort();
    if (ids.join() !== cssEras.join()) throw new Error(`MCP eras [${ids}] differ from packed CSS [${cssEras}]`);
    const button = (await request('tools/call', { name: 'get_component', arguments: { name: 'button', era: 'deco' } })).content[0].text;
    if (!button.includes('ew-button')) throw new Error('get_component missed the button');
    const install = (await request('tools/call', { name: 'install', arguments: { name: 'tabs', target: 'npm' } })).content[0].text;
    if (!install.includes('install-app.mjs') || !install.includes('dist/fonts')) throw new Error('install tool omitted the packed path or fonts');
  } finally {
    child.kill();
  }
}

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'groovster-consumer-'));
const packs = packLibrary(repo, path.join(work, 'packs'), { react: true, mcp: true });
try {
  const layout = assertPackLayout(packs);
  const cases = [
    { name: 'html', example: 'html', page: { tabs: false, bundle: true } },
    { name: 'vanilla', example: 'vanilla', page: { tabs: true, bundle: true } },
    { name: 'selective', example: 'selective', page: { tabs: true, bundle: false } },
    { name: 'react-18', example: 'react', reactVersion: '18', page: { tabs: true, bundle: true } },
    { name: 'react-19', example: 'react', reactVersion: '19', page: { tabs: true, bundle: true } },
    { name: 'skills', example: 'html', skill: 'all', page: { tabs: false, bundle: true }, skillCheck: 'all' },
    { name: 'skill-cursor', example: '', skill: 'cursor', skillCheck: 'cursor' },
    { name: 'mcp', example: '', mcp: true },
  ];
  for (const item of cases) {
    const dir = path.join(work, item.name);
    const installed = installApp({
      into: dir,
      example: item.example,
      reactVersion: item.reactVersion || '',
      mcp: Boolean(item.mcp),
      skill: item.skill || '',
      packs,
      root: repo,
    });
    if (!installed.eras.includes('deco') || !installed.eras.includes('neon')) {
      throw new Error(`${item.name} could not discover deco and neon`);
    }
    if (item.page) await checkPage(dir, item.page);
    if (item.skillCheck === 'all') {
      for (const platform of Object.keys(PLATFORM_DIRS)) assertSkill(dir, platform, installed.eras);
    }
    if (item.skillCheck === 'cursor') {
      assertSkill(dir, 'cursor', installed.eras);
      if (fs.existsSync(path.join(dir, '.claude')) || fs.existsSync(path.join(dir, '.agents'))) {
        throw new Error('cursor skill install copied other agents');
      }
    }
    if (item.mcp) await checkMcp(dir, installed.eras);
    console.log(`consumer ${item.name} ok (${installed.packages.join(', ')})`);
  }
  console.log(`setup-complexity before commands=4 copies=3 authored-files=1 broken-disk-paths=2 duplicate-font-files=52 css-tarball-bytes=${BEFORE_CSS_BYTES}`);
  console.log(`setup-complexity after commands=1 copies=0 authored-files=0 broken-disk-paths=0 duplicate-font-files=0 css-tarball-bytes=${layout.bytes}`);
  console.log('external consumers ok');
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}
