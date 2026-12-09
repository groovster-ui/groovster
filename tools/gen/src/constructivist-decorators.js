import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { muteBandSel, bandSel } from './band.js';

/* Original geometry. Museum works were studied; nothing here is a traced poster. */
const assetRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../spec/eras/constructivist/assets');

function art(name) {
  const raw = fs.readFileSync(path.join(assetRoot, name), 'utf8').replace(/\s+/g, ' ').trim();
  return 'url("data:image/svg+xml,' + encodeURIComponent(raw) + '")';
}

/**
 * Constructivist structure is the beam, the crossing bar, the aperture, and the void.
 * It is not a recolor of Futurist offset shadows, Bauhaus primary solids, or De Stijl right angles.
 */
export function constructivistCss() {
  const spatial = art('spatial.svg');
  const montage = art('montage.svg');
  const e = '[data-era="constructivist"]';
  const spatialSel = e + '[data-dialect="spatial"]';
  const typeSel = e + '[data-dialect="typographic"]';
  const montageSel = e + '[data-dialect="montage"]';
  const roomy = e + ':not([data-density="compact"])';
  const whisper = (rest) => bandSel('constructivist', 'whisper', rest);
  const mute = (rest) => muteBandSel('constructivist', rest);
  const beams = [
    'linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default))',
    'linear-gradient(var(--ew-color-action-bg), var(--ew-color-action-bg))',
    'linear-gradient(112deg, transparent 0 41%, var(--ew-color-fg-default) 41% 44.6%, transparent 44.6%)',
  ].join(', ');

  return `
  ${e} {
    --ew-expansion-art: ${spatial};
    --ew-expansion-rule: 8px;
    --ew-print-ink: #1A1A1A;
  }
  ${e}[data-mode="dark"] { --ew-print-ink: #F6F1E6; }
  ${spatialSel} { --ew-expansion-art: ${spatial}; }
  ${montageSel} { --ew-expansion-art: ${montage}; }
  ${typeSel} { --ew-expansion-art: none; }

  ${e} .ew-hero {
    position: relative;
    isolation: isolate;
    display: grid;
    align-items: end;
    min-height: min(68vh, 560px);
    padding: clamp(28px, 5vw, 68px);
    padding-inline-start: clamp(36px, 6vw, 84px);
    overflow: hidden;
    background-color: var(--ew-color-bg-surface);
    background-image: ${beams};
    background-repeat: no-repeat;
    background-size: 14px 100%, min(68%, 640px) 18px, 100% 100%;
    background-position: left top, 0 38%, center;
    border: 0;
  }
  ${e} .ew-hero__backdrop { position: absolute; inset: 0; pointer-events: none; background: none; }
  ${e} .ew-hero__stage {
    position: absolute;
    z-index: 0;
    top: 12%;
    inset-inline-end: clamp(28px, 7vw, 88px);
    width: min(22vw, 196px);
    aspect-ratio: 1;
    height: auto;
    border-radius: 50%;
    border: 12px solid var(--ew-color-fg-default);
    background: var(--ew-print-ink) var(--ew-expansion-art) center / cover no-repeat;
    pointer-events: none;
  }
  ${e} .ew-hero__stage::after {
    content: "";
    position: absolute;
    z-index: -1;
    inset: auto auto -6% -22%;
    width: 54%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--ew-color-action-bg);
  }
  ${e} .ew-hero__panel {
    position: relative;
    z-index: 1;
    justify-self: start;
    width: min(62%, 38rem);
    max-width: 38rem;
    background: transparent;
  }
  ${e} .ew-hero__content {
    position: relative;
    z-index: 1;
    display: grid;
    justify-items: start;
    gap: 0.65rem;
    width: 100%;
    max-width: 38rem;
    background: var(--ew-color-bg-elevated);
    padding: 0.35rem 1rem 0.55rem 0.15rem;
  }
  ${e} .ew-hero__eyebrow {
    margin: 0;
    font-family: var(--ew-font-body);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }
  ${e} .ew-hero__title {
    margin: 0;
    max-width: 100%;
    font-family: var(--ew-font-display);
    font-weight: 400;
    font-size: clamp(2.5rem, 6.2vw, 5.1rem);
    line-height: 0.84;
    letter-spacing: -0.035em;
    text-transform: uppercase;
  }
  ${e} .ew-hero__subtitle { max-width: 36ch; margin: 0; line-height: 1.5; }

  ${typeSel} .ew-hero {
    align-items: center;
    min-height: min(60vh, 520px);
    background-image:
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)),
      linear-gradient(var(--ew-color-action-bg), var(--ew-color-action-bg));
    background-size: 16px 100%, min(30%, 260px) 12px;
    background-position: left top, 8% 78%;
  }
  ${typeSel} .ew-hero__stage { display: none; background: none; }
  ${typeSel} .ew-hero__title { max-width: 9ch; font-size: clamp(2.8rem, 7.4vw, 6rem); overflow-wrap: normal; }
  ${montageSel} .ew-hero {
    background-color: var(--ew-color-bg-page);
    background-image:
      repeating-linear-gradient(-32deg, transparent 0 11px, color-mix(in oklch, var(--ew-color-fg-default) 18%, transparent) 11px 13px),
      ${beams};
    background-size: auto, 14px 100%, min(68%, 640px) 18px, 100% 100%;
    background-position: center, left top, 0 34%, center;
  }

  ${e} :is(.ew-card, .ew-dialog, .ew-media-card, .ew-product-card, .ew-stat, .ew-sheet, .ew-split, .ew-empty-state) {
    border-radius: 0;
    box-shadow: none;
  }
  ${e} :is(.ew-product-card, .ew-media-card, .ew-list-item, tr).is-selected {
    box-shadow: inset 8px 0 0 var(--ew-color-action-bg);
  }
  ${e} :is(.ew-button, .ew-icon-button, .ew-text-field__control, .ew-textarea__control, .ew-select__control, .ew-select__trigger) {
    font-family: var(--ew-font-body);
    border-radius: 0;
  }
  ${e} .ew-button:not([data-variant="ghost"]) { box-shadow: none; border-inline-start: 8px solid var(--ew-color-fg-default); }
  ${e} .ew-button[data-variant="secondary"] { box-shadow: none; border-inline-start: 8px solid var(--ew-color-action-bg); }
  ${e} .ew-button[data-variant="danger"] { box-shadow: none; border-inline-start: 8px solid var(--ew-color-danger-fg); }
  ${e} .ew-button[data-variant="ghost"] { box-shadow: none; }
  ${e} .ew-button:active { transform: none; }
  ${e} .ew-icon-button { border-inline-start-width: 4px; box-shadow: none; }
  ${e} :is(.ew-text-field__control, .ew-textarea__control, .ew-select__control, .ew-select__trigger, .ew-search) {
    border-bottom-width: 3px;
  }
  ${e} :is(.ew-card__header, .ew-dialog__header) {
    border-block-end: 0;
    box-shadow: inset 0 -2px 0 var(--ew-color-fg-default);
    background-image: linear-gradient(var(--ew-color-action-bg), var(--ew-color-action-bg));
    background-repeat: no-repeat;
    background-size: 46px 7px;
    background-position: left bottom;
  }
  ${e} .ew-dialog { border-top: 10px solid var(--ew-color-action-bg); }
  ${e} .ew-dialog__header { padding-block-end: 12px; }
  ${whisper(' .ew-dialog__header')} { padding-block-end: 6px; }
  ${e} :is(.ew-card__header :is(h2, h3, h4), .ew-card__title) {
    font-family: var(--ew-font-body);
    font-weight: 700;
    font-size: 0.95rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  ${e} :is(.ew-section-heading, .ew-sheet__title) {
    font-family: var(--ew-font-display);
    font-weight: 400;
    letter-spacing: -0.03em;
    text-transform: uppercase;
  }
  ${e} :is(.ew-badge, .ew-chip, .ew-segmented, .ew-toolbar, .ew-code, .ew-pagination__page, .ew-tooltip__tip, .ew-menu__panel, .ew-popover__panel, .ew-sheet, .ew-toast, .ew-segmented__item, .ew-nav-rail__item, .ew-tabs [role="tab"]) {
    border-radius: 0;
  }
  ${e} :is(.ew-badge, .ew-chip) { border: 2px solid var(--ew-color-border-strong); }
  ${e} .ew-chip[aria-pressed="true"],
  ${e} .ew-segmented__item[aria-checked="true"] {
    background: var(--ew-color-fg-default);
    color: var(--ew-color-fg-inverse);
  }
  ${roomy} :is(.ew-stat__value, .ew-price, .ew-countdown) {
    font-family: var(--ew-font-display);
    font-weight: 400;
    letter-spacing: -0.04em;
  }
  ${e} :is(.ew-stat__value, .ew-price) {
    color: var(--ew-color-fg-default);
    font-variant-numeric: tabular-nums;
  }
  ${e} .ew-stat {
    border: 2px solid var(--ew-color-fg-default);
    box-shadow: inset 0 -7px 0 var(--ew-color-action-bg);
  }
  ${e} .ew-stat__label { font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
  ${e} table:not(.ew-calendar__grid) th {
    background: var(--ew-color-fg-default);
    color: var(--ew-color-fg-inverse);
    border-block-end: 0;
    font-size: 0.75rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  ${e} .ew-table { border-radius: 0; box-shadow: none; }
  ${e} .ew-nav-rail__item[aria-current="page"] {
    background: transparent;
    box-shadow: inset 4px 0 0 var(--ew-color-action-bg);
  }
  ${e} .ew-switch__track { border-radius: 0; border: 2px solid var(--ew-color-border-strong); }
  ${e} .ew-switch__thumb { border-radius: 50%; }
  ${e} .ew-switch__control:not(:checked) + .ew-switch__track .ew-switch__thumb { background: var(--ew-color-fg-default); }
  ${e} .ew-switch__control:checked + .ew-switch__track .ew-switch__thumb { background: var(--ew-color-action-fg); }
  ${e} .ew-checkbox__box { border-radius: 0; }
  ${e} .ew-radio__disc { border-radius: 50%; border: 2px solid var(--ew-color-fg-default); }
  ${e} .ew-slider__control { border-radius: 0; }
  ${e} .ew-meter__bar, ${e} .ew-meter__track { border-radius: 0; }
  ${e} .ew-avatar { border-radius: 50%; border: 2px solid var(--ew-color-fg-default); }
  ${e} .ew-ornament-divider[data-variant="ornament"] {
    height: 18px;
    border: 0;
    background:
      linear-gradient(112deg, transparent 40%, var(--ew-color-fg-default) 40% 60%, transparent 60%) center / 22px 16px no-repeat,
      linear-gradient(var(--ew-color-action-bg), var(--ew-color-action-bg)) center / 42px 7px no-repeat,
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)) center / 100% 2px no-repeat;
  }
  ${e} :is(.ew-alert, .ew-toast) {
    border-radius: 0;
    border: 2px solid var(--ew-color-fg-default);
    border-inline-start-width: 12px;
    box-shadow: none;
  }
  ${e} .ew-empty-state {
    border: 2px solid var(--ew-color-fg-default);
    border-inline-start: 5px solid var(--ew-color-action-bg); background: var(--ew-color-bg-surface);
  }
  ${e} .ew-link { text-underline-offset: 0.16em; text-decoration-thickness: 2px; }
  ${e} .ew-breadcrumb { letter-spacing: 0.04em; }
  ${e} :is(.ew-list, .ew-list-item, .ew-toolbar, .ew-filter-group, .ew-skeleton, .ew-code, .ew-shelf, .ew-pagination) {
    border-radius: 0;
  }
  ${e} .ew-skeleton { border-radius: 0; }
  ${e} .ew-tabs { border-radius: 0; }
  ${e} .ew-typing-indicator { border-radius: 0; }
  ${e} .ew-rating { letter-spacing: 0.08em; }

  ${mute(' .ew-hero__stage')} { display: none; background: none; border: 0; }
  ${mute(' .ew-hero__stage::after')} { display: none; }
  ${mute(' .ew-ornament-divider[data-variant="ornament"]')} {
    height: 1px;
    background: var(--ew-color-border-strong);
  }
  ${whisper(' .ew-hero')} {
    min-height: 0;
    align-items: start;
    background-image: none;
    border-bottom: 1px solid var(--ew-color-border-strong);
    padding-inline-start: clamp(20px, 4vw, 40px);
  }
  ${whisper(' .ew-hero:has(.ew-hero__stage)')} { padding-bottom: clamp(20px, 4vw, 40px); }
  ${whisper(' .ew-card__header')},
  ${whisper(' .ew-dialog__header')} {
    box-shadow: none;
    background-image: none;
    border-block-end: 1px solid var(--ew-color-border-strong);
  }
  ${whisper(' .ew-dialog')} { border-top-width: 2px; border-top-color: var(--ew-color-fg-default); }
  ${whisper(' .ew-stat')} { box-shadow: none; border-width: 1px; }
  ${whisper(' table:not(.ew-calendar__grid) th')} {
    background: transparent;
    color: inherit;
    border-bottom: 1px solid var(--ew-color-border-strong);
    letter-spacing: 0.04em;
    text-transform: none;
  }
  ${whisper(' .ew-empty-state')} { border-width: 1px; }
  ${whisper(' :is(.ew-alert, .ew-toast)')} { border-inline-start-width: 2px; }
  ${e}[data-density="compact"] .ew-hero { min-height: 0; padding: 16px 16px 18px 28px; }
  ${e}[data-density="compact"] .ew-hero__title { font-size: clamp(1.45rem, 4.4vw, 2rem); line-height: 0.92; }
  ${e}[data-density="compact"] .ew-hero__stage { width: 76px; border-width: 5px; }
  ${e}[data-density="compact"]:not([data-fidelity-band="whisper"]) :is(.ew-card__header, .ew-dialog__header) {
    box-shadow: inset 0 -4px 0 var(--ew-color-fg-default);
    background-size: 28% 4px;
  }
  ${e}[data-density="compact"][data-fidelity-band="whisper"] :is(.ew-card__header, .ew-dialog__header),
  [data-fidelity-band="whisper"] ${e}[data-density="compact"] :is(.ew-card__header, .ew-dialog__header) {
    box-shadow: none;
    background-image: none;
  }

  @media (max-width: 720px) {
    ${e} .ew-hero {
      min-height: 0;
      align-items: start;
      grid-template-columns: minmax(0, 1fr) 108px;
      column-gap: 12px;
      padding: 18px 16px 22px 28px;
      background-size: 8px 100%, 70% 10px, 100% 100%;
    }
    ${e} .ew-hero__stage {
      position: relative;
      top: auto;
      inset-inline-end: auto;
      grid-column: 2;
      grid-row: 1;
      justify-self: end;
      align-self: start;
      width: 96px;
      margin: 0;
    }
    ${e} .ew-hero__stage::after { inset: auto auto 10% 10%; width: 42%; }
    ${e} .ew-hero__panel {
      grid-column: 1;
      grid-row: 1;
      width: auto;
      max-width: none;
    }
    ${e} .ew-hero__content,
    ${e} .ew-hero:has(.ew-hero__stage) .ew-hero__content { width: 100%; max-width: none; }
    ${e}[data-density="compact"] .ew-hero { grid-template-columns: minmax(0, 1fr) 84px; }
    ${e}[data-density="compact"] .ew-hero__stage { width: 72px; }
    ${mute(' .ew-hero')} {
      grid-template-columns: minmax(0, 1fr);
      padding-bottom: 18px;
    }
  }
  @media (forced-colors: active) {
    ${e} .ew-hero { background-image: none; border-bottom: 1px solid CanvasText; }
    ${e} .ew-hero__stage, ${e} .ew-hero__stage::after { display: none; }
    ${e} .ew-ornament-divider[data-variant="ornament"] { background-image: none; }
  }
`;
}
