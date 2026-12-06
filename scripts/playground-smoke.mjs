const base = process.env.PLAYGROUND_BASE || 'http://127.0.0.1:8085';

async function waitHealth() {
  let last = 'no response';
  for (let attempt = 0; attempt < 20; attempt += 1) {
    try {
      const response = await fetch(new URL('/healthz', base));
      if (response.ok && (await response.text()).trim() === 'ok') return;
      last = `status ${response.status}`;
    } catch (error) { last = error.message; }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`healthz failed: ${last}`);
}

function assertCache(headers, label) {
  const cache = headers.get('cache-control') || '';
  if (!/no-cache/.test(cache)) throw new Error(`${label} cache-control is "${cache}"`);
  if (!headers.get('x-content-type-options')) throw new Error(`${label} missing nosniff`);
}

await waitHealth();
const root = await fetch(new URL('/', base), { redirect: 'manual' });
if (root.status !== 302 && root.status !== 301) throw new Error(`expected redirect from /, got ${root.status}`);
const location = root.headers.get('location') || '';
if (!location.endsWith('/playground/')) throw new Error(`redirect location ${location}`);

const checks = [
  ['/playground/', 'text/html'],
  ['/playground/playground.js', 'javascript'],
  ['/playground/preview-url.mjs', 'javascript'],
  ['/playground/catalog.json', 'json'],
  ['/playground/deploy.json', 'json'],
  ['/packages/css/dist/era-widgets.css', 'text/css'],
  ['/packages/elements/dist/era-elements.js', 'javascript'],
  ['/packages/css/dist/fonts/WorkSans-Regular.woff2', 'font/woff2'],
  ['/demos/showcase/style-lab.html', 'text/html'],
  ['/generated/manifest.json', 'json'],
  ['/spec/eras/neutral/era.spec.json', 'json'],
];
for (const [path, type] of checks) {
  const response = await fetch(new URL(path, base));
  if (!response.ok) throw new Error(`${path} ${response.status}`);
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes(type)) throw new Error(`${path} content-type ${contentType}`);
  assertCache(response.headers, path);
  if (path.endsWith('.css') && !response.headers.get('etag')) throw new Error(`${path} missing etag`);
}

const deploy = await (await fetch(new URL('/playground/deploy.json', base), { cache: 'no-store' })).json();
if (!deploy.sha || !deploy.demoCount || !deploy.eraCount || !deploy.repo) throw new Error(`incomplete deploy.json ${JSON.stringify(deploy)}`);
if (process.env.EXPECT_SHA && deploy.sha !== process.env.EXPECT_SHA) throw new Error(`sha ${deploy.sha} != ${process.env.EXPECT_SHA}`);
const catalog = await (await fetch(new URL('/playground/catalog.json', base), { cache: 'no-store' })).json();
if (catalog.demos.length !== deploy.demoCount || catalog.eras.length !== deploy.eraCount) throw new Error('deploy counts do not match the catalog');
console.log(`playground smoke ok ${deploy.shortSha} ${deploy.demoCount} demos ${deploy.eraCount} eras`);
