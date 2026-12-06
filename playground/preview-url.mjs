const MODES = new Set(['light', 'dark']);
const BANDS = new Set(['whisper', 'standard', 'costume']);
const DENSITIES = new Set(['comfortable', 'compact']);

/** Query string for an iframe. Unsupported controls are omitted so authored pages stay as written. */
export function previewQuery(demo, look) {
  const controls = demo?.controls || {};
  const params = new URLSearchParams();
  if (controls.embed) params.set('embed', '1');
  if (controls.era === 'query' && look?.era) params.set('era', look.era);
  if (controls.mode === 'query' && MODES.has(look?.mode)) params.set('mode', look.mode);
  if (controls.fidelity === 'query' && BANDS.has(look?.band)) params.set('band', look.band);
  if (controls.dialect === 'query' && look?.dialect) params.set('dialect', look.dialect);
  if (controls.density === 'query' && DENSITIES.has(look?.density)) params.set('density', look.density);
  const query = params.toString();
  return `${demo.path}${query ? `?${query}` : ''}`;
}
