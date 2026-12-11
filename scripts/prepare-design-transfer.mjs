import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { loadEraCatalog } from '../tools/gen/src/era-catalog.js';
import { loadDesignLanguages, selectDesignLanguage } from './design-language.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const { values } = parseArgs({ options: { plan: { type: 'string' }, out: { type: 'string' } } });
if (!values.plan || !values.out) throw new Error('Usage: node scripts/prepare-design-transfer.mjs --plan FILE --out DIR');
const plan = JSON.parse(await readFile(values.plan, 'utf8'));
if (plan.version !== 1 || !Array.isArray(plan.runs) || plan.runs.length !== 30) throw new Error('Invalid experiment plan');
const catalog = loadEraCatalog(root);
const design = selectDesignLanguage(loadDesignLanguages(root, catalog), catalog.find(e => e.id === 'deco'), { fidelity: 'standard' });
const workflow = await readFile(path.join(root, 'skills/groovster/platforms.md'), 'utf8');
const common = 'Use the pinned target version and fixture data supplied by the experiment operator. Work only in your assigned clean workspace. Do not consult existing Groovster demos. Record actual token usage where available. If installation or visual verification is impossible, explicitly report the limitation. Do not fabricate evidence.';
const seen = new Set();
for (const run of plan.runs) {
  if (!/^model-[123]-(web|cinnamon|retrodeck|arcane|home-assistant)-(control|groovster)$/.test(run.id) ||
      run.id !== `model-${run.modelSlot}-${run.target}-${run.arm}` || seen.has(run.id) || typeof run.prompt !== 'string')
    throw new Error('Invalid or duplicate run: ' + run.id);
  seen.add(run.id);
}
for (const run of plan.runs) {
  const dir = path.join(values.out, run.id);
  await mkdir(dir, { recursive: true });
  const treatment = run.arm === 'groovster' ? '\n\nDesign guidance:\n' + JSON.stringify(design, null, 2) + '\n\n' + workflow : '';
  await writeFile(path.join(dir, 'prompt.md'), run.prompt + '\n\n' + common + treatment + '\n', { flag: 'wx' });
  await writeFile(path.join(dir, 'result.json'), JSON.stringify({ ...run, status: 'not-run' }, null, 2) + '\n', { flag: 'wx' });
}
console.log('Prepared 30 isolated prompt packets; no models invoked.');
