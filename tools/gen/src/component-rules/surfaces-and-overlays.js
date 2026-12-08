/** surfaces and overlays component CSS. */

export function cardCss(cls) {
  return `  .${cls} {
    --_card-radius: var(--ew-structure-surface-radius, var(--ew-card-radius, 12px));
    --_card-border-w: var(--ew-structure-card-border-width, 1px);
    --_card-border-style: var(--ew-structure-card-border-style, solid);
    --_card-shadow: var(--ew-structure-card-shadow, var(--ew-elevation-1, none));
    --_card-clip: var(--ew-structure-card-clip, none);
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr) auto;
    align-content: start;
    align-items: start;
    min-width: 0;
    max-width: 100%;
    gap: var(--ew-card-gap, 12px);
    padding: var(--ew-structure-card-padding, var(--ew-card-padding, 16px));
    border: var(--_card-border-w) var(--_card-border-style) var(--ew-color-border-subtle, #ccc);
    border-radius: var(--_card-radius);
    clip-path: var(--_card-clip);
    background: var(--ew-color-bg-surface, #f6f6f6);
    color: var(--ew-color-fg-default, inherit);
    box-shadow: var(--_card-shadow);
    font-family: var(--ew-font-body, system-ui, sans-serif);
    overflow: clip;
  }
  .${cls}[data-variant="raised"] {
    box-shadow: var(--ew-structure-card-raised-shadow, var(--ew-elevation-2, none));
    background: var(--ew-color-bg-elevated, #fff);
  }
  .${cls}[data-variant="outline"] { box-shadow: none; }
  .${cls}[data-variant="flat"] { border-color: transparent; box-shadow: none; }
  .${cls}[data-variant="inset"] { box-shadow: inset 0 1px 2px color-mix(in oklch, black 12%, transparent); }
  .${cls} > * { min-width: 0; max-width: 100%; }
  .${cls}__header { display: grid; gap: 8px; min-width: 0; }
  .${cls}__header :is(h1, h2, h3, h4), .${cls}__title {
    margin: 0;
    min-width: 0;
    max-width: 100%;
    overflow-wrap: anywhere;
    font-family: var(--ew-font-display, inherit);
    letter-spacing: var(--ew-structure-card-title-tracking, 0);
  }
  .${cls}__title--truncate {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    overflow-wrap: normal;
  }
  .${cls}[data-header-rule="true"] .${cls}__header::after {
    content: "";
    display: var(--ew-structure-card-header-rule-display, none);
    height: 2px;
    width: 100%;
    background: var(--ew-structure-card-header-rule, var(--ew-color-border-strong));
  }
  .${cls}__body { margin: 0; }
  .${cls}__footer { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; align-self: start; }
  .${cls}__footer .ew-button, .${cls} .ew-button { align-self: center; height: auto; flex: 0 0 auto; }
  .${cls}::before {
    content: var(--ew-structure-card-ornament-content, none);
    pointer-events: none;
    position: absolute;
    inset: 0;
    z-index: 0;
    opacity: var(--ew-structure-card-ornament-opacity, 0);
    background: var(--ew-structure-card-ornament-bg, none);
    background-size: var(--ew-structure-card-ornament-size, auto);
    mix-blend-mode: var(--ew-structure-card-ornament-blend, normal);
  }
  .${cls} > * { position: relative; z-index: 1; }`;
}

export function dialogCss(cls) {
  return `  .${cls} {
    border: var(--ew-structure-dialog-border-width, 1px) var(--ew-structure-dialog-border-style, solid) var(--ew-color-border-strong, #888);
    border-radius: var(--ew-structure-dialog-radius, var(--ew-dialog-radius, 12px));
    clip-path: var(--ew-structure-dialog-clip, none);
    padding: var(--ew-dialog-padding, 24px);
    max-width: var(--ew-dialog-max-width, 420px);
    width: calc(100% - 32px);
    background: var(--ew-color-bg-elevated, #fff);
    color: var(--ew-color-fg-default, inherit);
    box-shadow: var(--ew-structure-dialog-shadow, var(--ew-elevation-dialog, none));
    font-family: var(--ew-font-body, system-ui, sans-serif);
  }
  .${cls}::backdrop { background: var(--ew-color-overlay, rgb(0 0 0 / 0.45)); }
  .${cls}__header h2 {
    margin: 0 0 12px;
    font-family: var(--ew-font-display, inherit);
    letter-spacing: var(--ew-structure-card-title-tracking, 0);
  }
  .${cls}__body { margin: 0; }
  .${cls}__footer { display: flex; gap: 8px; justify-content: flex-end; margin-top: 16px; flex-wrap: wrap; }
  .${cls}__close {
    position: absolute;
    top: 12px;
    inset-inline-end: 12px;
  }
  .${cls}--sm, .${cls}[data-size="sm"] { max-width: min(320px, calc(100vw - 32px)); }
  .${cls}--md, .${cls}[data-size="md"] { max-width: min(420px, calc(100vw - 32px)); }
  .${cls}--lg, .${cls}[data-size="lg"] { max-width: min(720px, calc(100vw - 32px)); }
  @media (max-width: 600px) {
    .${cls}--fullscreen-mobile, .${cls}[data-size="fullscreen-mobile"] {
      width: 100%;
      max-width: 100%;
      max-height: min(92vh, 100%);
      margin: auto 0 0;
      border-end-start-radius: 0;
      border-end-end-radius: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .${cls}, .${cls}::backdrop { transition: none; }
  }`;
}

export function menuCss(cls) {
  return `  .${cls}, ew-menu.${cls}, ew-menu { display: inline-block; position: relative; }
  .${cls}__trigger { anchor-name: --ew-menu-trigger; }
  .${cls}__panel {
    inset: unset;
    position-anchor: --ew-menu-trigger;
    position-area: block-end;
    min-width: anchor-size(width);
    border: var(--ew-structure-card-border-width, 1px) var(--ew-structure-card-border-style, solid) var(--ew-color-border-subtle);
    border-radius: var(--ew-structure-surface-radius, 8px);
    background: var(--ew-color-bg-elevated);
    color: var(--ew-color-fg-default);
    box-shadow: var(--ew-structure-card-raised-shadow, var(--ew-elevation-2));
    padding: 6px; min-width: 160px;
  }
  .${cls}__item {
    display: block; width: 100%; text-align: start;
    border: 0; background: transparent; color: inherit; font: inherit;
    padding: 8px 10px; border-radius: calc(var(--ew-structure-control-radius, 6px) * 0.75);
    cursor: pointer;
  }
  .${cls}__item:hover { background: color-mix(in oklch, var(--ew-color-action-bg) 16%, transparent); }
  .${cls}__item:active { background: color-mix(in oklch, var(--ew-color-action-bg) 28%, transparent); }
  .${cls}__item:focus-visible {
    background: color-mix(in oklch, var(--ew-color-action-bg) 16%, transparent);
    outline: 2px solid var(--ew-color-field-focus, Highlight);
    outline-offset: 2px;
  }
  .${cls}__item:disabled, .${cls}__item[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }`;
}

export function popoverCss(cls) {
  return `  .${cls}, ew-popover.${cls}, ew-popover { display: inline-block; position: relative; }
  .${cls}__panel, .ew-popover__panel {
    border: var(--ew-structure-card-border-width, 1px) solid var(--ew-color-border-subtle);
    border-radius: var(--ew-structure-surface-radius, 8px);
    background: var(--ew-color-bg-elevated);
    color: var(--ew-color-fg-default);
    box-shadow: var(--ew-structure-card-raised-shadow, var(--ew-elevation-2));
    padding: 12px 14px; max-width: 280px;
  }`;
}

export function tooltipCss(cls) {
  return `  .${cls} { position: relative; display: inline-flex; }
  .${cls}__trigger, .${cls} > :is(button, a, [tabindex], .ew-button, .ew-icon-button) {
    anchor-name: --ew-tooltip-trigger;
  }
  .${cls}__tip {
    inset: unset;
    position: fixed;
    position-anchor: --ew-tooltip-trigger;
    position-area: block-start;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
    margin: 0;
    background: var(--ew-color-fg-default); color: var(--ew-color-fg-inverse, #fff);
    font-size: 14px; padding: var(--ew-structure-tooltip-padding, 6px 8px);
    border-radius: var(--ew-structure-tooltip-radius, 4px); white-space: nowrap;
    box-shadow: var(--ew-structure-tooltip-shadow, none);
    opacity: 0; pointer-events: none; transition: opacity 120ms ease;
  }
  .${cls}__tip:popover-open,
  .${cls}__tip[data-ew-open="true"] { opacity: 1; display: block; }
  @supports not (anchor-name: --x) {
    .${cls}__tip {
      position: absolute; left: 50%; bottom: calc(100% + 8px); transform: translateX(-50%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .${cls}__tip { transition: none; }
  }`;
}

export function toastCss(cls) {
  return `  .ew-toast-region, ew-toast-region {
    position: fixed; bottom: 24px; right: 24px; z-index: 9999;
    display: grid; gap: 10px; pointer-events: none;
  }
  .ew-toast-region > * { pointer-events: auto; }
  @media (max-width: 480px) {
    .ew-toast-region, ew-toast-region { left: 12px; right: 12px; bottom: 12px; max-width: calc(100vw - 24px); }
  }
  .${cls} {
    position: relative;
    border: var(--ew-structure-card-border-width, 1px) solid var(--ew-color-border-subtle);
    border-radius: var(--ew-structure-surface-radius, 8px);
    background: var(--ew-color-bg-elevated); color: var(--ew-color-fg-default);
    box-shadow: var(--ew-structure-card-shadow); padding: 12px 40px 12px 14px;
  }
  .${cls} .ew-icon-button { position: absolute; top: 6px; inset-inline-end: 6px; width: 32px; height: 32px; }
  .${cls}[data-variant="success"] { border-color: var(--ew-color-action-bg); }
  .${cls}[data-variant="warning"] { border-color: color-mix(in oklch, oklch(70% 0.15 85) 80%, var(--ew-color-border-strong)); }
  .${cls}[data-variant="danger"] { border-color: var(--ew-color-danger-bg); }
  .${cls}__title { display: block; margin-bottom: 4px; }
  .${cls}__body { margin: 0; }`;
}

export function alertCss(cls) {
  return `  .${cls} {
    border: var(--ew-structure-card-border-width, 1px) solid var(--ew-color-border-subtle);
    border-inline-start-width: 4px;
    border-inline-start-color: var(--ew-color-action-bg);
    border-radius: var(--ew-structure-surface-radius, 8px);
    background: var(--ew-color-bg-surface); color: var(--ew-color-fg-default);
    padding: 12px 14px; display: grid; gap: 4px;
  }
  .${cls}[data-variant="success"] { border-inline-start-color: var(--ew-color-action-bg); }
  .${cls}[data-variant="warning"] { border-inline-start-color: oklch(70% 0.15 85); }
  .${cls}[data-variant="danger"] { border-inline-start-color: var(--ew-color-danger-bg); }
  .${cls}__title { font-weight: 700; }
  .${cls}__body { margin: 0; }`;
}
