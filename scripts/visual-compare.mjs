#!/usr/bin/env node
/**
 * Representative before/after screenshots of era pages.
 * Pixel diffs are evidence of visual equivalence. They are machine-local
 * (font rasterization) and are not a CI gate.
 *
 *   node scripts/visual-compare.mjs --phase=before
 *   node scripts/visual-compare.mjs --phase=after
 *   node scripts/visual-compare.mjs --diff
 */
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outRoot = process.env.VISUAL_OUT || path.join(root, 'tmp/perf-visual');

const shots = [
  { id: 'memphis-lot', url: '/demos/apps/lot/index.html' },
  { id: 'memphis-studio', url: '/demos/eval/memphis/studio/index.html' },
  { id: 'groovy-gallery', url: '/demos/showcase/groovy.html' },
  { id: 'nouveau-atelier', url: '/demos/nouveau-sites/atelier/index.html' },
  { id: 'bauhaus-studio', url: '/demos/reference/bauhaus-studio/index.html' },
  { id: 'neon-rex', url: '/demos/apps/rex/index.html' },
  { id: 'deco-meridian', url: '/demos/reference/grand-meridian/index.html' },
  { id: 'nordic-costume', url: '/demos/showcase/style-lab.html', era: 'nordic', mode: 'light', band: 'costume' },
  { id: 'futurist-costume', url: '/demos/showcase/style-lab.html', era: 'futurist', mode: 'light', band: 'costume' },
  { id: 'folklore-costume', url: '/demos/showcase/style-lab.html', era: 'folklore', mode: 'dark', band: 'costume' },
  { id: 'atomic-costume', url: '/demos/showcase/style-lab.html', era: 'mcm-atomic', mode: 'light', band: 'costume' },
  { id: 'atomic-whisper', url: '/demos/showcase/style-lab.html', era: 'mcm-atomic', mode: 'light', band: 'whisper' },
  { id: 'neon-whisper', url: '/demos/showcase/style-lab.html', era: 'neon', mode: 'dark', band: 'whisper' },
  { id: 'memphis-whisper', url: '/demos/showcase/style-lab.html', era: 'memphis', mode: 'light', band: 'whisper' },
  { id: 'memphis-costume', url: '/demos/showcase/style-lab.html', era: 'memphis', mode: 'dark', band: 'costume' },
  { id: 'swiss-standard', url: '/demos/showcase/style-lab.html', era: 'swiss', mode: 'light', band: 'standard' },
  { id: 'neutral-costume', url: '/demos/showcase/style-lab.html', era: 'neutral', mode: 'dark', band: 'costume' },
  { id: 'groovy-whisper', url: '/demos/showcase/style-lab.html', era: 'groovy', mode: 'light', band: 'whisper' },
];

function safeFile(urlPath) {
  const relPath = decodeURIComponent(urlPath.split('?')[0]).replace(/^\/+/, '');
  if (relPath.includes('\0')) return null;
  const file = path.resolve(root, relPath);
  if (file !== root && !file.startsWith(root + path.sep)) return null;
  return file;
}

function contentType(file) {
  const ext = path.extname(file);
  return {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.json': 'application/json',
    '.woff2': 'font/woff2',
    '.svg': 'image/svg+xml',
  }[ext] || 'application/octet-stream';
}

async function listen() {
  const server = createServer((req, res) => {
    const file = safeFile(new URL(req.url, 'http://127.0.0.1').pathname);
    if (!file || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      res.end('missing');
      return;
    }
    res.writeHead(200, { 'content-type': contentType(file) });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { server, origin: `http://127.0.0.1:${server.address().port}` };
}

async function capture(page, shot) {
  await page.goto(shot.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  if (shot.era) {
    await page.waitForSelector('#stage[data-ready="true"]', { timeout: 20000 });
    await page.selectOption('#era', shot.era);
    await page.selectOption('#mode', shot.mode);
    await page.selectOption('#fidelity', shot.band);
    await page.waitForFunction(
      ({ era, mode, band }) => {
        const stage = document.querySelector('#stage');
        return stage?.dataset.era === era
          && stage.dataset.mode === mode
          && stage.dataset.fidelityBand === band;
      },
      { era: shot.era, mode: shot.mode, band: shot.band },
    );
  }
  await page.addStyleTag({
    content: '*,*::before,*::after{animation:none !important;transition:none !important;caret-color:transparent !important}',
  });
  await page.evaluate(() => new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  }));
  return page.screenshot({ type: 'png' });
}

async function pixelDiff(browser, before, after) {
  const page = await browser.newPage();
  try {
    return await page.evaluate(async ({ beforeB64, afterB64 }) => {
      const load = (b64) => new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('decode'));
        img.src = `data:image/png;base64,${b64}`;
      });
      const a = await load(beforeB64);
      const b = await load(afterB64);
      if (a.width !== b.width || a.height !== b.height) {
        return { mismatch: null, width: [a.width, b.width], height: [a.height, b.height] };
      }
      const canvas = document.createElement('canvas');
      canvas.width = a.width;
      canvas.height = a.height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(a, 0, 0);
      const da = ctx.getImageData(0, 0, a.width, a.height).data;
      ctx.drawImage(b, 0, 0);
      const db = ctx.getImageData(0, 0, a.width, a.height).data;
      let mismatch = 0;
      for (let i = 0; i < da.length; i += 4) {
        if (da[i] !== db[i] || da[i + 1] !== db[i + 1] || da[i + 2] !== db[i + 2] || da[i + 3] !== db[i + 3]) {
          mismatch += 1;
        }
      }
      return { mismatch, total: a.width * a.height, width: a.width, height: a.height };
    }, { beforeB64: before.toString('base64'), afterB64: after.toString('base64') });
  } finally {
    await page.close();
  }
}

function phaseDir(phase) {
  const dir = path.join(outRoot, phase);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

async function shoot(phase) {
  const dir = phaseDir(phase);
  const { server, origin } = await listen();
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  });
  const failures = [];
  try {
    for (const shot of shots) {
      const page = await context.newPage();
      try {
        const png = await capture(page, { ...shot, url: origin + shot.url });
        fs.writeFileSync(path.join(dir, `${shot.id}.png`), png);
        console.log('captured', phase, shot.id);
      } catch (error) {
        failures.push({ id: shot.id, error: String(error) });
        console.error('failed', shot.id, error);
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  if (failures.length) {
    console.error(JSON.stringify(failures, null, 2));
    process.exit(1);
  }
}

async function diff() {
  const beforeDir = path.join(outRoot, 'before');
  const afterDir = path.join(outRoot, 'after');
  const browser = await chromium.launch();
  const rows = [];
  try {
    for (const shot of shots) {
      const before = fs.readFileSync(path.join(beforeDir, `${shot.id}.png`));
      const after = fs.readFileSync(path.join(afterDir, `${shot.id}.png`));
      const result = await pixelDiff(browser, before, after);
      const ratio = result.total ? result.mismatch / result.total : null;
      rows.push({ id: shot.id, ...result, ratio });
      console.log(shot.id, result.mismatch, result.total ? `${(ratio * 100).toFixed(4)}%` : 'size-mismatch');
    }
  } finally {
    await browser.close();
  }
  const summary = {
    kind: 'screenshot-pixel-diff',
    note: 'Same machine, reduced motion, animations paused. A non-zero count is a visual difference.',
    shots: rows.length,
    rows,
    mismatchedShots: rows.filter((row) => row.mismatch !== 0).map((row) => row.id),
  };
  const reportPath = path.join(root, 'spec/budgets/visual-compare.json');
  fs.writeFileSync(reportPath, JSON.stringify(summary, null, 2) + '\n');
  console.log('wrote', reportPath);
  if (summary.mismatchedShots.length) process.exit(1);
}

const phase = process.argv.find((arg) => arg.startsWith('--phase='))?.slice('--phase='.length);
if (process.argv.includes('--diff')) {
  await diff();
} else if (phase === 'before' || phase === 'after') {
  await shoot(phase);
} else {
  console.error('Use --phase=before, --phase=after, or --diff');
  process.exit(1);
}
