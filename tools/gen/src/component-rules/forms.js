/** forms component CSS. */

export function buttonCss(cls) {
  return `  .${cls} {
    --_btn-radius: var(--ew-structure-control-radius, var(--ew-button-radius, 8px));
    --_btn-border-w: var(--ew-structure-button-border-width, 1px);
    --_btn-border-style: var(--ew-structure-button-border-style, solid);
    --_btn-shadow: var(--ew-structure-button-shadow, none);
    --_btn-clip: var(--ew-structure-button-clip, none);
    --_btn-bevel: var(--ew-structure-button-bevel, none);
    display: inline-flex;
    align-items: center;
    align-self: center;
    justify-content: center;
    flex: 0 0 auto;
    height: auto;
    max-height: none;
    gap: var(--ew-button-gap, 8px);
    padding: var(--ew-structure-button-padding-y, var(--ew-button-padding-y, 8px)) var(--ew-structure-button-padding-x, var(--ew-button-padding-x, 16px));
    border: var(--_btn-border-w) var(--_btn-border-style) var(--ew-color-border-strong, currentColor);
    border-radius: var(--_btn-radius);
    clip-path: var(--_btn-clip);
    background: var(--ew-color-action-bg, #334);
    color: var(--ew-color-action-fg, #fff);
    font-size: var(--ew-button-font-size, 14px);
    font-family: var(--ew-font-body, system-ui, sans-serif);
    font-weight: var(--ew-structure-button-font-weight, 600);
    letter-spacing: var(--ew-structure-button-letter-spacing, 0);
    text-transform: var(--ew-structure-button-text-transform, none);
    text-decoration: none;
    box-shadow: var(--_btn-bevel), var(--_btn-shadow);
    cursor: pointer;
    transition: background 120ms ease, box-shadow 120ms ease, transform 120ms ease;
  }
  .${cls}:hover { background: var(--ew-color-action-hover, #223); }
  .${cls}:active { transform: translateY(1px); }
  .${cls}:focus-visible { outline: 2px solid var(--ew-color-field-focus, Highlight); outline-offset: 2px; }
  .${cls}:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  .${cls}[data-variant="secondary"] {
    background: transparent;
    color: var(--ew-color-fg-default, inherit);
    border-color: var(--ew-color-border-strong, currentColor);
  }
  .${cls}[data-variant="ghost"] {
    background: transparent;
    border-color: transparent;
    box-shadow: none;
    color: var(--ew-color-fg-default, inherit);
  }
  .${cls}[data-variant="danger"] {
    background: var(--ew-color-danger-bg, #a33);
    color: var(--ew-color-danger-fg, #fff);
    border-color: var(--ew-color-danger-bg, #a33);
  }
  .${cls}[data-size="sm"] { padding: 6px 12px; font-size: 14px; min-height: 24px; }
  .${cls}[data-size="lg"] { padding: 12px 22px; font-size: 16px; }
  @media (prefers-reduced-motion: reduce) { .${cls} { transition: none; } }`;
}

export function textFieldCss(cls) {
  return `  .${cls} {
    display: grid;
    gap: 6px;
    min-width: 0;
    max-width: 100%;
    flex: 1 1 12rem;
    font-family: var(--ew-font-body, system-ui, sans-serif);
  }
  .${cls}__label { color: var(--ew-color-fg-default, inherit); font-size: 14px; font-weight: 600; }
  .${cls}__control {
    padding: var(--ew-field-padding-y, 8px) var(--ew-field-padding-x, 12px);
    border: var(--ew-structure-field-border-width, 1px) var(--ew-structure-field-border-style, solid) var(--ew-color-field-border, #888);
    border-radius: var(--ew-structure-field-radius, var(--ew-radius-md, 8px));
    background: var(--ew-color-field-bg, #fff);
    color: var(--ew-color-fg-default, inherit);
    font: inherit;
    box-shadow: var(--ew-structure-field-shadow, none);
    min-width: 0;
    max-width: 100%;
    width: 100%;
    box-sizing: border-box;
  }
  .${cls}[data-variant="filled"] .${cls}__control {
    background: color-mix(in oklch, var(--ew-color-bg-surface) 80%, var(--ew-color-fg-default));
    border-color: transparent;
  }
  .${cls}[data-variant="underline"] .${cls}__control,
  .${cls}:where([data-underline="true"]) .${cls}__control {
    border-radius: 0;
    border-width: 0 0 var(--ew-structure-field-border-width, 2px) 0;
    background: transparent;
  }
  .${cls}__control:hover { border-color: color-mix(in oklch, var(--ew-color-action-bg) 45%, var(--ew-color-field-border, currentColor)); }
  .${cls}__control:focus-visible { outline: 2px solid var(--ew-color-field-focus, Highlight); outline-offset: 1px; }
  .${cls}__control:disabled, .${cls}__control[aria-disabled="true"] { opacity: 0.55; cursor: not-allowed; }
  .${cls}__description, .${cls}__error { font-size: 14px; color: var(--ew-color-fg-muted, #666); }
  .${cls}[data-invalid="true"] .${cls}__error, .${cls}__error { color: var(--ew-color-danger-bg, #a33); }
  .${cls}[data-size="sm"] .${cls}__control { padding: 6px 8px; font-size: 14px; }
  .${cls}[data-size="lg"] .${cls}__control { padding: 12px 14px; font-size: 16px; }`;
}

export function switchCss(cls) {
  return `  .${cls} {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-family: var(--ew-font-body, system-ui, sans-serif);
    cursor: pointer;
    position: relative;
  }
  .${cls}__control {
    position: absolute;
    opacity: 0;
    width: 1px;
    height: 1px;
  }
  .${cls}__track {
    width: var(--ew-switch-track-width, 44px);
    height: var(--ew-switch-track-height, 24px);
    border-radius: var(--ew-structure-switch-track-radius, var(--ew-radius-pill, 999px));
    background: var(--ew-color-track-off, #ccc);
    display: inline-flex;
    align-items: center;
    padding: 3px;
    box-shadow: var(--ew-structure-switch-shadow, none);
    border: var(--ew-structure-button-border-width, 0) solid var(--ew-color-border-subtle);
    transition: background var(--ew-motion-switch, 160ms) ease;
    pointer-events: none;
  }
  .${cls}__thumb {
    width: var(--ew-switch-thumb-size, 18px);
    height: var(--ew-switch-thumb-size, 18px);
    border-radius: var(--ew-structure-switch-thumb-radius, 50%);
    background: var(--ew-color-bg-elevated, #fff);
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.25);
    transition: transform var(--ew-motion-switch, 160ms) ease;
  }
  .${cls}__control:checked + .${cls}__track { background: var(--ew-color-track-on, #334); }
  .${cls}__control:checked + .${cls}__track .${cls}__thumb { transform: translateX(20px); }
  .${cls}:hover .${cls}__track { border-color: var(--ew-color-border-strong, currentColor); }
  .${cls}__control:active + .${cls}__track { transform: scale(0.98); }
  .${cls}__control:focus-visible + .${cls}__track { outline: 2px solid var(--ew-color-field-focus, Highlight); outline-offset: 2px; }
  .${cls}__control:disabled + .${cls}__track, .${cls}__control[aria-disabled="true"] + .${cls}__track { opacity: 0.5; cursor: not-allowed; }
  @media (prefers-reduced-motion: reduce) { .${cls}__control:active + .${cls}__track { transform: none; } }
  .${cls}__label { color: var(--ew-color-fg-default, inherit); }
  .${cls}[data-size="sm"] .${cls}__track { width: 36px; height: 20px; }
  .${cls}[data-size="sm"] .${cls}__thumb { width: 14px; height: 14px; }
  .${cls}[data-size="sm"] .${cls}__control:checked + .${cls}__track .${cls}__thumb { transform: translateX(16px); }
  @media (prefers-reduced-motion: reduce) {
    .${cls}__track, .${cls}__thumb { transition: none; }
  }`;
}

export function checkboxCss(cls) {
  return `  .${cls} { display: inline-flex; align-items: center; gap: 10px; font-family: var(--ew-font-body, system-ui, sans-serif); cursor: pointer; position: relative; }
  .${cls}__control { position: absolute; opacity: 0; width: 1px; height: 1px; }
  .${cls}__box {
    width: 18px; height: 18px; flex: none;
    border: var(--ew-structure-field-border-width, 1px) var(--ew-structure-field-border-style, solid) var(--ew-color-border-strong);
    border-radius: var(--ew-structure-control-radius, 4px);
    background: var(--ew-color-field-bg, #fff);
    display: inline-grid; place-items: center;
    box-shadow: var(--ew-structure-button-shadow, none);
    pointer-events: none;
  }
  .${cls}__box::after {
    content: ""; width: 10px; height: 6px; border: solid var(--ew-color-action-fg, #fff);
    border-width: 0 0 2px 2px; transform: rotate(-45deg) scale(0); transition: transform 120ms ease;
  }
  .${cls}__control:checked + .${cls}__box { background: var(--ew-color-action-bg); border-color: var(--ew-color-action-bg); }
  .${cls}__control:checked + .${cls}__box::after { transform: rotate(-45deg) scale(1); }
  .${cls}:hover .${cls}__box { border-color: var(--ew-color-action-bg); }
  .${cls}__control:active + .${cls}__box { transform: scale(0.96); }
  .${cls}__control:focus-visible + .${cls}__box { outline: 2px solid var(--ew-color-field-focus); outline-offset: 2px; }
  .${cls}__control:disabled + .${cls}__box, .${cls}__control[aria-disabled="true"] + .${cls}__box { opacity: 0.5; cursor: not-allowed; }
  .${cls}__label { color: var(--ew-color-fg-default); }
  @media (prefers-reduced-motion: reduce) { .${cls}__control:active + .${cls}__box { transform: none; } }
  @media (prefers-reduced-motion: reduce) { .${cls}__box::after { transition: none; } }`;
}

export function radioCss(cls) {
  return `  .ew-radio-group { border: 0; margin: 0; padding: 0; display: grid; gap: 8px; }
  .ew-radio-group legend { font-weight: 600; margin-bottom: 4px; color: var(--ew-color-fg-default); }
  .${cls} { display: inline-flex; align-items: center; gap: 10px; font-family: var(--ew-font-body, system-ui, sans-serif); cursor: pointer; position: relative; }
  .${cls}__control { position: absolute; opacity: 0; width: 1px; height: 1px; }
  .${cls}__disc {
    width: 18px; height: 18px; border-radius: 999px; flex: none;
    border: var(--ew-structure-field-border-width, 1px) solid var(--ew-color-border-strong);
    background: var(--ew-color-field-bg, #fff);
    display: inline-grid; place-items: center;
    pointer-events: none;
  }
  .${cls}__disc::after {
    content: ""; width: 8px; height: 8px; border-radius: 999px;
    background: var(--ew-color-action-bg); transform: scale(0); transition: transform 120ms ease;
  }
  .${cls}__control:checked + .${cls}__disc::after { transform: scale(1); }
  .${cls}:hover .${cls}__disc { border-color: var(--ew-color-action-bg); }
  .${cls}__control:active + .${cls}__disc { transform: scale(0.96); }
  .${cls}__control:focus-visible + .${cls}__disc { outline: 2px solid var(--ew-color-field-focus); outline-offset: 2px; }
  .${cls}__control:disabled + .${cls}__disc, .${cls}__control[aria-disabled="true"] + .${cls}__disc { opacity: 0.5; cursor: not-allowed; }
  .${cls}__label { color: var(--ew-color-fg-default); }
  @media (prefers-reduced-motion: reduce) { .${cls}__control:active + .${cls}__disc { transform: none; } }`;
}

export function textareaCss(cls) {
  return `  .${cls} { display: grid; gap: 6px; font-family: var(--ew-font-body, system-ui, sans-serif); }
  .${cls}__label { font-size: 14px; font-weight: 600; color: var(--ew-color-fg-default); }
  .${cls}__control {
    padding: var(--ew-field-padding-y, 8px) var(--ew-field-padding-x, 12px);
    border: var(--ew-structure-field-border-width, 1px) var(--ew-structure-field-border-style, solid) var(--ew-color-field-border);
    border-radius: var(--ew-structure-field-radius, 8px);
    background: var(--ew-color-field-bg); color: var(--ew-color-fg-default); font: inherit; min-height: 96px;
  }
  .${cls}__control:hover { border-color: color-mix(in oklch, var(--ew-color-action-bg) 45%, var(--ew-color-field-border, currentColor)); }
  .${cls}__control:focus-visible { outline: 2px solid var(--ew-color-field-focus); outline-offset: 1px; }
  .${cls}__control:disabled, .${cls}__control[aria-disabled="true"] { opacity: 0.55; cursor: not-allowed; }
  .${cls}__description { font-size: 14px; color: var(--ew-color-fg-muted); }`;
}

export function selectCss(cls) {
  return `  .${cls}, ew-select.${cls}, ew-select {
    display: grid; gap: 6px; font-family: var(--ew-font-body, system-ui, sans-serif); position: relative;
    min-width: 0; max-width: 100%; flex: 1 1 12rem;
  }
  .${cls}__label { font-size: 14px; font-weight: 600; color: var(--ew-color-fg-default); }
  .${cls}__control {
    appearance: auto;
    padding-block: var(--ew-field-padding-y, 8px); padding-inline: var(--ew-field-padding-x, 12px) 36px;
    border: var(--ew-structure-field-border-width, 1px) var(--ew-structure-field-border-style, solid) var(--ew-color-field-border);
    border-radius: var(--ew-structure-field-radius, 8px);
    background: var(--ew-color-field-bg);
    color: var(--ew-color-fg-default); font: inherit;
    min-width: 0; max-width: 100%; width: 100%; box-sizing: border-box;
  }
  .${cls}__trigger {
    appearance: none; position: relative; text-align: start; cursor: pointer; font: inherit;
    padding-block: var(--ew-field-padding-y, 8px); padding-inline: var(--ew-field-padding-x, 12px) 36px;
    border: var(--ew-structure-field-border-width, 1px) var(--ew-structure-field-border-style, solid) var(--ew-color-field-border);
    border-radius: var(--ew-structure-field-radius, 8px);
    background: var(--ew-color-field-bg); color: var(--ew-color-fg-default);
    min-width: 0; max-width: 100%; width: 100%; box-sizing: border-box;
    anchor-name: --ew-select-trigger;
  }
  .${cls}__trigger::after { content: ""; position: absolute; inset-inline-end: 14px; inset-block-start: 50%; width: 8px; height: 8px; border: solid currentColor; border-width: 0 2px 2px 0; transform: translateY(-75%) rotate(45deg); pointer-events: none; }
  .${cls}__trigger[aria-expanded="true"]::after { transform: translateY(-25%) rotate(225deg); }
  .${cls}__trigger:hover, .${cls}__control:hover { border-color: color-mix(in oklch, var(--ew-color-action-bg) 45%, var(--ew-color-field-border, currentColor)); }
  .${cls}__trigger:focus-visible, .${cls}__control:focus-visible {
    outline: 2px solid var(--ew-color-field-focus); outline-offset: 1px;
  }
  .${cls}__trigger:disabled, .${cls}__control:disabled,
  .${cls}__trigger[aria-disabled="true"], .${cls}__control[aria-disabled="true"] { opacity: 0.55; cursor: not-allowed; }
  .${cls}__list {
    list-style: none; margin: 0; padding: 6px;
    box-sizing: border-box;
    position: fixed;
    inset: unset;
    position-anchor: --ew-select-trigger;
    position-area: block-end span-inline-end;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
    min-width: anchor-size(width);
    width: max(anchor-size(width), 12rem);
    border: var(--ew-structure-card-border-width, 1px) solid var(--ew-color-border-subtle);
    border-radius: var(--ew-structure-surface-radius, 8px);
    background: var(--ew-color-bg-elevated); color: var(--ew-color-fg-default);
    box-shadow: var(--ew-structure-card-raised-shadow, var(--ew-elevation-2));
    max-height: min(220px, 50vh); overflow: auto;
    margin: 0;
  }
  .${cls}__list:popover-open,
  .${cls}__list:not([hidden]) {
    display: block;
  }
  .${cls}__option {
    padding: 8px 10px; border-radius: 6px; cursor: pointer;
  }
  .${cls}__option[aria-selected="true"] { background: color-mix(in oklch, var(--ew-color-action-bg) 18%, transparent); }
  .${cls}__option:hover, .${cls}__option:active { background: color-mix(in oklch, var(--ew-color-action-bg) 16%, transparent); }
  .${cls}__option:focus, .${cls}__option:focus-visible { outline: 2px solid var(--ew-color-field-focus); outline-offset: -2px; }
  .${cls}__option[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }`;
}

export function sliderCss(cls) {
  return `  .${cls}, ew-slider.${cls}, ew-slider { display: grid; gap: 8px; min-width: 0; max-width: 100%; font-family: var(--ew-font-body, system-ui, sans-serif); }
  .${cls}__label { font-size: 14px; font-weight: 600; color: var(--ew-color-fg-default); }
  .${cls}__control {
    -webkit-appearance: none; appearance: none;
    display: block; width: 100%; min-width: 0; max-width: 100%; margin: 0;
    height: 24px; background: transparent; box-sizing: border-box; cursor: pointer;
    accent-color: var(--ew-color-action-bg);
  }
  .${cls}__control::-webkit-slider-runnable-track {
    height: var(--ew-structure-slider-track-height, 6px);
    background: var(--ew-color-border-subtle, #ccc);
    border-radius: var(--ew-structure-slider-track-radius, 999px);
  }
  .${cls}__control::-webkit-slider-thumb {
    -webkit-appearance: none; appearance: none; box-sizing: border-box;
    width: var(--ew-structure-slider-thumb-size, 16px); height: var(--ew-structure-slider-thumb-size, 16px);
    margin-top: calc((var(--ew-structure-slider-track-height, 6px) - var(--ew-structure-slider-thumb-size, 16px)) / 2);
    border: 0; border-radius: 999px; background: var(--ew-color-action-bg);
  }
  .${cls}__control::-moz-range-track {
    height: var(--ew-structure-slider-track-height, 6px);
    background: var(--ew-color-border-subtle, #ccc); border: 0;
    border-radius: var(--ew-structure-slider-track-radius, 999px);
  }
  .${cls}__control::-moz-range-thumb {
    box-sizing: border-box; width: var(--ew-structure-slider-thumb-size, 16px); height: var(--ew-structure-slider-thumb-size, 16px);
    border: 0; border-radius: 999px; background: var(--ew-color-action-bg);
  }
  .${cls}__control:hover::-webkit-slider-thumb,
  .${cls}__control:hover::-moz-range-thumb { background: var(--ew-color-action-hover, var(--ew-color-action-bg)); }
  .${cls}__control:active::-webkit-slider-thumb,
  .${cls}__control:active::-moz-range-thumb { transform: scale(1.06); }
  .${cls}__control:focus-visible { outline: 2px solid var(--ew-color-field-focus); outline-offset: 2px; }
  .${cls}__control:disabled, .${cls}__control[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
  .${cls}__value { font-size: 14px; color: var(--ew-color-fg-muted); }
  @media (prefers-reduced-motion: reduce) {
    .${cls}__control:active::-webkit-slider-thumb,
    .${cls}__control:active::-moz-range-thumb { transform: none; }
  }`;
}
