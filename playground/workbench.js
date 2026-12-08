import { previewQuery } from './preview-url.mjs';
import {
  axisOptions,
  bandOptions,
  comparisonLabel,
  defaultPick,
  diffImageData,
  modeOptions,
  panesFor,
  parseWorkbench,
  serializeWorkbench,
  specimenHref,
  stateSummary,
  DENSITIES,
  VIEWPORTS,
} from './workbench-state.mjs';

const byId = (id) => document.getElementById(id);

function option(value, label) {
  const node = document.createElement('option');
  node.value = value;
  node.textContent = label;
  return node;
}

function fillSelect(select, entries, value) {
  select.replaceChildren(...entries.map(([id, label]) => option(id, label)));
  if ([...select.options].some((item) => item.value === value)) select.value = value;
  else if (select.options.length) select.selectedIndex = 0;
}

function titleCase(value) {
  return String(value || '').slice(0, 1).toUpperCase() + String(value || '').slice(1);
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

function supportNote(catalog, demo) {
  if (!demo) return '';
  const era = catalog.eras.find((item) => item.id === demo.authored?.era);
  const bits = [];
  if (demo.controls?.era === 'query') bits.push('Era follows the workbench.');
  else if (era) bits.push(`Authored for ${era.name}. The era control does not change this page.`);
  else bits.push('This website keeps its authored appearance.');
  const inside = ['mode', 'fidelity', 'dialect', 'density'].filter((key) => demo.controls?.[key] === 'page');
  if (inside.length) bits.push(`Change inside the page: ${inside.join(', ')}.`);
  return bits.join(' ');
}

function lockButtons(state) {
  for (const button of document.querySelectorAll('[data-lock]')) {
    const on = state.lock.includes(button.dataset.lock);
    button.setAttribute('aria-pressed', on ? 'true' : 'false');
    button.setAttribute('aria-label', `${on ? 'Unlock' : 'Lock'} ${button.dataset.lock}`);
    button.textContent = on ? 'Locked' : 'Lock';
  }
}

function specRows(catalog, state, pane) {
  const era = catalog.eras.find((item) => item.id === pane.look.era);
  const dialect = era?.dialects?.find((item) => item.id === pane.look.dialect);
  const band = era?.bands?.find((item) => item.id === pane.look.band);
  const component = (catalog.components || []).find((item) => item.id === state.component);
  const componentState = component?.states?.find((item) => item.name === state.state);
  const summary = componentState ? stateSummary(componentState.name, componentState.selector) : { applied: [], pointer: false };
  const rows = [
    ['Pane', pane.label],
    ['Era', era ? `${era.name}. ${era.summary || ''}`.trim() : pane.look.era],
    ['Dialect', dialect ? `${dialect.label}. ${dialect.description || ''}`.trim() : (pane.look.dialect ? pane.look.dialect : 'Default')],
    ['Fidelity', band ? `${titleCase(band.id)}. ${band.description}` : pane.look.band],
    ['Mode', titleCase(pane.look.mode)],
    ['Density', titleCase(pane.look.density)],
  ];
  if (era?.neverDo?.length) rows.push(['Avoid', era.neverDo.join(' ')]);
  if (state.subject === 'component' && component) {
    rows.push(['Component', `${component.name}. ${component.summary}`.trim()]);
    rows.push(['State', componentState ? `${componentState.name}. ${componentState.description}` : 'Rest. Canonical markup.']);
    if (summary.applied.length) rows.push(['Preview', `Applies ${summary.applied.join(', ')} on top of the canonical markup.`]);
    if (summary.pointer) rows.push(['Preview', 'This state follows the pointer or keyboard inside the preview.']);
    if (state.variant) rows.push(['Variant', state.variant]);
    if (component.do?.length) rows.push(['Do', component.do.join(' ')]);
    if (component.dont?.length) rows.push(["Don't", component.dont.join(' ')]);
  }
  return rows;
}

function renderSpec(catalog, state, pane, component) {
  const list = byId('pg-spec-list');
  list.replaceChildren();
  for (const [term, value] of specRows(catalog, state, pane)) {
    if (!value) continue;
    const dt = document.createElement('dt');
    dt.textContent = term;
    const dd = document.createElement('dd');
    dd.textContent = value;
    list.append(dt, dd);
  }
  const showSource = state.subject === 'component' && Boolean(component?.canonicalHtml);
  byId('pg-source').textContent = showSource ? component.canonicalHtml : '';
  byId('pg-source').hidden = !showSource;
  byId('pg-source-title').hidden = !showSource;
  byId('pg-copy').hidden = !showSource;
}

function frameHref(state, pane) {
  const back = serializeWorkbench(state);
  if (state.subject === 'component') {
    const href = specimenHref(state.component, pane.look, { state: state.state, variant: state.variant });
    const params = new URLSearchParams(href.split('?')[1] || '');
    params.set('subject', 'component');
    params.set('back', back);
    return `frame.html?${params}`;
  }
  const params = new URLSearchParams({
    subject: 'site',
    demo: state.demo,
    era: pane.look.era || '',
    mode: pane.look.mode || '',
    band: pane.look.band || '',
    density: pane.look.density || '',
    back,
  });
  if (pane.look.dialect) params.set('dialect', pane.look.dialect);
  return `frame.html?${params}`;
}

function paneSrc(catalog, state, pane) {
  if (state.subject === 'component') return specimenHref(state.component, pane.look, { state: state.state, variant: state.variant });
  const demo = catalog.demos.find((item) => item.id === state.demo);
  return demo ? previewQuery(demo, pane.look) : 'about:blank';
}

function renderPane(catalog, state, pane, index) {
  const section = document.createElement('section');
  section.className = 'pg-pane';
  section.dataset.value = String(pane.value);
  section.dataset.active = index === state.focus ? 'true' : 'false';
  const title = document.createElement('h2');
  title.textContent = pane.label;
  const actions = document.createElement('div');
  actions.className = 'pg-actions';
  const focus = document.createElement('button');
  focus.type = 'button';
  focus.className = 'ew-button';
  focus.dataset.variant = 'secondary';
  focus.dataset.focus = String(index);
  focus.textContent = 'Specification';
  const full = document.createElement('a');
  full.className = 'ew-button';
  full.dataset.variant = 'secondary';
  full.dataset.fullscreen = 'true';
  full.href = frameHref(state, pane);
  full.textContent = 'Full screen';
  actions.append(focus, full);
  const viewport = document.createElement('div');
  viewport.className = 'pg-viewport';
  const iframe = document.createElement('iframe');
  iframe.title = pane.label;
  iframe.width = String(pane.size[0]);
  iframe.height = String(pane.size[1]);
  iframe.style.width = `${pane.size[0]}px`;
  iframe.style.height = `${pane.size[1]}px`;
  if (index > 2) iframe.loading = 'lazy';
  const src = paneSrc(catalog, state, pane);
  iframe.dataset.src = src;
  iframe.src = src;
  viewport.append(iframe);
  section.append(title, actions, viewport);
  return section;
}

function updatePane(section, catalog, state, pane, index) {
  section.dataset.value = String(pane.value);
  section.dataset.active = index === state.focus ? 'true' : 'false';
  section.querySelector('h2').textContent = pane.label;
  const focus = section.querySelector('[data-focus]');
  if (focus) focus.dataset.focus = String(index);
  const full = section.querySelector('[data-fullscreen]');
  if (full) full.href = frameHref(state, pane);
  const iframe = section.querySelector('iframe');
  iframe.title = pane.label;
  iframe.width = String(pane.size[0]);
  iframe.height = String(pane.size[1]);
  iframe.style.width = `${pane.size[0]}px`;
  iframe.style.height = `${pane.size[1]}px`;
  const src = paneSrc(catalog, state, pane);
  if (iframe.dataset.src !== src) {
    iframe.dataset.src = src;
    iframe.src = src;
  }
}

async function copyText(text, status) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = 'Copied.';
  } catch {
    status.textContent = 'Select the text and copy it.';
  }
}

function reviewPlates(catalog, state) {
  if (state.subject !== 'site') return [];
  return catalog.demos.find((item) => item.id === state.demo)?.plates || [];
}

function image(url, label) {
  const node = document.createElement('img');
  node.src = url;
  node.alt = label;
  return node;
}

async function paintDiff(stage, note, plates) {
  const [left, right] = plates;
  const images = await Promise.all([left, right].map((plate) => {
    const node = new Image();
    node.src = plate.url;
    return node.decode().then(() => node);
  }));
  const width = Math.max(1, Math.min(images[0].naturalWidth, images[1].naturalWidth, 720));
  const height = Math.max(1, Math.min(images[0].naturalHeight, images[1].naturalHeight, 900));
  const sample = (source) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(source, 0, 0, width, height);
    return context.getImageData(0, 0, width, height).data;
  };
  const diff = diffImageData(sample(images[0]), sample(images[1]));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.setAttribute('aria-label', 'Visual difference');
  const context = canvas.getContext('2d');
  context.putImageData(new ImageData(diff.pixels, width, height), 0, 0);
  stage.replaceChildren(canvas);
  const percent = diff.total ? ((diff.changed / diff.total) * 100).toFixed(1) : '0.0';
  note.textContent = `${percent}% of pixels differ between ${left.label} and ${right.label}. Red marks the difference. Stored plates are one light/dark pair from the existing baselines, not a full coverage matrix.`;
}

function paintReview(catalog, state, panes) {
  const details = byId('pg-review');
  details.open = state.reviewOpen;
  for (const input of details.querySelectorAll('input[name="review"]')) input.checked = input.value === state.review;
  const stage = byId('pg-review-stage');
  const note = byId('pg-review-note');
  if (!state.reviewOpen) {
    stage.replaceChildren();
    note.textContent = '';
    return;
  }
  const plates = reviewPlates(catalog, state);
  if (state.review === 'live') {
    stage.replaceChildren();
    if (panes.length < 2) {
      note.textContent = 'Live overlay needs two panes.';
      return;
    }
    const live = document.createElement('div');
    live.className = 'pg-live';
    live.id = 'pg-live';
    live.style.setProperty('--pg-reveal', '50%');
    for (const pane of panes.slice(0, 2)) {
      const iframe = document.createElement('iframe');
      iframe.title = pane.label;
      iframe.src = paneSrc(catalog, state, pane);
      live.append(iframe);
    }
    const range = document.createElement('input');
    range.type = 'range';
    range.min = '0';
    range.max = '100';
    range.value = '50';
    range.id = 'pg-reveal';
    range.setAttribute('aria-label', 'Reveal the second pane');
    range.addEventListener('input', () => {
      live.style.setProperty('--pg-reveal', `${100 - Number(range.value)}%`);
    });
    stage.append(live, range);
    note.textContent = `Live overlay of ${panes[0].label} and ${panes[1].label}.`;
    return;
  }
  if (plates.length < 2) {
    stage.replaceChildren();
    note.textContent = 'No stored plates for this selection. Use Live overlay to compare the first two panes. Plates are copied from existing screenshots, one light/dark pair per website.';
    return;
  }
  if (state.review === 'diff') {
    note.textContent = 'Comparing stored plates…';
    paintDiff(stage, note, plates).catch(() => {
      note.textContent = 'The stored plates could not be compared.';
    });
    return;
  }
  if (state.review === 'overlay') {
    const overlay = document.createElement('div');
    overlay.className = 'pg-overlay';
    overlay.style.setProperty('--pg-reveal', '50%');
    const top = image(plates[1].url, plates[1].label);
    top.className = 'pg-overlay-top';
    overlay.append(image(plates[0].url, plates[0].label), top);
    const range = document.createElement('input');
    range.type = 'range';
    range.min = '0';
    range.max = '100';
    range.value = '50';
    range.id = 'pg-reveal';
    range.setAttribute('aria-label', 'Reveal the second plate');
    range.addEventListener('input', () => {
      overlay.style.setProperty('--pg-reveal', `${100 - Number(range.value)}%`);
    });
    stage.replaceChildren(overlay, range);
    note.textContent = `Overlay of ${plates[0].label} and ${plates[1].label}.`;
    return;
  }
  const pair = document.createElement('div');
  pair.className = 'pg-review-pair';
  for (const plate of plates) {
    const figure = document.createElement('figure');
    const caption = document.createElement('figcaption');
    caption.textContent = plate.label;
    figure.append(image(plate.url, plate.label), caption);
    pair.append(figure);
  }
  stage.replaceChildren(pair);
  note.textContent = 'Side-by-side stored plates from the existing screenshot baselines.';
}

export function bootWorkbench(catalog) {
  const params = new URLSearchParams(location.search);
  let state = parseWorkbench(params, catalog);
  const form = byId('pg-workspace');
  addDemos(byId('pg-demo'), catalog, state.demo);
  fillSelect(byId('pg-component'), (catalog.components || []).map((item) => [item.id, item.name]), state.component);
  fillSelect(byId('pg-era'), (catalog.eras || []).map((item) => [item.id, item.name]), state.era);

  const publish = () => {
    const panes = panesFor(state, catalog);
    const component = (catalog.components || []).find((item) => item.id === state.component);
    const demo = catalog.demos.find((item) => item.id === state.demo);
    byId('pg-subject-component').checked = state.subject === 'component';
    byId('pg-subject-site').checked = state.subject === 'site';
    byId('pg-component-fields').hidden = state.subject !== 'component';
    byId('pg-state-fields').hidden = state.subject !== 'component';
    byId('pg-variant-fields').hidden = state.subject !== 'component' || !component?.variant;
    byId('pg-demo-fields').hidden = state.subject !== 'site';
    for (const input of form.querySelectorAll('input[name="axis"]')) input.checked = input.value === state.axis;
    byId('pg-component').value = state.component;
    byId('pg-component').disabled = state.lock.includes('component');
    const states = [['rest', 'Rest'], ...(component?.states || []).map((item) => [item.name, titleCase(item.name)])];
    fillSelect(byId('pg-state'), states, state.state);
    byId('pg-state').disabled = state.lock.includes('state');
    if (component?.variant) {
      fillSelect(byId('pg-variant'), [['', `Default (${component.variant.default})`], ...component.variant.values.map((value) => [value, value])], state.variant);
    }
    byId('pg-variant').disabled = state.lock.includes('variant');
    byId('pg-demo').value = state.demo;
    byId('pg-demo').disabled = state.lock.includes('demo');
    const eraSelect = byId('pg-era');
    eraSelect.value = state.era;
    eraSelect.disabled = state.axis === 'era' || state.lock.includes('era');
    const era = catalog.eras.find((item) => item.id === state.era);
    fillSelect(byId('pg-dialect'), [['', 'Default'], ...(era?.dialects || []).map((item) => [item.id, item.label])], state.dialect);
    byId('pg-dialect').disabled = state.axis === 'dialect' || state.lock.includes('dialect') || !(era?.dialects || []).length;
    fillSelect(byId('pg-band'), bandOptions(catalog).map((id) => [id, titleCase(id)]), state.band);
    byId('pg-band').disabled = state.axis === 'band' || state.lock.includes('band');
    fillSelect(byId('pg-mode-look'), modeOptions(catalog).map((id) => [id, titleCase(id)]), state.mode);
    byId('pg-mode-look').disabled = state.axis === 'mode' || state.lock.includes('mode');
    fillSelect(byId('pg-density'), DENSITIES.map((id) => [id, titleCase(id)]), state.density);
    byId('pg-density').disabled = state.axis === 'density' || state.lock.includes('density');
    fillSelect(byId('pg-viewport'), Object.keys(VIEWPORTS).map((id) => [id, axisOptions('viewport', catalog, state).find((item) => item.value === id)?.label || id]), state.viewport);
    byId('pg-viewport').disabled = state.axis === 'viewport' || state.lock.includes('viewport');
    const options = axisOptions(state.axis, catalog, state);
    const selected = new Set(state.pick);
    const picksLocked = state.lock.includes(state.axis);
    byId('pg-pick-options').replaceChildren(...options.map((item) => {
      const label = document.createElement('label');
      label.className = 'pg-check';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.name = 'pick';
      input.value = item.value === '' ? 'default' : item.value;
      input.checked = selected.has(item.value);
      input.disabled = picksLocked;
      label.append(input, document.createTextNode(` ${item.label}`));
      return label;
    }));
    byId('pg-pick-all').textContent = state.axis === 'era' ? 'Every era' : 'Every value';
    byId('pg-pick-all').disabled = picksLocked;
    byId('pg-pick-short').disabled = picksLocked;
    lockButtons(state);
    byId('pg-count').textContent = comparisonLabel(state, catalog);
    const notes = [];
    if (state.subject === 'site') notes.push(supportNote(catalog, demo));
    if (state.axis === 'dialect' && !(era?.dialects || []).length) notes.push('This era lists no dialects.');
    byId('pg-note').textContent = notes.filter(Boolean).join(' ');
    const strip = byId('pg-strip');
    const existing = [...strip.querySelectorAll(':scope > .pg-pane')];
    const keys = panes.map((pane) => `${pane.value}|${pane.size[0]}|${pane.size[1]}`);
    const same = existing.length === panes.length && existing.every((section, index) => section.dataset.slot === keys[index]);
    if (!same) {
      const nodes = panes.map((pane, index) => renderPane(catalog, state, pane, index));
      nodes.forEach((section, index) => { section.dataset.slot = keys[index]; });
      strip.replaceChildren(...nodes);
    } else {
      panes.forEach((pane, index) => updatePane(existing[index], catalog, state, pane, index));
    }
    const focus = Math.min(state.focus, Math.max(panes.length - 1, 0));
    renderSpec(catalog, state, panes[focus] || panes[0], component);
    const query = serializeWorkbench(state);
    history.replaceState(null, '', `${location.pathname}${query ? `?${query}` : ''}`);
    byId('pg-share').value = location.href;
    paintReview(catalog, state, panes);
  };

  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('change', (event) => {
    const el = event.target;
    if (el.name === 'pick') {
      if (state.lock.includes(state.axis)) { publish(); return; }
      const values = [...form.querySelectorAll('input[name="pick"]:checked')].map((input) => (input.value === 'default' ? '' : input.value));
      if (!values.length) { publish(); return; }
      state.pick = values;
      state.focus = 0;
      publish();
      return;
    }
    if (el.name === 'subject') {
      state.subject = el.value === 'site' ? 'site' : 'component';
      publish();
      return;
    }
    if (el.name === 'axis') {
      state.axis = el.value;
      state.pick = state.lock.includes(state.axis) ? [state[state.axis] ?? ''] : defaultPick(state.axis, catalog, state);
      state.focus = 0;
      publish();
      return;
    }
    const field = el.dataset.field;
    if (!field || state.lock.includes(field)) { publish(); return; }
    state[field] = el.value;
    if (field === 'component') {
      const spec = (catalog.components || []).find((item) => item.id === state.component);
      if (!state.lock.includes('state') && state.state !== 'rest' && !spec?.states?.some((item) => item.name === state.state)) state.state = 'rest';
      if (!state.lock.includes('variant') && spec?.variant && state.variant && !spec.variant.values.includes(state.variant)) state.variant = '';
    }
    if (field === 'era' && state.axis === 'dialect' && !state.lock.includes('dialect')) {
      state.dialect = '';
      state.pick = defaultPick('dialect', catalog, state);
    }
    state.focus = 0;
    publish();
  });
  form.addEventListener('click', (event) => {
    const lock = event.target.closest('[data-lock]');
    if (lock) {
      const key = lock.dataset.lock;
      state.lock = state.lock.includes(key) ? state.lock.filter((item) => item !== key) : [...state.lock, key].sort();
      publish();
      return;
    }
    const focus = event.target.closest('[data-focus]');
    if (focus) {
      state.focus = Number(focus.dataset.focus) || 0;
      publish();
      return;
    }
    if (event.target.id === 'pg-pick-short' && !state.lock.includes(state.axis)) {
      state.pick = defaultPick(state.axis, catalog, state);
      state.focus = 0;
      publish();
    }
    if (event.target.id === 'pg-pick-all' && !state.lock.includes(state.axis)) {
      state.pick = axisOptions(state.axis, catalog, state).map((item) => item.value);
      state.focus = 0;
      publish();
    }
  });
  byId('pg-review').addEventListener('toggle', () => {
    const open = byId('pg-review').open;
    if (open === state.reviewOpen) return;
    state.reviewOpen = open;
    publish();
  });
  byId('pg-review').addEventListener('change', (event) => {
    if (event.target.name !== 'review') return;
    state.review = event.target.value;
    state.reviewOpen = true;
    publish();
  });
  byId('pg-copy').addEventListener('click', () => {
    const component = (catalog.components || []).find((item) => item.id === state.component);
    if (component?.canonicalHtml) copyText(component.canonicalHtml, byId('pg-copy-status'));
  });
  byId('pg-copy-link').addEventListener('click', () => copyText(byId('pg-share').value, byId('pg-link-status')));
  byId('pg-strip').addEventListener('click', (event) => {
    const focus = event.target.closest('[data-focus]');
    if (!focus) return;
    state.focus = Number(focus.dataset.focus) || 0;
    publish();
  });
  publish();
}
