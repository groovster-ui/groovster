/** commerce component CSS. */

export function productCss(cls) {
  return `  .${cls} {
    display: grid; grid-template-rows: auto minmax(2.6em, auto) auto auto; align-content: start;
    min-width: 0; height: 100%; position: relative; overflow: hidden;
    background: var(--ew-color-bg-surface); color: inherit;
    border: 1px solid var(--ew-color-border-subtle); padding: 0;
  }
  .${cls}__media { aspect-ratio: 1; background: color-mix(in oklch, var(--ew-color-action-bg) 18%, var(--ew-color-bg-page)); position: relative; }
  .${cls}[data-ratio="wide"] .${cls}__media { aspect-ratio: 4 / 3; }
  .${cls}__media img { width: 100%; height: 100%; object-fit: cover; }
  .${cls}__watch { position: absolute; top: 8px; inset-inline-end: 8px; }
  .${cls}__title {
    margin: 8px 10px 0; min-width: 0; min-height: 2.6em; max-height: 2.6em;
    font: 600 0.95rem/1.3 var(--ew-font-body, system-ui, sans-serif);
    display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2;
    overflow: hidden; text-transform: none; letter-spacing: normal;
  }
  .${cls}__price { margin: 6px 10px 0; }
  .${cls}__meta { margin: 2px 10px 10px; color: var(--ew-color-fg-muted); font-size: 0.8rem; }
  .${cls}.is-selected { box-shadow: inset 0 0 0 2px var(--ew-color-action-bg); }
  .${cls}:hover, .${cls}:focus-within { transform: translateY(-2px); }
  @media (prefers-reduced-motion: reduce) { .${cls}:hover, .${cls}:focus-within { transform: none; } }`;
}

export function priceCss(cls) {
  return `  .${cls} { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; margin: 0; font-variant-numeric: lining-nums tabular-nums; font-weight: 800; color: var(--ew-color-action-bg); font-family: var(--ew-font-body, system-ui, sans-serif); }
  .${cls}__was { color: var(--ew-color-fg-muted); font-weight: 500; text-decoration: line-through; }
  .${cls}__note { color: var(--ew-color-fg-muted); font-size: 0.75rem; font-weight: 600; }`;
}

export function ratingCss(cls) {
  return `  .${cls} { display: inline-flex; align-items: center; gap: 4px; font: 600 0.8rem/1 var(--ew-font-body, system-ui, sans-serif); }
  .${cls}__stars { letter-spacing: 0.08em; }
  .${cls}__stars::before { content: "\\2605\\2605\\2605\\2605\\2606"; }
  .${cls}__count { color: var(--ew-color-fg-muted); }`;
}

export function countdownCss(cls) {
  return `  .${cls} { font-variant-numeric: lining-nums tabular-nums; font-weight: 700; font-family: var(--ew-font-body, system-ui, sans-serif); }
  .${cls}[data-urgent="true"] { font-weight: 800; }
  .${cls}[data-urgent="true"]::before { content: "\\25B6\\00a0"; }`;
}
