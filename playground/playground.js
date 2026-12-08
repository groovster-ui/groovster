import { previewQuery } from './preview-url.mjs';
import { safeWorkbenchHref, specimenHref } from './workbench-state.mjs';

const STORE = 'groovster-playground';
const PRESETS = { desktop: [1280, 800], tablet: [768, 1024], mobile: [390, 844] };
const MODES = [['light', 'Light'], ['dark', 'Dark']];
const BANDS = [['whisper', 'Whisper'], ['standard', 'Standard'], ['costume', 'Costume']];
const DENSITIES = [['comfortable', 'Comfortable'], ['compact', 'Compact']];

const pageKind = document.querySelector('.pg-app')?.dataset.page || '';
const byId = (id) => document.getElementById(id);

function loadStore() {
  try { return JSON.parse(localStorage.getItem(STORE) || '{}'); } catch { return {}; }
}
function saveStore(patch) {
  localStorage.setItem(STORE, JSON.stringify({ ...loadStore(), ...patch }));
}
function clamp(value, fallback) {
  const number = Number(value);
  if (!Number.isInteger(number)) return fallback;
  return Math.min(2400, Math.max(240, number));
}
function eraName(catalog, id) {
  return catalog.eras.find((era) => era.id === id)?.name || id || 'Authored';
}
function demoMap(catalog) {
  return new Map(catalog.demos.map((demo) => [demo.id, demo]));
}
function defaultDemo(catalog) {
  return catalog.demos.find((demo) => demo.category === 'applications' && demo.controls.era === 'query') || catalog.demos[0];
}
function option(value, label) {
  const node = document.createElement('option');
  node.value = value;
  node.textContent = label;
  return node;
}
function fillSelect(select, entries, value) {
  select.replaceChildren(...entries.map(([id, label]) => option(id, label)));
  if ([...select.options].some((item) => item.value === value)) select.value = value;
}
function supportNote(catalog, demo) {
  const labels = { era: 'Era', mode: 'Mode', fidelity: 'Fidelity', dialect: 'Dialect', density: 'Density' };
  const playground = [];
  const inside = [];
  for (const [key, label] of Object.entries(labels)) {
    if (demo.controls[key] === 'query') playground.push(label);
    else if (demo.controls[key] === 'page') inside.push(label);
  }
  const bits = [];
  if (demo.authored.eras?.length > 1 && demo.controls.era !== 'query') bits.push('This page shows more than one era.');
  else if (demo.authored.era && demo.controls.era !== 'query') bits.push(`Authored for ${eraName(catalog, demo.authored.era)}.`);
  else if (demo.controls.era === 'query') bits.push('Era follows the playground selector.');
  if (playground.length) bits.push(`Playground controls: ${playground.join(', ')}.`);
  if (inside.length) bits.push(`Change inside the demo: ${inside.join(', ')}.`);
  if (!playground.length && !inside.length) bits.push('This demonstration keeps its authored appearance.');
  return bits.join(' ');
}
function lookFrom(demo, state, suffix) {
  const key = (name) => (suffix ? state[`${name}${suffix}`] : state[name]);
  return {
    era: key('era') || demo?.authored.era || '',
    mode: key('mode') || demo?.authored.mode || 'light',
    band: key('band') || demo?.authored.fidelity || 'costume',
    dialect: key('dialect') || '',
    density: key('density') || demo?.authored.density || 'comfortable',
  };
}
function dimensions(state) {
  if (PRESETS[state.viewport]) return PRESETS[state.viewport];
  return [clamp(state.width, 1280), clamp(state.height, 800)];
}
function mountFrame(iframe, demo, look, size) {
  iframe.title = demo ? demo.title : 'Demonstration';
  if (size) {
    iframe.style.width = `${size[0]}px`;
    iframe.style.height = `${size[1]}px`;
    iframe.width = String(size[0]);
    iframe.height = String(size[1]);
  }
  if (!demo) { iframe.removeAttribute('src'); delete iframe.dataset.src; return; }
  const next = previewQuery(demo, look);
  if (iframe.dataset.src !== next) { iframe.dataset.src = next; iframe.src = next; }
}
function bootChrome() {
  const mode = loadStore().portalMode === 'dark' ? 'dark' : 'light';
  const root = document.querySelector('.pg-app');
  if (root) root.dataset.mode = mode;
  const button = byId('pg-mode');
  if (!button) return;
  button.setAttribute('aria-pressed', mode === 'dark' ? 'true' : 'false');
  button.textContent = mode === 'dark' ? 'Light portal' : 'Dark portal';
  button.addEventListener('click', () => {
    const next = root.dataset.mode === 'dark' ? 'light' : 'dark';
    root.dataset.mode = next;
    saveStore({ portalMode: next });
    button.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
    button.textContent = next === 'dark' ? 'Light portal' : 'Dark portal';
  });
}
function renderMeta(data) {
  const node = byId('pg-meta');
  if (!node) return;
  node.replaceChildren();
  if (!data) { node.textContent = 'Deployment details are unavailable.'; return; }
  if (data.commitUrl) {
    const sha = document.createElement('a');
    sha.className = 'ew-link';
    sha.href = data.commitUrl;
    sha.textContent = data.shortSha;
    node.append(sha);
  } else node.append(document.createTextNode(data.shortSha));
  node.append(document.createTextNode(` · ${data.branch} · ${data.builtAt} · ${data.demoCount} demos · ${data.eraCount} eras · `));
  const repo = document.createElement('a');
  repo.className = 'ew-link';
  repo.href = data.repo;
  repo.textContent = 'Repository';
  node.append(repo);
}
function watchDeploy() {
  let seen = '';
  const read = async () => {
    const response = await fetch('deploy.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  };
  const tick = async () => {
    if (document.hidden) return;
    try {
      const data = await read();
      if (!seen) { seen = data.sha; renderMeta(data); return; }
      if (data.sha && data.sha !== seen) byId('pg-update')?.removeAttribute('hidden');
    } catch { /* keep the open page usable */ }
  };
  byId('pg-refresh')?.addEventListener('click', () => location.reload());
  tick();
  setInterval(tick, 60000);
  document.addEventListener('visibilitychange', tick);
}
function bootCatalog(catalog) {
  const params = new URLSearchParams(location.search);
  const store = loadStore();
  const state = {
    q: params.get('q') ?? store.q ?? '',
    category: params.get('category') || store.category || 'all',
    era: params.get('era') || store.era || 'all',
  };
  const query = byId('pg-q');
  const category = byId('pg-category');
  const era = byId('pg-era');
  const grid = byId('pg-grid');
  const count = byId('pg-count');
  const empty = byId('pg-empty');
  query.value = state.q;
  fillSelect(category, [['all', 'All categories'], ...catalog.categories.map((item) => [item.id, item.label])], state.category);
  fillSelect(era, [['all', 'All eras'], ...catalog.eras.map((item) => [item.id, item.name])], state.era);
  const labels = new Map(catalog.categories.map((item) => [item.id, item.label]));
  const paint = () => {
    state.q = query.value;
    state.category = category.value;
    state.era = era.value;
    const needle = state.q.trim().toLowerCase();
    const visible = catalog.demos.filter((demo) => {
      if (state.category !== 'all' && demo.category !== state.category) return false;
      if (state.era !== 'all' && demo.controls.era !== 'query' && demo.authored.era !== state.era && !demo.authored.eras?.includes(state.era)) return false;
      if (!needle) return true;
      const hay = `${demo.title} ${demo.description} ${demo.category} ${demo.id} ${demo.authored.era || ''}`.toLowerCase();
      return hay.includes(needle);
    });
    grid.replaceChildren(...visible.map((demo) => card(catalog, demo, labels)));
    count.textContent = `${visible.length} of ${catalog.demos.length} demonstrations`;
    empty.hidden = visible.length !== 0;
    const next = new URLSearchParams();
    if (state.q) next.set('q', state.q);
    if (state.category !== 'all') next.set('category', state.category);
    if (state.era !== 'all') next.set('era', state.era);
    const qs = next.toString();
    history.replaceState(null, '', `${location.pathname}${qs ? `?${qs}` : ''}`);
    saveStore({ q: state.q, category: state.category, era: state.era });
  };
  byId('pg-filters').addEventListener('submit', (event) => event.preventDefault());
  query.addEventListener('input', paint);
  category.addEventListener('change', paint);
  era.addEventListener('change', paint);
  paint();
}
function card(catalog, demo, labels) {
  const article = document.createElement('article');
  article.className = 'ew-card pg-card';
  article.dataset.demoId = demo.id;
  const header = document.createElement('header');
  header.className = 'ew-card__header';
  const title = document.createElement('h2');
  title.textContent = demo.title;
  header.append(title);
  const body = document.createElement('div');
  body.className = 'ew-card__body';
  if (demo.thumbnail) {
    const image = document.createElement('img');
    image.className = 'pg-thumb';
    image.src = demo.thumbnail;
    image.alt = '';
    image.addEventListener('error', () => image.remove());
    body.append(image);
  }
  const copy = document.createElement('p');
  copy.textContent = demo.description;
  const tags = document.createElement('p');
  tags.className = 'pg-tags';
  const eraTag = demo.controls.era === 'query'
    ? 'Switchable era'
    : demo.controls.era === 'page'
      ? `${eraName(catalog, demo.authored.era)} · in the demo`
      : eraName(catalog, demo.authored.era);
  for (const label of [labels.get(demo.category), eraTag, demo.featured ? 'Featured' : '']) {
    if (!label) continue;
    const tag = document.createElement('span');
    tag.textContent = label;
    tags.append(tag);
  }
  const actions = document.createElement('div');
  actions.className = 'pg-actions';
  actions.append(
    link('Open', demo.path, false),
    link('Compare', `compare.html?demo=${encodeURIComponent(demo.id)}`, true),
    link('Workbench', `workbench.html?subject=site&demo=${encodeURIComponent(demo.id)}&axis=era`, true),
    link('Full screen', `frame.html?demo=${encodeURIComponent(demo.id)}`, true),
  );
  body.append(copy, tags, actions);
  article.append(header, body);
  return article;
}
function link(label, href, secondary) {
  const anchor = document.createElement('a');
  anchor.className = 'ew-button';
  if (secondary) anchor.dataset.variant = 'secondary';
  anchor.href = href;
  anchor.textContent = label;
  return anchor;
}
function addDemos(select, catalog, value) {
  select.replaceChildren();
  for (const category of catalog.categories) {
    const group = document.createElement('optgroup');
    group.label = category.label;
    for (const demo of catalog.demos.filter((item) => item.category === category.id)) group.append(option(demo.id, demo.title));
    if (group.childElementCount) select.append(group);
  }
  if ([...select.options].some((item) => item.value === value)) select.value = value;
}
function bootCompare(catalog) {
  const demos = demoMap(catalog);
  const params = new URLSearchParams(location.search);
  const saved = loadStore().compare || {};
  const first = defaultDemo(catalog);
  const pick = (key, fallback) => (params.has(key) ? params.get(key) : (saved[key] ?? fallback));
  const active = demos.get(pick('demo', first?.id)) || first;
  const activeB = demos.get(pick('demoB', active?.id)) || active;
  const viewportPick = pick('viewport', 'desktop');
  const state = {
    demo: active?.id,
    demoB: activeB?.id,
    layout: pick('layout', 'single') === 'split' ? 'split' : 'single',
    link: pick('link', '1') !== '0',
    viewport: viewportPick === 'custom' || PRESETS[viewportPick] ? viewportPick : 'desktop',
    width: clamp(pick('width', '1280'), 1280),
    height: clamp(pick('height', '800'), 800),
    era: pick('era', active?.authored.era || catalog.eras[0]?.id || ''),
    mode: pick('mode', active?.authored.mode || 'light'),
    band: pick('band', active?.authored.fidelity || 'costume'),
    dialect: pick('dialect', active?.authored.dialect || ''),
    density: pick('density', active?.authored.density || 'comfortable'),
    eraB: pick('eraB', activeB?.authored.era || active?.authored.era || ''),
    modeB: pick('modeB', activeB?.authored.mode || 'light'),
    bandB: pick('bandB', activeB?.authored.fidelity || 'costume'),
    dialectB: pick('dialectB', activeB?.authored.dialect || ''),
    densityB: pick('densityB', activeB?.authored.density || 'comfortable'),
  };
  const fields = {
    demo: byId('pg-demo'), demoB: byId('pg-demo-b'), viewport: byId('pg-viewport'),
    width: byId('pg-width'), height: byId('pg-height'), link: byId('pg-link'),
    era: byId('pg-era'), mode: byId('pg-mode-look'), band: byId('pg-band'), dialect: byId('pg-dialect'), density: byId('pg-density'),
    eraB: byId('pg-era-b'), modeB: byId('pg-mode-b'), bandB: byId('pg-band-b'), dialectB: byId('pg-dialect-b'), densityB: byId('pg-density-b'),
  };
  addDemos(fields.demo, catalog, state.demo);
  addDemos(fields.demoB, catalog, state.demoB);
  fillSelect(fields.viewport, [['desktop', 'Desktop 1280×800'], ['tablet', 'Tablet 768×1024'], ['mobile', 'Mobile 390×844'], ['custom', 'Custom']], state.viewport);
  fields.width.value = String(state.width);
  fields.height.value = String(state.height);
  fields.link.checked = state.link;
  byId('pg-layout-split').checked = state.layout === 'split';
  byId('pg-layout-single').checked = state.layout !== 'split';
  const syncLook = (suffix) => {
    const demo = demos.get(suffix ? state.demoB : state.demo);
    const era = byId(suffix ? 'pg-era-b' : 'pg-era');
    const mode = byId(suffix ? 'pg-mode-b' : 'pg-mode-look');
    const band = byId(suffix ? 'pg-band-b' : 'pg-band');
    const dialect = byId(suffix ? 'pg-dialect-b' : 'pg-dialect');
    const density = byId(suffix ? 'pg-density-b' : 'pg-density');
    const chosenEra = suffix ? state.eraB : state.era;
    const eraOptions = catalog.eras.map((item) => [item.id, item.name]);
    if (demo?.authored.era && !eraOptions.some(([id]) => id === demo.authored.era)) eraOptions.push([demo.authored.era, eraName(catalog, demo.authored.era)]);
    fillSelect(era, eraOptions, demo?.controls.era === 'query' ? chosenEra : (demo?.authored.era || chosenEra));
    era.disabled = demo?.controls.era !== 'query';
    fillSelect(mode, MODES, demo?.controls.mode === 'query' ? (suffix ? state.modeB : state.mode) : (demo?.authored.mode || 'light'));
    mode.disabled = demo?.controls.mode !== 'query';
    fillSelect(band, BANDS, demo?.controls.fidelity === 'query' ? (suffix ? state.bandB : state.band) : (demo?.authored.fidelity || 'costume'));
    band.disabled = demo?.controls.fidelity !== 'query';
    const eraId = demo?.controls.era === 'query' ? chosenEra : demo?.authored.era;
    const dialects = catalog.eras.find((item) => item.id === eraId)?.dialects || [];
    const dialectValue = suffix ? state.dialectB : state.dialect;
    fillSelect(dialect, [['', 'Default'], ...dialects.map((item) => [item.id, item.label])], demo?.controls.dialect === 'query' ? dialectValue : (demo?.authored.dialect || ''));
    dialect.disabled = demo?.controls.dialect !== 'query' || dialects.length === 0;
    fillSelect(density, DENSITIES, demo?.controls.density === 'query' ? (suffix ? state.densityB : state.density) : (demo?.authored.density || 'comfortable'));
    density.disabled = demo?.controls.density !== 'query';
    byId(suffix ? 'pg-note-b' : 'pg-note').textContent = demo ? supportNote(catalog, demo) : '';
  };
  const readLook = (suffix) => {
    const demo = demos.get(suffix ? state.demoB : state.demo);
    const read = (id, key) => {
      const select = byId(id);
      if (!select || select.disabled || select.options.length === 0) return;
      if (suffix) state[`${key}B`] = select.value;
      else state[key] = select.value;
    };
    if (demo?.controls.era === 'query') read(suffix ? 'pg-era-b' : 'pg-era', 'era');
    if (demo?.controls.mode === 'query') read(suffix ? 'pg-mode-b' : 'pg-mode-look', 'mode');
    if (demo?.controls.fidelity === 'query') read(suffix ? 'pg-band-b' : 'pg-band', 'band');
    if (demo?.controls.dialect === 'query') read(suffix ? 'pg-dialect-b' : 'pg-dialect', 'dialect');
    if (demo?.controls.density === 'query') read(suffix ? 'pg-density-b' : 'pg-density', 'density');
  };
  const paint = () => {
    state.demo = fields.demo.value;
    state.demoB = fields.demoB.value;
    state.layout = byId('pg-layout-split').checked ? 'split' : 'single';
    state.link = fields.link.checked;
    state.viewport = fields.viewport.value;
    if (state.viewport !== 'custom') { [state.width, state.height] = PRESETS[state.viewport]; fields.width.value = String(state.width); fields.height.value = String(state.height); }
    else { state.width = clamp(fields.width.value, state.width); state.height = clamp(fields.height.value, state.height); }
    readLook('');
    readLook('B');
    const eraSpec = catalog.eras.find((item) => item.id === state.era);
    if (state.dialect && eraSpec && !eraSpec.dialects.some((item) => item.id === state.dialect)) state.dialect = '';
    const eraSpecB = catalog.eras.find((item) => item.id === state.eraB);
    if (state.dialectB && eraSpecB && !eraSpecB.dialects.some((item) => item.id === state.dialectB)) state.dialectB = '';
    syncLook('');
    syncLook('B');
    const size = dimensions(state);
    const leftDemo = demos.get(state.demo);
    const rightDemo = demos.get(state.demoB);
    const stage = byId('pg-stage');
    stage.dataset.layout = state.layout;
    byId('pg-pane-b').hidden = state.layout !== 'split';
    byId('pg-look-b').hidden = state.layout !== 'split' || state.link;
    byId('pg-note-b').hidden = state.layout !== 'split' || state.link;
    mountFrame(byId('pg-left'), leftDemo, lookFrom(leftDemo, state, ''), size);
    mountFrame(byId('pg-right'), state.layout === 'split' ? rightDemo : null, lookFrom(rightDemo, state, state.link ? '' : 'B'), state.layout === 'split' ? size : null);
    const frameQuery = new URLSearchParams({ demo: state.demo, era: state.era, mode: state.mode, band: state.band, density: state.density });
    if (state.dialect) frameQuery.set('dialect', state.dialect);
    byId('pg-full').href = `frame.html?${frameQuery}`;
    byId('pg-open').href = leftDemo?.path || './';
    const rightLook = state.link ? state : { era: state.eraB, mode: state.modeB, band: state.bandB, dialect: state.dialectB, density: state.densityB };
    const rightQuery = new URLSearchParams({ demo: state.demoB, era: rightLook.era, mode: rightLook.mode, band: rightLook.band, density: rightLook.density });
    if (rightLook.dialect) rightQuery.set('dialect', rightLook.dialect);
    byId('pg-full-b').href = `frame.html?${rightQuery}`;
    byId('pg-open-b').href = rightDemo?.path || './';
    const share = new URLSearchParams();
    share.set('demo', state.demo);
    share.set('layout', state.layout);
    share.set('era', state.era);
    share.set('mode', state.mode);
    share.set('band', state.band);
    share.set('density', state.density);
    if (state.dialect) share.set('dialect', state.dialect);
    share.set('viewport', state.viewport);
    if (state.viewport === 'custom') { share.set('width', String(state.width)); share.set('height', String(state.height)); }
    if (state.layout === 'split') {
      share.set('demoB', state.demoB);
      share.set('link', state.link ? '1' : '0');
      if (!state.link) {
        share.set('eraB', state.eraB);
        share.set('modeB', state.modeB);
        share.set('bandB', state.bandB);
        share.set('densityB', state.densityB);
        if (state.dialectB) share.set('dialectB', state.dialectB);
      }
    }
    history.replaceState(null, '', `${location.pathname}?${share}`);
    saveStore({ compare: state });
  };
  byId('pg-workspace').addEventListener('submit', (event) => event.preventDefault());
  byId('pg-workspace').addEventListener('change', paint);
  byId('pg-workspace').addEventListener('input', (event) => {
    if (event.target === fields.width || event.target === fields.height) { fields.viewport.value = 'custom'; state.viewport = 'custom'; paint(); }
  });
  paint();
}
function bootFrame(catalog) {
  const params = new URLSearchParams(location.search);
  if (params.get('subject') === 'component' && catalog.components?.some((item) => item.id === params.get('component'))) {
    const spec = catalog.components.find((item) => item.id === params.get('component'));
    const look = {
      era: params.get('era') || '',
      mode: params.get('mode') || 'light',
      band: params.get('band') || 'costume',
      dialect: params.get('dialect') || '',
      density: params.get('density') || 'comfortable',
    };
    const href = specimenHref(params.get('component'), look, { state: params.get('state') || 'rest', variant: params.get('variant') || '' });
    byId('pg-frame-title').textContent = spec?.name || params.get('component');
    byId('pg-exit').href = safeWorkbenchHref(params.get('back')) || 'workbench.html';
    byId('pg-open').href = href;
    const iframe = byId('pg-frame');
    iframe.title = spec?.name || 'Component';
    iframe.src = href;
    return;
  }
  const demos = demoMap(catalog);
  const demo = demos.get(params.get('demo')) || defaultDemo(catalog);
  const look = {
    era: params.get('era') || demo?.authored.era || '',
    mode: params.get('mode') || demo?.authored.mode || 'light',
    band: params.get('band') || params.get('fidelity') || demo?.authored.fidelity || 'costume',
    dialect: params.get('dialect') || '',
    density: params.get('density') || demo?.authored.density || 'comfortable',
  };
  byId('pg-frame-title').textContent = demo?.title || 'Demonstration';
  const back = new URLSearchParams({ demo: demo?.id || '', layout: 'single', era: look.era, mode: look.mode, band: look.band, density: look.density, viewport: 'desktop' });
  if (look.dialect) back.set('dialect', look.dialect);
  byId('pg-exit').href = safeWorkbenchHref(params.get('back')) || `compare.html?${back}`;
  byId('pg-open').href = demo?.path || './';
  const iframe = byId('pg-frame');
  if (demo) { iframe.title = demo.title; iframe.src = previewQuery(demo, look); }
}
async function main() {
  bootChrome();
  watchDeploy();
  let catalog;
  try {
    const response = await fetch('catalog.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(String(response.status));
    catalog = await response.json();
  } catch {
    const count = byId('pg-count') || byId('pg-note') || byId('pg-frame-title');
    if (count) count.textContent = 'Catalog missing. Run pnpm playground:catalog and serve the repository root.';
    return;
  }
  if (!catalog.demos?.length) return;
  if (pageKind === 'catalog') bootCatalog(catalog);
  if (pageKind === 'compare') bootCompare(catalog);
  if (pageKind === 'frame') bootFrame(catalog);
  if (pageKind === 'workbench') {
    const { bootWorkbench } = await import('./workbench.js');
    bootWorkbench(catalog);
  }
}
main();
