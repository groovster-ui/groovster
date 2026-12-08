import { stateMutations, stateSummary } from './workbench-state.mjs';

const root = document.getElementById('pg-specimen');
const mount = document.getElementById('pg-specimen-mount');
const note = document.getElementById('pg-specimen-note');
const params = new URLSearchParams(location.search);

function namespace(fragment, prefix) {
  const ids = new Map();
  fragment.querySelectorAll('[id]').forEach((el) => {
    ids.set(el.id, `${prefix}-${el.id}`);
    el.id = ids.get(el.id);
  });
  for (const el of fragment.querySelectorAll('*')) {
    for (const attr of ['for', 'aria-controls', 'aria-labelledby', 'aria-describedby', 'aria-owns', 'aria-activedescendant']) {
      if (!el.hasAttribute(attr)) continue;
      el.setAttribute(attr, el.getAttribute(attr).split(/\s+/).map((id) => ids.get(id) || id).join(' '));
    }
    const href = el.getAttribute('href');
    if (href?.startsWith('#')) {
      const id = href.slice(1);
      if (ids.has(id)) el.setAttribute('href', `#${ids.get(id)}`);
    }
  }
}

function variantTarget(className) {
  if (!className) return mount.firstElementChild;
  const selector = className.split(/\s+/).filter(Boolean).map((token) => `.${CSS.escape(token)}`).join('');
  return mount.querySelector(selector) || mount.firstElementChild;
}

function applyMutations(change) {
  const controls = [...mount.querySelectorAll('button, input, select, textarea, a')];
  const host = mount.firstElementChild;
  if (change.disabled) {
    for (const el of controls) {
      if (el.tagName !== 'A' && 'disabled' in el) el.disabled = true;
      else el.setAttribute('aria-disabled', 'true');
    }
    if (!controls.length) host?.setAttribute('aria-disabled', 'true');
  }
  if (change.loading) {
    host?.setAttribute('data-loading', 'true');
    host?.setAttribute('aria-busy', 'true');
  }
  if (change.busy) host?.setAttribute('aria-busy', 'true');
  if (change.checked) {
    for (const el of mount.querySelectorAll('input[type="checkbox"], input[type="radio"]')) el.checked = true;
    host?.setAttribute('aria-checked', 'true');
  }
  if (change.indeterminate) {
    for (const el of mount.querySelectorAll('input[type="checkbox"]')) el.indeterminate = true;
  }
  if (change.invalid) {
    for (const el of controls) el.setAttribute('aria-invalid', 'true');
  }
  if (change.readOnly) {
    for (const el of mount.querySelectorAll('input, textarea')) el.readOnly = true;
  }
  if (change.selected) {
    const tab = mount.querySelector('[role="tab"]') || controls[0];
    tab?.setAttribute('aria-selected', 'true');
  }
  if (change.emptyClass) host?.classList.add('is-empty');
  const review = change.hover ? 'hover' : change.active ? 'active' : change.focus ? 'focus' : '';
  if (review) host?.setAttribute('data-review-state', review);
  if (change.focus) (controls[0] || host)?.focus?.({ preventScroll: true });
  for (const dialog of mount.querySelectorAll('dialog')) {
    if (typeof dialog.show === 'function') dialog.show();
  }
}

function applyLook(look) {
  root.dataset.era = look.era || root.dataset.era;
  root.dataset.mode = look.mode || 'light';
  root.dataset.fidelityBand = look.band || 'costume';
  root.dataset.density = look.density || 'comfortable';
  if (look.dialect) root.dataset.dialect = look.dialect;
  else delete root.dataset.dialect;
}

async function main() {
  const response = await fetch('catalog.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Catalog missing');
  const catalog = await response.json();
  const spec = (catalog.components || []).find((item) => item.id === params.get('component'));
  if (!spec) {
    note.textContent = 'Component missing from the catalog.';
    return;
  }
  const stateName = params.get('state') || 'rest';
  const state = stateName === 'rest' ? null : spec.states.find((item) => item.name === stateName) || null;
  applyLook({
    era: params.get('era') || '',
    mode: params.get('mode') || 'light',
    band: params.get('band') || 'costume',
    dialect: params.get('dialect') || '',
    density: params.get('density') || 'comfortable',
  });
  root.dataset.state = state?.name || 'rest';
  root.dataset.component = spec.id;
  document.title = `${spec.name} · Groovster`;
  const template = document.createElement('template');
  template.innerHTML = spec.canonicalHtml;
  namespace(template.content, spec.id);
  mount.replaceChildren(template.content);
  if (spec.variant && params.get('variant') && spec.variant.values.includes(params.get('variant')) && params.get('variant') !== spec.variant.default) {
    variantTarget(spec.className)?.setAttribute(spec.variant.attribute || 'data-variant', params.get('variant'));
  }
  const change = state ? stateMutations(state.selector, state.name) : stateMutations('', 'rest');
  applyMutations(change);
  const summary = state ? stateSummary(state.name, state.selector) : { applied: [], pointer: false };
  const bits = [];
  if (summary.applied.length) bits.push(`Applied ${summary.applied.join(', ')}.`);
  if (summary.pointer) bits.push('Pointer and keyboard states follow interaction inside this preview.');
  note.textContent = bits.join(' ');
  note.hidden = bits.length === 0;
}

main().catch((error) => {
  note.hidden = false;
  note.textContent = error.message;
});
