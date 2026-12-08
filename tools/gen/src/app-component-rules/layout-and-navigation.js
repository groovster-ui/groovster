/** layout and navigation component CSS. */

export function densityCss(cls) {
  return `  .${cls} { display: contents; }
  .ew-title--page { font-family: var(--ew-font-display, inherit); font-size: clamp(1.5rem, 2.2vw, 2rem); line-height: 1.15; margin: 0; overflow-wrap: anywhere; }
  .ew-title--section { font-family: var(--ew-font-display, inherit); font-size: clamp(1.15rem, 1.5vw, 1.4rem); line-height: 1.2; margin: 0; overflow-wrap: anywhere; }
  .ew-title--panel { font-family: var(--ew-font-body, system-ui, sans-serif); font-size: 1rem; font-weight: 700; line-height: 1.3; margin: 0; overflow-wrap: anywhere; }
  [data-density="comfortable"] { --ew-row-min: 48px; --ew-card-padding: 16px; --ew-card-pad: 16px; }
  [data-density="compact"] { --ew-row-min: 36px; --ew-card-padding: 10px; --ew-card-pad: 10px; --ew-card-gap: 6px; --ew-structure-card-ornament-opacity: 0; }
  [data-density="compact"] :is(.ew-title--page, h1.ew-title) { font-size: 1.25rem; }
  [data-density="compact"] .ew-title--section { font-size: 1rem; }
  .ew-list-item[aria-selected="true"], .ew-list-item.is-selected,
  .ew-card[aria-selected="true"], .ew-card.is-selected,
  .ew-table tr[aria-selected="true"], .ew-table tr.is-selected,
  .ew-media-card[aria-selected="true"], .ew-media-card.is-selected {
    font-weight: 700;
    box-shadow: inset 3px 0 0 var(--ew-color-action-bg);
    background: color-mix(in oklch, var(--ew-color-action-bg) 16%, var(--ew-color-bg-surface));
  }
  :is(.ew-nav-rail__item, .ew-pagination__page)[aria-current="page"],
  :is(.ew-nav-rail__item, .ew-pagination__page)[aria-current="true"] {
    font-weight: 700;
    box-shadow: inset 3px 0 0 var(--ew-color-action-bg);
  }
  .ew-list-item.is-unread { font-weight: 700; }
  .ew-list-item.is-unread::before {
    content: "";
    width: 8px; height: 8px; flex: 0 0 auto; border-radius: 999px;
    background: var(--ew-color-action-bg);
  }
  :is(.ew-list-item, .ew-nav-rail__item, .ew-table tbody tr, .ew-media-card):hover {
    background: color-mix(in oklch, var(--ew-color-action-bg) 10%, var(--ew-color-bg-surface));
  }
  :is(.ew-list-item, .ew-nav-rail__item, .ew-pagination__page, .ew-pagination__prev, .ew-pagination__next, .ew-chip, .ew-segmented__item, .ew-media-card, .ew-filter-group summary, .ew-filter-group__more):focus-visible {
    outline: 2px solid var(--ew-color-field-focus);
    outline-offset: 2px;
  }
  :is(.ew-button, .ew-text-field, .ew-list, .ew-card)[aria-busy="true"] { cursor: progress; }
  :is(.ew-button, .ew-text-field__control, .ew-list-item, .ew-card)[aria-disabled="true"],
  :is(.ew-button, .ew-text-field__control):disabled { opacity: 0.55; cursor: not-allowed; }
  .is-empty { color: var(--ew-color-fg-muted); }`;
}

export function listCss(cls) {
  return `  .${cls} { display: flex; flex-direction: column; min-width: 0; margin: 0; padding: 0; list-style: none; }
  .${cls}-item, .ew-list-item {
    display: flex; align-items: center; gap: 8px; min-width: 0; width: 100%;
    min-height: var(--ew-row-min, 44px); padding: 6px 10px; margin: 0;
    border: 0; background: transparent; color: inherit; font: inherit; text-align: start;
    text-decoration: none; box-sizing: border-box;
  }
  .ew-list-item__lead, .ew-list-item__meta { flex: 0 0 auto; }
  .ew-list-item__main { min-width: 0; flex: 1 1 auto; display: grid; }
  .ew-list-item__primary, .ew-list-item__secondary {
    min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .ew-list-item__secondary { color: var(--ew-color-fg-muted); font-size: 0.85em; font-weight: 400; }
  .ew-list-item.is-selected .ew-list-item__secondary,
  .ew-list-item[aria-selected="true"] .ew-list-item__secondary,
  .ew-list-item.is-selected .ew-list-item__meta,
  .ew-list-item[aria-selected="true"] .ew-list-item__meta { color: var(--ew-color-fg-default); }
  .ew-list-item__meta { color: var(--ew-color-fg-muted); font-size: 0.8em; font-variant-numeric: tabular-nums; }
  [data-density="compact"] .ew-list-item { min-height: 36px; padding-block: 4px; }`;
}

export function navCss(cls) {
  return `  .${cls} { display: flex; flex-direction: column; gap: 2px; min-width: 0; margin: 0; padding: 8px; list-style: none; }
  .${cls}__item {
    display: flex; align-items: center; gap: 8px; min-width: 0; min-height: var(--ew-row-min, 40px);
    padding: 6px 8px; border-radius: var(--ew-structure-control-radius, 8px);
    color: inherit; text-decoration: none; font: inherit;
  }
  .${cls}__icon { flex: 0 0 auto; width: 1.25rem; height: 1.25rem; display: inline-grid; place-items: center; }
  .${cls}__label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1 1 auto; }
  .${cls}__group { margin: 8px 0 0; padding: 0; border: 0; min-width: 0; }
  .${cls}__group summary { cursor: pointer; font-weight: 700; padding: 6px 8px; }
  .${cls}[data-collapsed="true"] { width: 56px; }
  .${cls}[data-collapsed="true"] .${cls}__item { position: relative; justify-content: center; }
  .${cls}[data-collapsed="true"] .${cls}__label,
  .${cls}[data-collapsed="true"] .${cls}__group summary,
  .${cls}[data-collapsed="true"] .ew-badge { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  .${cls}[data-collapsed="true"] .${cls}__item:is(:hover, :focus-visible)::after {
    content: attr(data-label);
    position: absolute; left: calc(100% + 8px); top: 50%; transform: translateY(-50%); z-index: 6;
    padding: 4px 8px; border-radius: 4px; white-space: nowrap;
    background: var(--ew-color-fg-default); color: var(--ew-color-bg-page);
    font: 600 0.75rem/1.2 var(--ew-font-body, system-ui, sans-serif);
  }`;
}

export function toolbarCss(cls) {
  return `  .${cls} {
    display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; max-width: 100%;
    padding: 8px 12px; box-sizing: border-box;
  }
  .${cls}__start, .${cls}__end { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1 1 auto; }
  .${cls}__end { justify-content: flex-end; flex-wrap: wrap; }
  .${cls}__center { display: flex; justify-content: center; min-width: 0; flex: 0 1 auto; }
  .${cls}[data-sticky="true"] { position: sticky; top: 0; z-index: 5; background: var(--ew-color-bg-page); }
  .${cls}__overflow { margin-inline-start: auto; }`;
}

export function pageCss(cls) {
  return `  .${cls} { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; min-width: 0; margin: 0; padding: 0; list-style: none; }
  .${cls}__page, .${cls}__prev, .${cls}__next {
    display: inline-flex; align-items: center; justify-content: center; min-width: 32px; min-height: 32px;
    padding: 4px 8px; border: 0; background: transparent; color: inherit; font: inherit; text-decoration: none; cursor: pointer;
  }
  .${cls}__page:hover, .${cls}__prev:hover, .${cls}__next:hover { background: color-mix(in oklch, var(--ew-color-action-bg) 12%, transparent); }
  .${cls}__page:active, .${cls}__prev:active, .${cls}__next:active { transform: translateY(1px); }
  .${cls}__page[aria-disabled="true"], .${cls}__prev[aria-disabled="true"], .${cls}__next[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; pointer-events: none; }
  .${cls}[data-compact="true"] .${cls}__page:not([aria-current="page"]) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }`;
}

export function splitCss(cls) {
  return `  .${cls} { display: grid; grid-template-columns: var(--ew-split-track, repeat(auto-fit, minmax(min(100%, 11rem), 1fr))); gap: 12px; align-items: start; min-width: 0; max-width: 100%; }
  .${cls}__side, .${cls}__main { min-width: 0; max-width: 100%; }
  .${cls}:has(.${cls}__separator) { grid-template-columns: minmax(0, var(--ew-split-side, 32%)) auto minmax(0, 1fr); gap: 0; }
  .${cls}__separator {
    width: 10px; margin-inline: 6px; padding: 0; border: 0; border-radius: 999px; cursor: col-resize;
    background: var(--ew-color-border-strong); align-self: stretch;
  }
  .${cls}__separator:focus-visible { outline: 2px solid var(--ew-color-field-focus, Highlight); outline-offset: 2px; }
  @media (max-width: 800px) {
    .${cls}, .${cls}:has(.${cls}__separator) { grid-template-columns: minmax(0, 1fr); }
    .${cls}__separator { display: none; }
  }`;
}

export function accordionCss(cls) {
  return `  .${cls} { display: grid; min-width: 0; }
  .${cls}__item { border-bottom: 1px solid var(--ew-color-border-subtle); }
  .${cls}__trigger {
    display: flex; align-items: center; width: 100%; min-height: 40px; padding: 8px 0;
    font: 700 1rem/1.3 var(--ew-font-body, system-ui, sans-serif); cursor: pointer; list-style: none;
  }
  .${cls}__trigger::-webkit-details-marker { display: none; }
  .${cls}__item[open] > .${cls}__trigger::before { content: "\\25BE\\00a0"; }
  .${cls}__item:not([open]) > .${cls}__trigger::before { content: "\\25B8\\00a0"; }
  .${cls}__trigger:focus-visible { outline: 2px solid var(--ew-color-field-focus, Highlight); outline-offset: 2px; }
  .${cls}__panel { padding: 0 0 12px; min-width: 0; }
  .${cls}[data-size="sm"] .${cls}__trigger { min-height: 32px; padding-block: 4px; }
  .${cls}[data-size="sm"] .${cls}__panel { padding-bottom: 8px; }`;
}

export function treeCss(cls) {
  return `  .${cls} { display: grid; gap: 2px; min-width: 0; }
  .${cls}__group { display: grid; gap: 2px; margin: 0; padding-inline-start: 12px; }
  .${cls}__item { display: grid; justify-items: start; gap: 2px; min-width: 0; min-height: 32px; padding: 4px 6px; }
  .${cls}__item[aria-selected="true"] { font-weight: 700; box-shadow: inset 3px 0 0 var(--ew-color-action-bg); }
  .${cls}__item:focus-visible { outline: 2px solid var(--ew-color-field-focus, Highlight); outline-offset: 2px; }
  .${cls}[data-size="sm"] .${cls}__item { min-height: 28px; }`;
}

export function stepperCss(cls) {
  return `  .${cls} { display: flex; flex-wrap: wrap; gap: 8px 16px; list-style: none; margin: 0; padding: 0; counter-reset: ew-step; min-width: 0; }
  .${cls}__step { counter-increment: ew-step; display: inline-flex; align-items: center; gap: 6px; min-height: 32px; }
  .${cls}__step::before {
    content: counter(ew-step); display: inline-grid; place-items: center; width: 1.5rem; height: 1.5rem;
    border: 1px solid var(--ew-color-border-strong); border-radius: 999px; font-weight: 700;
  }
  .${cls}__step[data-state="complete"]::before { background: var(--ew-color-action-bg); color: var(--ew-color-action-fg, #fff); }
  .${cls}__step[aria-current="step"] { font-weight: 700; box-shadow: inset 0 -2px 0 var(--ew-color-action-bg); }
  .${cls}[data-size="sm"] .${cls}__step { min-height: 28px; }`;
}

export function sheetCss(cls) {
  return `  .${cls} { min-width: 0; max-width: 100%; background: var(--ew-color-bg-surface); color: inherit; border: 1px solid var(--ew-color-border-subtle); }
  .${cls}__head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; padding: var(--ew-card-pad, 12px); border-bottom: 1px solid var(--ew-color-border-subtle); }
  .${cls}__body { min-width: 0; padding: var(--ew-card-pad, 12px); }
  @media (max-width: 600px) {
    .${cls}[data-variant="mobile"] { position: fixed; inset: auto 0 0 0; z-index: 20; max-height: 85vh; overflow: auto; border-radius: 12px 12px 0 0; }
  }`;
}
