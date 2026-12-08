#!/usr/bin/env node
/**
 * Deterministic size and structure metrics for the published CSS and JS.
 * Browser timings and generator/MCP timings are opt-in and labeled noisy.
 *
 *   node scripts/performance-metrics.mjs
 *   node scripts/performance-metrics.mjs --json /tmp/before.json
 *   node scripts/performance-metrics.mjs --check
 *   node scripts/performance-metrics.mjs --runtime
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { compressedSize, checkSizeBaseline } from './lib/compressed-size.mjs';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const budgetPath = path.join(root, 'spec/budgets/performance-budget.json');

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

function rel(file) {
  return path.relative(root, file).split(path.sep).join('/');
}

function walkRules(css, fn) {
  let i = 0;
  while (i < css.length) {
    if (css.startsWith('/*', i)) {
      const end = css.indexOf('*/', i + 2);
      i = end < 0 ? css.length : end + 2;
      continue;
    }
    const open = css.indexOf('{', i);
    if (open < 0) break;
    const sel = css.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    while (j < css.length && depth) {
      const ch = css[j];
      if (ch === '{') depth += 1;
      else if (ch === '}') depth -= 1;
      j += 1;
    }
    const body = css.slice(open + 1, j - 1);
    if (sel.startsWith('@')) {
      const gate = sel.startsWith('@media') || sel.startsWith('@layer') || sel.startsWith('@supports');
      if (gate && body.includes('{')) walkRules(body, fn);
    } else if (sel) fn(sel);
    i = j;
  }
}

function selectorStats(css) {
  let rules = 0;
  let selectors = 0;
  let maxLen = 0;
  walkRules(css, (sel) => {
    rules += 1;
    const count = sel.split(',').length;
    selectors += count;
    if (sel.length > maxLen) maxLen = sel.length;
  });
  return { rules, selectors, maxLen };
}

function fontFaceDupes(css) {
  const seen = new Map();
  const re = /@font-face\s*\{[^}]*\}/g;
  let match;
  while ((match = re.exec(css))) {
    const key = match[0].replace(/\s+/g, ' ').trim();
    seen.set(key, (seen.get(key) || 0) + 1);
  }
  let duplicateRules = 0;
  for (const count of seen.values()) if (count > 1) duplicateRules += count - 1;
  return { unique: seen.size, duplicateRules };
}

function dataUris(css) {
  const needle = 'url("data:image/svg+xml,';
  const items = [];
  let i = 0;
  while (i < css.length) {
    const at = css.indexOf(needle, i);
    if (at < 0) break;
    const end = css.indexOf('")', at + needle.length);
    if (end < 0) break;
    const raw = css.slice(at + needle.length, end);
    let decoded = raw;
    try {
      decoded = decodeURIComponent(raw);
    } catch {
      /* keep the raw payload */
    }
    items.push({
      rawLen: raw.length,
      circles: (decoded.match(/<circle\b/g) || []).length,
    });
    i = end + 2;
  }
  return items;
}

function sum(rows, key) {
  return rows.reduce((total, row) => total + row[key], 0);
}

export function measureDeterministic() {
  const cssDir = path.join(root, 'packages/css/dist');
  const cssFiles = walk(cssDir).filter((file) => file.endsWith('.css'));
  const measuredFiles = {};
  for (const file of cssFiles) measuredFiles[rel(file)] = compressedSize(file);

  const eraRows = Object.entries(measuredFiles)
    .filter(([file]) => file.includes('/eras/'))
    .map(([file, size]) => ({ file, ...size }))
    .sort((a, b) => b.bytes - a.bytes);
  const componentRows = Object.entries(measuredFiles)
    .filter(([file]) => file.startsWith('packages/css/dist/') && !file.includes('/eras/') && !file.endsWith('era-widgets.css'))
    .map(([file, size]) => ({ file: path.basename(file), ...size }))
    .sort((a, b) => b.bytes - a.bytes);

  const jsFiles = walk(path.join(root, 'packages/elements/dist')).filter((file) => file.endsWith('.js'));
  const js = {};
  for (const file of jsFiles) js[rel(file)] = compressedSize(file);
  const fontFiles = walk(path.join(cssDir, 'fonts')).filter((file) => file.endsWith('.woff2'));
  const fonts = fontFiles.map((file) => ({ file: path.basename(file), ...compressedSize(file) }));

  const bundlePath = path.join(cssDir, 'era-widgets.css');
  const bundleText = fs.readFileSync(bundlePath, 'utf8');
  const bundleSelectors = selectorStats(bundleText);
  const faces = fontFaceDupes(bundleText);
  const specHookBytes = (bundleText.match(/--ew-spec-/g) || []).length;

  let componentSpecHookBytes = 0;
  for (const file of cssFiles) {
    if (file.endsWith('era-widgets.css') || file.includes(`${path.sep}eras${path.sep}`)) continue;
    const text = fs.readFileSync(file, 'utf8');
    componentSpecHookBytes += text.split('--ew-spec-').length - 1;
  }

  const eraSelectors = {};
  let memphisMaxCircles = 0;
  const svg = {};
  for (const file of fs.readdirSync(path.join(cssDir, 'eras')).filter((name) => name.endsWith('.css'))) {
    const text = fs.readFileSync(path.join(cssDir, 'eras', file), 'utf8');
    eraSelectors[file] = selectorStats(text);
    const uris = dataUris(text);
    const maxCircles = uris.reduce((max, item) => Math.max(max, item.circles), 0);
    svg[file] = {
      uris: uris.length,
      payload: uris.reduce((total, item) => total + item.rawLen, 0),
      maxCircles,
    };
    if (file === 'memphis.css') memphisMaxCircles = maxCircles;
  }

  const bundle = measuredFiles['packages/css/dist/era-widgets.css'];
  const elements = js['packages/elements/dist/era-elements.js'];
  return {
    kind: 'deterministic',
    bundle,
    eras: eraRows,
    eraBytes: sum(eraRows, 'bytes'),
    eraGzip: sum(eraRows, 'gzip'),
    components: componentRows,
    elements,
    jsBytes: sum(Object.values(js), 'bytes'),
    jsGzip: sum(Object.values(js), 'gzip'),
    fontCount: fonts.length,
    fontBytes: sum(fonts, 'bytes'),
    largestFonts: fonts.sort((a, b) => b.bytes - a.bytes).slice(0, 5),
    selectors: bundleSelectors,
    eraSelectors,
    fontFaces: faces,
    specHookDeclarationsInBundle: specHookBytes,
    specHookDeclarationsInComponents: componentSpecHookBytes,
    svg,
    memphisMaxCircles,
  };
}

function timeGenerator() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'groovster-perf-gen-'));
  const start = performance.now();
  const run = spawnSync(process.execPath, ['--input-type=module', '-e', `
    import { runWithOutRoot } from './tools/gen/src/paths.js';
    import { generateAll } from './tools/gen/src/generate.js';
    runWithOutRoot(process.env.PERF_OUT, () => generateAll());
  `], {
    cwd: root,
    env: { ...process.env, PERF_OUT: temp },
    encoding: 'utf8',
  });
  const ms = Math.round(performance.now() - start);
  fs.rmSync(temp, { recursive: true, force: true });
  if (run.status !== 0) {
    throw new Error(`generator failed\n${run.stderr || run.stdout}`);
  }
  return ms;
}

function frame(message) {
  // The MCP stdio transport is newline-delimited JSON, not LSP Content-Length frames.
  return `${JSON.stringify(message)}\n`;
}

function timeMcp() {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['packages/mcp/src/server.js'], {
      cwd: root,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    const start = performance.now();
    let out = '';
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`MCP timeout ${out.slice(0, 400)}`));
    }, 15000);
    const done = (ms) => {
      clearTimeout(timer);
      child.kill();
      resolve(ms);
    };
    child.stdout.on('data', (chunk) => {
      out += chunk.toString();
      if (out.includes('protocolVersion') || out.includes('"result"')) {
        done(Math.round(performance.now() - start));
      }
    });
    child.stderr.on('data', (chunk) => {
      out += chunk.toString();
    });
    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.stdin.write(frame({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: { name: 'perf', version: '0' },
      },
    }));
  });
}

/** Fast gate: measure only properties actually used by the committed budgets. */
export function measureBudgetInputs() {
  const css = path.join(root, 'packages/css/dist/era-widgets.css');
  const js = path.join(root, 'packages/elements/dist/era-elements.js');
  const bundleText = fs.readFileSync(css, 'utf8');
  const memphis = fs.readFileSync(path.join(root, 'packages/css/dist/eras/memphis.css'), 'utf8');
  return {
    bundle: compressedSize(css),
    elements: compressedSize(js),
    selectors: selectorStats(bundleText),
    fontFaces: fontFaceDupes(bundleText),
    specHookDeclarationsInBundle: (bundleText.match(/--ew-spec-/g) || []).length,
    memphisMaxCircles: dataUris(memphis).reduce((max, item) => Math.max(max, item.circles), 0),
  };
}

export function checkAgainstBudget(measured = measureBudgetInputs()) {
  const budget = JSON.parse(fs.readFileSync(budgetPath, 'utf8'));
  const baseline = JSON.parse(fs.readFileSync(path.join(root, 'spec/budgets/size-baseline.json'), 'utf8'));
  const failures = checkSizeBaseline(measured.bundle, baseline).failures;
  const expect = (name, actual, max) => {
    if (actual > max) failures.push(`${name}: ${actual} exceeds ${max}`);
  };
  expect('bundle.bytes', measured.bundle.bytes, budget.bundleBytesMax);
  expect('bundle.gzip', measured.bundle.gzip, budget.bundleGzipMax);
  expect('bundle.brotli', measured.bundle.brotli, budget.bundleBrotliMax);
  expect('selectors.maxLen', measured.selectors.maxLen, budget.maxSelectorLength);
  expect('fontFaces.duplicateRules', measured.fontFaces.duplicateRules, budget.duplicateFontFacesMax);
  expect('specHookDeclarationsInBundle', measured.specHookDeclarationsInBundle, budget.specHookDeclarationsMax);
  expect('memphisMaxCircles', measured.memphisMaxCircles, budget.memphisMaxCirclesPerSvg);
  expect('elements.bytes', measured.elements.bytes, budget.elementsBytesMax);
  return { ok: failures.length === 0, failures, budget };
}

function readFlag(name) {
  const prefix = `${name}=`;
  const hit = process.argv.find((arg) => arg.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : null;
}

async function main() {
  const fast = process.argv.includes('--check') && !process.argv.includes('--runtime') && !readFlag('--json');
  const measured = fast ? measureBudgetInputs() : measureDeterministic();
  const report = { measured };
  if (process.argv.includes('--runtime')) {
    report.runtime = {
      kind: 'noisy',
      note: 'Wall clock includes process startup and disk. Not a CI gate.',
      generatorMs: timeGenerator(),
      mcpStartupMs: await timeMcp(),
    };
  }
  if (process.argv.includes('--check')) {
    const result = checkAgainstBudget(measured);
    report.check = result;
  }
  const text = JSON.stringify(report, null, 2);
  const out = readFlag('--json');
  if (out) fs.writeFileSync(out, text + '\n');
  console.log(text);
  if (report.check && !report.check.ok) process.exit(1);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
