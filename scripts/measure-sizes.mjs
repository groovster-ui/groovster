#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { compressedSize, checkSizeBaseline } from './lib/compressed-size.mjs';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const baselinePath = path.join(root, 'spec/budgets/size-baseline.json');
const check = process.argv.includes('--check');

function rel(file) {
  return path.relative(root, file).split(path.sep).join('/');
}

const files = [
  'packages/css/dist/era-widgets.css',
  'packages/css/dist/base.css',
  'packages/css/dist/button.css',
  'packages/css/dist/eras/deco.css',
  'packages/css/dist/eras/neutral.css',
  'packages/elements/dist/era-elements.js',
  'packages/elements/dist/ew-select.js',
];
const reactDist = path.join(root, 'packages/react/dist');
if (fs.existsSync(reactDist)) {
  for (const name of fs.readdirSync(reactDist)) {
    if (name.endsWith('.js')) files.push(rel(path.join(reactDist, name)));
  }
}
const fontDir = path.join(root, 'packages/css/dist/fonts');
if (fs.existsSync(fontDir)) {
  for (const name of fs.readdirSync(fontDir)) {
    if (name.endsWith('.woff2')) files.push(rel(path.join(fontDir, name)));
  }
}

const measured = {};
for (const file of files) {
  const abs = path.join(root, file);
  if (!fs.existsSync(abs)) continue;
  measured[file] = compressedSize(abs);
}

if (!fs.existsSync(baselinePath)) throw new Error('Missing committed size baseline; refusing to silently reset the budget');
const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
const current = measured['packages/css/dist/era-widgets.css'];
const result = checkSizeBaseline(current, baseline);
console.log(JSON.stringify({ current, baseline: baseline.bundle, gzipLimit: result.limit, measured }, null, 2));
if (check && result.failures.length) {
  console.error(result.failures.join('\n'));
  process.exit(1);
}
