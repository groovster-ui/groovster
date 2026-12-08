const ERAS = [["art-nouveau","Art Nouveau"],["arts-and-crafts","Arts & Crafts"],["bauhaus","Bauhaus"],["constructivist","Constructivist"],["de-stijl","De Stijl"],["deco","Deco"],["folklore","Folklore"],["futurist","Futurist"],["groovy","Groovy"],["mcm-atomic","Atomic"],["memphis","Memphis"],["neon","Neon"],["neutral","Neutral"],["nordic","Nordic"],["pop-art","Pop Art"],["swiss","Swiss International"],["victorian","Victorian"]];

const slug = (value) => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const root = document.querySelector('[data-groovster-root]');
const params = new URLSearchParams(location.search);
if (params.get('embed') === '1') document.documentElement.dataset.embed = '1';

function applyExternal(data) {
  if (!root || !data) return;
  if (slug(data.era)) root.dataset.era = data.era;
  if (data.mode === 'light' || data.mode === 'dark') root.dataset.mode = data.mode;
  if (data.band === 'whisper' || data.band === 'standard' || data.band === 'costume') root.dataset.fidelityBand = data.band;
  if ('dialect' in data) {
    if (slug(data.dialect)) root.dataset.dialect = data.dialect;
    else delete root.dataset.dialect;
  }
  if (data.density === 'compact' || data.density === 'comfortable') root.dataset.density = data.density;
}

const external = {};
if (params.get('era')) external.era = params.get('era');
if (params.get('mode')) external.mode = params.get('mode');
const band = params.get('band') || params.get('fidelity');
if (band) external.band = band;
if (params.has('dialect')) external.dialect = params.get('dialect') || '';
if (params.get('density')) external.density = params.get('density');
applyExternal(external);

window.addEventListener('message', (event) => {
  const trusted = location.origin === 'null' ? event.origin === 'null' || event.origin === '' : event.origin === location.origin;
  if (!trusted || !event.data || event.data.type !== 'groovster-skin') return;
  const data = {
    era: event.data.era,
    mode: event.data.mode,
    band: event.data.band || event.data.fidelity,
  };
  if ('dialect' in event.data) data.dialect = event.data.dialect;
  if (event.data.density) data.density = event.data.density;
  applyExternal(data);
});

const bar = document.querySelector('[data-era-switch]');
if (root && bar && document.documentElement.dataset.embed !== '1') {
  const eraBox = document.createElement('div');
  eraBox.className = 'dense-switch';
  eraBox.setAttribute('role', 'group');
  eraBox.setAttribute('aria-label', 'Appearance');
  for (const [id, name] of ERAS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ew-button';
    button.dataset.variant = 'ghost';
    button.dataset.size = 'sm';
    button.dataset.setEra = id;
    button.textContent = name;
    eraBox.append(button);
  }
  for (const mode of ['light', 'dark']) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ew-button';
    button.dataset.variant = 'ghost';
    button.dataset.size = 'sm';
    button.dataset.setMode = mode;
    button.textContent = mode;
    eraBox.append(button);
  }
  root.prepend(eraBox);
  bar.remove();
  const sync = () => eraBox.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.setEra ? button.dataset.setEra === root.dataset.era : button.dataset.setMode === root.dataset.mode)));
  sync();
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-era', 'data-mode'] });
  eraBox.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.setEra) { root.dataset.era = button.dataset.setEra; delete root.dataset.dialect; }
    if (button.dataset.setMode) root.dataset.mode = button.dataset.setMode;
  });
} else {
  bar?.remove();
}

document.querySelectorAll('[role="listbox"]').forEach((box) => {
  const items = () => [...box.querySelectorAll('[role="option"]')];
  items().forEach((item, index) => {
    item.tabIndex = index === 0 ? 0 : -1;
  });
  box.addEventListener('keydown', (event) => {
    const list = items();
    const index = list.indexOf(document.activeElement);
    const move = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!move || index < 0) return;
    event.preventDefault();
    const next = list[Math.min(list.length - 1, Math.max(0, index + move))];
    list.forEach((item) => {
      item.tabIndex = item === next ? 0 : -1;
    });
    next.focus();
  });
});
