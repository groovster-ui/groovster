/** Original Arts & Crafts block prints. Flat, mirrored, and square.
 *  Not a Morris trace, not a whiplash line, not a storybook scene. */

import { muteBandSel, bandSel } from './band.js';

export const CRAFTS_PRIMITIVES = ['lattice', 'frieze', 'device', 'willow', 'willow-frieze', 'willow-device'];

const n = (v) => (Math.round(v * 10) / 10).toFixed(1);

function svg(vb, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`;
}

/** Pointed oval. rot 0 aims the tip up the screen. A closed woodblock, not a stroke. */
function leaf(cx, cy, rot, len, wid, fill) {
  const a = (rot * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const P = (x, y) => `${n(cx + x * c - y * s)} ${n(cy + x * s + y * c)}`;
  const l = len;
  const w = wid;
  const d = `M ${P(0, -l)} C ${P(w, -l * 0.2)} ${P(w * 0.62, l * 0.35)} ${P(0, l)} C ${P(-w * 0.62, l * 0.35)} ${P(-w, -l * 0.2)} ${P(0, -l)} Z`;
  return `<path fill="${fill}" d="${d}"/>`;
}

function berry(cx, cy, r, fill, dot) {
  return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}"/>${dot ? `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.38)}" fill="${dot}"/>` : ''}`;
}

function lattice(ink) {
  const leaves = [
    leaf(22, 22, 315, 12, 5.5, ink.leaf),
    leaf(50, 22, 45, 12, 5.5, ink.leaf),
    leaf(22, 50, 225, 12, 5.5, ink.leaf),
    leaf(50, 50, 135, 12, 5.5, ink.leaf),
  ].join('');
  const corners = [0, 72].flatMap((x) => [0, 72].map((y) => berry(x, y, 5.5, ink.berry, ink.gold))).join('');
  return svg('0 0 72 72', `<rect width="72" height="72" fill="${ink.cloth}"/><rect x="34" width="4" height="72" fill="${ink.gold}"/><rect y="34" width="72" height="4" fill="${ink.gold}"/>${leaves}${berry(36, 36, 6.5, ink.berry, ink.gold)}${corners}`);
}

function frieze(ink) {
  const parts = [
    `<rect y="21" width="160" height="3.5" fill="${ink.gold}"/>`,
    leaf(24, 20, 0, 15, 6.5, ink.leaf),
    leaf(64, 28, 180, 15, 6.5, ink.leaf),
    leaf(104, 20, 0, 15, 6.5, ink.leaf),
    leaf(144, 28, 180, 15, 6.5, ink.leaf),
    berry(44, 14, 4.2, ink.berry, ink.gold),
    berry(84, 33, 4.2, ink.berry, ink.gold),
    berry(124, 14, 4.2, ink.berry, ink.gold),
  ];
  return svg('0 0 160 46', parts.join(''));
}

function device(ink, willow) {
  const count = 8;
  const petals = [];
  for (let i = 0; i < count; i++) {
    petals.push(leaf(60, 60, i * 45, willow ? 48 : 34, willow ? 5.5 : 12, ink.leaf));
  }
  const square = `<rect x="46" y="46" width="28" height="3" fill="${ink.gold}"/><rect x="46" y="71" width="28" height="3" fill="${ink.gold}"/><rect x="46" y="46" width="3" height="28" fill="${ink.gold}"/><rect x="71" y="46" width="3" height="28" fill="${ink.gold}"/>`;
  const ring = willow ? '' : `<circle cx="60" cy="60" r="26" fill="none" stroke="${ink.gold}" stroke-width="2"/>`;
  return svg('0 0 120 120', `${petals.join('')}${ring}${square}${berry(60, 60, 7, ink.berry, ink.gold)}`);
}

function willowCloth(ink) {
  // Continuous opposing boughs meet at the tile boundary like a woven repeat.
  const parts = [`<rect width="96" height="56" fill="${ink.cloth}"/><path d="M0 28Q24 0 48 28T96 28M0 28Q24 56 48 28T96 28" stroke="${ink.gold}" stroke-width="1.5" fill="none"/>`];
  for (let i = 0; i < 4; i++) {
    const x = 12 + i * 24;
    parts.push(leaf(x, 16, i % 2 ? 140 : 220, 12, 3.8, ink.leaf));
    parts.push(leaf(x, 40, i % 2 ? 40 : 320, 12, 3.8, ink.leaf));
  }
  parts.push(berry(0, 28, 3, ink.berry, ink.gold), berry(48, 28, 3, ink.berry, ink.gold), berry(96, 28, 3, ink.berry, ink.gold));
  return svg('0 0 96 56', parts.join(''));
}

function willowFrieze(ink) {
  const parts = [`<rect y="6" width="144" height="3" fill="${ink.gold}"/>`];
  for (let i = 0; i < 6; i++) {
    const x = 12 + i * 24;
    parts.push(leaf(x, 26, i % 2 ? 164 : 196, 16, 4.5, ink.leaf));
  }
  parts.push(berry(36, 8, 3, ink.berry, ink.gold));
  parts.push(berry(108, 8, 3, ink.berry, ink.gold));
  return svg('0 0 144 44', parts.join(''));
}

const CLOTH = {
  light: { cloth: '#1C3344', leaf: '#7FA36A', berry: '#8C3A42', gold: '#C6A15A' },
  dark: { cloth: '#101816', leaf: '#C5D7C0', berry: '#E7B8B8', gold: '#E6D0A0' },
};
const PAGE = {
  light: { leaf: '#3E5C46', berry: '#7C3140', gold: '#8A6A22' },
  dark: { leaf: '#D5E4CF', berry: '#E7B8B8', gold: '#E6D0A0' },
};
const WILLOW_CLOTH = {
  light: { cloth: '#243028', leaf: '#D7B56A', berry: '#A85A45', gold: '#E6D0A0' },
  dark: { cloth: '#121814', leaf: '#E6D0A0', berry: '#E7B8B8', gold: '#C5D7C0' },
};

export function craftsArtwork() {
  return {
    lattice: { light: lattice(CLOTH.light), dark: lattice(CLOTH.dark) },
    frieze: { light: frieze(PAGE.light), dark: frieze(PAGE.dark) },
    device: { light: device(PAGE.light, false), dark: device(PAGE.dark, false) },
    willow: { light: willowCloth(WILLOW_CLOTH.light), dark: willowCloth(WILLOW_CLOTH.dark) },
    'willow-frieze': { light: willowFrieze(PAGE.light), dark: willowFrieze(PAGE.dark) },
    'willow-device': { light: device(PAGE.light, true), dark: device(PAGE.dark, true) },
  };
}

const url = (markup) => `url("data:image/svg+xml,${encodeURIComponent(markup)}")`;

const ERA = '[data-era="arts-and-crafts"]';
const SQUARE = [
  'ew-alert', 'ew-avatar', 'ew-badge', 'ew-breadcrumb', 'ew-button', 'ew-card', 'ew-checkbox',
  'ew-chip', 'ew-code', 'ew-countdown', 'ew-density', 'ew-dialog', 'ew-empty-state', 'ew-filter-group',
  'ew-icon-button', 'ew-link', 'ew-list', 'ew-media-card', 'ew-menu', 'ew-meter', 'ew-nav-rail',
  'ew-ornament-divider', 'ew-pagination', 'ew-popover', 'ew-price', 'ew-product-card', 'ew-radio',
  'ew-rating', 'ew-search', 'ew-segmented', 'ew-select', 'ew-sheet', 'ew-shelf', 'ew-skeleton',
  'ew-slider', 'ew-split', 'ew-stat', 'ew-switch', 'ew-table', 'ew-tabs', 'ew-text-field',
  'ew-textarea', 'ew-toast', 'ew-toolbar', 'ew-tooltip', 'ew-typing-indicator',
].map((name) => `.${name}`).join(',');

export function craftsDecoratorCss() {
  const art = craftsArtwork();
  const light = {
    cloth: url(art.lattice.light),
    frieze: url(art.frieze.light),
    device: url(art.device.light),
    ground: '#1C3344',
  };
  const dark = {
    cloth: url(art.lattice.dark),
    frieze: url(art.frieze.dark),
    device: url(art.device.dark),
    ground: '#101816',
  };
  const willowL = {
    cloth: url(art.willow.light),
    frieze: url(art['willow-frieze'].light),
    device: url(art['willow-device'].light),
    ground: '#243028',
  };
  const willowD = {
    cloth: url(art.willow.dark),
    frieze: url(art['willow-frieze'].dark),
    device: url(art['willow-device'].dark),
    ground: '#121814',
  };
  const paint = (sel, set) => `${sel}{--ew-ac-cloth:${set.cloth};--ew-ac-frieze:${set.frieze};--ew-ac-device:${set.device};--ew-ac-ground:${set.ground};}`;
  const quietHero = muteBandSel('arts-and-crafts', ' .ew-hero');
  const quietPanel = muteBandSel('arts-and-crafts', ' .ew-hero__panel');
  const quietDevice = muteBandSel('arts-and-crafts', ' .ew-hero__title::before');
  const quietRule = muteBandSel('arts-and-crafts', ' .ew-ornament-divider[data-variant="ornament"]');
  const quietMark = muteBandSel('arts-and-crafts', ' :is(.ew-card__title,.ew-card__header :is(h2,h3),.ew-section-heading,.ew-dialog__header :is(h2,h3))::before');
  const whisper = (rest) => bandSel('arts-and-crafts', 'whisper', rest);
  const book = `${ERA}[data-dialect="book"]`;
  const willow = `${ERA}[data-dialect="willow"]`;
  const compact = (rest) => `${ERA}[data-density="compact"]${rest}, [data-density="compact"] ${ERA}${rest}`;

  return `
${paint(ERA, light)}
${paint(`${ERA}[data-mode="dark"], [data-mode="dark"] ${ERA}`, dark)}
${paint(willow, willowL)}
${paint(`${willow}[data-mode="dark"], [data-mode="dark"] ${willow}`, willowD)}
${willow}{--ew-ac-cloth-size:96px 56px;--ew-color-action-bg:#1E3A4C;--ew-color-action-fg:#FBF6EC;--ew-color-track-on:#1E3A4C;--ew-color-action-hover:color-mix(in oklch,#1E3A4C 88%, var(--ew-color-bg-page));}
${willow}[data-mode="dark"], [data-mode="dark"] ${willow}{--ew-color-action-bg:#E6D0A0;--ew-color-action-fg:#1A2420;--ew-color-track-on:#E6D0A0;--ew-color-action-hover:color-mix(in oklch,#E6D0A0 88%, var(--ew-color-bg-page));}
${book}{--ew-ac-cloth:none;--ew-ac-frieze:none;--ew-ac-ground:var(--ew-color-bg-page);--ew-color-action-bg:#3E5C46;--ew-color-action-fg:#FBF6EC;--ew-color-track-on:#3E5C46;--ew-color-action-hover:color-mix(in oklch,#3E5C46 88%, var(--ew-color-bg-page));}
${book}[data-mode="dark"], [data-mode="dark"] ${book}{--ew-color-action-bg:#C5D7C0;--ew-color-action-fg:#1A2422;--ew-color-track-on:#C5D7C0;--ew-color-action-hover:color-mix(in oklch,#C5D7C0 88%, var(--ew-color-bg-page));}
${ERA}{--ew-structure-switch-track-radius:0px;--ew-structure-switch-thumb-radius:0px;--ew-structure-slider-track-radius:0px;--ew-structure-tooltip-radius:0px;}
${ERA} :is(${SQUARE}){border-radius:0;}
${ERA} .ew-hero{display:block;min-height:0;padding:28px;background-color:var(--ew-ac-ground);background-image:var(--ew-ac-cloth);background-size:var(--ew-ac-cloth-size,72px 72px);border:0;text-align:center;}
${ERA} :is(.ew-hero__stage,.ew-hero__backdrop){display:none;}
${ERA} .ew-hero__panel{max-width:48rem;margin-inline:auto;background-color:var(--ew-color-bg-surface);background-image:var(--ew-ac-frieze),var(--ew-ac-frieze);background-repeat:repeat-x,repeat-x;background-position:center top 8px,center bottom 8px;background-size:auto 40px,auto 40px;background-clip:padding-box;border:3px double var(--ew-color-border-strong);padding:64px clamp(18px,4vw,56px) 60px;text-align:center;box-shadow:none;}
${ERA} .ew-hero__content{max-width:none;margin-inline:auto;text-align:center;}
${ERA} :is(.ew-hero__eyebrow,.ew-script){font-family:var(--ew-font-body);font-size:.75rem;font-weight:700;letter-spacing:.2em;text-transform:uppercase;margin:0 0 .8rem;}
${ERA} .ew-hero__title{font-family:var(--ew-font-display);font-weight:600;font-size:clamp(2.6rem,6.2vw,5rem);line-height:.94;letter-spacing:-.025em;max-width:14ch;margin:.1em auto .45em;}
${ERA} .ew-hero__title::before{content:"";display:block;width:76px;height:76px;margin:0 auto .7rem;background:var(--ew-ac-device) center / contain no-repeat;}
${book} .ew-hero__title::before{width:44px;height:44px;}
${ERA} .ew-hero__subtitle{max-width:36ch;margin-inline:auto;font-family:var(--ew-font-display);font-size:1.15rem;line-height:1.45;}
${ERA} :is(.ew-card,.ew-dialog,.ew-sheet,.ew-media-card,.ew-product-card,.ew-stat,.ew-empty-state,.ew-alert,.ew-code,.ew-popover__panel,.ew-menu__panel,.ew-toast,.ew-split,.ew-shelf,.ew-toolbar){border-radius:0;box-shadow:none;}
${ERA} .ew-product-card.is-selected{box-shadow:inset 0 0 0 2px var(--ew-color-action-bg);}
${ERA} :is(.ew-button,.ew-icon-button,.ew-text-field__control,.ew-textarea__control,.ew-select__control,.ew-select__trigger,.ew-badge,.ew-chip,.ew-segmented,.ew-search,.ew-pagination__page,.ew-tooltip__tip){border-radius:0;}
${ERA}:not([data-density="compact"]) :is(.ew-button,.ew-card__title,.ew-section-heading,.ew-stat__value,.ew-price,.ew-dialog__header :is(h2,h3)){font-family:var(--ew-font-display);}
${ERA} :is(.ew-card__header,.ew-dialog__header){border-block-end:3px double var(--ew-color-border-strong);}
${ERA} :is(.ew-card__title,.ew-card__header :is(h2,h3),.ew-section-heading,.ew-dialog__header :is(h2,h3))::before{content:"";display:inline-block;width:8px;height:8px;margin-inline-end:.55rem;background:var(--ew-color-action-bg);vertical-align:.12em;}
${ERA} .ew-table th{border-block-end:3px double var(--ew-color-border-strong);font-family:var(--ew-font-display);letter-spacing:.05em;font-weight:600;}
${ERA} .ew-table td{border-block-end:1px solid var(--ew-color-border-subtle);}
${ERA} :is(.ew-text-field__control,.ew-textarea__control,.ew-select__control,.ew-search__control){border-width:2px;border-color:var(--ew-color-border-strong);background:var(--ew-color-bg-surface);}
${ERA} :is(.ew-text-field__label,.ew-textarea__label,.ew-select__label,.ew-slider__label,.ew-checkbox__label,.ew-radio__label){font-family:var(--ew-font-display);letter-spacing:.01em;}
${ERA} .ew-tabs [role="tablist"], ${ERA} ew-tabs [role="tablist"]{border-bottom:0;gap:0;}
${ERA} .ew-tabs [role="tab"], ${ERA} ew-tabs [role="tab"]{border:2px solid var(--ew-color-border-strong);border-radius:0;background:transparent;margin-inline-end:-2px;}
${ERA} .ew-tabs [role="tab"][aria-selected="true"], ${ERA} ew-tabs [role="tab"][aria-selected="true"]{background:var(--ew-color-action-bg);color:var(--ew-color-action-fg);border-color:var(--ew-color-action-bg);}
${ERA} .ew-switch__track, ${ERA} .ew-switch__thumb{border-radius:0;}
${ERA} .ew-checkbox__box{border-radius:0;border-width:2px;}
${ERA} .ew-avatar, ${ERA} .ew-skeleton, ${ERA} .ew-meter__bar, ${ERA} .ew-typing-indicator i{border-radius:0;}
${ERA} :is(.ew-chip,.ew-badge){border:1px solid var(--ew-color-border-strong);background:transparent;color:var(--ew-color-fg-default);}
${ERA} .ew-chip[aria-pressed="true"], ${ERA} .ew-segmented__item[aria-checked="true"]{background:var(--ew-color-action-bg);color:var(--ew-color-action-fg);}
${ERA} .ew-nav-rail__item[aria-current="page"]{background:transparent;box-shadow:inset 4px 0 0 var(--ew-color-action-bg);}
${ERA} .ew-pagination__page[aria-current="page"]{background:var(--ew-color-action-bg);color:var(--ew-color-action-fg);box-shadow:none;}
${ERA} :is(.ew-stat__value,.ew-price,.ew-countdown){color:var(--ew-color-action-bg);font-variant-numeric:tabular-nums;}
${ERA} .ew-link{text-underline-offset:.18em;text-decoration-thickness:1px;}
${ERA} :is(.ew-alert,.ew-toast){border-inline-start:8px solid var(--ew-color-action-bg);}
${ERA} .ew-ornament-divider[data-variant="ornament"]{height:36px;border:0;background:var(--ew-ac-frieze) center / auto 36px repeat-x;}
${ERA} :is(.ew-breadcrumb,.ew-list,.ew-list-item,.ew-filter-group,.ew-rating,.ew-shelf,.ew-split,.ew-sheet,.ew-toolbar,.ew-code,.ew-density,.ew-empty-state,.ew-menu__item,.ew-popover__panel){border-radius:0;}
${ERA} :is(.ew-accordion,.ew-agenda,.ew-calendar,.ew-chart,.ew-combobox,.ew-date-picker,.ew-date-range,.ew-file-drop,.ew-number-field,.ew-progress,.ew-stepper,.ew-time-picker,.ew-timeline,.ew-tree,.ew-week){border-radius:0;box-shadow:none;}
${quietHero}{background-image:none;background-color:var(--ew-color-bg-page);padding:clamp(24px,5vw,48px);}
${quietPanel}{background-image:none;border:3px double var(--ew-color-border-strong);padding:clamp(20px,4vw,40px);}
${quietDevice}{display:none;}
${quietRule}{height:1px;background:var(--ew-color-border-subtle);}
${quietMark}{content:none;}
${whisper(' :is(.ew-hero,.ew-hero__panel,.ew-hero__content,.ew-hero__title,.ew-hero__subtitle)')}{text-align:start;}
${whisper(' .ew-hero__panel')}{max-width:none;margin-inline:0;border-width:0;padding:0;}
${whisper(' :is(.ew-hero__title,.ew-hero__subtitle)')}{margin-inline:0;}
${whisper(' :is(.ew-card__header,.ew-dialog__header,.ew-table th)')}{border-block-end-width:1px;border-block-end-style:solid;}
${whisper(' :is(.ew-alert,.ew-toast)')}{border-inline-start-width:3px;}
${book} .ew-hero{background-image:none;background-color:var(--ew-color-bg-page);}
${book} .ew-hero__panel{background-image:none;padding:clamp(28px,4vw,48px);max-width:40rem;}
 ${book} .ew-hero__title{font-weight:500;letter-spacing:-.035em;}
 ${book} .ew-hero__subtitle{max-width:42ch;}
 ${whisper(' .ew-hero__panel')}{padding:0;}
${book} .ew-ornament-divider[data-variant="ornament"]{height:18px;background:var(--ew-ac-device) center / 18px 18px no-repeat, linear-gradient(var(--ew-color-border-strong),var(--ew-color-border-strong)) center / 100% 1px no-repeat;}
${whisper(' .ew-ornament-divider[data-variant="ornament"]')}{height:1px;background:var(--ew-color-border-subtle);}
${compact(' .ew-hero')}{padding:10px;}
${compact(' .ew-hero__panel')}{padding:42px 14px 38px;background-size:auto 28px,auto 28px;}
${compact(' .ew-hero__title')}{font-size:clamp(1.8rem,7vw,2.7rem);}
${compact(' .ew-hero__title::before')}{width:44px;height:44px;}
${compact(' :is(.ew-button,.ew-text-field__label,.ew-card__title)')}{font-family:var(--ew-font-body);}
${compact(' :is(.ew-card__title,.ew-card__header :is(h2,h3),.ew-section-heading)::before')}{content:none;}
@media (max-width:800px){
  ${ERA} .ew-hero{padding:12px;}
  ${ERA} .ew-hero__panel{padding:50px 14px 46px;background-size:auto 32px,auto 32px;}
  ${ERA} .ew-hero__title{font-size:clamp(2.1rem,11vw,3.4rem);}
  ${ERA} .ew-hero__title::before{width:56px;height:56px;}
}
@media (forced-colors:active){
  ${ERA} .ew-hero, ${ERA} .ew-hero__panel, ${ERA} .ew-ornament-divider[data-variant="ornament"]{background-image:none;}
  ${ERA} .ew-hero__title::before, ${ERA} :is(.ew-card__title,.ew-section-heading)::before{display:none;}
}
`.trim();
}
