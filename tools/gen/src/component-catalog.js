import path from 'node:path';
import { REPO_ROOT } from './paths.js';
import { listFiles, readJson } from './io.js';

/** Canonical component inventory shared by generators and coverage checks. */
export function loadComponents(repoRoot = REPO_ROOT) {
  return listFiles(path.join(repoRoot, 'spec/components'), (file) => file.endsWith('.json'))
    .map(readJson)
    .sort((a, b) => a.id.localeCompare(b.id));
}
