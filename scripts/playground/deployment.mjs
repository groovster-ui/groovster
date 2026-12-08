import { execFileSync } from 'node:child_process';

function git(root, args) {
  try {
    return execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

export function buildDeploy(root, catalog, env = process.env) {
  const sha = String(env.GIT_SHA || git(root, ['rev-parse', 'HEAD']) || 'local').trim();
  const branch = String(env.GIT_BRANCH || git(root, ['rev-parse', '--abbrev-ref', 'HEAD']) || 'local').trim();
  const builtAt = String(env.SOURCE_DATE || git(root, ['log', '-1', '--format=%cI']) || 'unknown').trim();
  const realSha = /^[0-9a-f]{7,40}$/i.test(sha);
  return {
    sha,
    shortSha: realSha ? sha.slice(0, 7) : sha,
    branch,
    builtAt,
    repo: 'https://github.com/groovster-ui/groovster',
    commitUrl: realSha ? `https://github.com/groovster-ui/groovster/commit/${sha}` : null,
    demoCount: catalog.demos.length,
    eraCount: catalog.eras.length,
  };
}
