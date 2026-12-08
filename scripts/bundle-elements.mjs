#!/usr/bin/env node
/**
 * Bundle packages/elements/src/*.js → dist/*.js and dist/era-elements.js
 * Published files must contain no import/require/export-from (CI no-imports).
 *
 * Optional out root (for gen:check temp trees):
 *   GROOVSTER_OUT_ROOT=/tmp/foo  or  --out-root=/tmp/foo
 * Src always reads from the real repo; dist writes under outRoot/packages/elements/dist.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function resolveOutRoot() {
  const arg = process.argv.find((a) => a.startsWith('--out-root='));
  if (arg) return path.resolve(arg.slice('--out-root='.length));
  if (process.env.GROOVSTER_OUT_ROOT) return path.resolve(process.env.GROOVSTER_OUT_ROOT);
  return repoRoot;
}

const outRoot = resolveOutRoot();
const srcDir = path.join(repoRoot, 'packages/elements/src');
const distDir = path.join(outRoot, 'packages/elements/dist');

const behavior = JSON.parse(fs.readFileSync(path.join(repoRoot, 'spec/behavior.json'), 'utf8'));
const ORDER = behavior.modules.map((entry) => entry.file);
const actual = fs.readdirSync(srcDir).filter((name) => /^ew-.*\.js$/.test(name)).sort();
if (new Set(ORDER).size !== ORDER.length || JSON.stringify([...ORDER].sort()) !== JSON.stringify(actual)) {
  throw new Error('Element source files and spec/behavior.json must agree exactly');
}
const components = behavior.modules.flatMap((entry) => entry.components);
if (new Set(components).size !== components.length || components.some((id) => !fs.existsSync(path.join(repoRoot, 'spec/components', id + '.json')))) {
  throw new Error('Invalid or duplicate component in behavior manifest');
}
const packagePath = path.join(repoRoot, 'packages/elements/package.json');
const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
pkg.exports = { '.': './dist/era-elements.js', './era-elements.js': './dist/era-elements.js' };
for (const file of ORDER) pkg.exports['./' + file] = './dist/' + file;
fs.mkdirSync(path.join(outRoot, 'packages/elements'), { recursive: true });
fs.writeFileSync(path.join(outRoot, 'packages/elements/package.json'), JSON.stringify(pkg, null, 2) + '\n');

const IMPORT_RE =
  /\bimport\s*(?:[\s\w*{,}$]*\s*from\s*)?['"][^'"]+['"]|\bexport\s+[\s\w*{,}$]*\s*from\s*['"][^'"]+['"]|\brequire\s*\(\s*['"][^'"]+['"]\s*\)/;

fs.mkdirSync(distDir, { recursive: true });

const banner = (name) =>
  `/* ${name} — Era Widgets light-DOM WC. Generated/copied by scripts/bundle-elements.mjs. Must import nothing. */\n`;

const parts = [];
for (const file of ORDER) {
  const src = path.join(srcDir, file);
  if (!fs.existsSync(src)) {
    console.error('missing', src);
    process.exit(1);
  }
  let code = fs.readFileSync(src, 'utf8');
  if (file === 'ew-calendar.js') {
    const dates = fs.readFileSync(path.join(srcDir, 'dates.mjs'), 'utf8').replace(/^export /gm, '').trim();
    if (!code.includes('/* @ew-dates */')) {
      console.error('ew-calendar.js is missing the /* @ew-dates */ inline marker');
      process.exit(1);
    }
    code = code.replace('/* @ew-dates */', dates);
  }
  if (code.includes('/* @ew-keyboard */')) {
    const keyboard = fs.readFileSync(path.join(srcDir, 'keyboard.mjs'), 'utf8').replace(/^export /gm, '').trim();
    code = code.replace('/* @ew-keyboard */', keyboard);
  }
  if (IMPORT_RE.test(code)) {
    console.error(`Source ${file} contains module imports — forbidden for publish path`);
    process.exit(1);
  }
  const out = banner(file) + code.trim() + '\n';
  fs.writeFileSync(path.join(distDir, file), out);
  parts.push(`\n/* ---- ${file} ---- */\n` + code.trim() + '\n');
  console.log('wrote dist/' + file);
}

const bundle =
  banner('era-elements.js') +
  '/* Bundle of Tabs, Select, Menu, Popover, Tooltip, Toast, Slider, Search, Segmented, Chip, Code, Shelf, Pagination, Tree, Combobox, Number field, File drop, Split, and scheduling. Zag.js not used. */\n' +
  parts.join('\n');
if (IMPORT_RE.test(bundle)) {
  console.error('Bundle unexpectedly contains imports');
  process.exit(1);
}
// Keep individual modules readable; ship the aggregate bundle compactly.
const compact = transformSync(bundle, { loader: 'js', minify: true, target: 'es2022', legalComments: 'inline' }).code;
if (IMPORT_RE.test(compact)) throw new Error('Compact bundle unexpectedly contains imports');
fs.writeFileSync(path.join(distDir, 'era-elements.js'), banner('era-elements.js') + compact);
console.log('wrote dist/era-elements.js', Buffer.byteLength(banner('era-elements.js') + compact), 'bytes');
