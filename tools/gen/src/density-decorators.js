/** Compact and quiet layout overrides shared across all eras. */

const CONTROL_FACE = ':is(.ew-button, .ew-icon-button, .ew-chip, .ew-badge, .ew-menu__item, .ew-nav-rail__item, .ew-pagination__page, .ew-segmented__item, .ew-search__control, .ew-text-field__label, .ew-select__label, .ew-textarea__label, .ew-tabs [role="tab"], ew-tabs [role="tab"], .ew-accordion__trigger, .ew-number-field__step, .ew-number-field__control, .ew-combobox__control, .ew-tree__item, .ew-stepper__step, .ew-file-drop)';
const APP_TITLES = ':is(.ew-dialog, .ew-card, .ew-shelf, .ew-media-card) :is(h1, h2, h3, h4)';
const QUIET_CARDS = [
  '[data-era] .ew-card--quiet',
  '[data-era][data-density="compact"] .ew-card:not(.ew-feature)',
  '[data-era] [data-density="compact"] .ew-card:not(.ew-feature)',
  '[data-era][data-fidelity-band="whisper"] .ew-card:not(.ew-feature)',
  '[data-era] [data-fidelity-band="whisper"] .ew-card:not(.ew-feature)',
];
const QUIET_HEADER_BOX = QUIET_CARDS.map((sel) => `${sel} .ew-card__header`).join(',\n  ');
const QUIET_HEADER = QUIET_CARDS.map((sel) => `${sel} :is(.ew-card__header, .ew-card__title)::before,\n  ${sel} :is(.ew-card__header, .ew-card__title)::after`).join(',\n  ');

/** Wins over era decorator frames. Emitted after the components layer. */
export function densityDecoratorCss() {
  return `@layer decorators {
  [data-era][data-density="compact"] ${CONTROL_FACE},
  [data-era] [data-density="compact"] ${CONTROL_FACE},
  [data-era].ew-app ${CONTROL_FACE},
  [data-era] .ew-app ${CONTROL_FACE} {
    font-family: var(--ew-font-body, system-ui, sans-serif);
    text-transform: none;
    letter-spacing: normal;
  }
  .ew-caps {
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  [data-era][data-density="compact"] ${APP_TITLES},
  [data-era] [data-density="compact"] ${APP_TITLES},
  [data-era].ew-app ${APP_TITLES},
  [data-era] .ew-app ${APP_TITLES} {
    font-size: 1.05rem;
    line-height: 1.3;
    letter-spacing: normal;
    text-transform: none;
  }
  [data-era] .ew-title--page { font-size: clamp(1.5rem, 2.2vw, 2rem); line-height: 1.15; }
  [data-era] .ew-title--section { font-size: clamp(1.15rem, 1.5vw, 1.4rem); line-height: 1.2; }
  [data-era] .ew-title--panel { font-size: 1rem; line-height: 1.3; font-family: var(--ew-font-body, system-ui, sans-serif); }
  [data-era] .ew-button[data-variant="ghost"]:not(.ew-button--framed):not(:hover):not(:focus-visible),
  [data-era] .ew-icon-button:not(.ew-button--framed):not(:hover):not(:focus-visible) {
    border-color: transparent;
    box-shadow: none;
    background: transparent;
    background-image: none;
    clip-path: none;
  }
  [data-era] .ew-card--quiet,
  [data-era][data-density="compact"] .ew-card:not(.ew-feature),
  [data-era] [data-density="compact"] .ew-card:not(.ew-feature),
  [data-era][data-fidelity-band="whisper"] .ew-card:not(.ew-feature),
  [data-era] [data-fidelity-band="whisper"] .ew-card:not(.ew-feature) {
    clip-path: none;
    box-shadow: none;
    background-image: none;
    filter: none;
    border: 1px solid var(--ew-color-border-subtle);
    border-radius: var(--ew-structure-surface-radius, 8px);
  }
  [data-era] .ew-card--quiet::before,
  [data-era] .ew-card--quiet::after,
  [data-era][data-density="compact"] .ew-card:not(.ew-feature)::before,
  [data-era][data-density="compact"] .ew-card:not(.ew-feature)::after,
  [data-era] [data-density="compact"] .ew-card:not(.ew-feature)::before,
  [data-era] [data-density="compact"] .ew-card:not(.ew-feature)::after,
  [data-era][data-fidelity-band="whisper"] .ew-card:not(.ew-feature)::before,
  [data-era][data-fidelity-band="whisper"] .ew-card:not(.ew-feature)::after,
  [data-era] [data-fidelity-band="whisper"] .ew-card:not(.ew-feature)::before,
  [data-era] [data-fidelity-band="whisper"] .ew-card:not(.ew-feature)::after {
    content: none;
    display: none;
  }
  ${QUIET_HEADER} {
    content: none;
    display: none;
    background: none;
    box-shadow: none;
  }
  ${QUIET_HEADER_BOX} {
    background: transparent;
    color: inherit;
    border-radius: 0;
    margin: 0;
    padding-block: 0 4px;
    border-bottom: 1px solid var(--ew-color-border-subtle);
    box-shadow: none;
  }
  [data-density="compact"] .ew-card,
  [data-era][data-density="compact"] .ew-card {
    padding: var(--ew-card-pad, 10px);
  }
  [data-density="compact"] :is(.ew-card__header, .ew-card__body, .ew-card__footer) {
    padding: var(--ew-card-pad, 10px);
  }
  [data-era] .ew-card[data-variant="flat"]:not(.ew-feature) {
    border-color: transparent;
    box-shadow: none;
    background-image: none;
    clip-path: none;
    background: transparent;
  }
  [data-era] .ew-card[data-variant="outline"]:not(.ew-feature) {
    box-shadow: none;
    background-image: none;
    clip-path: none;
    background: transparent;
    border: 2px solid var(--ew-color-border-strong);
  }
  [data-era] .ew-card[data-variant="inset"]:not(.ew-feature) {
    background-image: none;
    clip-path: none;
    box-shadow: inset 0 0 0 2px var(--ew-color-border-subtle);
    background: color-mix(in oklch, var(--ew-color-bg-page) 86%, var(--ew-color-fg-default));
  }
}`;
}
