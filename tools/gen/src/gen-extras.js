import fs from 'node:fs';
import path from 'node:path';
import { SPEC_ROOT, getOutRoot, outPath } from './paths.js';
import { listFiles, writeText, rel } from './io.js';
import { generateRegistry } from './registry.js';
import { generateReactPackage } from './react-wrapper.js';

function publishMcpData(outputs) {
  const destRoot = path.join(getOutRoot(), 'packages/mcp/data');
  fs.rmSync(destRoot, { recursive: true, force: true });
  const groups = [
    ['components', (file) => file.endsWith('.json')],
    ['eras', (file) => file.endsWith('.json')],
    ['tokens', (file) => file.endsWith('.tokens.json')],
    ['recipes', (file) => file.endsWith('.json')],
  ];
  for (const [folder, predicate] of groups) {
    for (const file of listFiles(path.join(SPEC_ROOT, folder), predicate)) {
      const relPath = path.relative(path.join(SPEC_ROOT), file);
      const dest = path.join(destRoot, relPath);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(file, dest);
      outputs.push(rel(getOutRoot(), dest));
    }
  }
  fs.copyFileSync(path.join(SPEC_ROOT, 'behavior.json'), path.join(destRoot, 'behavior.json'));
  outputs.push(rel(getOutRoot(), path.join(destRoot, 'behavior.json')));
  const cardDir = outPath('generated/llms');
  const cardDest = path.join(destRoot, 'llms');
  fs.mkdirSync(cardDest, { recursive: true });
  if (fs.existsSync(cardDir)) {
    for (const name of fs.readdirSync(cardDir)) {
      if (!/^recipe-[a-z0-9-]+\.card\.txt$/.test(name) && name !== 'hero.txt') continue;
      const dest = path.join(cardDest, name);
      fs.copyFileSync(path.join(cardDir, name), dest);
      outputs.push(rel(getOutRoot(), dest));
    }
  }
}

export function generateExtras({ components, eras, outputs }) {
  const behavior = JSON.parse(fs.readFileSync(path.join(SPEC_ROOT, 'behavior.json'), 'utf8'));
  const scripts = new Map(behavior.modules.flatMap(({ file, components: ids }) => ids.map((id) => [id, file])));
  const capabilityPath = outPath('generated/llms/capabilities.json');
  writeText(capabilityPath, JSON.stringify({
    version: 1,
    eras: eras.map((era) => era.id),
    components: components.map((comp) => ({
      id: comp.id,
      css: comp.imports || [],
      ...(scripts.has(comp.id) ? { script: '@groovster/elements/' + scripts.get(comp.id) } : {}),
    })),
  }));
  outputs.push(rel(getOutRoot(), capabilityPath));
  generateReactPackage(components, outputs);
  publishMcpData(outputs);
  // Tokens package dist
  const tokensDist = outPath('packages/tokens/dist');
  for (const tier of ['tier1', 'tier2', 'tier3']) {
    fs.mkdirSync(path.join(tokensDist, tier), { recursive: true });
  }
  for (const file of listFiles(path.join(SPEC_ROOT, 'tokens'), (f) => f.endsWith('.tokens.json'))) {
    const relTok = path.relative(path.join(SPEC_ROOT, 'tokens'), file);
    const dest = path.join(tokensDist, relTok);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(file, dest);
    outputs.push(rel(getOutRoot(), dest));
  }
  writeText(
    path.join(tokensDist, 'index.json'),
    JSON.stringify({ version: '0.1.0-alpha.0', eras: eras.map((e) => e.id), tiers: [1, 2, 3] }, null, 2)
  );
  outputs.push(rel(getOutRoot(), path.join(tokensDist, 'index.json')));

  outputs.push(...generateRegistry(components));

  const rulesDir = outPath('generated/rules');
  const componentList = components.map((c) => c.id).join(', ');
  const eraIds = eras.map((e) => e.id).join('|');
  const eraList = eras.map((e) => `${e.id} (costume default)`).join(', ');

  writeText(
    path.join(rulesDir, 'era-widgets.mdc'),
    `---
description: Era Widgets — CSS-first agent rules (generated)
globs:
  - "**/*.{html,css,tsx,jsx,vue,svelte}"
---

# Era Widgets

- Canonical API is **HTML + \`ew-*\` classes + \`data-*\`**, not React props.
- Set personality with \`data-era\` on a root (${eraIds}). Do not rewrite markup per era.
- Fidelity bands only: \`data-fidelity-band="whisper|standard|costume"\` (costume default when absent; \`default\`/\`signature\` deprecated aliases of \`standard\`; ancestor bands inherit).
- Zero attributes = defaults. Prefer native \`<button>\`, \`<dialog>\`, \`<input>\`.
- Hard widgets (APG light-DOM WCs, Zag.js not used): \`ew-tabs\`, \`ew-select\`, \`ew-menu\`, \`ew-popover\`, \`ew-tooltip\`, \`ew-toast-region\`, \`ew-slider\`, \`ew-tree\`, \`ew-combobox\`, \`ew-number-field\`, \`ew-file-drop\`, \`ew-split\`, \`ew-calendar\`, \`ew-date-picker\`, \`ew-date-range\`, \`ew-time-picker\`, \`ew-week\`, \`ew-agenda\` via \`dist/era-elements.js\` (package export \`@groovster/elements/era-elements.js\`; published JS imports nothing).
- CSS: link \`@groovster/css/era-widgets.css\` (published CSS must not use at-import). On disk the bundle is \`dist/era-widgets.css\`. OFL WOFF2 faces ship in \`dist/fonts/\` (package export \`@groovster/css/fonts/\`).
- Ornament classes live on the era packs (Neon: \`.ew-hero__stage\` **required** around sun/mountains/grid, plus \`.ew-chrome\` / \`.ew-script\`; Deco: \`.ew-hero__panel\`, stepped frames) — never demo-only \`<style>\`.
- Glow never counts as contrast; no display faces on controls.
- MCP \`validate\` returns exact "change X to Y" fixes.
- Heroes: ${componentList}. Eras: ${eraList}.
- Website recipes live in \`spec/recipes/\`. Read one card at \`generated/llms/recipe-<id>.card.txt\`.
- Agent skill: \`skills/groovster/SKILL.md\`.
`
  );
  outputs.push(rel(getOutRoot(), path.join(rulesDir, 'era-widgets.mdc')));

  writeText(
    path.join(rulesDir, 'AGENTS.md'),
    `# Era Widgets — agent notes (generated)

Use **HTML** with \`ew-*\` classes. Flip eras with \`data-era\` (${eraIds}).

Fidelity is **bands only**: \`data-fidelity-band="whisper|standard|costume"\` (\`default\`/\`signature\` deprecated aliases of \`standard\`).
**Costume is the default** when the attribute is absent; set whisper/standard to opt down.
The band may be on the era element or an ancestor.

\`\`\`html
<link rel="stylesheet" href="node_modules/@groovster/css/dist/era-widgets.css" />
<script src="node_modules/@groovster/elements/dist/era-elements.js"></script>
<div data-era="deco" data-mode="light">
  <button type="button" class="ew-button">Save</button>
</div>
\`\`\`

Ornament: Neon \`.ew-hero\` with required \`.ew-hero__stage\` (sun/mountains/grid) plus \`.ew-chrome\` / \`.ew-script\`; Deco \`.ew-hero__panel\` / stepped frames — documented in \`llms.txt\` and era cards.

MCP tools: list_eras, list_components, get_era_spec, get_component, install, recommend, find_recipe, validate.
\`recommend\` returns the era, fidelity, sections, components, layout, and accessibility rules. Do not open the card after that. Call \`get_component\` for the widget you are about to write.
Load only the llms section you need from \`generated/llms/\`.
Portable skill: \`skills/groovster/SKILL.md\`.
`
  );
  outputs.push(rel(getOutRoot(), path.join(rulesDir, 'AGENTS.md')));

  // Layered llms index already written; add pointer file at repo root for agents
  writeText(outPath('llms.txt'), fs.readFileSync(outPath('generated/llms/llms.txt'), 'utf8'));
  outputs.push('llms.txt');

  return outputs;
}
