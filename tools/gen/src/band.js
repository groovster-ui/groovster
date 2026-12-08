/**
 * Fidelity-band selectors: costume is the default when data-fidelity-band is absent.
 * Band may be set on the era element or any ancestor (html/body/.ew-root).
 *
 * Mute and costume selectors use :is() so each band name is written once per axis.
 * Specificity stays one era attribute plus one band attribute. A single class tail
 * stays one class; grouped class tails share that same specificity.
 */

/** Opt-out bands that mute costume ornament. `default`/`signature` are deprecated aliases of `standard`. */
export const MUTE_BANDS = ['whisper', 'standard', 'default', 'signature'];

function bandGroup(bands) {
  const attrs = bands.map((band) => `[data-fidelity-band="${band}"]`);
  if (attrs.length === 1) return attrs[0];
  return `:is(${attrs.join(', ')})`;
}

/**
 * Selectors matching an era when a mute band is active on self or an ancestor.
 * @param {string} era
 * @param {string} [rest] selector after the era root (e.g. " .ew-card::before")
 */
export function muteBandSel(era, rest = '') {
  const bands = bandGroup(MUTE_BANDS);
  return `[data-era="${era}"]${bands}${rest},\n  ${bands} [data-era="${era}"]${rest}`;
}

/**
 * Selectors for one or more exact bands on the era root or an ancestor.
 * @param {string} era
 * @param {string|string[]} bands
 * @param {string} [rest]
 */
export function bandSel(era, bands, rest = '') {
  const list = Array.isArray(bands) ? bands : [bands];
  const group = bandGroup(list);
  return `[data-era="${era}"]${group}${rest},\n  ${group} [data-era="${era}"]${rest}`;
}

/**
 * One shared declaration for many tails under the same band list.
 * Simple descendant classes are grouped. Other tails keep their own selectors
 * so a pseudo-element or compound does not raise its neighbors' specificity.
 * @param {string} era
 * @param {string|string[]} bands
 * @param {string[]} tails
 */
export function scopedBandGroup(era, bands, tails) {
  const list = Array.isArray(bands) ? bands : [bands];
  const group = bandGroup(list);
  const self = `[data-era="${era}"]${group}`;
  const anc = `${group} [data-era="${era}"]`;
  const simple = [];
  const other = [];
  for (const tail of tails) {
    if (tail === '') {
      other.push({ kind: 'root' });
      continue;
    }
    const descendant = tail.startsWith(' ');
    const body = tail.trim();
    if (descendant && /^\.[_a-zA-Z][\w-]*$/.test(body)) simple.push(body);
    else other.push({ kind: descendant ? 'desc' : 'compound', body });
  }
  const parts = [];
  if (simple.length) {
    const grouped = simple.length === 1 ? simple[0] : `:is(${simple.join(', ')})`;
    parts.push(`${self} ${grouped}`, `${anc} ${grouped}`);
  }
  for (const item of other) {
    if (item.kind === 'root') parts.push(self, anc);
    else if (item.kind === 'desc') parts.push(`${self} ${item.body}`, `${anc} ${item.body}`);
    else parts.push(`${self}${item.body}`, `${anc}${item.body}`);
  }
  return parts.join(',\n  ');
}

/** Mute-band form of scopedBandGroup (whisper, standard, and the legacy aliases). */
export function muteBandGroup(era, tails) {
  return scopedBandGroup(era, MUTE_BANDS, tails);
}

/**
 * Costume / full-look selectors: era with no mute band on self, and not under a mute ancestor.
 * Prefer using muteBandSel to hide ornament (costume-on-by-default) rather than this for ::before rules.
 * @param {string} era
 * @param {string} [rest]
 */
export function costumeSel(era, rest = '') {
  const bands = MUTE_BANDS.map((band) => `[data-fidelity-band="${band}"]`).join(', ');
  const notMute = `:not(:is(${bands})):not(:is(${bands}) *)`;
  return [
    `[data-era="${era}"]${notMute}${rest}`,
    `[data-fidelity-band="costume"] [data-era="${era}"]${rest}`,
  ].join(',\n  ');
}

/** CSS that resolves --ew-band from data-fidelity-band (inherits from ancestors). */
export function bandTokenCss() {
  return `  /* Bands: whisper | standard | costume. default/signature alias standard. Costume when absent.
     Do not set --ew-band on bare [data-era] — that would block ancestor-band inheritance. */
  :root {
    --ew-band: costume;
  }
  [data-fidelity-band="whisper"] { --ew-band: whisper; }
  [data-fidelity-band="standard"],
  [data-fidelity-band="default"],
  [data-fidelity-band="signature"] { --ew-band: standard; }
  [data-fidelity-band="costume"] { --ew-band: costume; }
`;
}
