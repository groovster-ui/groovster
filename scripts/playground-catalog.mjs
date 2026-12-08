import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadComponents as loadComponentSpecs } from '../tools/gen/src/component-catalog.js';

import { authoredFrom, scriptBodies, detectControls, chooseTitle, chooseDescription } from './playground/html-metadata.mjs';
import { REVIEW_CAP, REVIEW_PAIR, chooseReviewPlates, baselineFiles, demoStem, findThumbnail, thumbPublic } from './playground/review-plates.mjs';
import { buildDeploy } from './playground/deployment.mjs';
export { detectControls, buildDeploy };
export { parsePlateName, chooseReviewPlates } from './playground/review-plates.mjs';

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
    const manifestIds = new Set(manifest.eras || []);
    const onlySpec = [...known].filter((id) => !manifestIds.has(id));
    const onlyManifest = [...manifestIds].filter((id) => !known.has(id));
    if (onlySpec.length) console.error(`playground catalog: eras in spec but not generated/manifest.json: ${onlySpec.join(', ')}`);
    if (onlyManifest.length) console.error(`playground catalog: eras in manifest without a name in spec: ${onlyManifest.join(', ')}`);
  }
  eras.sort((a, b) => a.id.localeCompare(b.id));
  return eras;
}

function categoryFor(id, override) {
  if (override && CATEGORIES.some(([key]) => key === override)) return override;
  return CATEGORIES.find(([, , test]) => test(id))[0];
}

function loadComponents(root) {
  const dir = path.join(root, 'spec', 'components');
  if (!fs.existsSync(dir)) return [];
  const components = [];
  for (const spec of loadComponentSpecs(root)) {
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
