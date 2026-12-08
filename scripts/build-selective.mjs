#!/usr/bin/env node
/** Build an import-free CSS/JS delivery pack for selected eras and components. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { transformSync } from 'esbuild';
import { loadEraCatalog } from '../tools/gen/src/era-catalog.js';
import { loadComponents } from '../tools/gen/src/component-catalog.js';
import { dedupeExactFontFaces } from '../tools/gen/src/css-bundle.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function buildSelective({ eras, components = [], outDir, repoRoot = root }) {
  const catalog = loadComponents(repoRoot);
  const validEras = loadEraCatalog(repoRoot).map((era) => era.id);
  const requested = new Set(eras);
  if (!requested.size || [...requested].some((id) => !validEras.includes(id))) {
    throw new Error('Select one or more valid eras: ' + validEras.join(', '));
  }
  const specs = new Map(catalog.map((comp) => [comp.id, comp]));
  const selected = new Set();
  function include(id) {
    if (!specs.has(id)) throw new Error('Unknown component: ' + id);
    if (selected.has(id)) return;
    selected.add(id);
    const comp = specs.get(id);
    for (const item of comp.imports || []) {
      const dependency = item.match(/^@groovster\/css\/([a-z0-9-]+)\.css$/)?.[1];
      if (dependency && specs.has(dependency)) include(dependency);
    }
    // Canonical markup can compose other components, e.g. search + icon button.
    const classes = new Set([...comp.canonicalHtml.matchAll(/class=["']([^"']+)["']/g)].flatMap((match) => match[1].split(/\s+/)));
    for (const other of catalog) if (classes.has(other.className)) include(other.id);
  }
  for (const id of components.length ? components : catalog.map((comp) => comp.id)) include(id);
  const cssDir = path.join(repoRoot, 'packages/css/dist');
  const orderedEras = validEras.filter((id) => requested.has(id));
  const orderedComponents = catalog.map((comp) => comp.id).filter((id) => selected.has(id));
  const cssFiles = ['base.css', 'tokens-components.css', ...orderedEras.map((id) => 'eras/' + id + '.css'), 'dialects.css', ...orderedComponents.map((id) => id + '.css')];
  const css = transformSync(dedupeExactFontFaces(cssFiles.map((file) => fs.readFileSync(path.join(cssDir, file), 'utf8')).join('\n').replaceAll('url("../fonts/', 'url("./fonts/')), { loader: 'css', minify: true, charset: 'utf8' }).code;
  if (/@import\b/i.test(css)) throw new Error('Selective bundle contains an import');
  const behavior = JSON.parse(fs.readFileSync(path.join(repoRoot, 'spec/behavior.json'), 'utf8'));
  const modules = behavior.modules.filter((entry) => entry.components.some((id) => selected.has(id))).map((entry) => entry.file);
  const js = modules.length ? transformSync(modules.map((file) => fs.readFileSync(path.join(repoRoot, 'packages/elements/dist', file), 'utf8')).join('\n'), { loader: 'js', minify: true, target: 'es2022', legalComments: 'inline' }).code : '';
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'groovster.css'), css);
  fs.writeFileSync(path.join(outDir, 'groovster.js'), js);
  const fonts = [...new Set([...css.matchAll(/url\(["']?\.\/fonts\/([^)"']+)["']?\)/g)].map((match) => match[1]))].sort();
  if (fonts.length) fs.mkdirSync(path.join(outDir, 'fonts'), { recursive: true });
  for (const font of fonts) {
    if (path.basename(font) !== font) throw new Error('Unsafe font path');
    fs.copyFileSync(path.join(cssDir, 'fonts', font), path.join(outDir, 'fonts', font));
  }
  const manifest = { eras: orderedEras, components: orderedComponents, modules, fonts, bytes: { css: Buffer.byteLength(css), js: Buffer.byteLength(js) } };
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { era: { type: 'string' }, components: { type: 'string' }, out: { type: 'string' } } });
  if (!values.era || !values.out) throw new Error('Usage: pnpm build:selective --era neutral[,deco] --components button,date-range --out /path/to/output');
  console.log(JSON.stringify(buildSelective({ eras: values.era.split(','), components: values.components?.split(',') || [], outDir: path.resolve(values.out) }), null, 2));
}
