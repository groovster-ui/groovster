import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';

const { values } = parseArgs({ options: { dir: { type: 'string' } } });
if (!values.dir) throw new Error('Usage: node scripts/report-design-transfer.mjs --dir DIR');
const dimensions = ['authenticity', 'composition', 'consistency', 'usability', 'completeness'];
const runs = [];
for (const entry of await readdir(values.dir, { withFileTypes: true })) {
  if (!entry.isDirectory() || !/^model-[123]-(web|cinnamon|retrodeck|arcane|home-assistant)-(control|groovster)$/.test(entry.name)) continue;
  const run = JSON.parse(await readFile(path.join(values.dir, entry.name, 'result.json'), 'utf8'));
  if (run.id !== entry.name || run.id !== `model-${run.modelSlot}-${run.target}-${run.arm}`) throw new Error('Mismatched run ID');
  if (!['not-run','failed','completed'].includes(run.status)) throw new Error('Invalid status: ' + run.id);
  if (run.status === 'completed' && (!run.modelVersion || !run.targetVersion || !run.artifacts?.length)) throw new Error('Missing completion evidence: ' + run.id);
  const scores = {};
  const reviews = run.reviewerScores ?? [];
  for (const dimension of dimensions) {
    const numbers = reviews.map(r => r[dimension]).filter(n => n != null);
    if (numbers.some(n => !Number.isInteger(n) || n < 1 || n > 5)) throw new Error('Invalid review score: ' + run.id);
    scores[dimension] = numbers.length ? numbers.reduce((a,b) => a+b,0)/numbers.length : null;
  }
  runs.push({ ...run, scores });
}
const pairs = [];
for (const control of runs.filter(r => r.arm === 'control')) {
  const treatment = runs.find(r => r.modelSlot === control.modelSlot && r.target === control.target && r.arm === 'groovster');
  if (!treatment || control.status !== 'completed' || treatment.status !== 'completed') continue;
  if (control.modelVersion !== treatment.modelVersion || control.targetVersion !== treatment.targetVersion) throw new Error('Unmatched versions: ' + control.id);
  const delta = Object.fromEntries(dimensions.map(d => [d, control.scores[d] == null || treatment.scores[d] == null ? null : treatment.scores[d] - control.scores[d]]));
  const metricDelta = key => Number.isFinite(treatment[key]) && Number.isFinite(control[key]) ? treatment[key] - control[key] : null;
  pairs.push({ target: control.target, modelSlot: control.modelSlot, delta, inputTokensDelta: metricDelta('inputTokens'), outputTokensDelta: metricDelta('outputTokens'), elapsedSecondsDelta: metricDelta('elapsedSeconds') });
}
console.log(JSON.stringify({ expectedRuns: 30, foundRuns: runs.length, completed: runs.filter(r=>r.status==='completed').length, failed: runs.filter(r=>r.status==='failed').length, pairedComparisons: pairs, note: 'Null means missing evidence; no scores are imputed.' }, null, 2));
