import fs from 'node:fs';
import { bandSel } from './band.js';

const print = JSON.parse(fs.readFileSync(new URL('../../../spec/eras/pop-art/print.spec.json', import.meta.url), 'utf8'));
const svg = (body, box) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${body}</svg>`;
const url = (markup) => `url("data:image/svg+xml,${encodeURIComponent(markup)}")`;

function registration(cx, cy, r, ink) {
  return `<g fill="none" stroke="${ink}" stroke-width="4"><circle cx="${cx}" cy="${cy}" r="${r}"/><path d="M${cx} ${cy - r - 12}V${cy + r + 12}M${cx - r - 12} ${cy}H${cx + r + 12}"/></g>`;
}

/** Original process sheet: misregistered plates, angled halftone, registration mark. No text. */
export function popArtSheetSvg() {
  const p = print.palette;
  const h = print.halftone;
  const pattern = `<defs><pattern id="c" width="${h.cyanGap}" height="${h.cyanGap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${h.cyanAngle})"><circle cx="1.7" cy="1.7" r="${h.cyanDot}" fill="${p.cyan}"/></pattern><pattern id="k" width="${h.blackGap}" height="${h.blackGap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${h.blackAngle})"><circle cx="1.5" cy="1.5" r="${h.blackDot}" fill="${p.ink}"/></pattern></defs>`;
  const ground = `<rect width="720" height="420" fill="${p.newsprint}"/>`;
  const blocks = print.blocks.map((b) => `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="${p[b.fill]}"${b.stroke ? ` stroke="${p[b.stroke]}" stroke-width="${b.strokeWidth}"` : ''}/>`).join('');
  const paper = print.blocks.find((b) => b.fill === 'paper');
  const dots = `<rect x="${paper.x}" y="${paper.y}" width="${paper.w}" height="${paper.h}" fill="url(#k)"/>`;
  const aside = print.aside;
  const side = `<rect x="${aside.x}" y="${aside.y}" width="${aside.w}" height="${aside.h}" fill="${p.paper}" stroke="${p.ink}" stroke-width="4"/><rect x="${aside.x}" y="${aside.y}" width="${aside.w}" height="${aside.h}" fill="url(#c)"/>`;
  const banner = `<polygon points="${print.banner.points}" fill="${p.yellow}" stroke="${p.ink}" stroke-width="4"/><polygon points="${print.banner.inset}" fill="none" stroke="${p.ink}" stroke-width="3"/>`;
  const mark = registration(print.registration.cx, print.registration.cy, print.registration.r, p.ink);
  return svg(pattern + ground + blocks + dots + side + banner + mark, print.viewBox);
}

export function popArtDividerSvg() {
  const p = print.palette;
  const { width, height } = print.divider;
  const y = height / 2;
  return svg(`<g fill="none" stroke="${p.ink}" stroke-width="2"><circle cx="14" cy="${y}" r="8"/><path d="M14 2V${height - 2}M2 ${y}H26"/></g><g fill="${p.cyan}"><circle cx="48" cy="8" r="2.1"/><circle cx="56" cy="18" r="2.1"/></g><g fill="${p.magenta}"><circle cx="76" cy="16" r="2.1"/><circle cx="84" cy="8" r="2.1"/></g><g fill="${p.yellow}"><circle cx="104" cy="13" r="2.3"/></g><g fill="none" stroke="${p.ink}" stroke-width="2"><circle cx="126" cy="${y}" r="8"/><path d="M126 2V${height - 2}M114 ${y}H138"/></g>`, `0 0 ${width} ${height}`);
}

const era = '[data-era="pop-art"]';
const loud = `${era}:not([data-density="compact"]):not([data-fidelity-band="whisper"])`;
const costume = `${era}:not([data-fidelity-band="whisper"]):not([data-fidelity-band="standard"]):not([data-fidelity-band="default"]):not([data-fidelity-band="signature"]):not([data-density="compact"])`;
const sheet = url(popArtSheetSvg());
const divider = url(popArtDividerSvg());
const controls = ':is(.ew-button,.ew-icon-button,.ew-text-field__control,.ew-textarea__control,.ew-select__control,.ew-select__trigger,.ew-slider__control,[role="tab"],.ew-menu__item,.ew-link)';

export function popArtDecoratorCss() {
  return `
  ${era} {
    --ew-pop-ink: var(--ew-color-stamp, #161616);
    --ew-pop-plate: 4px 4px 0 var(--ew-color-yellow);
    --ew-pop-dots: none;
    --ew-pop-sheet: none;
    --ew-pop-dot: #c5c0b4;
    background-image: var(--ew-pop-dots);
    background-size: 9px 9px;
  }
  ${era}[data-mode="dark"] { --ew-pop-dot: #3a4650; }
  /* Process-color fills suit buttons, but plotted marks need 3:1 against paper. */
  ${era} .ew-chart {
    --ew-chart-1: var(--ew-color-cyanDeep);
    --ew-chart-3: var(--ew-color-magentaDeep);
  }
  ${costume} {
    --ew-pop-plate: 7px 0 0 var(--ew-color-cyan), 0 7px 0 var(--ew-color-magenta);
    --ew-pop-dots: radial-gradient(circle, var(--ew-pop-dot) 1.05px, transparent 1.25px);
    --ew-pop-sheet: ${sheet};
  }
  ${era} :is(h1,.ew-hero__title) {
    font-family: var(--ew-font-display); font-weight: 400; letter-spacing: 0.01em;
    line-height: 0.96; text-transform: uppercase; text-wrap: balance; overflow-wrap: anywhere;
  }
  ${era}:not([data-density="compact"]) :is(.ew-card__header,.ew-dialog__header) :is(h2,h3) {
    font-family: var(--ew-font-display); font-weight: 400; letter-spacing: 0.01em;
    line-height: 1.05; text-transform: uppercase; margin: 0;
  }
  ${era}[data-density="compact"] :is(.ew-card,.ew-dialog) :is(h2,h3) { font-family: var(--ew-font-body); text-transform: none; }
  ${era} ::selection { background: var(--ew-color-yellow); color: var(--ew-pop-ink); }
  ${era} :is(.ew-button,.ew-icon-button) {
    min-height: 44px; border-radius: 0; border: 3px solid var(--ew-color-border-strong);
    background: var(--ew-color-action-bg); color: var(--ew-color-action-fg);
    box-shadow: var(--ew-pop-plate); font-weight: 400;
  }
  ${era}:not([data-density="compact"]):not([data-fidelity-band="whisper"]) :is(.ew-button,.ew-link[data-variant="nav"],[role="tab"]) {
    font-family: var(--ew-font-display); font-size: 1.05rem;
  }
  ${bandSel('pop-art', 'whisper', ' :is(.ew-button,.ew-link[data-variant="nav"],[role="tab"])')} {
    font-family: var(--ew-font-body); font-size: 1rem; text-transform: none; letter-spacing: 0; box-shadow: none;
  }
  ${era}[data-density="compact"] :is(.ew-button,.ew-icon-button) { box-shadow: none; }
  ${era} .ew-icon-button { min-width: 44px; padding: 8px; font-family: var(--ew-font-body); font-size: 1.25rem; font-weight: 700; background: transparent; color: var(--ew-color-fg-default); box-shadow: none; }
  ${era} :is(.ew-button,.ew-icon-button)[data-variant="secondary"] { background: var(--ew-color-magenta); color: var(--ew-pop-ink); }
  ${era} :is(.ew-button,.ew-icon-button)[data-variant="ghost"] { background: transparent; color: var(--ew-color-fg-default); box-shadow: none; }
  ${era} .ew-button[data-variant="danger"] { background: var(--ew-color-danger-bg); color: var(--ew-color-danger-fg); box-shadow: none; }
  ${era} :is(.ew-button,.ew-icon-button):disabled { box-shadow: none; }
  ${era} :is(.ew-text-field__control,.ew-textarea__control,.ew-select__control,.ew-select__trigger,.ew-search__control) {
    min-height: 44px; border-radius: 0; border: 2px solid var(--ew-color-border-strong);
    background: var(--ew-color-field-bg); color: var(--ew-color-fg-default);
    font-family: var(--ew-font-body); font-size: 1rem; box-shadow: none;
  }
  ${era} .ew-textarea__control { min-height: 96px; }
  ${era} :is(.ew-text-field__control,.ew-textarea__control)::placeholder { color: var(--ew-color-fg-muted); opacity: 1; }
  ${era} :is(.ew-text-field,.ew-textarea)[data-invalid="true"] :is(input,textarea) { border: 3px solid var(--ew-color-danger-bg); }
  ${era} :is(.ew-checkbox,.ew-radio,.ew-switch) { min-height: 44px; font-family: var(--ew-font-body); }
  ${era} .ew-checkbox__box { width: 22px; height: 22px; border-radius: 0; border: 3px solid var(--ew-color-border-strong); background: var(--ew-color-field-bg); box-shadow: none; }
  ${era} .ew-checkbox__control:checked + .ew-checkbox__box { background: var(--ew-color-magenta); border-color: var(--ew-color-border-strong); }
  ${era} .ew-checkbox__box::after { border-color: var(--ew-pop-ink); }
  ${era} .ew-radio__disc { width: 22px; height: 22px; border: 3px solid var(--ew-color-border-strong); background: var(--ew-color-field-bg); }
  ${era} .ew-radio__disc::after { width: 8px; height: 8px; border-radius: 0; background: var(--ew-pop-ink); }
  ${era} .ew-radio__control:checked + .ew-radio__disc { background: var(--ew-color-yellow); }
  ${era} .ew-switch__track { width: 52px; height: 28px; border-radius: 0; border: 3px solid var(--ew-color-border-strong); background: var(--ew-color-track-off); box-shadow: none; padding: 2px; }
  ${era} .ew-switch__thumb { width: 18px; height: 18px; border-radius: 0; border: 2px solid var(--ew-color-border-strong); background: var(--ew-color-fg-default); box-shadow: none; }
  ${era} .ew-switch__control:checked + .ew-switch__track { background: var(--ew-color-track-on); }
  ${era} .ew-switch__control:checked + .ew-switch__track .ew-switch__thumb { transform: translateX(24px); background: var(--ew-pop-ink); border-color: var(--ew-pop-ink); }
  ${era} .ew-slider__control { appearance: none; height: 14px; margin: 16px 0; border-radius: 0; border: 3px solid var(--ew-color-border-strong); background: var(--ew-color-bg-surface); }
  ${era} .ew-slider__control::-webkit-slider-thumb { appearance: none; width: 22px; height: 22px; border-radius: 0; border: 3px solid var(--ew-pop-ink); background: var(--ew-color-yellow); }
  ${era} .ew-slider__control::-moz-range-thumb { width: 22px; height: 22px; border-radius: 0; border: 3px solid var(--ew-pop-ink); background: var(--ew-color-yellow); }
  ${era} :is(.ew-tabs,ew-tabs) [role="tablist"] { gap: 8px; flex-wrap: wrap; border: 0; }
  ${era} :is([role="tab"],.ew-link[data-variant="nav"]) {
    display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 8px 14px;
    border: 3px solid var(--ew-color-border-strong); border-radius: 0; background: var(--ew-color-bg-surface);
    color: var(--ew-color-fg-default); text-decoration: none; box-shadow: none;
  }
  ${era} :is([role="tab"][aria-selected="true"],.ew-link[data-variant="nav"][aria-current="page"]) {
    background: var(--ew-color-yellow); color: var(--ew-pop-ink);
  }
  ${era} .ew-link:not([data-variant="nav"]) {
    color: var(--ew-color-fg-default); text-decoration: underline; text-decoration-color: var(--ew-color-magenta);
    text-decoration-thickness: 3px; text-underline-offset: 0.16em;
  }
  ${loud} :is(.ew-card,.ew-dialog,.ew-menu__panel,.ew-popover__panel,.ew-select__list,.ew-sheet) {
    overflow: visible; border: 2px solid var(--ew-color-border-strong); border-radius: 0;
    background: var(--ew-color-bg-surface); box-shadow: none; padding: 0;
  }
  ${loud} :is(.ew-card[data-variant="raised"],.ew-dialog) { box-shadow: var(--ew-pop-plate); }
  ${loud} :is(.ew-card__body,.ew-dialog__body) { padding: 16px; }
  ${loud} .ew-dialog__footer { padding: 0 16px 16px; }
  ${era} :is(.ew-card,.ew-dialog,.ew-menu__panel,.ew-popover__panel,.ew-select__list,.ew-sheet,.ew-media-card,.ew-product-card,.ew-stat) {
    border-radius: 0;
  }
  ${loud} .ew-card:nth-child(3n+1) .ew-card__header { background: var(--ew-color-cyan); color: var(--ew-pop-ink); }
  ${loud} .ew-card:nth-child(3n+2) .ew-card__header { background: var(--ew-color-magenta); color: var(--ew-pop-ink); }
  ${loud} .ew-card:nth-child(3n) .ew-card__header { background: var(--ew-color-yellow); color: var(--ew-pop-ink); }
  ${loud} .ew-card__header, ${loud} .ew-dialog__header {
    margin: 0; padding: 12px 16px; border-bottom: 2px solid var(--ew-color-border-strong);
  }
  ${loud} .ew-dialog__header { background: var(--ew-color-yellow); color: var(--ew-pop-ink); }
  ${era} :is(.ew-alert,.ew-toast) {
    border: 3px solid var(--ew-color-border-strong); border-radius: 0; background: var(--ew-color-bg-surface);
    color: var(--ew-color-fg-default); box-shadow: none;
  }
  ${era} :is(.ew-alert,.ew-toast)[data-variant="success"] { background: var(--ew-color-cyan); color: var(--ew-pop-ink); }
  ${era} :is(.ew-alert,.ew-toast)[data-variant="warning"] { background: var(--ew-color-yellow); color: var(--ew-pop-ink); }
  ${era} :is(.ew-alert,.ew-toast)[data-variant="danger"] { background: var(--ew-color-danger-bg); color: var(--ew-color-danger-fg); }
  ${era} :is(.ew-badge,.ew-chip,.ew-segmented,.ew-search,.ew-toolbar,.ew-code,.ew-pagination__page,.ew-pagination__prev,.ew-pagination__next) { border-radius: 0; }
  ${era} .ew-badge:not([data-variant="dot"]) { border: 2px solid var(--ew-color-border-strong); height: auto; min-height: 1.4rem; padding: 2px 6px; }
  ${era} .ew-chip { border: 2px solid var(--ew-color-border-strong); background: var(--ew-color-yellow); color: var(--ew-pop-ink); }
  ${era} .ew-chip[aria-pressed="true"], ${era} .ew-segmented__item[aria-checked="true"] { background: var(--ew-color-magenta); color: var(--ew-pop-ink); box-shadow: none; }
  ${era} .ew-segmented { border: 3px solid var(--ew-color-border-strong); border-radius: 0; background: var(--ew-color-bg-surface); }
  ${era} .ew-search::before { border-radius: 0; }
  ${era} :is(.ew-price) { color: var(--ew-pop-ink); background: var(--ew-color-yellow); padding: 0 6px; font-family: var(--ew-font-body); }
  ${era} :is(.ew-price__was,.ew-price__note) { color: var(--ew-pop-ink); }
  ${era} .ew-badge[data-variant="dot"] { border-radius: 50%; }
  ${era} .ew-stat { border: 2px solid var(--ew-color-border-strong); background: var(--ew-color-bg-surface); }
  ${era}:not([data-density="compact"]) .ew-stat__value { font-family: var(--ew-font-display); font-weight: 400; color: var(--ew-color-fg-default); text-transform: uppercase; }
  ${era}[data-density="compact"] .ew-stat__value { font-family: var(--ew-font-body); color: var(--ew-color-fg-default); text-transform: none; }
  ${era} :is(.ew-product-card,.ew-media-card) { border: 3px solid var(--ew-color-border-strong); background: var(--ew-color-bg-surface); }
  ${era} .ew-product-card { grid-template-rows: auto auto auto auto auto; overflow: visible; height: auto; }
  ${era} .ew-product-card__media { background: var(--ew-color-cyan); }
  ${era} .ew-media-card__title { background: var(--ew-color-bg-surface); color: var(--ew-color-fg-default); border-top: 3px solid var(--ew-color-border-strong); }
  ${era} .ew-avatar { border: 3px solid var(--ew-color-border-strong); background: var(--ew-color-yellow); color: var(--ew-pop-ink); }
  ${era} .ew-avatar[data-variant="circle"] { border-radius: 50%; }
  ${era} :is(.ew-table,table) { border-collapse: collapse; width: 100%; font-family: var(--ew-font-body); }
  ${era} table:not(.ew-calendar__grid) :is(th,td) { padding: 8px; text-align: start; border-bottom: 1px solid var(--ew-color-border-strong); }
  ${era} table:not(.ew-calendar__grid) th { font-family: var(--ew-font-body); font-size: 0.8rem; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; }
  ${era} :is(.ew-meter__bar,progress.ew-progress__bar) { height: 14px; border-radius: 0; border: 2px solid var(--ew-color-border-strong); background: var(--ew-color-screen); color: var(--ew-color-cyanDeep); }
  ${era} .ew-meter__bar::-webkit-meter-bar, ${era} progress.ew-progress__bar::-webkit-progress-bar { border-radius: 0; background: var(--ew-color-screen); }
  ${era} .ew-meter__bar::-webkit-meter-optimum-value, ${era} progress.ew-progress__bar::-webkit-progress-value { background: var(--ew-color-cyanDeep); border-radius: 0; }
  ${era} .ew-nav-rail__item { border-radius: 0; }
  ${era} :is(.ew-nav-rail__item[aria-current="page"],.ew-pagination__page[aria-current="page"],.ew-list-item[aria-current="true"]) {
    background: var(--ew-color-yellow); color: var(--ew-pop-ink); box-shadow: none; font-weight: 700;
  }
  ${era} :is(.ew-pagination__page,.ew-pagination__prev,.ew-pagination__next) { border: 2px solid var(--ew-color-border-strong); min-height: 44px; min-width: 44px; }
  ${era} .ew-code, ${era} .ew-code code { border-radius: 0; font-family: var(--ew-font-mono); }
  ${era} .ew-code { border: 2px solid var(--ew-color-border-strong); background: var(--ew-color-bg-surface); }
  ${era} .ew-empty-state { border: 3px solid var(--ew-color-border-strong); border-radius: 0; background: var(--ew-color-bg-surface); }
  ${era} .ew-skeleton { border-radius: 0; }
  ${era} .ew-typing-indicator i { border-radius: 0; background: var(--ew-color-magenta); }
  ${era} .ew-countdown { font-family: var(--ew-font-display); background: var(--ew-color-yellow); color: var(--ew-pop-ink); padding: 2px 8px; }
  ${era} .ew-tooltip__tip { border-radius: 0; border: 2px solid var(--ew-color-border-strong); background: var(--ew-color-fg-default); color: var(--ew-color-bg-page); }
  ${era} :is(.ew-select__option,.ew-menu__item) { min-height: 44px; border-radius: 0; }
  ${era} :is(.ew-select__option[aria-selected="true"],.ew-select__option:hover,.ew-menu__item:hover,.ew-menu__item:focus-visible) {
    background: var(--ew-color-yellow); color: var(--ew-pop-ink);
  }
  ${era} .ew-ornament-divider { height: 2px; border: 0; background: var(--ew-color-border-strong); }
  ${costume} .ew-ornament-divider[data-variant="ornament"] { height: 28px; background: ${divider} center / auto 28px repeat-x; }
  ${era} .ew-hero {
    position: relative; isolation: isolate; overflow: hidden; min-height: 0;
    padding: clamp(16px, 2vw, 28px); border: 3px solid var(--ew-color-border-strong);
    border-radius: 0; background: var(--ew-color-bg-surface);
  }
  ${era} :is(.ew-hero__backdrop,.ew-hero__stage) { position: absolute; inset: 0; pointer-events: none; }
  ${era} .ew-hero__stage { background: var(--ew-pop-sheet) right center / cover no-repeat; }
  @media (min-width: 721px) {
    ${costume} .ew-hero { min-height: 380px; display: flex; align-items: center; }
    ${costume} .ew-hero__stage { background-size: auto 100%; background-position: right center; }
  }
  ${era} .ew-hero__panel { position: relative; width: fit-content; max-width: min(34rem, 100%); padding: 16px 20px; border: 3px solid var(--ew-color-border-strong); background: var(--ew-color-bg-surface); color: var(--ew-color-fg-default); }
  ${loud} .ew-hero__panel { background: var(--ew-color-yellow); color: var(--ew-pop-ink); box-shadow: var(--ew-pop-plate); }
  ${era} .ew-hero__title { margin: 0; font-size: clamp(2.4rem, 6vw, 5rem); color: inherit; }
  ${era}[data-density="compact"] .ew-hero__title { font-size: clamp(1.7rem, 4vw, 2.6rem); }
  ${era} .ew-hero__subtitle { max-width: 46ch; margin: 8px 0 0; color: inherit; font-family: var(--ew-font-body); text-transform: none; }
  ${era} ${controls}:focus-visible, ${era} :is(.ew-checkbox__control,.ew-radio__control,.ew-switch__control):focus-visible + span {
    outline: 3px solid var(--ew-color-fg-default); outline-offset: 3px;
  }
  @media (max-width: 720px) {
    ${costume} .ew-hero { padding-bottom: 128px; }
    ${costume} .ew-hero__stage { inset: auto 0 0; height: 112px; }
    ${era} .ew-hero__panel { max-width: 100%; }
    ${era} .ew-nav-rail { flex-direction: row; flex-wrap: wrap; }
  }
  @media (prefers-reduced-motion: reduce) {
    ${era} *, ${era} *::before, ${era} *::after { animation: none; transition: none; }
  }
  @media (forced-colors: active) {
    ${era} { --ew-pop-dots: none; --ew-pop-sheet: none; --ew-pop-plate: none; background-image: none; }
    ${era} :is(.ew-button,.ew-icon-button,.ew-card,.ew-dialog,[role="tab"],.ew-checkbox__box,.ew-radio__disc,.ew-switch__track,.ew-switch__thumb) {
      border: 2px solid ButtonText; box-shadow: none; background: ButtonFace; color: ButtonText;
    }
    ${era} :is([role="tab"][aria-selected="true"],.ew-link[aria-current="page"],.ew-nav-rail__item[aria-current="page"]) {
      background: Highlight; color: HighlightText; forced-color-adjust: none;
    }
    ${era} .ew-hero__stage, ${era} .ew-ornament-divider[data-variant="ornament"] { background-image: none; }
  }
`;
}
