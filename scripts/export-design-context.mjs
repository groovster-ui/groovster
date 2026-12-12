import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { loadEraCatalog } from '../tools/gen/src/era-catalog.js';
import { loadDesignLanguages, selectDesignLanguage } from './design-language.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const { values } = parseArgs({ options: { list: { type: 'boolean' }, era: { type: 'string' }, dialect: { type: 'string' }, mode: { type: 'string' }, fidelity: { type: 'string', default: 'standard' } } });
const catalog = loadEraCatalog(root);
if (values.list) {
  console.log(JSON.stringify(catalog.map(e => ({ id: e.id, name: e.name, modes: e.modes, dialects: (e.dialects ?? []).map(d => d.id), fidelity: e.fidelity.bands.map(b => b.id) })), null, 2));
} else {
  const era = catalog.find(e => e.id === values.era);
  if (!era) throw new Error('Select a valid --era from --list');
  const mode = values.mode ?? (era.modes.includes('light') ? 'light' : era.modes[0]);
  if (!era.modes.includes(mode)) throw new Error('Invalid mode');
  const design = selectDesignLanguage(loadDesignLanguages(root, catalog), era, { dialect: values.dialect, fidelity: values.fidelity });
  // Raw canonical tokens are portable source values, not browser-resolved overrides.
  // Dialect-specific colors may differ; the agent must respect selected dialect guidance.
  const tokens = Object.fromEntries([1,2].map(tier => [`tier${tier}`, JSON.parse(readFileSync(new URL(`../spec/tokens/tier${tier}/${era.id}.${mode}.tokens.json`, import.meta.url), 'utf8'))]));
  console.log(JSON.stringify({ era: era.id, mode, ...design, tokens, tokenNote: 'Base era/mode tokens; dialect overrides and CSS expressions are not resolved. Translate to the target without adding dependencies.' }, null, 2));
}
