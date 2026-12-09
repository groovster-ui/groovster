import { muteBandSel, bandSel } from '../band.js';

/* Original, self-contained print motifs. */
export const svg = (body) => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 160">'+body+'</svg>') + '")';

export const scope = (id, dialect) => '[data-era="'+id+'"]'+(dialect ? '[data-dialect="'+dialect+'"]' : '');
export const muted = (id, dialect, tail) => muteBandSel(id, (dialect ? '[data-dialect="'+dialect+'"]' : '')+tail);
export const band = (id, name, tail) => bandSel(id, name, tail);

/* Distinct shape, surface, type, controls and app chrome, not just an illustrated hero.
 * Keep ornament out of dense controls and preserve keyboard focus. */
export function family(id, art, look) {
  const e = scope(id);
  const roomy = e+':not([data-density="compact"])';
  const ink = id === 'nordic' ? '#194633' : id === 'futurist' ? '#e7dbc4' : '#263746';
  return [
    '  '+e+' { --ew-expansion-art: '+art+'; --ew-expansion-radius: '+look.radius+'; --ew-expansion-rule: '+look.rule+'; --ew-print-ink: '+ink+'; }',
    '  '+e+' .ew-hero { position: relative; isolation: isolate; display: grid; align-items: center; min-height: min(42vh, 350px); padding: clamp(24px, 5vw, 64px); background: var(--ew-color-bg-surface); border-bottom: var(--ew-expansion-rule) solid var(--ew-color-border-strong); }',
    '  '+e+' .ew-hero__stage { position: absolute; inset: 0 0 0 auto; width: 44%; z-index: -1; pointer-events: none; background: var(--ew-print-ink) var(--ew-expansion-art) center / cover no-repeat; }',
    '  '+e+' .ew-hero__content { max-width: 38rem; min-width: 0; }',
    '  '+e+' .ew-hero:has(.ew-hero__stage) .ew-hero__content { max-width: min(52%, 38rem); }',
    '  '+e+' .ew-hero__eyebrow { font-family: var(--ew-font-body); font-size: .78rem; font-weight: 700; letter-spacing: .15em; text-transform: uppercase; }',
    '  '+e+' .ew-hero__subtitle { max-width: 34ch; line-height: 1.55; }',
    '  '+e+' .ew-hero__title { margin: .18em 0; overflow-wrap: anywhere; font-family: var(--ew-font-display); font-size: clamp(2.15rem, 5vw, 4.5rem); font-weight: 700; line-height: 1; letter-spacing: '+look.tracking+'; }',
    '  '+e+' :is(.ew-card,.ew-dialog,.ew-media-card,.ew-stat,.ew-sheet) { border-radius: var(--ew-expansion-radius); }',
    '  '+e+' :is(.ew-button,.ew-icon-button,.ew-text-field__control,.ew-textarea__control,.ew-select__control,.ew-select__trigger) { font-family: var(--ew-font-body); }',
    '  '+e+' :is(.ew-card__header,.ew-dialog__header) { border-block-end: 1px solid var(--ew-color-border-subtle); }',
    '  '+roomy+' .ew-card__header { box-shadow: inset 0 var(--ew-expansion-rule) 0 var(--ew-color-action-bg); }',
    '  '+roomy+' .ew-dialog__header { border-block-start: var(--ew-expansion-rule) solid var(--ew-color-action-bg); padding-block-start: 8px; }',
    '  '+e+' :is(.ew-card__title,.ew-card__header h3,.ew-section-heading) { font-family: var(--ew-font-display); letter-spacing: '+look.tracking+'; }',
    '  '+e+' :is(.ew-badge,.ew-chip,.ew-search,.ew-segmented,.ew-toolbar,.ew-code,.ew-pagination__page) { border-radius: '+look.small+'; }',
    '  '+e+' :is(.ew-badge,.ew-chip) { border: 1px solid var(--ew-color-border-strong); }',
    '  '+e+' .ew-chip[aria-pressed="true"], '+e+' .ew-segmented__item[aria-checked="true"] { background: var(--ew-color-action-bg); color: var(--ew-color-action-fg); }',
    '  '+e+' :is(.ew-stat__value,.ew-price) { color: var(--ew-color-action-bg); font-variant-numeric: tabular-nums; }',
    '  '+roomy+' .ew-stat__value { font-family: var(--ew-font-display); font-weight: 700; }',
    '  '+e+' .ew-table th { border-block-end: var(--ew-expansion-rule) solid var(--ew-color-border-strong); font-size: .82rem; letter-spacing: '+look.tableTracking+'; }',
    '  '+e+' .ew-nav-rail__item[aria-current="page"] { background: color-mix(in oklch, var(--ew-color-action-bg) 9%, var(--ew-color-bg-surface)); }',
    '  '+e+' .ew-switch__track { border: 1px solid var(--ew-color-border-strong); }',
    '  '+e+' .ew-switch__control:not(:checked) + .ew-switch__track .ew-switch__thumb { background: var(--ew-color-fg-default); }',
    '  '+e+' .ew-switch__control:checked + .ew-switch__track .ew-switch__thumb { background: var(--ew-color-action-fg); }',
    '  '+e+' .ew-checkbox__box { border-radius: '+look.checkbox+'; }',
    '  '+e+' .ew-ornament-divider[data-variant="ornament"] { height: 18px; border: 0; background: var(--ew-expansion-art) center / 92px auto no-repeat, linear-gradient(var(--ew-color-border-subtle),var(--ew-color-border-subtle)) center / 100% 1px no-repeat; }',
    '  '+roomy+' .ew-empty-state { border-radius: var(--ew-expansion-radius); }',
    '  '+e+' :is(.ew-alert,.ew-toast) { border-inline-start: 4px solid var(--ew-color-border-strong); }',
    '  '+muted(id,null,' .ew-hero__stage')+' { background: none; }',
    '  '+muted(id,null,' .ew-hero')+' { min-height: 0; }',
    '  '+muted(id,null,' .ew-hero:has(.ew-hero__stage) .ew-hero__content')+' { max-width: 38rem; }',
    '  '+muted(id,null,' .ew-ornament-divider[data-variant="ornament"]')+' { height: 1px; background: var(--ew-color-border-subtle); }',
    '  '+band(id,'whisper',' .ew-hero')+' { border-bottom-width: 1px; }',
    '  '+band(id,['standard','default','signature'],' .ew-hero')+' { border-bottom-color: var(--ew-color-action-bg); }',
    '  '+band(id,'whisper',' .ew-card__header')+', '+band(id,'whisper',' .ew-dialog__header')+' { box-shadow: none; border-block-start: 0; }',
    '  '+band(id,'whisper',' .ew-table th')+' { border-bottom-width: 1px; }',
    '  @media (max-width: 620px) { '+e+' .ew-hero:has(.ew-hero__stage) .ew-hero__content { max-width: 100%; } '+e+' .ew-hero__stage { inset: auto 0 0; width: 100%; height: 124px; } '+e+' .ew-hero:has(.ew-hero__stage) { padding-bottom: calc(clamp(24px, 5vw, 64px) + 124px); } '+muted(id,null,' .ew-hero:has(.ew-hero__stage)')+' { padding-bottom: 24px; } }',
    '  @media (forced-colors: active) { '+e+' .ew-hero__stage { display: none; } '+e+' .ew-ornament-divider[data-variant="ornament"] { background-image: none; } }',
  ].join('\n');
}

export const palette = (s, light, dark) => {
  const decl = ([bg,fg]) => '--ew-color-action-bg: '+bg+'; --ew-color-action-fg: '+fg+'; --ew-color-track-on: '+bg+'; --ew-color-action-hover: color-mix(in oklch, '+bg+' 90%, var(--ew-color-bg-page));';
  return '  '+s+' { '+decl(light)+' }\n  '+s+'[data-mode="dark"] { '+decl(dark)+' }\n';
};
export const variant = (s, art, radius, rule, tracking) => '  '+s+' { --ew-expansion-art: '+art+'; --ew-expansion-radius: '+radius+'; --ew-expansion-rule: '+rule+'; --ew-structure-button-letter-spacing: '+tracking+'; }\n';
