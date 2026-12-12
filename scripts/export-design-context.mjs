import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { loadEraCatalog } from '../design/catalog.mjs';
import { loadDesignLanguages, selectDesignLanguage } from './design-language.mjs';
import { resolveBaseTokens } from './portable-tokens.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const { values } = parseArgs({ options: { list: { type: 'boolean' }, era: { type: 'string' }, dialect: { type: 'string' }, mode: { type: 'string' }, fidelity: { type: 'string', default: 'standard' }, profile: { type: 'string', default: 'standard' } } });
const catalog = loadEraCatalog(root);
if (!['compact', 'standard', 'comprehensive'].includes(values.profile)) throw new Error('Invalid profile');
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
  const semanticTokens = resolveBaseTokens(tokens.tier1, tokens.tier2);
  const tokenNote = 'Base era/mode tokens only. Dialect overrides are not resolved; selected dialect descriptions take precedence over conflicting base guidance. Literal OKLCH colors may be converted to 8-bit sRGB with clipping disclosed; unsupported expressions are not portable values.';
  const context = { era: era.id, mode, ...design, profile: values.profile, semanticTokens, tokenNote };
  if (values.profile !== 'compact') context.tokens = tokens;
  if (values.profile === 'comprehensive') {
    context.platformAdaptation = readFileSync(new URL('../skills/groovster/platforms.md', import.meta.url), 'utf8');
    context.validationWorkflow = readFileSync(new URL('../skills/groovster/SKILL.md', import.meta.url), 'utf8').split('## Optional legacy web references')[0].trim();
  }
  console.log(JSON.stringify(context, null, values.profile === 'compact' ? 0 : 2));
}
