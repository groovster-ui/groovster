import fs from 'node:fs';
import path from 'node:path';
import { transformSync } from 'esbuild';
import { dedupeExactFontFaces } from './css-bundle.js';
import {
  BUDGETS_PATH,
  REPO_ROOT,
  SPEC_ROOT,
  getGenCss,
  getGenDocs,
  getGenLlms,
  getGenManifest,
  getOutRoot,
} from './paths.js';
import { readJson, writeText, rel } from './io.js';
import { flattenTokens } from './tokens-to-css.js';
import { genComponentCss } from './component-css.js';
import { generateExtras } from './gen-extras.js';
import { generateDialectCss } from './dialects.js';
import { loadRecipes, writeRecipeDocs } from './recipes.js';
import { loadEraCatalog } from './era-catalog.js';
import { loadComponents } from './component-catalog.js';
import { matrixDocument } from '../../../tests/a11y/matrix-html.mjs';

import { copyPackagedFonts } from './font-assets.js';
import { genBaseCss } from './base-css.js';
import { genEraCss } from './era-css.js';
import { genDocsStub, genLlmsSection, genLlmsIndex, genEraCard, mcpDefaultReply } from './agent-docs.js';

const HEADER = '/* GENERATED FILE — do not edit. Source: spec/. Run: pnpm gen */\n';

function loadEras() {
  return loadEraCatalog(REPO_ROOT);
}

export function generateAll() {
  const GEN_CSS = getGenCss();
  const GEN_DOCS = getGenDocs();
  const GEN_LLMS = getGenLlms();
  const GEN_MANIFEST = getGenManifest();
  const outRoot = getOutRoot();

  const components = loadComponents();
  const eras = loadEras();
  const recipes = loadRecipes();
  const budgets = readJson(BUDGETS_PATH);
  const outputs = [];

  copyPackagedFonts(outputs);

  const base = path.join(GEN_CSS, 'base.css');
  writeText(base, genBaseCss());
  outputs.push(rel(outRoot, base));

  const tier3 = readJson(path.join(SPEC_ROOT, 'tokens/tier3/components.shared.tokens.json'));
  const componentsCssVars = `${HEADER}@layer tokens {\n  :root, .ew-root {\n${flattenTokens(tier3).join('\n')}\n  }\n}\n`;
  const componentsTokensPath = path.join(GEN_CSS, 'tokens-components.css');
  writeText(componentsTokensPath, componentsCssVars);
  outputs.push(rel(outRoot, componentsTokensPath));

  for (const comp of components) {
    const cssPath = path.join(GEN_CSS, `${comp.id}.css`);
    writeText(cssPath, genComponentCss(comp));
    outputs.push(rel(outRoot, cssPath));

    const docPath = path.join(GEN_DOCS, `${comp.id}.md`);
    writeText(docPath, genDocsStub(comp));
    outputs.push(rel(outRoot, docPath));

    const llmsPath = path.join(GEN_LLMS, `${comp.id}.md`);
    writeText(llmsPath, genLlmsSection(comp));
    outputs.push(rel(outRoot, llmsPath));
  }

  for (const era of eras) {
    const cssPath = path.join(GEN_CSS, 'eras', `${era.id}.css`);
    writeText(cssPath, genEraCss(era));
    outputs.push(rel(outRoot, cssPath));

    const cardPath = path.join(GEN_LLMS, `era-${era.id}.card.txt`);
    writeText(cardPath, genEraCard(era));
    outputs.push(rel(outRoot, cardPath));
  }

  const indexPath = path.join(GEN_LLMS, 'llms.txt');
  writeText(indexPath, genLlmsIndex(components, eras, recipes));
  outputs.push(rel(outRoot, indexPath));
  writeRecipeDocs({ recipes, components, outputs });

  generateDialectCss(outputs);

  // Bundle for smoke page
  const bundleParts = [
    fs.readFileSync(path.join(GEN_CSS, 'base.css'), 'utf8'),
    fs.readFileSync(path.join(GEN_CSS, 'tokens-components.css'), 'utf8'),
  ];
  for (const era of eras) {
    bundleParts.push(fs.readFileSync(path.join(GEN_CSS, 'eras', `${era.id}.css`), 'utf8'));
  }
  const dialectsPath = path.join(GEN_CSS, 'dialects.css');
  if (fs.existsSync(dialectsPath)) bundleParts.push(fs.readFileSync(dialectsPath, 'utf8'));
  for (const comp of components) {
    bundleParts.push(fs.readFileSync(path.join(GEN_CSS, `${comp.id}.css`), 'utf8'));
  }
  const bundlePath = path.join(GEN_CSS, 'era-widgets.css');
  // Era CSS uses ../fonts/ (from dist/eras/); rewrite for dist/era-widgets.css.
  // Standalone era files keep their own @font-face so a selective import still loads its faces.
  const bundleCss = dedupeExactFontFaces(
    bundleParts.join('\n').replaceAll('url("../fonts/', 'url("./fonts/'),
  );
  // Existing build-time esbuild removes repetition in the all-era delivery bundle.
  // Standalone era/component CSS files stay readable and are not minified here.
  const compactBundle = transformSync(bundleCss, { loader: 'css', minify: true, charset: 'utf8' }).code;
  writeText(bundlePath, compactBundle);
  outputs.push(rel(outRoot, bundlePath));

  // Budget snapshots for CI
  const budgetReport = {
    budgets: budgets.budgets,
    measured: {},
  };
  for (const comp of components) {
    const section = fs.readFileSync(path.join(GEN_LLMS, `${comp.id}.md`), 'utf8');
    budgetReport.measured[`llms.section:${comp.id}`] = { chars: section.length, budget: 'llms.section' };
    const mcp = mcpDefaultReply(comp);
    budgetReport.measured[`mcp.defaultReply:${comp.id}`] = { chars: mcp.length, budget: 'mcp.defaultReply' };
    writeText(path.join(GEN_LLMS, `mcp-${comp.id}.default.txt`), mcp);
    outputs.push(rel(outRoot, path.join(GEN_LLMS, `mcp-${comp.id}.default.txt`)));
  }
  for (const era of eras) {
    const card = fs.readFileSync(path.join(GEN_LLMS, `era-${era.id}.card.txt`), 'utf8');
    budgetReport.measured[`mcp.eraCard:${era.id}`] = { chars: card.length, budget: 'mcp.eraCard' };
  }
  const index = fs.readFileSync(indexPath, 'utf8');
  budgetReport.measured['llms.index'] = { chars: index.length, budget: 'llms.index' };
  for (const recipe of recipes) {
    const cardPath = path.join(GEN_LLMS, `recipe-${recipe.id}.card.txt`);
    const card = fs.readFileSync(cardPath, 'utf8');
    budgetReport.measured[`llms.recipeCard:${recipe.id}`] = { chars: card.length, budget: 'llms.recipeCard' };
  }

  generateExtras({ components, eras, outputs });

  const matrixPath = path.join(getOutRoot(), 'tests/a11y/fixtures/matrix.html');
  writeText(matrixPath, matrixDocument(REPO_ROOT));
  outputs.push(rel(outRoot, matrixPath));

  const eraIds = JSON.stringify(eras.map((era) => era.id));
  const eraPairs = JSON.stringify(eras.map((era) => [era.id, era.name]));
  const shellPath = path.join(getOutRoot(), 'demos/recipes/shared/shell.js');
  if (fs.existsSync(shellPath)) {
    const shell = fs.readFileSync(shellPath, 'utf8');
    const eraBlock = /^ {2}const ERA_IDS = .*\n {2}const ERAS = .*$/m;
    if (!eraBlock.test(shell)) throw new Error('demos/recipes/shared/shell.js is missing the era catalog block');
    const nextShell = shell.replace(
      eraBlock,
      `  const ERA_IDS = ${eraIds};\n  const ERAS = ${eraPairs};`,
    );
    if (nextShell !== shell) writeText(shellPath, nextShell);
  }

  const switchPath = path.join(getOutRoot(), 'demos/apps-dense/shared/switch.js');
  if (fs.existsSync(switchPath)) {
    const src = fs.readFileSync(switchPath, 'utf8');
    const pattern = /^const ERAS = .*;$/m;
    if (!pattern.test(src)) throw new Error('demos/apps-dense/shared/switch.js is missing the era catalog block');
    const next = src.replace(pattern, `const ERAS = ${eraPairs};`);
    if (next !== src) writeText(switchPath, next);
  }

  const elementsDist = path.join(outRoot, 'packages/elements/dist');
  if (fs.existsSync(elementsDist)) {
    for (const name of fs.readdirSync(elementsDist)) {
      const full = path.join(elementsDist, name);
      if (fs.statSync(full).isFile()) outputs.push(rel(outRoot, full));
    }
  }

  if (fs.existsSync(path.join(outRoot, 'packages/elements/package.json'))) outputs.push('packages/elements/package.json');

  const manifest = {
    generatedAt: 'deterministic-build',
    components: components.map((c) => c.id),
    eras: eras.map((e) => e.id),
    recipes: recipes.map((recipe) => recipe.id),
    outputs: [...new Set([...outputs, 'generated/manifest.json'])].sort(),
    budgetReport,
  };
  writeText(GEN_MANIFEST, JSON.stringify(manifest, null, 2));

  return manifest;
}

