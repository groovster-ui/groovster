/** Scheduling component CSS. Era character comes from existing tokens and a few structural hooks. */

function surface(cls) {
  return `  .${cls} {
    min-width: 0;
    max-width: 100%;
    color: var(--ew-color-fg-default, inherit);
    background: var(--ew-color-bg-surface, transparent);
    border: 1px solid var(--ew-color-border-subtle, currentColor);
    border-radius: var(--ew-structure-surface-radius, 12px);
    font-family: var(--ew-font-body, system-ui, sans-serif);
  }`;
}

function field(cls, control) {
  const focus = control.split(',').map((part) => `${part.trim()}:focus-visible`).join(', ');
  return `  .${cls} { display: grid; gap: 6px; min-width: 0; max-width: 100%; font-family: var(--ew-font-body, system-ui, sans-serif); }
  .${cls}__label, .${cls}__legend { color: var(--ew-color-fg-default, inherit); font-size: 14px; font-weight: 600; }
  ${control} {
    width: 100%;
    min-height: 44px;
    box-sizing: border-box;
    padding: 8px 12px;
    border: var(--ew-structure-field-border-width, 1px) solid var(--ew-color-field-border, currentColor);
    border-radius: var(--ew-structure-field-radius, var(--ew-structure-control-radius, 8px));
    background: var(--ew-color-field-bg, transparent);
    color: var(--ew-color-fg-default, inherit);
    font: inherit; font-variant-numeric: tabular-nums;
  }
  ${focus} { outline: 2px solid var(--ew-color-field-focus, Highlight); outline-offset: 2px; }`;
}

export function scheduleBody(id, cls) {
  const body = {
    calendar: calendarCss,
    'date-picker': datePickerCss,
    'date-range': dateRangeCss,
    'time-picker': timePickerCss,
    'week-schedule': weekCss,
    agenda: agendaCss,
  }[id];
  return body ? body(cls) : '';
}

function calendarCss(cls) {
  return `${surface(cls)}
  .${cls} { display: grid; gap: 8px; padding: 12px; container-type: inline-size; font-variant-numeric: tabular-nums; }
  .${cls}__header { display: grid; grid-template-columns: auto minmax(0,1fr) auto; align-items: center; gap: 4px; }
  .${cls}__period { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,6rem),1fr)); gap: 4px; min-width: 0; }
  .${cls}__nav, .${cls}__month, .${cls}__year {
    min-height: 44px;
    border: 1px solid var(--ew-color-border-strong, currentColor);
    border-radius: var(--ew-structure-control-radius, 8px);
    background: var(--ew-color-bg-surface, transparent);
    color: inherit;
    font: inherit;
  }
  .${cls}__nav { min-width: 44px; cursor: pointer; }
  .${cls}__month, .${cls}__year { padding: 0 4px; width: 100%; min-width: 0; font-size: .875rem; }
  .${cls}__grid { width: 100%; border-collapse: collapse; table-layout: fixed; }
  .${cls}__grid th { font-size: clamp(.625rem,3.5cqi,.75rem); font-weight: 700; text-align: center; padding: 4px 0; }
  .${cls}__grid td { padding: 0; }
  @container (max-width: 240px) { .${cls}__nav { min-width: 32px; } .${cls}__day { font-size: .875rem; } }
  .${cls}__day {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    width: 100%;
    min-height: 44px;
    min-width: 0;
    padding: 2px;
    border: 0;
    border-radius: var(--ew-structure-control-radius, 8px);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .${cls}__day:focus-visible, .${cls}__nav:focus-visible, .${cls}__month:focus-visible, .${cls}__year:focus-visible {
    outline: 2px solid var(--ew-color-field-focus, Highlight);
    outline-offset: 2px;
  }
  .${cls}__day[data-outside="true"] { color: var(--ew-color-fg-muted, inherit); }
  .${cls}__day[aria-disabled="true"] { text-decoration: line-through; cursor: not-allowed; }
  .${cls}__day[data-unavailable="true"] { background: color-mix(in oklch, var(--ew-color-fg-muted, currentColor) 16%, transparent); }
  .${cls}__day[data-in-range="true"] { background: color-mix(in oklch, var(--ew-color-action-bg) 24%, transparent); }
  .${cls}__day[aria-pressed="true"], .${cls}__day[aria-selected="true"] {
    background: var(--ew-color-action-bg);
    color: var(--ew-color-action-fg);
  }
  .${cls}__day.is-today { box-shadow: inset 0 0 0 2px var(--ew-color-action-bg); }
  .${cls}__day.is-today[aria-pressed="true"], .${cls}__day.is-today[aria-selected="true"] { box-shadow: inset 0 0 0 2px var(--ew-color-action-fg); }
  .${cls}__mark { font-size: 0.7rem; font-weight: 700; line-height: 1; }
  .${cls}__sr {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  .${cls}[data-size="sm"] .${cls}__day, [data-density="compact"] .${cls}__day { min-height: 32px; font-size: 0.875rem; }
  @media (pointer: coarse) { .${cls}__day { min-height: 44px; } }
  [data-era="deco"] .${cls}, [data-era="bauhaus"] .${cls}, [data-era="swiss"] .${cls} { border-radius: 0; }
  [data-era="groovy"] .${cls} { border-radius: 28px 10px 28px 10px; }
  [data-era="art-nouveau"] .${cls} { border-radius: 36px 36px 12px 12px; }
  [data-era="mcm-atomic"] .${cls} { border-radius: 18px 6px 18px 6px; }
  [data-era="memphis"] .${cls} { border-radius: 0; box-shadow: 4px 4px 0 var(--ew-color-action-bg); }
  [data-era="neon"] .${cls} { box-shadow: 0 0 0 1px var(--ew-color-action-bg); }
  [data-fidelity-band="whisper"] .${cls} { border-radius: var(--ew-structure-surface-radius, 8px); box-shadow: none; }
  @media (forced-colors: active) {
    .${cls}__day[aria-pressed="true"], .${cls}__day[aria-selected="true"], .${cls}__day.is-today { outline: 2px solid Highlight; }
  }`;
}

function datePickerCss(cls) {
  return `${field(cls, `.${cls}__native`)}
  .${cls}__open {
    justify-self: start;
    min-height: 44px;
    padding: 8px 12px;
    border: 1px solid var(--ew-color-border-strong, currentColor);
    border-radius: var(--ew-structure-control-radius, 8px);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .${cls}__open:focus-visible { outline: 2px solid var(--ew-color-field-focus, Highlight); outline-offset: 2px; }
  .${cls}__panel {
    padding: 8px;
    color: var(--ew-color-fg-default, inherit);
    background: var(--ew-color-bg-elevated, var(--ew-color-bg-surface, Canvas));
    border: 1px solid var(--ew-color-border-strong, currentColor);
    border-radius: var(--ew-structure-surface-radius, 12px);
  }
  .${cls}__panel .ew-calendar { border: 0; box-shadow: none; }`;
}

function dateRangeCss(cls) {
  return `${field(cls, `.${cls}__start, .${cls}__end`)}
  .${cls} { gap: 10px; }
  .${cls}__fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr)); gap: 8px; min-width: 0; }
  .${cls} .ew-calendar { margin-top: 4px; }`;
}

function timePickerCss(cls) {
  return `${field(cls, `.${cls}__control`)}
  .${cls}__slots { display: flex; flex-wrap: wrap; gap: 6px; min-width: 0; }
  .${cls}__slot {
    min-height: 44px;
    padding: 8px 12px;
    border: 1px solid var(--ew-color-border-strong, currentColor);
    border-radius: var(--ew-structure-control-radius, 8px);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .${cls}__slot:focus-visible { outline: 2px solid var(--ew-color-field-focus, Highlight); outline-offset: 2px; }
  .${cls}__slot[aria-selected="true"] { background: var(--ew-color-action-bg); color: var(--ew-color-action-fg); }
  .${cls}[data-size="sm"] .${cls}__slot, [data-density="compact"] .${cls}__slot { min-height: 32px; }
  @media (pointer: coarse) { .${cls}__slot { min-height: 44px; } }
  [data-era="groovy"] .${cls}__slot { border-radius: 999px; }
  [data-era="deco"] .${cls}__slot, [data-era="bauhaus"] .${cls}__slot, [data-era="swiss"] .${cls}__slot, [data-era="memphis"] .${cls}__slot { border-radius: 0; }
  [data-fidelity-band="whisper"] .${cls}__slot { border-radius: var(--ew-structure-control-radius, 8px); }`;
}

function weekCss(cls) {
  return `${surface(cls)}
  .${cls} { display: grid; gap: 8px; padding: 12px; }
  .${cls}__view, .${cls}__header, .${cls}__scroller { min-width: 0; max-width: 100%; }
  .${cls}__header { display: grid; grid-template-columns: auto minmax(0,1fr) auto; align-items: center; gap: 4px; }
  .${cls}__title { min-width: 0; margin: 0; font-size: .9rem; font-family: var(--ew-font-body, system-ui, sans-serif); text-align: center; overflow-wrap: normal; text-wrap: balance; font-variant-numeric: tabular-nums; }
  .${cls}__nav {
    min-width: 36px;
    min-height: 44px;
    border: 1px solid var(--ew-color-border-strong, currentColor);
    border-radius: var(--ew-structure-control-radius, 8px);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .${cls}__scroller { overflow-x: auto; max-width: 100%; scroll-snap-type: x proximity; }
  .${cls}__grid { min-width: 0; }
  .${cls}__row { display: grid; grid-template-columns: repeat(7, minmax(4.75rem, 1fr)); gap: 4px; min-width: 34rem; }
  .${cls}__day {
    display: grid;
    align-content: start;
    gap: 4px;
    min-width: 0;
    min-height: 5.5rem;
    scroll-snap-align: start;
    padding: 6px;
    border-radius: var(--ew-structure-control-radius, 8px);
    background: color-mix(in oklch, var(--ew-color-fg-default) 4%, transparent);
  }
  .${cls}__day[aria-selected="true"] { box-shadow: inset 0 0 0 2px var(--ew-color-action-bg); }
  .${cls}__day[aria-current="date"] .${cls}__date { font-weight: 700; }
  .${cls}__date { font-size: 0.8rem; }
  .${cls}__empty { margin: 0; color: var(--ew-color-fg-muted, inherit); font-size: 0.8rem; }
  .${cls}__event {
    min-height: 44px;
    padding: 6px;
    border: 0;
    border-radius: var(--ew-structure-control-radius, 6px);
    background: var(--ew-color-action-bg);
    color: var(--ew-color-action-fg);
    font: inherit;
    font-size: 0.8rem;
    text-align: start;
    cursor: pointer;
  }
  .${cls}__day:focus-visible, .${cls}__nav:focus-visible, .${cls}__event:focus-visible {
    outline: 2px solid var(--ew-color-field-focus, Highlight);
    outline-offset: 2px;
  }
  .${cls}[data-size="sm"] .${cls}__day, [data-density="compact"] .${cls}__day { min-height: 4.25rem; padding: 4px; }
  [data-era="deco"] .${cls}, [data-era="bauhaus"] .${cls}, [data-era="swiss"] .${cls}, [data-era="memphis"] .${cls} { border-radius: 0; }
  [data-era="groovy"] .${cls} { border-radius: 24px 8px; }
  [data-era="neon"] .${cls} { box-shadow: 0 0 0 1px var(--ew-color-action-bg); }
  [data-era="art-nouveau"] .${cls} { border-radius: 28px 28px 10px 10px; }
  [data-fidelity-band="whisper"] .${cls} { border-radius: var(--ew-structure-surface-radius, 8px); box-shadow: none; }`;
}

function agendaCss(cls) {
  return `${surface(cls)}
  .${cls} { display: grid; gap: 8px; padding: 12px; }
  .${cls}__title { margin: 0; font-size: 1.05rem; font-family: var(--ew-font-body, system-ui, sans-serif); }
  .${cls}__list { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  .${cls}__item {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 44px;
    padding: 8px 10px;
    border: 1px solid var(--ew-color-border-subtle, currentColor);
    border-inline-start: 3px solid var(--ew-color-action-bg);
    border-radius: var(--ew-structure-control-radius, 8px);
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .${cls}__item time { font-variant-numeric: tabular-nums; font-weight: 700; font-size: .85em; white-space: nowrap; }
  .${cls}__item:hover { background: color-mix(in oklch, var(--ew-color-action-bg) 8%, var(--ew-color-bg-surface)); }
  .${cls}__item:focus-visible { outline: 2px solid var(--ew-color-field-focus, Highlight); outline-offset: 2px; }
  .${cls}__empty {
    padding: 16px;
    border: 1px dashed var(--ew-color-border-subtle, currentColor);
    border-radius: var(--ew-structure-surface-radius, 12px);
  }
  .${cls}__empty-title { margin: 0 0 4px; font-weight: 700; }
  .${cls}__empty p { margin: 0; }
  .${cls}.is-empty .${cls}__list { display: none; }
  .${cls}[data-size="sm"] .${cls}__item, [data-density="compact"] .${cls}__item { min-height: 32px; }
  @media (pointer: coarse) { .${cls}__item { min-height: 44px; } }
  [data-era="deco"] .${cls}, [data-era="bauhaus"] .${cls}, [data-era="swiss"] .${cls}, [data-era="memphis"] .${cls} { border-radius: 0; }
  [data-era="groovy"] .${cls}, [data-era="groovy"] .${cls}__item { border-radius: 18px; }
  [data-era="neon"] .${cls} { box-shadow: 0 0 0 1px var(--ew-color-action-bg); }
  [data-era="art-nouveau"] .${cls} { border-radius: 24px 24px 8px 8px; }
  [data-fidelity-band="whisper"] .${cls}, [data-fidelity-band="whisper"] .${cls}__item { border-radius: var(--ew-structure-surface-radius, 8px); box-shadow: none; }`;
}
