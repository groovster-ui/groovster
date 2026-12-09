/** search and input component CSS. */

export function searchCss(cls) {
  return `  .${cls} { display: flex; align-items: center; gap: 6px; min-width: 0; flex: 1 1 12rem; max-width: 100%; position: relative; }
  .${cls}__icon { flex: 0 0 auto; width: 1rem; height: 1rem; color: var(--ew-color-fg-muted); }
  .${cls}:not(:has(.${cls}__icon))::before {
    content: ""; flex: 0 0 auto; width: 0.7rem; height: 0.7rem; border: 2px solid currentColor; border-radius: 999px;
    box-shadow: 0.35rem 0.35rem 0 -0.28rem currentColor; color: var(--ew-color-fg-muted);
  }
  .${cls}__control { min-width: 0; flex: 1 1 8rem; width: 100%; }
  .${cls}__clear, .${cls}__scope { flex: 0 0 auto; }
  .${cls}__clear[hidden] { display: none; }
  .${cls}__clear { color: var(--ew-color-fg-default); }`;
}

export function segmentedCss(cls) {
  return `  .${cls} { display: inline-flex; flex-wrap: nowrap; overflow-x: auto; min-width: 0; max-width: 100%; padding: 2px; gap: 2px; border: 1px solid var(--ew-color-border-subtle); border-radius: var(--ew-structure-control-radius, 8px); }
  .${cls}__item {
    flex: 0 0 auto; white-space: nowrap; min-height: 32px; padding: 4px 10px; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer;
  }
  .${cls}__item:hover { background: color-mix(in oklch, var(--ew-color-action-bg) 10%, transparent); }
  .${cls}__item:active { transform: translateY(1px); }
  .${cls}__item:disabled, .${cls}__item[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; transform: none; }
  .${cls}__item[aria-checked="true"], .${cls} :checked + .${cls}__item {
    font-weight: 700; background: var(--ew-color-bg-surface); box-shadow: inset 0 -2px 0 var(--ew-color-action-bg);
  }
  @media (prefers-reduced-motion: reduce) { .${cls}__item:active { transform: none; } }`;
}

export function filterCss(cls) {
  return `  .${cls} { margin: 0 0 8px; min-width: 0; border-bottom: 1px solid var(--ew-color-border-subtle); }
  .${cls} summary { cursor: pointer; font-weight: 700; padding: 8px 0; }
  .${cls} summary:hover { color: var(--ew-color-action-bg); }
  .${cls}__row { display: flex; justify-content: space-between; gap: 8px; min-width: 0; padding: 4px 0; }
  .${cls}__more { background: none; border: 0; color: inherit; font: inherit; text-decoration: underline; cursor: pointer; }
  .${cls}__more:hover { color: var(--ew-color-action-bg); }
  .${cls}__more:active { opacity: 0.8; }
  .${cls}__more:disabled, .${cls}__more[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }`;
}

export function comboboxCss(cls) {
  return `  .${cls} { display: grid; gap: 6px; position: relative; min-width: 0; }
  .${cls}__label { font-weight: 700; }
  .${cls}__control {
    width: 100%; min-width: 0; box-sizing: border-box; font: inherit; padding: 8px 10px;
    border: 1px solid var(--ew-color-field-border, var(--ew-color-border-strong));
    background: var(--ew-color-field-bg, var(--ew-color-bg-surface)); color: inherit;
  }
  .${cls}__control:focus-visible { outline: 2px solid var(--ew-color-field-focus, Highlight); outline-offset: 2px; }
  .${cls}__list {
    position: absolute; z-index: 5; inset-inline: 0; top: calc(100% - 2px); margin: 0; padding: 4px;
    list-style: none; max-height: 12rem; overflow: auto; background: var(--ew-color-bg-surface);
    color: var(--ew-color-fg-default); border: 1px solid var(--ew-color-border-strong);
  }
  .${cls}__option { padding: 6px 8px; }
  .${cls}__option[aria-selected="true"] { font-weight: 700; box-shadow: inset 3px 0 0 var(--ew-color-action-bg); }
  .${cls}[data-size="sm"] .${cls}__control { padding: 6px 8px; }`;
}

export function numberCss(cls) {
  return `  .${cls} { display: flex; flex-wrap: wrap; align-items: stretch; gap: 0; min-width: 0; }
  .${cls}__label { flex: 1 0 100%; font-weight: 700; margin-block-end: 6px; }
  .${cls}__control {
    width: 5.5rem; min-width: 0; text-align: center; font: inherit; font-variant-numeric: tabular-nums; padding: 6px 8px; border-radius: 0;
    border: 1px solid var(--ew-color-field-border, var(--ew-color-border-strong));
    background: var(--ew-color-field-bg, var(--ew-color-bg-surface)); color: inherit;
  }
  .${cls}__step {
    min-width: 32px; min-height: 36px; border: 1px solid var(--ew-color-border-strong);
    background: var(--ew-color-bg-surface); color: inherit; font: inherit; cursor: pointer;
  }
  .${cls}__step[data-step="down"] { border-start-start-radius: var(--ew-structure-control-radius,4px); border-end-start-radius: var(--ew-structure-control-radius,4px); border-inline-end: 0; }
  .${cls}__step[data-step="up"] { border-start-end-radius: var(--ew-structure-control-radius,4px); border-end-end-radius: var(--ew-structure-control-radius,4px); border-inline-start: 0; }
  .${cls}__control:focus-visible, .${cls}__step:focus-visible { outline: 2px solid var(--ew-color-field-focus, Highlight); outline-offset: 2px; }
  .${cls}__step:disabled { opacity: 0.45; cursor: not-allowed; }
  .${cls}[data-size="sm"] .${cls}__step { min-width: 28px; min-height: 28px; }`;
}

export function fileDropCss(cls) {
  return `  .${cls} {
    display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; min-width: 0; padding: 12px;
    border: 1px dashed var(--ew-color-border-strong); background: var(--ew-color-bg-surface);
  }
  .${cls}__label { font-weight: 700; }
  .${cls}__control { width: 100%; min-width: 0; max-width: 100%; font: inherit; font-size: .85rem; color: inherit; }
  .${cls}__control::file-selector-button {
    margin-inline-end: 6px; min-height: 32px; padding: 5px 6px; font: inherit; font-size: .75rem; font-weight: 600;
    border: 1px solid var(--ew-color-border-strong); border-radius: var(--ew-structure-control-radius, 6px);
    background: var(--ew-color-action-bg); color: var(--ew-color-action-fg); cursor: pointer;
  }
  .${cls}__control:enabled::file-selector-button:hover { background: var(--ew-color-action-hover, var(--ew-color-action-bg)); }
  .${cls}__control:focus-visible { outline: 2px solid var(--ew-color-field-focus, Highlight); outline-offset: 3px; }
  .${cls}__control:disabled::file-selector-button { opacity: .55; cursor: not-allowed; }
  @media (pointer: coarse) { .${cls}__control::file-selector-button { min-height: 44px; } }
  .${cls}__hint { margin: 0; color: var(--ew-color-fg-muted); }
  .${cls}__files { margin: 0; padding-inline-start: 1.2rem; overflow-wrap: anywhere; }
  .${cls}[data-drag="true"] { outline: 2px solid var(--ew-color-action-bg); outline-offset: 2px; }
  .${cls}[data-size="sm"] { padding: 8px; }`;
}
