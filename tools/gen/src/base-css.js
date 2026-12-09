import { bandTokenCss } from './band.js';

const HEADER = '/* GENERATED FILE — do not edit. Source: spec/. Run: pnpm gen */\n';

export function genBaseCss() {
  return `${HEADER}@layer reset, tokens, era, components, decorators, overrides;

@layer reset {
  .ew-root, .ew-root * { box-sizing: border-box; }
  .ew-root { margin: 0; overflow-x: clip; }
  .ew-button, .ew-icon-button, .ew-checkbox, .ew-radio, .ew-switch, .ew-select__trigger {
    min-height: 24px;
  }
  .ew-icon-button { min-width: 24px; }
}

@layer tokens {
${bandTokenCss()}
}

/* Shared defaults formerly repeated in each era. Specific era decorators
   follow these defaults and retain their individual visual language. */
@layer decorators {
  [data-era] .ew-table { border-collapse: collapse; }
  [data-era] .ew-list-item + .ew-list-item { border-top: 1px solid var(--ew-color-border-subtle); }
  [data-era] .ew-code, [data-era] .ew-code code { font-family: var(--ew-font-mono, ui-monospace, monospace); }
  [data-era] .ew-tree [aria-selected="true"], [data-era] .ew-stepper__step[aria-current="step"] { font-weight: 700; }
  [data-era] :is(.ew-badge, .ew-chip, .ew-nav-rail__item, .ew-pagination__page, .ew-segmented__item, .ew-search, .ew-table, .ew-list-item, .ew-toolbar, .ew-stat, .ew-meter, .ew-empty-state, .ew-code, .ew-media-card, .ew-split, .ew-sheet, .ew-shelf, .ew-accordion, .ew-tree, .ew-combobox, .ew-number-field, .ew-stepper, .ew-file-drop, .ew-timeline, .ew-progress) {
    font-family: var(--ew-font-body, system-ui, sans-serif);
  }

  [data-era] .ew-table tbody tr:nth-child(even) { background: color-mix(in oklch, var(--ew-color-fg-default) 5%, transparent); }

  [data-era] .ew-nav-rail__item[aria-current="page"], [data-era] .ew-list-item[aria-current="true"] { font-weight: 700; box-shadow: inset 3px 0 0 var(--ew-color-action-bg); }
  [data-era] .ew-pagination__page[aria-current="page"] { font-weight: 700; box-shadow: inset 0 -2px 0 var(--ew-color-action-bg); }
  [data-era] .ew-stat { background: var(--ew-color-bg-surface); padding: var(--ew-card-pad, 12px); }

  [data-era] .ew-skeleton { background: color-mix(in oklch, var(--ew-color-fg-muted) 18%, var(--ew-color-bg-surface)); }
  [data-era] .ew-empty-state { border: 1px dashed var(--ew-color-border-subtle); }
}

@layer overrides {
  .ew-search__clear.ew-icon-button { background: transparent; border-color: transparent; box-shadow: none; color: var(--ew-color-fg-default); }
  @media (prefers-reduced-transparency: reduce) {
    [data-era] {
      --ew-color-overlay: var(--ew-color-bg-elevated);
      --ew-structure-card-ornament-opacity: 0;
      --ew-structure-button-bevel: none;
    }
    [data-era] .ew-card::before,
    [data-era] .ew-dialog::backdrop {
      opacity: 1;
      background: var(--ew-color-bg-elevated);
      backdrop-filter: none;
    }
  }

  @media (forced-colors: active) {
    [data-era] {
      --ew-color-fg-default: CanvasText;
      --ew-color-fg-muted: GrayText;
      --ew-color-fg-inverse: Canvas;
      --ew-color-bg-page: Canvas;
      --ew-color-bg-surface: Canvas;
      --ew-color-bg-elevated: Canvas;
      --ew-color-border-subtle: ButtonBorder;
      --ew-color-border-strong: ButtonText;
      --ew-color-action-bg: Highlight;
      --ew-color-action-fg: HighlightText;
      --ew-color-field-bg: Field;
      --ew-color-field-border: ButtonBorder;
      --ew-color-field-focus: Highlight;
      --ew-structure-card-ornament-opacity: 0;
      --ew-structure-button-shadow: none;
      --ew-structure-card-shadow: none;
      --ew-structure-card-raised-shadow: none;
      --ew-structure-button-clip: none;
      --ew-structure-card-clip: none;
    }
    .ew-button, .ew-icon-button, .ew-card, .ew-dialog, .ew-text-field__control,
    .ew-select__trigger, .ew-select__control, .ew-menu__panel, .ew-popover__panel,
    .ew-toast, .ew-alert, .ew-tooltip__tip {
      border: 1px solid ButtonBorder !important;
      forced-color-adjust: none;
    }
    .ew-button:focus-visible, .ew-icon-button:focus-visible,
    .ew-text-field__control:focus-visible, .ew-select__trigger:focus-visible,
    [role="tab"]:focus-visible, .ew-menu__item:focus-visible,
    .ew-link:focus-visible, .ew-slider__control:focus-visible {
      outline: 3px solid Highlight !important;
      outline-offset: 2px;
    }
  }

  .ew-truncate,
  .ew-card__title--truncate,
  .ew-list-item__primary,
  .ew-media-card__title.ew-truncate {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    overflow-wrap: normal;
    min-width: 0;
    max-width: 100%;
  }
  .ew-clamp-2, .ew-clamp-3, .ew-product-card__title {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    overflow: hidden;
    overflow-wrap: anywhere;
    min-width: 0;
    max-width: 100%;
  }
  .ew-clamp-2, .ew-product-card__title { -webkit-line-clamp: 2; line-clamp: 2; }
  .ew-product-card__title {
    font-family: var(--ew-font-body, system-ui, sans-serif);
    text-transform: none;
    letter-spacing: normal;
    font-size: 0.95rem;
    line-height: 1.3;
    font-weight: 600;
    max-height: 2.6em;
  }
  .ew-clamp-3 { -webkit-line-clamp: 3; line-clamp: 3; }

  /* Component display values live in a later cascade layer than the user-agent
     [hidden] rule, so display:grid kept filtered cards and empty states visible. */
  .ew-root [hidden]:not([hidden="until-found"]) { display: none !important; }

  @media (prefers-reduced-motion: reduce) {
    .ew-root *, .ew-root *::before, .ew-root *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
}
`;
}

