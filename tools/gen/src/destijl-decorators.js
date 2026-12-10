/** De Stijl decorator. Costume is the default. Line weight carries the identity; color is a plane. */
import { bandSel } from './band.js';

const whisper = (rest = '') => bandSel('de-stijl', 'whisper', rest);
const standard = (rest = '') => bandSel('de-stijl', ['standard', 'default', 'signature'], rest);

export function destijlDecoratorCss() {
  const e = '[data-era="de-stijl"]';
  return `
  ${e} {
    --stijl-thick: 8px;
    --stijl-mid: 3px;
    --stijl-hair: 1px;
    line-height: 1.5;
    box-shadow:
      inset var(--stijl-thick) 0 0 var(--ew-color-fg-default),
      inset 0 var(--stijl-mid) 0 var(--ew-color-fg-default);
  }
  ${e} :is(h1, h2, .ew-section-heading, .ew-title--page, .ew-hero__title) {
    font-family: var(--ew-font-display);
    font-weight: 700;
    letter-spacing: -0.045em;
    line-height: 0.88;
    text-transform: uppercase;
  }
  ${e} :is(h2, .ew-section-heading)::after {
    content: "";
    display: block;
    width: min(8.5rem, 46%);
    height: var(--stijl-mid);
    margin-top: 0.45rem;
    background: var(--ew-color-fg-default);
  }
  ${e} :is(.ew-script, .ew-title--section, .ew-stat__label, .ew-text-field, .ew-select, .ew-textarea, .ew-slider, .ew-search, .ew-meter) {
    font-family: var(--ew-font-body);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  ${e} :is(.ew-text-field__control, .ew-select__control, .ew-textarea__control, .ew-search__control) {
    font-size: 1rem;
    font-weight: 400;
    letter-spacing: 0;
    text-transform: none;
  }
  ${e} .ew-hero {
    display: grid;
    grid-template-columns: minmax(0, 1.12fr) minmax(200px, 0.88fr);
    align-items: stretch;
    min-height: clamp(420px, 56vw, 620px);
    position: relative;
    isolation: isolate;
    overflow: hidden;
    padding: 0;
    background: var(--ew-color-bg-page);
    border-bottom: var(--stijl-thick) solid var(--ew-color-fg-default);
  }
  ${e} .ew-hero__backdrop { display: none; }
  ${e} .ew-hero__panel {
    display: flex;
    align-items: flex-end;
    min-width: 0;
    margin-top: clamp(1.25rem, 4vw, 2.75rem);
    padding: clamp(1.25rem, 4vw, 3rem);
    background: var(--ew-color-bg-page);
    border-right: var(--stijl-thick) solid var(--ew-color-fg-default);
  }
  ${e} .ew-hero__content { min-width: 0; width: 100%; max-width: 38rem; container-type: inline-size; }
  ${e} .ew-hero__content::before {
    content: "";
    display: block;
    width: 3.25rem;
    height: 0.85rem;
    margin-bottom: 0.9rem;
    background: var(--ew-color-primary-yellow);
    box-shadow: 0 2px 0 var(--ew-color-fg-default);
  }
  ${e} .ew-hero__title {
    max-width: 100%;
    margin: 0.08em 0 0.28em;
    font-size: clamp(1.75rem, 14cqi, 5.4rem);
    overflow-wrap: anywhere;
  }
  ${e} .ew-hero__subtitle { max-width: 36ch; margin: 0 0 1.1rem; font-size: 1.05rem; line-height: 1.5; }
  ${e} .ew-hero__stage {
    min-height: 220px;
    pointer-events: none;
    background-color: var(--ew-color-bg-page);
    background-image:
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)),
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)),
      linear-gradient(var(--ew-color-primary-red), var(--ew-color-primary-red)),
      linear-gradient(var(--ew-color-primary-yellow), var(--ew-color-primary-yellow)),
      linear-gradient(var(--ew-color-primary-blue), var(--ew-color-primary-blue)),
      linear-gradient(var(--ew-color-gray-2), var(--ew-color-gray-2));
    background-repeat: no-repeat;
    background-size: 8px 72%, 100% 6px, 24% 22%, 46% 10%, 52% 28%, 38% 40%;
    background-position: 36% 0, 0 58%, 70% 76%, 50% 64%, 48% 0, 0 0;
  }
  ${e} :is(.ew-card, .ew-product-card, .ew-media-card, .ew-stat, .ew-sheet, .ew-dialog, .ew-code, .ew-empty-state, .ew-button, .ew-icon-button, .ew-chip, .ew-badge, .ew-segmented, .ew-pagination__page, .ew-segmented__item, .ew-nav-rail__item) {
    border-radius: 0;
  }
  ${e} :is(.ew-card, .ew-product-card, .ew-media-card, .ew-dialog, .ew-sheet, .ew-button) { box-shadow: none; }
  ${e} .ew-product-card.is-selected { box-shadow: inset 3px 0 0 var(--ew-color-fg-default); }
  ${e} .ew-card {
    border: 0;
    border-top: var(--stijl-mid) solid var(--ew-color-fg-default);
    background: var(--ew-color-bg-page);
  }
  ${e} .ew-card[data-variant="raised"] {
    border-top: var(--stijl-thick) solid var(--ew-color-primary-red);
    border-left: var(--stijl-mid) solid var(--ew-color-fg-default);
  }
  ${e} .ew-card[data-variant="outline"] {
    background: transparent;
    border-top: 0;
    border-bottom: var(--stijl-hair) solid var(--ew-color-fg-default);
    border-left: var(--stijl-thick) solid var(--ew-color-fg-default);
  }
  ${e} .ew-card[data-variant="flat"] {
    border: 0;
    background: var(--ew-color-gray-2);
    color: var(--ew-color-fg-default);
  }
  ${e} .ew-card__header { border: 0; box-shadow: none; }
  ${e} .ew-button:active, ${e} .ew-media-card:hover, ${e} .ew-media-card:focus-visible { transform: none; }
  ${e} .ew-button[data-variant="secondary"] {
    border-width: 0 0 var(--stijl-mid) 0;
    background: transparent;
    color: var(--ew-color-fg-default);
  }
  ${e} .ew-button[data-variant="secondary"]:hover { background: transparent; }
  ${e} .ew-button[data-variant="ghost"], ${e} .ew-icon-button {
    border-width: 0;
    background: transparent;
    box-shadow: none;
    color: var(--ew-color-fg-default);
  }
  ${e} .ew-button[data-variant="ghost"]:hover,
  ${e} .ew-button[data-variant="ghost"]:focus-visible,
  ${e} .ew-icon-button:hover,
  ${e} .ew-icon-button:focus-visible {
    border-width: 0 0 var(--stijl-hair) 0;
    background: transparent;
  }
  ${e} .ew-icon-button { display: inline-flex; align-items: center; justify-content: center; font-size: 0; }
  ${e} .ew-icon-button::before {
    content: "";
    display: block;
    width: 10px;
    height: 10px;
    background: currentColor;
  }
  ${e} :is(.ew-text-field__control, .ew-textarea__control, .ew-select__control, .ew-search__control) {
    border-radius: 0;
    border-width: 0 0 var(--stijl-mid) 0;
    background: transparent;
    box-shadow: none;
  }
  ${e} :is(.ew-text-field__control, .ew-textarea__control, .ew-select__control):focus-visible {
    border-bottom-width: var(--stijl-thick);
  }
  ${e} .ew-dialog {
    border: 0;
    border-top: var(--stijl-thick) solid var(--ew-color-fg-default);
    border-left: var(--stijl-hair) solid var(--ew-color-fg-default);
  }
  ${e} .ew-sheet, ${e} .ew-sheet[data-variant="mobile"] {
    border: 0;
    border-radius: 0;
    border-top: var(--stijl-thick) solid var(--ew-color-primary-blue);
    background: var(--ew-color-bg-page);
  }
  ${e} .ew-sheet__head { border-bottom: var(--stijl-hair) solid var(--ew-color-fg-default); }
  ${e} :is(.ew-menu__panel, .ew-popover__panel, .ew-tooltip__tip) {
    border-radius: 0;
    box-shadow: none;
    border: 0;
    border-top: var(--stijl-mid) solid var(--ew-color-fg-default);
    background: var(--ew-color-bg-page);
    color: var(--ew-color-fg-default);
  }
  ${e} .ew-tabs [role="tablist"] { border-bottom: var(--stijl-hair) solid var(--ew-color-fg-default); gap: 0; }
  ${e} .ew-tabs [role="tab"] {
    border: 0;
    border-radius: 0;
    background: transparent;
    color: var(--ew-color-fg-default);
    padding: 0.55rem 0.9rem;
  }
  ${e} .ew-tabs [role="tab"][aria-selected="true"] {
    background: var(--ew-color-primary-yellow);
    color: #141413;
    box-shadow: inset 0 calc(-1 * var(--stijl-mid)) 0 var(--ew-color-fg-default);
  }
  ${e} .ew-switch__track { border: 2px solid var(--ew-color-border-strong); border-radius: 0; box-shadow: none; }
  ${e} .ew-switch__thumb { border-radius: 0; box-shadow: none; background: var(--ew-color-fg-default); }
  ${e} .ew-switch__control:checked + .ew-switch__track .ew-switch__thumb { background: var(--ew-color-action-fg); }
  ${e} .ew-checkbox__box { border-radius: 0; box-shadow: none; }
  ${e} .ew-checkbox__box::after {
    width: 8px; height: 8px; border: 0 solid var(--ew-color-action-fg); background: var(--ew-color-action-fg); transform: scale(0);
  }
  ${e} .ew-checkbox__control:checked + .ew-checkbox__box::after { transform: scale(1); }
  ${e} .ew-radio__disc, ${e} .ew-radio__disc::after { border-radius: 50%; }
  ${e} .ew-slider__control {
    appearance: none; height: 4px; border-radius: 0; background: var(--ew-color-fg-default); accent-color: var(--ew-color-primary-red);
  }
  ${e} .ew-slider__control::-webkit-slider-thumb {
    appearance: none; width: 16px; height: 16px; border: 0; border-radius: 0; background: var(--ew-color-primary-red);
  }
  ${e} .ew-slider__control::-moz-range-thumb {
    width: 16px; height: 16px; border: 0; border-radius: 0; background: var(--ew-color-primary-red);
  }
  ${e} .ew-badge, ${e} .ew-badge[data-variant="dot"] { border-radius: 0; justify-self: start; width: auto; }
  ${e} .ew-badge[data-variant="neutral"] { box-shadow: inset 0 -1px 0 var(--ew-color-fg-default); }
  ${e} .ew-chip { border-width: 0 0 var(--stijl-hair) 0; background: transparent; }
  ${e} .ew-chip[aria-pressed="true"] { background: var(--ew-color-primary-yellow); color: #141413; border-width: 0; }
  ${e} .ew-segmented { border: 0; border-bottom: var(--stijl-hair) solid var(--ew-color-fg-default); background: transparent; }
  ${e} .ew-segmented__item[aria-checked="true"] { background: var(--ew-color-primary-yellow); color: #141413; }
  ${e} .ew-alert { border: 0; border-left: var(--stijl-mid) solid var(--ew-color-fg-default); background: var(--ew-color-bg-page); }
  ${e} .ew-alert[data-variant="danger"] { border-left: var(--stijl-thick) solid var(--ew-color-primary-red); }
  ${e} .ew-alert[data-variant="warning"] {
    border-left: var(--stijl-thick) solid var(--ew-color-fg-default);
    background: var(--ew-color-primary-yellow);
    color: #141413;
  }
  ${e} .ew-alert[data-variant="success"], ${e} .ew-alert[data-variant="info"] { border-left-color: var(--ew-color-primary-blue); }
  ${e} .ew-toast { border: 0; border-left: var(--stijl-mid) solid var(--ew-color-fg-default); box-shadow: none; }
  ${e} .ew-table th {
    border-bottom: var(--stijl-mid) solid var(--ew-color-fg-default);
    font-family: var(--ew-font-body);
    font-size: 0.78rem;
    letter-spacing: 0.04em;
    text-transform: none;
  }
  ${e} .ew-table :is(th, td):first-child { border-right: var(--stijl-hair) solid var(--ew-color-fg-default); }
  ${e} .ew-stat {
    border: 0;
    border-top: var(--stijl-mid) solid var(--ew-color-fg-default);
    background: transparent;
    padding-top: 10px;
  }
  ${e} .ew-stat::before { content: ""; width: 14px; height: 14px; background: var(--ew-color-fg-default); }
  ${e} .ew-stat:nth-child(4n + 1) { border-top-width: var(--stijl-thick); }
  ${e} .ew-stat:nth-child(4n + 1)::before { width: 18px; height: 18px; background: var(--ew-color-primary-red); }
  ${e} .ew-stat:nth-child(4n + 3)::before { width: 28px; height: 12px; background: var(--ew-color-primary-yellow); }
  ${e} .ew-stat:nth-child(4n + 4)::before { height: 18px; background: var(--ew-color-primary-blue); }
  ${e} .ew-stat__value { color: var(--ew-color-fg-default); font-family: var(--ew-font-display); letter-spacing: -0.04em; }
  ${e} .ew-stat__delta[data-dir="up"]::before,
  ${e} .ew-stat__delta[data-dir="down"]::before,
  ${e} .ew-countdown[data-urgent="true"]::before {
    content: "";
    display: inline-block;
    width: 8px;
    height: 8px;
    margin-right: 6px;
    background: var(--ew-color-fg-default);
    vertical-align: 0.05em;
  }
  ${e} .ew-stat__delta[data-dir="down"]::before { height: 3px; background: var(--ew-color-primary-red); }
  ${e} .ew-countdown[data-urgent="true"]::before { background: var(--ew-color-primary-red); }
  ${e} :is(.ew-meter__bar, progress.ew-progress__bar),
  ${e} .ew-meter__bar::-webkit-meter-bar,
  ${e} .ew-meter__bar::-webkit-meter-optimum-value,
  ${e} progress.ew-progress__bar::-webkit-progress-bar,
  ${e} progress.ew-progress__bar::-webkit-progress-value,
  ${e} progress.ew-progress__bar::-moz-progress-bar { border-radius: 0; }
  ${e} .ew-meter__radial { border-radius: 0; background: var(--ew-color-gray-2); }
  ${e} :is(.ew-avatar, .ew-avatar__presence, .ew-list-item.is-unread::before, .ew-typing-indicator i) { border-radius: 0; }
  ${e} .ew-typing-indicator i { animation: none; background: var(--ew-color-fg-default); }
  ${e} .ew-typing-indicator i:nth-child(2) { height: 10px; }
  ${e} .ew-typing-indicator i:nth-child(3) { width: 4px; }
  ${e} .ew-search:not(:has(.ew-search__icon))::before {
    width: 8px; height: 8px; border: 0; border-radius: 0; box-shadow: none; background: var(--ew-color-fg-default);
  }
  ${e} .ew-breadcrumb__item:not(:last-child)::after {
    content: ""; width: 6px; height: 6px; background: var(--ew-color-fg-default); opacity: 1;
  }
  ${e} .ew-rating__stars::before { content: none; }
  ${e} .ew-rating { display: flex; align-items: center; gap: 8px; }
  ${e} .ew-rating__stars {
    display: inline-block; width: 66px; height: 10px; flex: none;
    background:
      linear-gradient(#141413, #141413) 0 0 / 10px 10px no-repeat,
      linear-gradient(#141413, #141413) 14px 0 / 10px 10px no-repeat,
      linear-gradient(#141413, #141413) 28px 0 / 10px 10px no-repeat,
      linear-gradient(#141413, #141413) 42px 0 / 10px 10px no-repeat,
      linear-gradient(var(--ew-color-gray-3), var(--ew-color-gray-3)) 56px 0 / 10px 10px no-repeat;
  }
  ${e}[data-mode="dark"] .ew-rating__stars {
    background:
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)) 0 0 / 10px 10px no-repeat,
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)) 14px 0 / 10px 10px no-repeat,
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)) 28px 0 / 10px 10px no-repeat,
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)) 42px 0 / 10px 10px no-repeat,
      linear-gradient(var(--ew-color-gray-3), var(--ew-color-gray-3)) 56px 0 / 10px 10px no-repeat;
  }
  ${e} .ew-link { color: inherit; text-decoration-thickness: 2px; text-underline-offset: 0.18em; }
  ${e} .ew-price { color: var(--ew-color-fg-default); font-weight: 700; font-variant-numeric: tabular-nums; }
  ${e} .ew-product-card, ${e} .ew-media-card {
    border: 0; border-top: var(--stijl-mid) solid var(--ew-color-fg-default); background-color: var(--ew-color-bg-page);
  }
  ${e} .ew-product-card__media, ${e} .ew-media-card {
    background-color: var(--ew-color-bg-page);
    background-image:
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)),
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)),
      linear-gradient(var(--ew-color-primary-red), var(--ew-color-primary-red)),
      linear-gradient(var(--ew-color-gray-2), var(--ew-color-gray-2));
    background-repeat: no-repeat;
    background-size: 5px 100%, 100% 4px, 36% 30%, 42% 36%;
    background-position: 30% 0, 0 62%, 62% 8%, 0 0;
  }
  ${e} .ew-product-card:nth-child(3n + 2) .ew-product-card__media {
    background-image:
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)),
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)),
      linear-gradient(var(--ew-color-primary-yellow), var(--ew-color-primary-yellow)),
      linear-gradient(var(--ew-color-primary-blue), var(--ew-color-primary-blue));
    background-size: 100% 5px, 7px 70%, 28% 22%, 40% 34%;
    background-position: 0 30%, 68% 0, 8% 58%, 0 0;
  }
  ${e} .ew-media-card:nth-child(3n + 2) {
    background-image:
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)),
      linear-gradient(var(--ew-color-primary-blue), var(--ew-color-primary-blue)),
      linear-gradient(var(--ew-color-primary-yellow), var(--ew-color-primary-yellow));
    background-size: 6px 100%, 34% 40%, 22% 16%;
    background-position: 70% 0, 0 0, 8% 62%;
  }
  ${e} .ew-media-card { min-height: 180px; }
  ${e} .ew-media-card__title {
    background: var(--ew-color-bg-page);
    color: var(--ew-color-fg-default);
    border-top: var(--stijl-mid) solid var(--ew-color-fg-default);
    padding: 8px 10px;
    font-family: var(--ew-font-display);
    letter-spacing: -0.03em;
    text-transform: uppercase;
  }
  ${e} .ew-media-card__progress { height: 6px; background: var(--ew-color-primary-red); }
  ${e} .ew-nav-rail__item[aria-current="page"] {
    background: transparent;
    box-shadow: inset var(--stijl-mid) 0 0 var(--ew-color-fg-default);
  }
  ${e} .ew-pagination__page[aria-current="page"] { background: var(--ew-color-primary-yellow); color: #141413; box-shadow: none; }
  ${e} .ew-ornament-divider { height: var(--stijl-hair); background: var(--ew-color-fg-default); }
  ${e} .ew-ornament-divider[data-variant="ornament"] {
    height: 14px;
    background:
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)) 0 100% / 100% 2px no-repeat,
      linear-gradient(var(--ew-color-gray-2), var(--ew-color-gray-2)) 0 0 / 18% 100% no-repeat,
      linear-gradient(var(--ew-color-primary-blue), var(--ew-color-primary-blue)) 28% 0 / 8% 100% no-repeat,
      linear-gradient(var(--ew-color-primary-red), var(--ew-color-primary-red)) 52% 0 / 12% 100% no-repeat,
      linear-gradient(var(--ew-color-primary-yellow), var(--ew-color-primary-yellow)) 74% 0 / 16% 100% no-repeat;
  }
  ${e} .ew-ornament-divider[data-variant="ornament"]::before { content: none; }
  ${e} .ew-empty-state {
    border: 0;
    border-top: var(--stijl-mid) solid var(--ew-color-fg-default);
    border-left: var(--stijl-thick) solid var(--ew-color-fg-default);
  }
  ${e} .ew-code, ${e} pre.ew-code {
    border-radius: 0; border: 0; border-left: var(--stijl-mid) solid var(--ew-color-fg-default); background: var(--ew-color-bg-surface);
  }
  ${e} .ew-skeleton { border-radius: 0; animation: none; background: var(--ew-color-gray-2); }
  ${e} .ew-toolbar { border-bottom: var(--stijl-hair) solid var(--ew-color-fg-default); }
  ${e} .ew-filter-group { border-bottom: var(--stijl-mid) solid var(--ew-color-fg-default); }
  ${e}[data-density="compact"] { --stijl-thick: 4px; --stijl-mid: 2px; }
  ${e}[data-density="compact"] .ew-hero { min-height: 0; }
  ${standard('')} { --stijl-thick: 4px; --stijl-mid: 2px; }
  ${standard(' .ew-hero__stage')} {
    background-image:
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)),
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)),
      linear-gradient(var(--ew-color-primary-red), var(--ew-color-primary-red));
    background-size: 6px 70%, 100% 4px, 30% 34%;
    background-position: 64% 6%, 0 62%, 68% 10%;
  }
  ${standard(' .ew-hero__content::before')} { width: 2rem; height: 3px; background: var(--ew-color-fg-default); box-shadow: none; }
  ${standard(' .ew-ornament-divider[data-variant="ornament"]')} { height: 3px; background: var(--ew-color-fg-default); }
  ${standard(' .ew-product-card__media')},
  ${standard(' .ew-product-card:nth-child(3n + 2) .ew-product-card__media')},
  ${standard(' .ew-media-card')},
  ${standard(' .ew-media-card:nth-child(3n + 2)')} {
    background-image:
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)),
      linear-gradient(var(--ew-color-fg-default), var(--ew-color-fg-default)),
      linear-gradient(var(--ew-color-primary-red), var(--ew-color-primary-red)),
      linear-gradient(var(--ew-color-gray-2), var(--ew-color-gray-2));
    background-size: 5px 100%, 100% 4px, 34% 28%, 40% 36%;
    background-position: 32% 0, 0 58%, 60% 8%, 0 0;
  }
  ${standard(' .ew-card[data-variant="raised"]')} { border-top-color: var(--ew-color-fg-default); border-left-color: var(--ew-color-primary-red); }
  ${whisper('')} { --stijl-thick: 2px; --stijl-mid: 1px; }
  ${whisper(' .ew-hero')} { min-height: 0; grid-template-columns: minmax(0, 1fr); border-bottom-width: 2px; }
  ${whisper(' .ew-hero__stage')} { display: none; }
  ${whisper(' .ew-hero__panel')} { margin-top: 0; border-right: 0; padding-block: 1.25rem; }
  ${whisper(' .ew-hero__content::before')} { width: 1.75rem; height: 2px; background: var(--ew-color-fg-default); box-shadow: none; }
  ${whisper(' .ew-card')},
  ${whisper(' .ew-card[data-variant="raised"]')},
  ${whisper(' .ew-product-card')},
  ${whisper(' .ew-stat')} {
    border: 0;
    border-top: 1px solid var(--ew-color-fg-default);
    background: var(--ew-color-bg-page);
  }
  ${whisper(' .ew-stat::before')} { content: none; }
  ${whisper(' .ew-product-card__media')},
  ${whisper(' .ew-media-card')} { min-height: 0; background-image: none; background-color: var(--ew-color-bg-page); }
  ${whisper(' .ew-media-card__title')} { position: static; }
  ${whisper(' .ew-ornament-divider')},
  ${whisper(' .ew-ornament-divider[data-variant="ornament"]')} { height: 1px; background: var(--ew-color-fg-default); }
  @media (max-width: 720px) {
    ${e} .ew-hero { grid-template-columns: minmax(0, 1fr); min-height: 0; }
    ${e} .ew-hero__panel { margin-top: 0; border-right: 0; border-bottom: var(--stijl-mid) solid var(--ew-color-fg-default); }
    ${e} .ew-hero__stage { min-height: 148px; }
    ${e} .ew-table :is(th, td):first-child { border-right: 0; }
  }
  @media (forced-colors: active) {
    ${e} .ew-hero__stage, ${e} .ew-product-card__media, ${e} .ew-media-card { background-image: none; }
    ${e} .ew-ornament-divider { background: CanvasText; }
  }
`;
}
