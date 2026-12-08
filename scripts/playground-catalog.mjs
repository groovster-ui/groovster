import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DEFAULT_EXCLUDE = ['**/baselines/**', '**/node_modules/**'];
const CATEGORIES = [
  ['applications', 'Applications', (id) => id.startsWith('demos/apps/') || id.startsWith('demos/apps-dense/')],
  ['recipes', 'Recipes', (id) => id.startsWith('demos/recipes/')],
  ['reference', 'Reference websites', (id) => id.startsWith('demos/reference/') || id.startsWith('demos/nouveau-sites/') || id.startsWith('demos/constructivist/')],
  ['samples', 'Sample websites', (id) => id.startsWith('demos/samples/')],
  ['showcases', 'Component showcases', (id) => id.startsWith('demos/showcase/')],
  ['experimental', 'Experimental designs', () => true],
];
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function isExcluded(id, patterns = DEFAULT_EXCLUDE) {
  return patterns.some((pattern) => {
    const body = pattern.split('*').map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*');
    return new RegExp(`^${body}$`).test(id);
  });
}

export function listDemoFiles(root, patterns = DEFAULT_EXCLUDE) {
  const files = [];
  walk(path.join(root, 'demos'), root, files);
  return files.filter((id) => !isExcluded(id, patterns)).sort();
}

function walk(dir, root, files) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, root, files);
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push(toPosix(path.relative(root, full)));
  }
}

function toPosix(value) {
  return value.split(path.sep).join('/');
}

function readOverrides(root) {
  const file = path.join(root, 'playground', 'overrides.json');
  if (!fs.existsSync(file)) return { exclude: [], overrides: {} };
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  return {
    exclude: Array.isArray(data.exclude) ? data.exclude : [],
    overrides: data.overrides && typeof data.overrides === 'object' ? data.overrides : {},
  };
}

function textOf(value) {
  return String(value || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (all, ent) => {
      const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
      if (named[ent.toLowerCase()]) return named[ent.toLowerCase()];
      if (ent[0] === '#') {
        const code = ent[1] === 'x' || ent[1] === 'X' ? Number.parseInt(ent.slice(2), 16) : Number.parseInt(ent.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : all;
      }
      return all;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

function clip(value, max) {
  if (value.length <= max) return value;
  const cut = value.slice(0, max);
  const space = cut.lastIndexOf(' ');
  return `${(space > 80 ? cut.slice(0, space) : cut).trim()}…`;
}

function eraRecord(spec) {
  return {
    id: spec.id,
    name: spec.name || spec.id,
    summary: spec.identity?.oneLiner || '',
    modes: Array.isArray(spec.modes) ? spec.modes.filter((mode) => typeof mode === 'string') : [],
    bands: (spec.fidelity?.bands || []).filter((band) => band?.id).map((band) => ({ id: band.id, description: band.description || '' })),
    neverDo: (spec.neverDo || []).filter((item) => typeof item === 'string').slice(0, 3),
    dialects: (spec.dialects || [])
      .map((item) => ({ id: item.id, label: item.label || item.id, description: item.description || '' }))
      .filter((item) => item.id),
  };
}

function loadEras(root) {
  const dir = path.join(root, 'spec', 'eras');
  const eras = [];
  if (fs.existsSync(dir)) {
    for (const name of fs.readdirSync(dir)) {
      const specPath = path.join(dir, name, 'era.spec.json');
      if (!fs.existsSync(specPath)) continue;
      eras.push(eraRecord(JSON.parse(fs.readFileSync(specPath, 'utf8'))));
    }
  }
  const manifestPath = path.join(root, 'generated', 'manifest.json');
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const known = new Set(eras.map((era) => era.id));
    for (const id of manifest.eras || []) {
      if (!known.has(id)) eras.push({ id, name: id, summary: '', modes: [], bands: [], neverDo: [], dialects: [] });
    }
    const specIds = new Set(eras.map((era) => era.id));
    const manifestIds = new Set(manifest.eras || []);
    const onlySpec = [...known].filter((id) => !manifestIds.has(id));
    const onlyManifest = [...manifestIds].filter((id) => !specIds.has(id) && known.has(id));
    if (onlySpec.length) console.error(`playground catalog: eras in spec but not generated/manifest.json: ${onlySpec.join(', ')}`);
    if (onlyManifest.length) console.error(`playground catalog: eras in manifest without a name in spec: ${onlyManifest.join(', ')}`);
  }
  eras.sort((a, b) => a.id.localeCompare(b.id));
  return eras;
}

function authoredFrom(html) {
  const rootTag = html.match(/<[^>]*\bdata-groovster-root\b[^>]*>/i)?.[0]
    || html.match(/<[^>]*\bdata-era="[^"]+"[^>]*>/i)?.[0]
    || '';
  const pick = (name) => rootTag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] || null;
  const eras = [...html.matchAll(/\bdata-era="([^"]+)"/g)].map((match) => match[1]);
  const unique = [...new Set(eras)];
  const era = unique.length > 1 && !html.includes('data-groovster-root') ? null : pick('data-era');
  return {
    era,
    mode: pick('data-mode'),
    fidelity: pick('data-fidelity-band'),
    dialect: pick('data-dialect'),
    density: pick('data-density') || 'comfortable',
    ...(unique.length > 1 ? { eras: unique } : {}),
  };
}

function scriptBodies(root, id, html) {
  const bodies = [];
  const sources = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map((match) => match[1]);
  const demoDir = path.dirname(path.join(root, id));
  for (const src of sources) {
    if (!src || src.startsWith('http:') || src.startsWith('https:') || src.startsWith('//')) continue;
    const file = path.resolve(demoDir, src.split('?')[0]);
    const safeRoot = path.resolve(root);
    if (file !== safeRoot && !file.startsWith(`${safeRoot}${path.sep}`)) continue;
    if (fs.existsSync(file) && fs.statSync(file).isFile()) bodies.push(fs.readFileSync(file, 'utf8'));
  }
  for (const match of html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) bodies.push(match[1]);
  return { sources, blob: bodies.join('\n') };
}

function blankControls() {
  return { era: false, mode: false, fidelity: false, dialect: false, density: false, embed: false };
}

function scriptName(src) {
  return src.split('?')[0].split('/').pop();
}

export function detectControls(html, sources, blob) {
  if (sources.some((src) => scriptName(src) === 'style-lab.js')) {
    return { era: 'page', mode: 'page', fidelity: 'page', dialect: 'page', density: 'page', embed: false };
  }
  if (sources.some((src) => scriptName(src) === 'shell.js' || scriptName(src) === 'switch.js')) {
    return { era: 'query', mode: 'query', fidelity: 'query', dialect: 'query', density: 'query', embed: true };
  }
  const controls = blankControls();
  if (/URLSearchParams/.test(blob) && /params\.get\(/.test(blob)) {
    for (const key of ['era', 'mode', 'dialect', 'density']) {
      if (blob.includes(`'${key}'`) || blob.includes(`"${key}"`)) controls[key] = 'query';
    }
    if (['band', 'fidelity'].some((key) => blob.includes(`'${key}'`) || blob.includes(`"${key}"`))) controls.fidelity = 'query';
    if (blob.includes('embed')) controls.embed = true;
  }
  if (controls.era !== 'query' && /data-era-switch|data-skin-mount|data-pick-era|data-skin-era/.test(html)) controls.era = 'page';
  if (controls.mode !== 'query' && /data-mode-switch|data-skin-mode|data-pick-mode|data-set-mode/.test(html)) controls.mode = 'page';
  if (controls.fidelity !== 'query' && /data-band-switch|data-skin-band|data-fidelity/.test(html)) controls.fidelity = 'page';
  if (controls.dialect !== 'query' && /data-dialect-switch/.test(html)) controls.dialect = 'page';
  if (controls.density !== 'query' && /id=["']density["']|data-density-switch/.test(html)) controls.density = 'page';
  return controls;
}

function categoryFor(id, override) {
  if (override && CATEGORIES.some(([key]) => key === override)) return override;
  return CATEGORIES.find(([, , test]) => test(id))[0];
}

function chooseTitle(html, id) {
  const title = textOf(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '');
  const h1 = textOf(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '');
  if (title && !/^(home|index|demo|test)$/i.test(title)) return title;
  if (h1) return h1;
  if (title) return title;
  const parts = id.split('/');
  return parts.at(-1) === 'index.html' ? parts.at(-2) : parts.at(-1).replace(/\.html$/, '');
}

function chooseDescription(html, title, categoryLabel, authored, eraName) {
  const meta = html.match(/<meta\b[^>]*name=["']description["'][^>]*>/i)?.[0]
    || html.match(/<meta\b[^>]*content=["'][^"']*["'][^>]*name=["']description["'][^>]*>/i)?.[0]
    || '';
  const content = meta.match(/content=["']([^"']*)["']/i)?.[1];
  if (content && textOf(content)) return clip(textOf(content), 180);
  for (const match of html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
    const text = textOf(match[1]);
    if (text.length > 40) return clip(text, 180);
  }
  const era = authored.era ? ` Authored for ${eraName(authored.era)}.` : '';
  return clip(`${title}. ${categoryLabel}.${era}`, 180);
}

const REVIEW_PAIR = 2;
const REVIEW_CAP = 48;

export function parsePlateName(filename, stem, eraIds) {
  const base = filename.replace(/\.[^.]+$/, '');
  if (/(^|-)390($|-)/.test(base)) return null;
  if (base !== stem && !base.startsWith(`${stem}-`)) return null;
  let rest = base === stem ? '' : base.slice(stem.length + 1);
  let mode = '';
  if (rest.endsWith('-light')) { mode = 'light'; rest = rest.slice(0, -'-light'.length); }
  else if (rest.endsWith('-dark')) { mode = 'dark'; rest = rest.slice(0, -'-dark'.length); }
  else if (rest === 'light' || rest === 'dark') { mode = rest; rest = ''; }
  if (rest && eraIds.length && !eraIds.includes(rest)) return null;
  return { era: rest, mode };
}

export function chooseReviewPlates(files, stem, eraIds, authoredEra) {
  const parsed = [];
  for (const file of files) {
    const plate = parsePlateName(path.basename(file), stem, eraIds);
    if (!plate) continue;
    parsed.push({ file, era: plate.era, mode: plate.mode });
  }
  const byEra = new Map();
  for (const plate of parsed) {
    if (!plate.mode) continue;
    const bucket = byEra.get(plate.era) || {};
    if (!bucket[plate.mode]) bucket[plate.mode] = plate;
    byEra.set(plate.era, bucket);
  }
  const preferred = [authoredEra, ...[...byEra.keys()].filter(Boolean).sort()];
  for (const era of preferred) {
    const bucket = byEra.get(era);
    if (bucket?.light && bucket?.dark) return [bucket.light, bucket.dark];
  }
  return parsed.slice(0, REVIEW_PAIR);
}

function baselineFiles(root, id) {
  const dir = path.dirname(id);
  const folders = [path.join(root, path.dirname(dir), 'baselines'), path.join(root, dir, 'baselines')];
  const files = [];
  for (const folder of folders) {
    if (!fs.existsSync(folder)) continue;
    for (const file of fs.readdirSync(folder)) {
      if (!/\.(jpe?g|png|webp)$/i.test(file)) continue;
      files.push(path.join(folder, file));
    }
  }
  return files;
}

function demoStem(id) {
  const dir = path.dirname(id);
  return path.basename(id) === 'index.html' ? path.basename(dir) : path.basename(id, '.html');
}

function findThumbnail(root, id, era) {
  const dir = path.dirname(id);
  const name = path.basename(id) === 'index.html' ? path.basename(dir) : path.basename(id, '.html');
  const folders = [path.join(root, path.dirname(dir), 'baselines'), path.join(root, dir, 'baselines')];
  const files = [];
  for (const folder of folders) {
    if (!fs.existsSync(folder)) continue;
    for (const file of fs.readdirSync(folder)) {
      if (!/\.(jpe?g|png|webp)$/i.test(file) || /390/.test(file)) continue;
      if (file === name || file.startsWith(`${name}-`) || file.startsWith(`${name}.`)) files.push(path.join(folder, file));
    }
  }
  if (!files.length) return null;
  const prefer = [`${name}-${era}-light.`, `${name}-light.`, `${name}-${era}.`];
  for (const stem of prefer) {
    const hit = files.find((file) => path.basename(file).startsWith(stem));
    if (hit) return hit;
  }
  return files.sort()[0];
}

function loadComponents(root) {
  const dir = path.join(root, 'spec', 'components');
  if (!fs.existsSync(dir)) return [];
  const components = [];
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.json')) continue;
    const spec = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    if (!spec.id || typeof spec.canonicalHtml !== 'string') continue;
    const group = Object.values(spec.variants || {}).find((item) => Array.isArray(item?.values) && item.values.length);
    components.push({
      id: spec.id,
      name: spec.name || spec.id,
      summary: spec.summary || '',
      className: spec.className || '',
      canonicalHtml: spec.canonicalHtml,
      states: (spec.states || [])
        .filter((item) => item?.name)
        .map((item) => ({ name: item.name, description: item.description || '', selector: item.selector || '' })),
      variant: group ? {
        attribute: group.attribute || 'data-variant',
        values: group.values,
        default: group.default || group.values[0],
      } : null,
      do: (spec.do || []).filter((item) => typeof item === 'string').slice(0, 3),
      dont: (spec.dont || []).filter((item) => typeof item === 'string').slice(0, 3),
    });
  }
  components.sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  return components;
}

function thumbPublic(id, source) {
  const ext = path.extname(source).toLowerCase() || '.jpg';
  const name = `${id.replace(/\.html$/, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')}${ext}`;
  return { name, url: `/playground/thumbs/${name}` };
}

export function buildCatalog(root, extra = {}) {
  const file = extra.ignoreFile ? { exclude: [], overrides: {} } : readOverrides(root);
  const patterns = [...DEFAULT_EXCLUDE, ...file.exclude, ...(extra.exclude || [])];
  const overrides = { ...file.overrides, ...(extra.overrides || {}) };
  const eras = loadEras(root);
  const components = loadComponents(root);
  const eraName = (id) => eras.find((era) => era.id === id)?.name || id;
  const eraIds = eras.map((era) => era.id);
  let reviewCount = 0;
  const labels = new Map(CATEGORIES.map(([id, label]) => [id, label]));
  const demos = [];
  for (const id of listDemoFiles(root, patterns)) {
    const html = fs.readFileSync(path.join(root, id), 'utf8');
    const override = overrides[id] || {};
    const { sources, blob } = scriptBodies(root, id, html);
    const controls = detectControls(html, sources, blob);
    const authored = authoredFrom(html);
    const category = categoryFor(id, override.category);
    const title = override.title || chooseTitle(html, id);
    const description = override.description || chooseDescription(html, title, labels.get(category), authored, eraName);
    const source = findThumbnail(root, id, authored.era);
    const thumb = source ? thumbPublic(id, source) : null;
    const stem = demoStem(id);
    let plates = [];
    if (reviewCount < REVIEW_CAP) {
      const chosen = chooseReviewPlates(baselineFiles(root, id), stem, eraIds, authored.era).slice(0, REVIEW_PAIR);
      plates = chosen.map((plate) => {
        const ext = path.extname(plate.file).toLowerCase() || '.jpg';
        const slot = plate.mode || 'plate';
        const name = `${id.replace(/\.html$/, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')}-${plate.era || 'plate'}-${slot}${ext}`;
        const modeLabel = plate.mode === 'dark' ? 'Dark' : plate.mode === 'light' ? 'Light' : 'Plate';
        return {
          url: `/playground/review/${name}`,
          source: path.resolve(plate.file),
          era: plate.era,
          mode: plate.mode,
          label: `${eraName(plate.era) || 'Plate'} · ${modeLabel}`,
        };
      });
      reviewCount += plates.length;
    }
    demos.push({
      id,
      path: `/${id}`,
      title,
      description,
      category,
      featured: Boolean(override.featured),
      thumbnail: thumb?.url || null,
      thumbnailSource: source ? path.resolve(source) : null,
      plates,
      authored,
      controls,
    });
  }
  const order = new Map(CATEGORIES.map(([id], index) => [id, index]));
  demos.sort((a, b) => order.get(a.category) - order.get(b.category) || a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
  return {
    categories: CATEGORIES.map(([id, label]) => ({ id, label })),
    eras,
    components,
    demos,
  };
}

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

export function writePlayground(root = repoRoot, env = process.env) {
  const catalog = buildCatalog(root);
  const deploy = buildDeploy(root, catalog, env);
  const thumbs = path.join(root, 'playground', 'thumbs');
  const review = path.join(root, 'playground', 'review');
  fs.rmSync(thumbs, { recursive: true, force: true });
  fs.rmSync(review, { recursive: true, force: true });
  fs.mkdirSync(thumbs, { recursive: true });
  fs.mkdirSync(review, { recursive: true });
  const demos = catalog.demos.map((demo) => {
    if (demo.thumbnail && demo.thumbnailSource) fs.copyFileSync(demo.thumbnailSource, path.join(thumbs, path.basename(demo.thumbnail)));
    const plates = (demo.plates || []).map((plate) => {
      if (plate.source) fs.copyFileSync(plate.source, path.join(review, path.basename(plate.url)));
      const published = { ...plate };
      delete published.source;
      return published;
    });
    const published = { ...demo, plates };
    delete published.thumbnailSource;
    return published;
  });
  const body = { categories: catalog.categories, eras: catalog.eras, components: catalog.components, demos };
  fs.writeFileSync(path.join(root, 'playground', 'catalog.json'), `${JSON.stringify(body, null, 2)}\n`);
  fs.writeFileSync(path.join(root, 'playground', 'deploy.json'), `${JSON.stringify(deploy, null, 2)}\n`);
  console.log(`playground catalog: ${demos.length} demos, ${catalog.eras.length} eras`);
  return { catalog: body, deploy };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) writePlayground();
