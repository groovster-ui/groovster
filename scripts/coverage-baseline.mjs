/** Produce the initial known-issues allowlist from an independently measured baseline. */
import fs from 'node:fs';
import { coverageRegressions } from './component-coverage.mjs';
const [baselinePath, currentPath, sourceCommit, outputPath] = process.argv.slice(2);
if (!baselinePath || !currentPath || !sourceCommit || !outputPath) throw new Error('Expected baseline report, current report, baseline commit, output path');
const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
const current = JSON.parse(fs.readFileSync(currentPath, 'utf8'));
if (baseline.counts.cells !== baseline.counts.expected || current.counts.cells !== current.counts.expected) throw new Error('Incomplete measurements');
const known = coverageRegressions(baseline, { issues: [], focusMisses: [] });
const result = { sourceCommit, known };
const regressions = coverageRegressions(current, result);
console.log(JSON.stringify({ baselineCells: baseline.counts.cells, currentCells: current.counts.cells, known: known.length, regressions }, null, 2));
if (regressions.length) throw new Error('New visual findings; do not rebaseline them');
// Tighten the allowlist to the observed remaining issues; never add new ones.
result.known = coverageRegressions(current, { issues: [], focusMisses: [] });
fs.writeFileSync(outputPath, JSON.stringify(result, null, 2) + '\n');
