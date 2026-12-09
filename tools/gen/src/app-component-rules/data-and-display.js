/** data and display component CSS. */

export function badgeCss(cls) {
  return `  .${cls} {
    display: inline-flex; align-items: center; justify-content: center; min-width: 1.25rem; height: 1.25rem;
    padding: 0 6px; border-radius: 999px; font: 700 0.75rem/1 var(--ew-font-body, system-ui, sans-serif);
    background: var(--ew-color-action-bg); color: var(--ew-color-action-fg, #fff); vertical-align: middle;
  }
  .${cls}[data-variant="dot"] { width: 8px; height: 8px; min-width: 8px; padding: 0; border-radius: 999px; }
  .${cls}[data-variant="neutral"] { background: var(--ew-color-bg-surface); color: var(--ew-color-fg-default); box-shadow: inset 0 0 0 1px var(--ew-color-border-strong); }`;
}

export function chipCss(cls) {
  return `  .${cls} {
    display: inline-flex; align-items: center; gap: 6px; max-width: 100%; min-width: 0;
    min-height: 32px; padding: 4px 10px; border-radius: 999px;
    border: 1px solid var(--ew-color-border-strong); background: var(--ew-color-bg-surface);
    color: var(--ew-color-fg-default); font: inherit; cursor: pointer;
  }
  .${cls}[aria-pressed="true"] { font-weight: 700; box-shadow: inset 0 -2px 0 var(--ew-color-action-bg); }
  .${cls}:hover { background: color-mix(in oklch, var(--ew-color-action-bg) 12%, var(--ew-color-bg-surface)); }
  .${cls}:active { transform: translateY(1px); }
  .${cls}__remove { border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; padding: 0 2px; }
  .${cls}:disabled, .${cls}[aria-disabled="true"] { opacity: 0.55; cursor: not-allowed; transform: none; }
  @media (prefers-reduced-motion: reduce) { .${cls}:active { transform: none; } }`;
}

export function tableCss(cls) {
  return `  .${cls} { width: 100%; max-width: 100%; border-collapse: collapse; font: inherit; font-variant-numeric: lining-nums tabular-nums; }
  .${cls} caption { text-align: start; font-weight: 700; padding: 8px 0; }
  .${cls} th, .${cls} td { min-width: 0; padding: 8px; text-align: start; border-bottom: 1px solid var(--ew-color-border-subtle); overflow-wrap: anywhere; }
  .${cls} th { font-weight: 700; }
  .${cls} th[aria-sort] { cursor: pointer; }
  .${cls} th[aria-sort]:hover { background: color-mix(in oklch, var(--ew-color-action-bg) 10%, transparent); }
  .${cls} th[aria-sort="ascending"]::after { content: " \\2191"; }
  .${cls} th[aria-sort="descending"]::after { content: " \\2193"; }
  .${cls}[data-zebra="true"] tbody tr:nth-child(even) { background: color-mix(in oklch, var(--ew-color-fg-default) 5%, transparent); }
  .${cls}-scroll { max-width: 100%; overflow-x: auto; }
  @media (max-width: 600px) {
    .${cls}[data-responsive="stack"] thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
    .${cls}[data-responsive="stack"] tr { display: grid; border-bottom: 1px solid var(--ew-color-border-subtle); }
    .${cls}[data-responsive="stack"] td { display: grid; grid-template-columns: minmax(0, 8rem) minmax(0, 1fr); border: 0; }
    .${cls}[data-responsive="stack"] td::before { content: attr(data-label); font-weight: 700; }
  }`;
}

export function meterCss(cls) {
  return `  .${cls}, .ew-progress { display: grid; gap: 4px; min-width: 0; }
  .${cls}__label, .ew-progress__label { font: 600 0.85rem/1.3 var(--ew-font-body, system-ui, sans-serif); }
  .${cls}__bar, progress.ew-progress__bar {
    appearance: none; width: 100%; height: 8px; border: 0; border-radius: var(--ew-structure-slider-track-radius, 999px);
    background: var(--ew-color-border-subtle); color: var(--ew-color-action-bg);
  }
  .${cls}__bar::-webkit-meter-bar { background: var(--ew-color-border-subtle); border-radius: var(--ew-structure-slider-track-radius, 999px); }
  .${cls}__bar::-webkit-meter-optimum-value { background: var(--ew-color-action-bg); border-radius: var(--ew-structure-slider-track-radius, 999px); }
  progress.ew-progress__bar::-webkit-progress-bar { background: var(--ew-color-border-subtle); border-radius: var(--ew-structure-slider-track-radius, 999px); }
  progress.ew-progress__bar::-webkit-progress-value { background: var(--ew-color-action-bg); border-radius: var(--ew-structure-slider-track-radius, 999px); }
  progress.ew-progress__bar::-moz-progress-bar { background: var(--ew-color-action-bg); }
  .${cls}__radial {
    width: 36px; height: 36px; border-radius: 50%;
    background: conic-gradient(var(--ew-color-action-bg) calc(var(--ew-meter-value, 40) * 1%), var(--ew-color-border-subtle) 0);
  }`;
}

export function statCss(cls) {
  return `  .${cls} { display: grid; gap: 4px; align-content: start; min-width: 0; }
  .${cls}__value { font: 700 clamp(1.4rem, 2vw, 2rem)/1.1 var(--ew-font-body, system-ui, sans-serif); margin: 0; font-variant-numeric: tabular-nums; }
  .${cls}__label { color: var(--ew-color-fg-muted); margin: 0; }
  .${cls}__delta { font-weight: 700; font-variant-numeric: tabular-nums; }
  .${cls}__delta[data-dir="up"]::before { content: "\\25B2\\00a0"; }
  .${cls}__delta[data-dir="down"]::before { content: "\\25BC\\00a0"; }
  .${cls}__spark { min-width: 0; height: 28px; }`;
}

export function mediaCss(cls) {
  return `  .${cls} {
    display: grid; min-width: 0; position: relative; overflow: hidden; padding: 0;
    background: var(--ew-color-bg-surface); color: inherit; text-decoration: none;
  }
  .${cls}[data-ratio="poster"] { aspect-ratio: 2 / 3; }
  .${cls}[data-ratio="wide"] { aspect-ratio: 16 / 9; }
  .${cls}__media { width: 100%; height: 100%; object-fit: cover; }
  .${cls}__title {
    position: absolute; inset: auto 0 0 0; margin: 0; padding: 28px 10px 10px;
    background: linear-gradient(transparent, color-mix(in oklch, var(--ew-color-bg-page) 88%, transparent));
    font: 700 0.95rem/1.2 var(--ew-font-body, system-ui, sans-serif);
  }
  .${cls}__progress { position: absolute; left: 0; right: 0; bottom: 0; height: 4px; background: var(--ew-color-action-bg); transform-origin: left; }
  .${cls}:hover, .${cls}:focus-visible { transform: translateY(-2px); }
  @media (prefers-reduced-motion: reduce) {
    .${cls}:hover, .${cls}:focus-visible { transform: none; }
  }`;
}

export function shelfCss(cls) {
  return `  .${cls} { min-width: 0; }
  .${cls}__title { margin: 0 0 8px; }
  .${cls}__row {
    display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory;
    padding-bottom: 8px; max-width: 100%;
  }
  .${cls}__row > * { flex: 0 0 auto; scroll-snap-align: start; width: min(180px, 70vw); }`;
}

export function codeCss(cls) {
  return `  .${cls}, code.${cls} {
    font-family: var(--ew-font-mono, ui-monospace, monospace); font-size: 0.9em;
    background: var(--ew-color-bg-surface); padding: 0.1em 0.35em; border-radius: 4px;
  }
  pre.${cls}, ew-code.${cls} { display: grid; gap: 8px; margin: 0; padding: 12px; overflow-x: auto; max-width: 100%; white-space: pre; }
  .${cls}__copy { justify-self: end; }`;
}

export function emptyCss(cls) {
  return `  .${cls} { display: grid; justify-items: start; gap: 8px; min-width: 0; padding: 24px 8px; color: var(--ew-color-fg-muted); }
  .${cls}__title { margin: 0; color: var(--ew-color-fg-default); font: 700 1rem/1.3 var(--ew-font-body, system-ui, sans-serif); }
  .${cls}__body { margin: 0; max-width: 42ch; }`;
}

export function skeletonCss(cls) {
  return `  .${cls} {
    display: block; min-width: 0; height: 1em; border-radius: 6px;
    background: linear-gradient(90deg, var(--ew-color-border-subtle), var(--ew-color-bg-surface), var(--ew-color-border-subtle));
    background-size: 200% 100%;
    animation: ew-skeleton 1.2s ease-in-out infinite;
  }
  .${cls}[data-variant="block"] { height: 96px; }
  @keyframes ew-skeleton { from { background-position: 100% 0; } to { background-position: -100% 0; } }
  @media (prefers-reduced-motion: reduce) { .${cls} { animation: none; } }`;
}

export function timelineCss(cls) {
  return `  .${cls} { list-style: none; margin: 0; padding: 0 0 0 5px; padding-inline: 5px 0; display: grid; gap: 12px; min-width: 0; }
  .${cls}__item { position: relative; display: grid; gap: 4px; min-width: 0; padding-inline-start: 18px; border-inline-start: 2px solid var(--ew-color-border-subtle); }
  .${cls}__item::before { content: ""; position: absolute; inset-inline-start: -5px; inset-block-start: .35rem; width: 8px; height: 8px; background: var(--ew-color-action-bg); border-radius: var(--ew-structure-slider-track-radius, 50%); }
  .${cls}__time { color: var(--ew-color-fg-muted); font-size: 0.8rem; font-weight: 600; font-variant-numeric: tabular-nums; }
  .${cls}__body { line-height: 1.4; overflow-wrap: anywhere; }
  .${cls}__title, .${cls}__body { margin: 0; }
  .${cls}__title { font-weight: 700; }
  .${cls}[data-size="sm"] { gap: 8px; }`;
}

export function progressCss(cls) {
  return `  .${cls} { display: grid; gap: 4px; min-width: 0; }
  .${cls}__label { font: 600 0.85rem/1.3 var(--ew-font-body, system-ui, sans-serif); }
  .${cls}__bar {
    appearance: none; width: 100%; height: 8px; border: 0; border-radius: var(--ew-structure-slider-track-radius, 999px);
    background: var(--ew-color-border-subtle); color: var(--ew-color-action-bg);
  }
  .${cls}__bar::-webkit-progress-bar { background: var(--ew-color-border-subtle); border-radius: var(--ew-structure-slider-track-radius, 999px); }
  .${cls}__bar::-webkit-progress-value { background: var(--ew-color-action-bg); border-radius: var(--ew-structure-slider-track-radius, 999px); }
  .${cls}__bar::-moz-progress-bar { background: var(--ew-color-action-bg); border-radius: var(--ew-structure-slider-track-radius, 999px); }
  .${cls}[data-size="sm"] .${cls}__bar { height: 6px; }
  .${cls}[data-variant="indeterminate"] .${cls}__bar, .${cls}__bar:indeterminate {
    background: linear-gradient(90deg, var(--ew-color-border-subtle), var(--ew-color-action-bg), var(--ew-color-border-subtle));
    background-size: 200% 100%; animation: ew-progress 1.2s linear infinite;
  }
  @keyframes ew-progress { from { background-position: 100% 0; } to { background-position: -100% 0; } }`;
}

export function typingCss(cls) {
  return `  .${cls} { display: inline-flex; gap: 4px; align-items: center; min-height: 24px; }
  .${cls} i {
    width: 6px; height: 6px; border-radius: 999px; background: var(--ew-color-fg-muted);
    animation: ew-typing 1s ease-in-out infinite;
  }
  .${cls} i:nth-child(2) { animation-delay: 0.15s; }
  .${cls} i:nth-child(3) { animation-delay: 0.3s; }
  @keyframes ew-typing { 50% { transform: translateY(-3px); } }
  @media (prefers-reduced-motion: reduce) {
    .${cls} i { animation: none; opacity: 0.8; }
  }`;
}

export function chartCss(cls) {
  return `  .${cls} {
    --ew-chart-1: var(--ew-color-action-bg);
    --ew-chart-2: var(--ew-color-fg-default);
    --ew-chart-3: color-mix(in oklch, var(--ew-color-fg-default) 62%, var(--ew-color-action-bg));
    --ew-chart-heat: color-mix(in oklch, var(--ew-color-danger-bg) 28%, var(--ew-color-bg-surface));
    --ew-chart-cool: color-mix(in oklch, var(--ew-color-action-bg) 22%, var(--ew-color-bg-surface));
    --ew-chart-low: color-mix(in oklch, var(--ew-color-danger-bg) 55%, var(--ew-color-fg-default));
    display: grid;
    gap: 8px;
    min-width: 0;
    margin: 0;
    color: var(--ew-color-fg-default);
    font-family: var(--ew-font-body, system-ui, sans-serif);
    font-size: 0.875rem;
    line-height: 1.35;
  }
  .${cls}__caption { display: grid; gap: 2px; min-width: 0; }
  .${cls}__title, .${cls}__summary, .${cls}__legend, .${cls}__empty, .${cls}__readings {
    font-family: var(--ew-font-body, system-ui, sans-serif);
    letter-spacing: normal;
    text-transform: none;
  }
  .${cls}__title { font-weight: 700; color: var(--ew-color-fg-default); }
  .${cls}__summary { color: var(--ew-color-fg-muted); }
  .${cls}__svg {
    width: 100%;
    height: auto;
    display: block;
    min-width: 0;
    overflow: hidden;
    background: var(--ew-color-bg-surface);
    color: var(--ew-color-fg-muted);
    border: 1px solid var(--ew-color-border-subtle);
    border-radius: min(10px, var(--ew-structure-surface-radius, 8px));
    font-family: var(--ew-font-mono, var(--ew-font-body, ui-monospace, monospace));
  }
  .${cls}[data-variant="sparkline"] .${cls}__svg {
    width: min(100%, 9rem);
    background: transparent;
    border: 0;
    border-radius: 0;
  }
  .${cls} [data-tone="1"] { --ew-chart-ink: var(--ew-chart-1); --ew-chart-swatch: var(--ew-chart-1); }
  .${cls} [data-tone="2"] { --ew-chart-ink: var(--ew-chart-2); --ew-chart-swatch: var(--ew-chart-2); }
  .${cls} [data-tone="3"] { --ew-chart-ink: var(--ew-chart-3); --ew-chart-swatch: var(--ew-chart-3); }
  .${cls} [data-tone="heat"] { --ew-chart-ink: var(--ew-chart-heat); --ew-chart-swatch: var(--ew-chart-heat); }
  .${cls} [data-tone="cool"] { --ew-chart-ink: var(--ew-chart-cool); --ew-chart-swatch: var(--ew-chart-cool); }
  .${cls} [data-tone="low"] { --ew-chart-ink: var(--ew-chart-low); --ew-chart-swatch: var(--ew-chart-low); }
  .${cls}__line, .${cls}__gauge-value {
    fill: none;
    stroke: var(--ew-chart-ink, var(--ew-chart-1));
    stroke-width: 2.5;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .${cls}__series[data-tone="2"] .${cls}__line { stroke-dasharray: 5 3; }
  .${cls}__area {
    fill: color-mix(in oklch, var(--ew-chart-ink, var(--ew-chart-1)) 34%, transparent);
    stroke: var(--ew-chart-ink, var(--ew-chart-1));
    stroke-width: 2.5;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .${cls}__bar, .${cls}__slice { fill: var(--ew-chart-ink, var(--ew-chart-1)); }
  .${cls}__bar { rx: min(4px, var(--ew-structure-control-radius, 0px)); }
  .${cls}__band { fill: var(--ew-chart-ink, var(--ew-chart-heat)); }
  .${cls}__grid, .${cls}__axis { fill: none; stroke: var(--ew-color-border-subtle); stroke-width: 1; }
  .${cls}__gauge-track { fill: none; stroke: var(--ew-color-border-strong); stroke-width: 10; stroke-linecap: round; }
  .${cls}__gauge-value { stroke-width: 10; }
  .${cls}__mark { stroke: var(--ew-color-fg-default); stroke-width: 1.5; }
  .${cls}__tick, .${cls}__label, .${cls}__value { fill: currentColor; }
  .${cls}__tick { font-size: 11px; font-variant-numeric: lining-nums tabular-nums; }
  .${cls}__label { font-size: 12px; fill: var(--ew-color-fg-default); font-family: var(--ew-font-body, system-ui, sans-serif); }
  .${cls}__value {
    fill: var(--ew-color-fg-default);
    font-family: var(--ew-font-body, system-ui, sans-serif);
    font-size: 22px;
    font-weight: 700;
  }
  .${cls}__legend {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 14px;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: 0.8rem;
  }
  .${cls}__legend li { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
  .${cls}__legend li::before {
    content: "";
    width: 12px;
    height: 12px;
    flex: 0 0 auto;
    background: var(--ew-chart-swatch, var(--ew-chart-1));
    border: 1px solid var(--ew-color-border-strong);
    border-radius: min(4px, var(--ew-structure-control-radius, 0px));
  }
  .${cls}__readings { min-width: 0; }
  .${cls}__readings summary { min-height: 24px; display: flex; align-items: center; cursor: pointer; font-weight: 700; }
  .${cls}__readings summary:focus-visible { outline: 2px solid var(--ew-color-field-focus, Highlight); outline-offset: 2px; }
  .${cls}__table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; font-family: var(--ew-font-mono, ui-monospace, monospace); }
  .${cls}__table caption { text-align: start; font-family: var(--ew-font-body, system-ui, sans-serif); color: var(--ew-color-fg-muted); padding: 4px 0; }
  .${cls}__table th, .${cls}__table td { text-align: start; padding: 3px 8px 3px 0; border-bottom: 1px solid var(--ew-color-border-subtle); }
  .${cls}.is-empty .${cls}__empty {
    margin: 0;
    padding: 16px;
    color: var(--ew-color-fg-muted);
    border: 1px dashed var(--ew-color-border-strong);
    border-radius: min(10px, var(--ew-structure-surface-radius, 8px));
  }
  [data-density="compact"] .${cls} { gap: 4px; }
  @media (prefers-contrast: more) {
    .${cls}__line, .${cls}__area, .${cls}__gauge-value { stroke-width: 3; }
  }
  @media (forced-colors: active) {
    .${cls}__svg { background: Canvas; border-color: CanvasText; }
    .${cls}__line, .${cls}__area, .${cls}__gauge-value, .${cls}__mark { stroke: CanvasText; }
    .${cls}__bar, .${cls}__slice { fill: CanvasText; }
    .${cls}__band { fill: GrayText; }
    .${cls}__gauge-track, .${cls}__grid, .${cls}__axis { stroke: GrayText; }
    .${cls}__tick, .${cls}__label, .${cls}__value, .${cls}__title { color: CanvasText; fill: CanvasText; }
  }`;
}
