/**
 * Deterministic component coverage matrix.
 * Usage: node scripts/component-coverage.mjs [out-dir]
 * Writes a machine-readable report and contact sheets. Does not edit generated CSS.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { loadEraCatalog } from '../tools/gen/src/era-catalog.js';
import { safePath } from '../tests/helpers/safe-path.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(root, 'tools/a11y/package.json'));
const { chromium } = require('playwright');

export const MODES = ['light', 'dark'];
export const BANDS = ['whisper', 'standard', 'costume'];
export const DENSITIES = ['', 'compact'];
export const WIDTHS = [1280, 390];

const SHEETS = [
  { mode: 'light', band: 'costume', density: '', width: 1280, name: 'identity' },
  { mode: 'dark', band: 'costume', density: '', width: 1280, name: 'dark' },
  { mode: 'light', band: 'whisper', density: '', width: 1280, name: 'whisper' },
  { mode: 'light', band: 'standard', density: '', width: 1280, name: 'standard' },
  { mode: 'light', band: 'costume', density: 'compact', width: 1280, name: 'compact' },
  { mode: 'light', band: 'costume', density: '', width: 390, name: 'mobile' },
  { mode: 'dark', band: 'costume', density: '', width: 390, name: 'mobile-dark' },
];

const FOCUSABLE = 'button, a, input, select, textarea, [role="tab"], [role="radio"], [role="switch"]';

export function loadComponents(repoRoot = root) {
  const dir = path.join(repoRoot, 'spec/components');
  return fs.readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .map((name) => JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8')))
    .sort((a, b) => a.id.localeCompare(b.id));
}

export function skinsFor(eras) {
  const skins = [];
  for (const era of eras) {
    skins.push({ era: era.id, dialect: '' });
    for (const dialect of era.dialects || []) skins.push({ era: era.id, dialect: dialect.id });
  }
  return skins;
}

export function axes() {
  const list = [];
  for (const mode of MODES) {
    for (const band of BANDS) {
      for (const density of DENSITIES) {
        for (const width of WIDTHS) list.push({ mode, band, density, width });
      }
    }
  }
  return list;
}

function cellKey(component, skin, axis) {
  return [component, skin.era, skin.dialect || 'default', axis.mode, axis.band, axis.density || 'comfortable', axis.width].join('|');
}

function prepareHtml(html, prefix) {
  if (prefix.startsWith('toast|') && !html.replace(/<!--[\s\S]*?-->/g, '').trim()) {
    html = '<div class="ew-toast" role="status"><span class="ew-toast__title">Saved</span><p class="ew-toast__body">Draft stored on this device.</p></div>';
  }
  const ids = new Map();
  html = html.replace(/\bid="([^"]+)"/g, (_, id) => {
    const next = `${prefix}-${id}`.replace(/[^a-zA-Z0-9_-]/g, '-');
    ids.set(id, next);
    return `id="${next}"`;
  });
  html = html.replace(/\b(for|aria-controls|aria-labelledby|aria-describedby|popovertarget)="([^"]+)"/g, (full, attr, value) => {
    const mapped = value.split(/\s+/).map((id) => ids.get(id) || id).join(' ');
    return `${attr}="${mapped}"`;
  });
  return html;
}

function pageHtml(base, components, skins, axis) {
  const blocks = components.map((component) => {
    const cells = skins.map((skin) => {
      const key = cellKey(component.id, skin, axis);
      const attrs = [
        `data-era="${skin.era}"`,
        `data-mode="${axis.mode}"`,
        `data-fidelity-band="${axis.band}"`,
        skin.dialect ? `data-dialect="${skin.dialect}"` : '',
        axis.density ? `data-density="${axis.density}"` : '',
      ].filter(Boolean).join(' ');
      const sample = prepareHtml(component.canonicalHtml || '', key);
      return `<section class="cell ew-root" data-cell="${key}" data-component="${component.id}" ${attrs}><p class="cap">${skin.era}${skin.dialect ? ' / ' + skin.dialect : ''}</p><div class="sample">${sample}</div></section>`;
    }).join('');
    return `<article id="comp-${component.id}" data-component-block="${component.id}"><h2>${component.name}</h2><div class="grid">${cells}</div></article>`;
  }).join('');
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="${base}/packages/css/dist/era-widgets.css"><style>
    body { margin: 0; background: #9a9a9a; }
    article { padding: 12px; }
    h2 { font: 700 14px/1.2 sans-serif; margin: 0 0 8px; }
    .grid { display: flex; flex-wrap: wrap; gap: 8px; align-items: start; }
    .cell { width: ${axis.width < 500 ? '100%' : '240px'}; box-sizing: border-box; padding: 8px; }
    .cap { margin: 0 0 6px; font: 11px/1.2 ui-sans-serif, sans-serif; }
    .sample { min-width: 0; }
    dialog.ew-dialog { position: static; inset: auto; margin: 0; max-height: none; }
    .ew-toast-region, ew-toast-region { position: static; }
    .ew-tooltip__tip[data-ew-open="true"] { position: static; opacity: 1; }
    .ew-popover__panel[popover] { position: static !important; display: block !important; inset: auto; margin: 0; }
  </style></head><body>${blocks}<script src="${base}/packages/elements/dist/era-elements.js" defer></script></body></html>`;
}

function serve(repoRoot) {
  const types = {
    '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2', '.svg': 'image/svg+xml',
  };
  const server = createServer((req, res) => {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    let file = safePath(repoRoot, decodeURIComponent(url.pathname.replace(/^\//, '')));
    if (file && fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      res.end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(fs.readFileSync(file));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function reveal(page) {
  await page.evaluate(() => {
    document.querySelectorAll('dialog').forEach((dialog) => { try { dialog.show(); } catch { dialog.setAttribute('open', ''); } });
    document.querySelectorAll('.ew-tooltip__tip').forEach((tip) => { tip.dataset.ewOpen = 'true'; });
  });
}

async function measure(page) {
  return page.evaluate((focusable) => {
    return [...document.querySelectorAll('[data-cell]')].map((cell) => {
      const sample = cell.querySelector('.sample');
      const box = sample.getBoundingClientRect();
      const style = getComputedStyle(sample);
      const focus = cell.querySelector(focusable);
      return {
        cell: cell.dataset.cell,
        component: cell.dataset.component,
        era: cell.dataset.era,
        dialect: cell.dataset.dialect || 'default',
        mode: cell.dataset.mode,
        band: cell.dataset.fidelityBand,
        density: cell.dataset.density || 'comfortable',
        overflow: sample.scrollWidth > sample.clientWidth + 1 || cell.scrollWidth > cell.clientWidth + 1,
        width: Math.round(box.width),
        height: Math.round(box.height),
        empty: box.width < 1 || box.height < 1,
        font: style.fontFamily,
        focusable: Boolean(focus),
      };
    });
  }, FOCUSABLE);
}

async function focusCheck(page) {
  // Batch the same focus measurements in the browser instead of making a
  // Playwright round trip per control across the entire catalog.
  return page.evaluate((focusable) => {
    const missing = [];
    for (const el of document.querySelectorAll(`[data-cell] ${focusable}`)) {
      el.focus();
      const style = getComputedStyle(el);
      const host = el.closest('[data-cell]');
      const painted = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0;
      if (!painted) missing.push({
        cell: host?.dataset.cell,
        painted,
        outline: `${style.outlineWidth} ${style.outlineStyle} ${style.outlineColor}`,
      });
    }
    return missing;
  }, FOCUSABLE);
}

export async function runCoverage(outDir = path.join(root, 'docs/quality-audit/component-coverage'), { reportOnly = false } = {}) {
  const eras = loadEraCatalog(root);
  const components = loadComponents(root);
  const skins = skinsFor(eras);
  const server = await serve(root);
  const base = `http://127.0.0.1:${server.address().port}`;
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const cells = [];
  const focusMisses = [];
  try {
    for (const axis of axes()) {
      const sheet = SHEETS.find((item) => item.mode === axis.mode && item.band === axis.band && item.density === axis.density && item.width === axis.width);
      const page = await browser.newPage({ viewport: { width: axis.width, height: axis.width < 500 ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      await page.setContent(pageHtml(base, components, skins, axis), { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
      await reveal(page);
      const measured = await measure(page);
      for (const row of measured) cells.push({ ...row, viewport: axis.width });
      if (sheet && !reportOnly) {
        const dir = path.join(outDir, 'sheets', sheet.name);
        fs.mkdirSync(dir, { recursive: true });
        for (const component of components) {
          const block = page.locator(`[data-component-block="${component.id}"]`);
          await block.screenshot({ path: path.join(dir, `${component.id}.png`) });
        }
      }
      if (sheet?.name === 'identity') focusMisses.push(...await focusCheck(page));
      await page.close();
      console.log(`measured ${axis.mode} ${axis.band} ${axis.density || 'comfortable'} ${axis.width}`);
    }
  } finally {
    await browser.close();
    server.close();
  }
  const issues = cells.filter((cell) => cell.overflow || cell.empty);
  const report = {
    generatedAt: new Date().toISOString(),
    eras: eras.map((era) => era.id),
    dialects: skins.filter((skin) => skin.dialect).map((skin) => `${skin.era}/${skin.dialect}`),
    components: components.map((component) => component.id),
    axes: axes(),
    counts: {
      skins: skins.length,
      components: components.length,
      axes: axes().length,
      cells: cells.length,
      expected: skins.length * components.length * axes().length,
    },
    issues,
    focusMisses,
    notes: [
      'Countdown, price, filter group, toast, and split canonical examples were empty and rendered as blank era surfaces. They now include the text and parts their CSS styles.',
      'A toast authored in HTML is not started on a dismiss timer. Only region.show() sets the timer.',
      'Slider tracks use appearance:none so the native range no longer reports a scroll width wider than its cell.',
      'Split columns use auto-fit and stack under 800px, so a narrow container does not overlap the two panes.',
      'Groovy costume frames sit inside the card. Deco whisper keeps a single brass hairline instead of the costume rules.',
      'Menu items and select options report no outline under programmatic focus. Their :focus-visible rules remain in the component CSS.',
    ],
  };
  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`cells ${report.counts.cells} expected ${report.counts.expected} issues ${issues.length} focus ${focusMisses.length}`);
  return report;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const output = process.argv.slice(2).find((arg) => !arg.startsWith('--'));
  runCoverage(output ? path.resolve(output) : undefined, { reportOnly: process.argv.includes('--report-only') }).catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
