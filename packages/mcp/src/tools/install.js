import fs from 'node:fs';
import path from 'node:path';
import { SPEC_ROOT } from '../paths.js';
import { getComponent } from '../load-spec.js';
import { pin } from './shared.js';

const REGISTRY_BASE = (process.env.GROOVSTER_REGISTRY_URL || 'https://groovsterui.com/r').replace(/\/$/, '');

const behavior = JSON.parse(fs.readFileSync(path.join(SPEC_ROOT, 'behavior.json'), 'utf8'));
const widgetScripts = new Map(behavior.modules.flatMap(({ file, components }) => components.map((id) => [id, file])));

export function installTool({ name, target } = {}) {
  const tgt = (target || 'npm').toLowerCase();
  const comp = name ? getComponent(name) : null;
  const lines = [];
  const script = comp ? widgetScripts.get(comp.id) : null;
  if (tgt === 'registry' || tgt === 'shadcn') {
    const id = comp ? comp.id : 'button';
    lines.push(`npx shadcn@latest add ${REGISTRY_BASE}/${id}.json`);
    lines.push(`Registry base: ${REGISTRY_BASE} (override with GROOVSTER_REGISTRY_URL).`);
  } else if (tgt === 'copy' || tgt === 'copy-in') {
    lines.push('Copy packages/css/dist/era-widgets.css into your project.');
    lines.push('Copy packages/css/dist/fonts with that file. The bundle loads ./fonts/*.woff2.');
    if (script) {
      lines.push(
        'Copy packages/elements/dist/era-elements.js (required bundle for hard widgets) and load via <script src="…/era-elements.js">.'
      );
      lines.push(`Optional per-widget file: packages/elements/dist/${script}`);
    } else if (!comp) {
      lines.push('For hard widgets copy packages/elements/dist/era-elements.js.');
    }
    lines.push('Use canonical HTML from get_component; set data-era on a root.');
  } else {
    // Default/npm: packages are unpublished alpha — pack from the checkout (no registry install).
    lines.push('From a checkout: node scripts/install-app.mjs --into <project> --example vanilla');
    lines.push('The command packs the CSS and elements tarballs and installs them in that project. It does not publish and does not install globally.');
    lines.push('Keep packages/css/dist/fonts beside the stylesheet. The bundle loads ./fonts/*.woff2.');
    lines.push(
      'Packages are unpublished alpha — copy or link from the Groovster repo (no published registry package yet).'
    );
    lines.push(
      'Link or copy packages/css/dist/era-widgets.css → node_modules/@groovster/css/dist/era-widgets.css'
    );
    lines.push(
      'Link CSS: <link rel="stylesheet" href="node_modules/@groovster/css/dist/era-widgets.css" />'
    );
    if (script) {
      lines.push(
        'Link or copy packages/elements/dist/era-elements.js → node_modules/@groovster/elements/dist/era-elements.js (required bundle for hard widgets).'
      );
      lines.push('<script src="node_modules/@groovster/elements/dist/era-elements.js"></script>');
      lines.push(`Optional per-widget file: packages/elements/dist/${script}`);
    } else if (!comp) {
      lines.push(
        'For hard widgets, also link/copy packages/elements/dist/era-elements.js → node_modules/@groovster/elements/dist/era-elements.js'
      );
      lines.push('<script src="node_modules/@groovster/elements/dist/era-elements.js"></script>');
    }
  }
  lines.push(
    'Agent skill: copy skills/groovster into .cursor/skills, .claude/skills, or .agents/skills. See docs/agents.md.',
  );
  return pin({
    target: tgt,
    component: comp?.id || null,
    steps: lines,
  });
}
