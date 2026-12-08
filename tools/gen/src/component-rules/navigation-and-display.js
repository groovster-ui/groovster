/** navigation and display component CSS. */

export function tabsCss(cls) {
  return `  .${cls}, ${cls.includes('ew-tabs') ? 'ew-tabs' : 'ew-tabs'} {
    display: grid;
    gap: 12px;
    font-family: var(--ew-font-body, system-ui, sans-serif);
    color: var(--ew-color-fg-default, inherit);
  }
  .${cls} [role="tablist"], ew-tabs [role="tablist"] {
    display: flex;
    gap: var(--ew-tabs-gap, 8px);
    border-bottom: 1px solid var(--ew-color-border-subtle, #ccc);
    position: relative;
  }
  .${cls}[data-variant="enclosed"] [role="tablist"],
  ew-tabs[data-variant="enclosed"] [role="tablist"] {
    border: var(--ew-structure-button-border-width, 1px) solid var(--ew-color-border-subtle);
    border-radius: var(--ew-structure-tabs-radius, 0);
    padding: 4px;
    border-bottom-width: 1px;
  }
  .${cls}[data-variant="pills"] [role="tablist"],
  ew-tabs[data-variant="pills"] [role="tablist"] {
    border-bottom: 0;
    gap: 6px;
  }
  .${cls}[data-orientation="vertical"],
  ew-tabs[data-orientation="vertical"] {
    grid-template-columns: max-content 1fr;
    align-items: start;
  }
  .${cls}[data-orientation="vertical"] [role="tablist"],
  ew-tabs[data-orientation="vertical"] [role="tablist"] {
    flex-direction: column;
    border-bottom: 0;
    border-inline-end: 1px solid var(--ew-color-border-subtle, #ccc);
  }
  .${cls} [role="tab"], ew-tabs [role="tab"] {
    appearance: none;
    background: transparent;
    border: 0;
    border-bottom: var(--ew-structure-tabs-indicator-height, 2px) var(--ew-structure-tabs-indicator-style, solid) transparent;
    border-radius: var(--ew-structure-tabs-radius, 0);
    padding: 8px 12px;
    color: var(--ew-color-fg-muted, #666);
    font: inherit;
    font-weight: 600;
    letter-spacing: var(--ew-structure-button-letter-spacing, 0);
    text-transform: var(--ew-structure-button-text-transform, none);
    cursor: pointer;
  }
  .${cls}[data-variant="pills"] [role="tab"],
  ew-tabs[data-variant="pills"] [role="tab"] {
    border-bottom: 0;
    background: transparent;
  }
  .${cls} [role="tab"][aria-selected="true"],
  ew-tabs [role="tab"][aria-selected="true"] {
    color: var(--ew-color-fg-default, inherit);
    border-bottom-color: var(--ew-color-action-bg, currentColor);
  }
  .${cls}[data-variant="pills"] [role="tab"][aria-selected="true"],
  ew-tabs[data-variant="pills"] [role="tab"][aria-selected="true"] {
    background: var(--ew-color-action-bg);
    color: var(--ew-color-action-fg);
  }
  .${cls} [role="tab"]:hover,
  ew-tabs [role="tab"]:hover { color: var(--ew-color-fg-default, inherit); }
  .${cls} [role="tab"]:active,
  ew-tabs [role="tab"]:active { transform: translateY(1px); }
  .${cls} [role="tab"]:focus-visible,
  ew-tabs [role="tab"]:focus-visible {
    outline: 2px solid var(--ew-color-field-focus, Highlight);
    outline-offset: 2px;
  }
  .${cls} [role="tab"]:disabled,
  ew-tabs [role="tab"]:disabled,
  .${cls} [role="tab"][aria-disabled="true"],
  ew-tabs [role="tab"][aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; transform: none; }
  @media (prefers-reduced-motion: reduce) {
    .${cls} [role="tab"]:active, ew-tabs [role="tab"]:active { transform: none; }
  }
  .${cls} [role="tabpanel"], ew-tabs [role="tabpanel"] {
    color: var(--ew-color-fg-default, inherit);
  }
  .${cls} [data-slot="indicator"], ew-tabs [data-slot="indicator"] {
    display: var(--ew-structure-tabs-indicator-display, none);
  }`;
}

export function iconButtonCss(cls) {
  return `  .${cls} {
    display: inline-grid; place-items: center;
    width: 40px; height: 40px; padding: 0;
    border: var(--ew-structure-button-border-width, 1px) var(--ew-structure-button-border-style, solid) var(--ew-color-border-strong);
    border-radius: var(--ew-structure-control-radius, 8px);
    background: var(--ew-color-action-bg); color: var(--ew-color-action-fg);
    box-shadow: var(--ew-structure-button-shadow, none);
    cursor: pointer; font: inherit;
  }
  .${cls}[data-variant="ghost"] { background: transparent; color: var(--ew-color-fg-default); border-color: transparent; box-shadow: none; }
  .${cls}[data-variant="secondary"] { background: transparent; color: var(--ew-color-fg-default); }
  .${cls}:hover { background: var(--ew-color-action-hover, var(--ew-color-action-bg)); }
  .${cls}[data-variant="ghost"]:hover, .${cls}[data-variant="secondary"]:hover {
    background: color-mix(in oklch, var(--ew-color-action-bg) 14%, transparent);
  }
  .${cls}:active { transform: translateY(1px); }
  .${cls}:focus-visible { outline: 2px solid var(--ew-color-field-focus); outline-offset: 2px; }
  .${cls}:disabled, .${cls}[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; transform: none; }
  @media (prefers-reduced-motion: reduce) { .${cls}:active { transform: none; } }
  .${cls}__icon { line-height: 1; font-size: 18px; }`;
}

export function linkCss(cls) {
  return `  .${cls} {
    color: var(--ew-color-action-bg);
    font-family: var(--ew-font-body, system-ui, sans-serif);
    text-underline-offset: 0.15em;
  }
  .${cls}[data-variant="subtle"] { color: var(--ew-color-fg-muted); }
  .${cls}[data-variant="nav"] { color: var(--ew-color-fg-default); text-decoration: none; font-weight: 600; }
  .${cls}:hover { text-decoration: underline; }
  .${cls}:active { opacity: 0.8; }
  .${cls}:focus-visible { outline: 2px solid var(--ew-color-field-focus); outline-offset: 2px; }
  .${cls}:disabled, .${cls}[aria-disabled="true"] { opacity: 0.55; cursor: not-allowed; pointer-events: none; }`;
}

export function avatarCss(cls) {
  return `  .${cls} {
    position: relative;
    display: inline-grid; place-items: center; overflow: visible;
    width: 40px; height: 40px;
    border-radius: var(--ew-structure-control-radius, 999px);
    background: var(--ew-color-bg-surface); color: var(--ew-color-fg-default);
    border: var(--ew-structure-card-border-width, 1px) solid var(--ew-color-border-subtle);
    font-family: var(--ew-font-body, system-ui, sans-serif); font-weight: 700; font-size: 14px;
  }
  .${cls}[data-variant="square"] { border-radius: var(--ew-structure-surface-radius, 8px); }
  .${cls}[data-size="sm"] { width: 32px; height: 32px; font-size: 12px; }
  .${cls}[data-size="lg"] { width: 56px; height: 56px; font-size: 16px; }
  .${cls}__image { width: 100%; height: 100%; object-fit: cover; }
  .${cls}__fallback { line-height: 1; }
  .${cls}__presence {
    position: absolute; right: 0; bottom: 0; width: 10px; height: 10px;
    border: 2px solid var(--ew-color-bg-surface); box-sizing: border-box;
  }
  .${cls}__presence[data-presence="online"] { background: var(--ew-color-action-bg); border-radius: 999px; }
  .${cls}__presence[data-presence="away"] { background: transparent; border-radius: 999px; box-shadow: inset 0 0 0 2px var(--ew-color-action-bg); }
  .${cls}__presence[data-presence="busy"] { background: var(--ew-color-danger-bg); border-radius: 2px; }
  .${cls}__presence[data-presence="offline"] { background: transparent; border-radius: 999px; box-shadow: inset 0 0 0 2px var(--ew-color-fg-muted); }
  .${cls}-group { display: flex; padding-inline-start: 8px; }
  .${cls}-group .${cls} { margin-inline-start: -8px; }`;
}

export function breadcrumbCss(cls) {
  return `  .${cls} { font-family: var(--ew-font-body, system-ui, sans-serif); }
  .${cls}__list { display: flex; flex-wrap: wrap; gap: 8px; list-style: none; margin: 0; padding: 0; align-items: center; }
  .${cls}__item { display: inline-flex; align-items: center; gap: 8px; color: var(--ew-color-fg-muted); }
  .${cls}__item:not(:last-child)::after {
    content: "/"; color: var(--ew-color-fg-muted); opacity: 0.7;
  }
  .${cls}__item[aria-current="page"] { color: var(--ew-color-fg-default); font-weight: 600; }`;
}

export function ornamentDividerCss(cls) {
  return `  .${cls} {
    border: 0; height: 1px; margin: 24px 0; position: relative;
    background: linear-gradient(90deg, transparent, var(--ew-color-border-strong), transparent);
  }
  .${cls}[data-variant="ornament"]::before {
    content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
    width: 12px; height: 12px; background: var(--ew-color-action-bg);
    clip-path: var(--ew-structure-button-clip, none);
    border-radius: var(--ew-structure-control-radius, 2px);
    box-shadow: 0 0 0 4px var(--ew-color-bg-page, #fff);
  }`;
}
