/** Shareable workbench state. Values come from the catalog, not a hardcoded era list. */

export const AXES = ['era', 'dialect', 'band', 'mode', 'density', 'viewport'];
export const LOCKS = ['band', 'component', 'demo', 'density', 'dialect', 'era', 'mode', 'state', 'variant', 'viewport'];
export const DENSITIES = ['comfortable', 'compact'];
export const VIEWPORTS = {
  mobile: [390, 844],
  tablet: [768, 1024],
  desktop: [1280, 800],
};
export const REVIEWS = ['pair', 'overlay', 'diff', 'live'];

const AXIS_NOUN = {
  era: 'eras',
  dialect: 'dialects',
  band: 'fidelity bands',
  mode: 'modes',
  density: 'densities',
  viewport: 'viewports',
};

export function bandOptions(catalog) {
  const seen = [];
  for (const era of catalog.eras || []) {
    for (const band of era.bands || []) {
      if (band?.id && !seen.includes(band.id)) seen.push(band.id);
    }
  }
  return seen.length ? seen : ['whisper', 'standard', 'costume'];
}

export function modeOptions(catalog) {
  const seen = [];
  for (const era of catalog.eras || []) {
    for (const mode of era.modes || []) {
      if (mode && !seen.includes(mode)) seen.push(mode);
    }
  }
  return seen.length ? seen : ['light', 'dark'];
}

export function axisOptions(axis, catalog, shared = {}) {
  if (axis === 'era') return (catalog.eras || []).map((era) => ({ value: era.id, label: era.name || era.id }));
  if (axis === 'dialect') {
    const era = (catalog.eras || []).find((item) => item.id === shared.era);
    const dialects = era?.dialects || [];
    return [{ value: '', label: 'Default' }, ...dialects.map((item) => ({ value: item.id, label: item.label || item.id }))];
  }
  if (axis === 'band') return bandOptions(catalog).map((id) => ({ value: id, label: titleCase(id) }));
  if (axis === 'mode') return modeOptions(catalog).map((id) => ({ value: id, label: titleCase(id) }));
  if (axis === 'density') return DENSITIES.map((id) => ({ value: id, label: titleCase(id) }));
  if (axis === 'viewport') {
    return [
      { value: 'mobile', label: 'Mobile 390×844' },
      { value: 'tablet', label: 'Tablet 768×1024' },
      { value: 'desktop', label: 'Desktop 1280×800' },
    ];
  }
  return [];
}

export function defaultPick(axis, catalog, shared = {}) {
  const options = axisOptions(axis, catalog, shared).map((item) => item.value);
  if (axis === 'era') return options.slice(0, 3);
  return options;
}

export function defaultState(catalog) {
  const eras = catalog.eras || [];
  const components = catalog.components || [];
  const demos = catalog.demos || [];
  const demo = demos.find((item) => item.category === 'applications' && item.controls?.era === 'query') || demos[0];
  const bands = bandOptions(catalog);
  const modes = modeOptions(catalog);
  const state = {
    subject: 'component',
    component: components[0]?.id || '',
    state: 'rest',
    variant: '',
    demo: demo?.id || '',
    axis: 'era',
    era: eras[0]?.id || '',
    dialect: '',
    band: bands.includes('costume') ? 'costume' : (bands.at(-1) || 'costume'),
    mode: modes.includes('light') ? 'light' : (modes[0] || 'light'),
    density: 'comfortable',
    viewport: 'desktop',
    pick: [],
    lock: [],
    focus: 0,
    review: 'pair',
    reviewOpen: false,
  };
  state.pick = defaultPick('era', catalog, state);
  return state;
}

export function encodePick(values) {
  return values.map((value) => (value === '' ? 'default' : value)).join(',');
}

export function decodePick(text) {
  if (!text) return [];
  return text.split(',').filter((part) => part.length).map((value) => (value === 'default' ? '' : value));
}

function allowed(value, options, fallback) {
  return options.includes(value) ? value : fallback;
}

export function normalizeWorkbench(state, catalog) {
  const next = { ...state, lock: [...state.lock].filter((key) => LOCKS.includes(key)).sort(), pick: [...state.pick] };
  const components = catalog.components || [];
  if (!components.some((item) => item.id === next.component)) next.component = components[0]?.id || '';
  const spec = components.find((item) => item.id === next.component);
  if (next.state !== 'rest' && !spec?.states?.some((item) => item.name === next.state) && !next.lock.includes('state')) next.state = 'rest';
  if (spec?.variant && next.variant && !spec.variant.values.includes(next.variant) && !next.lock.includes('variant')) next.variant = '';
  if (!spec?.variant) next.variant = next.lock.includes('variant') ? next.variant : '';
  const eras = (catalog.eras || []).map((era) => era.id);
  next.era = allowed(next.era, eras, eras[0] || '');
  const era = (catalog.eras || []).find((item) => item.id === next.era);
  const dialectIds = ['', ...(era?.dialects || []).map((item) => item.id)];
  if (!dialectIds.includes(next.dialect) && !next.lock.includes('dialect')) next.dialect = '';
  next.band = allowed(next.band, bandOptions(catalog), bandOptions(catalog).at(-1) || 'costume');
  next.mode = allowed(next.mode, modeOptions(catalog), modeOptions(catalog)[0] || 'light');
  next.density = allowed(next.density, DENSITIES, 'comfortable');
  next.viewport = allowed(next.viewport, Object.keys(VIEWPORTS), 'desktop');
  if (!AXES.includes(next.axis)) next.axis = 'era';
  if (next.subject !== 'component' && next.subject !== 'site') next.subject = 'component';
  const demos = catalog.demos || [];
  if (!demos.some((item) => item.id === next.demo)) next.demo = demos.find((item) => item.controls?.era === 'query')?.id || demos[0]?.id || '';
  const known = new Set(axisOptions(next.axis, catalog, next).map((item) => item.value));
  next.pick = next.pick.filter((value) => known.has(value));
  if (!next.pick.length) next.pick = defaultPick(next.axis, catalog, next).filter((value) => known.has(value));
  if (!Number.isInteger(next.focus) || next.focus < 0 || next.focus >= next.pick.length) next.focus = 0;
  if (!REVIEWS.includes(next.review)) next.review = 'pair';
  next.reviewOpen = Boolean(next.reviewOpen);
  return next;
}

export function parseWorkbench(params, catalog) {
  const base = defaultState(catalog);
  const read = (key) => (params.has(key) ? params.get(key) : null);
  const state = { ...base, lock: [], pick: [] };
  const subject = read('subject');
  if (subject) state.subject = subject;
  const component = read('component');
  if (component) state.component = component;
  const requested = read('state');
  if (requested) state.state = requested;
  const variant = read('variant');
  if (variant) state.variant = variant;
  const demo = read('demo');
  if (demo) state.demo = demo;
  const axis = read('axis');
  if (axis) state.axis = axis;
  for (const key of ['era', 'dialect', 'band', 'mode', 'density', 'viewport']) {
    const value = read(key);
    if (value !== null) state[key] = value;
  }
  state.lock = (read('lock') || '').split(',').filter(Boolean);
  if (params.has('pick')) state.pick = decodePick(params.get('pick'));
  else state.pick = defaultPick(state.axis, catalog, state);
  const focus = Number(read('focus'));
  state.focus = Number.isInteger(focus) && focus >= 0 ? focus : 0;
  if (params.has('review')) {
    state.review = params.get('review') || 'pair';
    state.reviewOpen = true;
  }
  return normalizeWorkbench(state, catalog);
}

export function serializeWorkbench(state) {
  const params = new URLSearchParams();
  const set = (key, value) => {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  };
  set('subject', state.subject);
  set('component', state.component);
  set('state', state.state || 'rest');
  set('variant', state.variant);
  set('demo', state.demo);
  set('axis', state.axis);
  set('era', state.era);
  set('dialect', state.dialect);
  set('band', state.band);
  set('mode', state.mode);
  set('density', state.density);
  set('viewport', state.viewport);
  set('pick', encodePick(state.pick));
  set('lock', state.lock.join(','));
  if (state.focus) set('focus', state.focus);
  if (state.reviewOpen) set('review', state.review || 'pair');
  return params.toString();
}

export function panesFor(state, catalog) {
  const ready = normalizeWorkbench(state, catalog);
  const options = axisOptions(ready.axis, catalog, ready);
  return ready.pick.map((value) => {
    const look = {
      era: ready.era,
      dialect: ready.dialect,
      band: ready.band,
      mode: ready.mode,
      density: ready.density,
    };
    if (ready.axis === 'viewport') {
      /* viewport changes the frame size, not the skin */
    } else if (ready.axis === 'dialect') look.dialect = value;
    else look[ready.axis] = value;
    const viewport = ready.axis === 'viewport' ? value : ready.viewport;
    const preset = VIEWPORTS[viewport] || VIEWPORTS.desktop;
    const size = ready.subject === 'component' && ready.axis !== 'viewport' ? [preset[0], 360] : preset;
    const label = options.find((item) => item.value === value)?.label || value || 'Default';
    return { value, look, size, viewport, label };
  });
}

export function comparisonLabel(state, catalog) {
  const ready = normalizeWorkbench(state, catalog);
  const total = axisOptions(ready.axis, catalog, ready).length;
  const noun = AXIS_NOUN[ready.axis] || 'values';
  if (ready.pick.length === total && total > 4) return `Comparing all ${ready.pick.length} ${noun}. Scroll sideways inside the row.`;
  return `Comparing ${ready.pick.length} of ${total} ${noun}.`;
}

export function specimenHref(componentId, look, extras = {}) {
  const params = new URLSearchParams();
  if (componentId) params.set('component', componentId);
  if (extras.state && extras.state !== 'rest') params.set('state', extras.state);
  if (extras.variant) params.set('variant', extras.variant);
  if (look?.era) params.set('era', look.era);
  if (look?.mode) params.set('mode', look.mode);
  if (look?.band) params.set('band', look.band);
  if (look?.dialect) params.set('dialect', look.dialect);
  if (look?.density) params.set('density', look.density);
  return `specimen.html?${params}`;
}

export function safeWorkbenchHref(back) {
  if (typeof back !== 'string' || !back || back.includes('://') || back.includes('\\') || back.includes('//') || /[<>]/.test(back)) return '';
  return `workbench.html?${back.replace(/^\?/, '')}`;
}

export function stateMutations(selector = '', name = 'rest') {
  return {
    disabled: name === 'disabled' || /:disabled|\[disabled|aria-disabled/.test(selector),
    loading: name === 'loading' || /data-loading/.test(selector),
    checked: name === 'checked' || /:checked|aria-checked/.test(selector),
    indeterminate: name === 'indeterminate' || /indeterminate/.test(selector),
    invalid: name === 'invalid' || /aria-invalid/.test(selector),
    readOnly: name === 'readonly' || /\[readonly\]|:read-only/.test(selector),
    selected: name === 'selected' || /aria-selected/.test(selector),
    busy: name === 'busy' || /aria-busy/.test(selector),
    open: name === 'open' || /\[open\]/.test(selector),
    emptyClass: name === 'empty' || selector.includes('.is-empty'),
    hover: name === 'hover' || (selector.includes(':hover') && !String(name).includes('focus')),
    active: name === 'active' || selector.trim() === ':active',
    focus: String(name).includes('focus') || selector.includes(':focus'),
  };
}

export function stateSummary(name, selector) {
  const change = stateMutations(selector, name);
  const applied = [];
  if (change.disabled) applied.push('disabled');
  if (change.loading) applied.push('data-loading');
  if (change.checked) applied.push('checked');
  if (change.indeterminate) applied.push('indeterminate');
  if (change.invalid) applied.push('aria-invalid');
  if (change.readOnly) applied.push('read-only');
  if (change.selected) applied.push('selected');
  if (change.busy) applied.push('aria-busy');
  if (change.open) applied.push('open');
  if (change.emptyClass) applied.push('is-empty');
  return { applied, pointer: Boolean(change.hover || change.active || change.focus) };
}

export function diffImageData(left, right, threshold = 24) {
  const length = Math.min(left.length, right.length) - (Math.min(left.length, right.length) % 4);
  const pixels = new Uint8ClampedArray(length);
  let changed = 0;
  const total = length / 4;
  for (let index = 0; index < length; index += 4) {
    const delta = Math.abs(left[index] - right[index]) + Math.abs(left[index + 1] - right[index + 1]) + Math.abs(left[index + 2] - right[index + 2]);
    const hit = delta > threshold;
    if (hit) changed += 1;
    pixels[index] = hit ? 220 : left[index];
    pixels[index + 1] = hit ? 40 : left[index + 1];
    pixels[index + 2] = hit ? 40 : left[index + 2];
    pixels[index + 3] = 255;
  }
  return { changed, total, pixels };
}

function titleCase(value) {
  return String(value || '').slice(0, 1).toUpperCase() + String(value || '').slice(1);
}
