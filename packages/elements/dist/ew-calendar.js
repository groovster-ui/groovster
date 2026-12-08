/* ew-calendar.js — Era Widgets light-DOM WC. Generated/copied by scripts/bundle-elements.mjs. Must import nothing. */
/* global addDays, addMonths, compareDates, daysInMonth, formatDate, formatISODate, formatTime, monthGrid, parseISODate, startOfWeek, weekDates, weekStartFromLocale */
/**
 * Scheduling family: ew-calendar, ew-date-picker, ew-date-range, ew-time-picker, ew-week, ew-agenda.
 * Date math is inlined from dates.mjs at build time. No imports. Zag.js is not used.
 * Native date and time inputs stay the form value. The grid exists because a native
 * input cannot show events, ranges, unavailable days, or a week schedule.
 */
(() => {
  /**
 * Date-only arithmetic. ISO dates stay civil dates: no local timezone conversion.
 * A date-only string is never parsed with `new Date(iso)`, which is UTC midnight
 * and shifts the calendar day in timezones behind UTC.
 */

const MONTH_LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function isLeapYear(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function daysInMonth(year, month) {
  if (month === 2 && isLeapYear(year)) return 29;
  return MONTH_LENGTHS[month - 1];
}

function parseISODate(value) {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

function formatISODate(date) {
  const year = String(date.year).padStart(4, '0');
  const month = String(date.month).padStart(2, '0');
  const day = String(date.day).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function toUTCDate(date) {
  return new Date(Date.UTC(date.year, date.month - 1, date.day));
}

function compareDates(a, b) {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

function addDays(date, amount) {
  const utc = new Date(Date.UTC(date.year, date.month - 1, date.day + amount));
  return { year: utc.getUTCFullYear(), month: utc.getUTCMonth() + 1, day: utc.getUTCDate() };
}

function addMonths(date, amount) {
  const index = date.year * 12 + (date.month - 1) + amount;
  const year = Math.floor(index / 12);
  const month = index - year * 12 + 1;
  return { year, month, day: Math.min(date.day, daysInMonth(year, month)) };
}

function weekday(date) {
  return toUTCDate(date).getUTCDay();
}

function startOfWeek(date, weekStartsOn) {
  const delta = (weekday(date) - weekStartsOn + 7) % 7;
  return addDays(date, -delta);
}

function monthGrid(year, month, weekStartsOn) {
  const start = startOfWeek({ year, month, day: 1 }, weekStartsOn);
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

function weekDates(anchor, weekStartsOn) {
  const start = startOfWeek(anchor, weekStartsOn);
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

/** Intl firstDay is 1–7 (Monday–Sunday). Returns 0–6, Sunday = 0. */
function weekStartFromLocale(locale) {
  try {
    const loc = new Intl.Locale(locale || 'en');
    const info = typeof loc.getWeekInfo === 'function' ? loc.getWeekInfo() : loc.weekInfo;
    if (info && Number.isInteger(info.firstDay)) return info.firstDay % 7;
  } catch {
    /* Unknown locale tags fall back to Sunday. */
  }
  return 0;
}

function formatDate(date, locale, options) {
  return new Intl.DateTimeFormat(locale || undefined, {
    timeZone: 'UTC',
    ...options,
  }).format(toUTCDate(date));
}

function parseTime(value) {
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value || '');
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

function formatTime(value, locale) {
  const time = parseTime(value);
  if (!time) return value || '';
  return new Intl.DateTimeFormat(locale || undefined, {
    timeZone: 'UTC',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(Date.UTC(1970, 0, 1, time.hour, time.minute)));
}

  let uid = 0;
  const nextId = (prefix) => `${prefix}-${++uid}`;

  function localeOf(el) {
    return el.getAttribute('locale') || document.documentElement.lang || undefined;
  }

  function weekStartOf(el) {
    const raw = el.getAttribute('week-start');
    if (raw != null && raw !== '' && raw !== 'locale') {
      const value = Number(raw);
      if (value >= 0 && value <= 6) return value;
    }
    return weekStartFromLocale(localeOf(el));
  }

  function listedDates(value) {
    return String(value || '')
      .split(/[\s,]+/)
      .map(parseISODate)
      .filter(Boolean);
  }

  function sameDate(a, b) {
    return Boolean(a && b && compareDates(a, b) === 0);
  }

  function isoMonth(date) {
    return `${String(date.year).padStart(4, '0')}-${String(date.month).padStart(2, '0')}`;
  }

  function todayDate() {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  }

  function weekdayLabel(index, locale, width) {
    return formatDate({ year: 2023, month: 1, day: 1 + index }, locale, { weekday: width });
  }

  function eventsByDate(list) {
    const map = new Map();
    if (!list) return map;
    for (const item of list.querySelectorAll('[data-date]')) {
      const iso = item.getAttribute('data-date');
      if (!parseISODate(iso)) continue;
      const bucket = map.get(iso) || [];
      bucket.push(item);
      map.set(iso, bucket);
    }
    return map;
  }

  function ensureSources(host, className) {
    let list = host.querySelector(`:scope > .${className}`);
    if (!list) {
      list = document.createElement('ul');
      list.className = className;
      const existing = [...host.querySelectorAll('[data-date]')];
      host.append(list);
      for (const item of existing) {
        if (!list.contains(item)) list.append(item);
      }
    }
    list.hidden = true;
    return list;
  }

  function afterParse(run) {
  if (document.readyState !== 'loading') run();
  else document.addEventListener('DOMContentLoaded', run, { once: true });
}

function viewOf(host, className) {
    let view = host.querySelector(`:scope > .${className}`);
    if (!view) {
      view = document.createElement('div');
      view.className = className;
      host.prepend(view);
    }
    return view;
  }

  class EwCalendar extends HTMLElement {
    #rendering = false;
    #pendingFocus = '';
    #booted = false;
    #sources = null;
    #mo = null;

    static get observedAttributes() {
      return ['value', 'start', 'end', 'month', 'locale', 'week-start', 'min', 'max', 'disabled-dates', 'unavailable-dates', 'data-selection'];
    }

    connectedCallback() {
      this.classList.add('ew-calendar');
      afterParse(() => this.#boot());
    }

    #boot() {
      if (!this.isConnected || this.#booted) return;
      this.#booted = true;
      this.#sources = ensureSources(this, 'ew-calendar__sources');
      this.#render();
      this.#observe();
      this.addEventListener('click', this.#onClick);
      this.addEventListener('change', this.#onSelect);
      this.addEventListener('keydown', this.#onKey);
    }

    disconnectedCallback() {
      this.#booted = false;
      this.#mo?.disconnect();
      this.removeEventListener('click', this.#onClick);
      this.removeEventListener('change', this.#onSelect);
      this.removeEventListener('keydown', this.#onKey);
    }

    attributeChangedCallback() {
      if (this.#rendering || !this.isConnected) return;
      this.#render();
    }

    #observe() {
      this.#mo?.disconnect();
      this.#mo = new MutationObserver(() => {
        if (!this.#rendering) this.#render();
      });
      this.#mo.observe(this.#sources, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-date'] });
    }

    #visible() {
      const fromAttr = parseISODate(`${this.getAttribute('month') || ''}-01`);
      if (fromAttr) return fromAttr;
      return parseISODate(this.getAttribute('value') || '') || parseISODate(this.getAttribute('start') || '') || todayDate();
    }

    #focusDate(grid) {
      const pending = parseISODate(this.#pendingFocus);
      if (pending && grid.some((day) => sameDate(day, pending))) return pending;
      const selected = parseISODate(this.getAttribute('value') || '') || parseISODate(this.getAttribute('start') || '');
      if (selected && grid.some((day) => sameDate(day, selected))) return selected;
      const today = todayDate();
      if (grid.some((day) => sameDate(day, today))) return today;
      return grid.find((day) => day.month === this.#visible().month && day.day === 1) || grid[0];
    }

    #render() {
      if (this.#rendering) return;
      this.#rendering = true;
      const hadFocus = this.contains(document.activeElement) || Boolean(this.#pendingFocus);
      try {
        const locale = localeOf(this);
        const weekStartsOn = weekStartOf(this);
        const visible = this.#visible();
        const monthValue = isoMonth(visible);
        if (this.getAttribute('month') !== monthValue) this.setAttribute('month', monthValue);
        const grid = monthGrid(visible.year, visible.month, weekStartsOn);
        const focus = this.#focusDate(grid);
        const selected = parseISODate(this.getAttribute('value') || '');
        const rangeStart = parseISODate(this.getAttribute('start') || '');
        const rangeEnd = parseISODate(this.getAttribute('end') || '');
        const min = parseISODate(this.getAttribute('min') || '');
        const max = parseISODate(this.getAttribute('max') || '');
        const disabled = listedDates(this.getAttribute('disabled-dates'));
        const unavailable = listedDates(this.getAttribute('unavailable-dates'));
        const events = eventsByDate(this.#sources);
        const today = todayDate();
        const rangeMode = this.getAttribute('data-selection') === 'range';
        const monthId = this.querySelector('.ew-calendar__month')?.id || nextId('ew-month');
        const yearId = this.querySelector('.ew-calendar__year')?.id || nextId('ew-year');
        const view = viewOf(this, 'ew-calendar__view');
        view.replaceChildren();

        const header = document.createElement('div');
        header.className = 'ew-calendar__header';
        header.append(
          navButton('prev', 'Previous month'),
          periodSelects(visible, locale, monthId, yearId, min, max),
          navButton('next', 'Next month'),
        );

        const table = document.createElement('table');
        table.className = 'ew-calendar__grid';
        const caption = document.createElement('caption');
        caption.className = 'ew-calendar__sr';
        caption.textContent = formatDate({ year: visible.year, month: visible.month, day: 1 }, locale, { month: 'long', year: 'numeric' });
        const head = document.createElement('thead');
        const headRow = document.createElement('tr');
        for (let index = 0; index < 7; index += 1) {
          const dayIndex = (weekStartsOn + index) % 7;
          const th = document.createElement('th');
          th.scope = 'col';
          th.abbr = weekdayLabel(dayIndex, locale, 'long');
          th.textContent = weekdayLabel(dayIndex, locale, 'short');
          headRow.append(th);
        }
        head.append(headRow);
        const body = document.createElement('tbody');
        for (let row = 0; row < 6; row += 1) {
          const tr = document.createElement('tr');
          for (let col = 0; col < 7; col += 1) {
            const day = grid[row * 7 + col];
            tr.append(dayCell({
              day, locale, today, selected, rangeStart, rangeEnd, rangeMode, min, max, disabled, unavailable, events, focus,
              visibleMonth: visible.month,
            }));
          }
          body.append(tr);
        }
        table.append(caption, head, body);
        view.append(header, table);
        if (hadFocus) {
          const next = this.querySelector(`.ew-calendar__day[data-date="${formatISODate(focus)}"]`);
          next?.focus();
        }
        this.#pendingFocus = '';
      } finally {
        this.#rendering = false;
      }
    }

    #move(next) {
      this.#pendingFocus = formatISODate(next);
      const month = isoMonth(next);
      if (this.getAttribute('month') !== month) this.setAttribute('month', month);
      else this.#render();
    }

    #choose(iso) {
      const day = parseISODate(iso);
      if (!day) return;
      if (this.getAttribute('data-selection') === 'range') {
        const start = parseISODate(this.getAttribute('start') || '');
        const end = parseISODate(this.getAttribute('end') || '');
        if (!start || end) {
          this.setAttribute('start', iso);
          this.removeAttribute('end');
        } else if (compareDates(day, start) < 0) {
          this.setAttribute('end', formatISODate(start));
          this.setAttribute('start', iso);
        } else {
          this.setAttribute('end', iso);
        }
      } else {
        this.setAttribute('value', iso);
      }
      if (isoMonth(day) !== this.getAttribute('month')) this.setAttribute('month', isoMonth(day));
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }

    #onClick = (event) => {
      const nav = event.target.closest?.('[data-nav]');
      if (nav && this.contains(nav)) {
        const amount = nav.dataset.nav === 'prev' ? -1 : 1;
        const next = addMonths(this.#visible(), amount);
        this.#pendingFocus = formatISODate(next);
        this.setAttribute('month', isoMonth(next));
        return;
      }
      const day = event.target.closest?.('.ew-calendar__day');
      if (!day || !this.contains(day) || day.getAttribute('aria-disabled') === 'true') return;
      this.#choose(day.dataset.date);
    };

    #onSelect = (event) => {
      const target = event.target;
      if (!(target instanceof HTMLSelectElement) || !this.contains(target)) return;
      const visible = this.#visible();
      const month = target.classList.contains('ew-calendar__month') ? Number(target.value) : visible.month;
      const year = target.classList.contains('ew-calendar__year') ? Number(target.value) : visible.year;
      const next = { year, month, day: Math.min(visible.day, daysInMonth(year, month)) };
      this.#pendingFocus = formatISODate(next);
      this.setAttribute('month', isoMonth(next));
    };

    #onKey = (event) => {
      const day = event.target.closest?.('.ew-calendar__day');
      if (!day || !this.contains(day)) return;
      const current = parseISODate(day.dataset.date);
      if (!current) return;
      let next = null;
      if (event.key === 'ArrowLeft') next = addDays(current, -1);
      else if (event.key === 'ArrowRight') next = addDays(current, 1);
      else if (event.key === 'ArrowUp') next = addDays(current, -7);
      else if (event.key === 'ArrowDown') next = addDays(current, 7);
      else if (event.key === 'Home') next = startOfWeek(current, weekStartOf(this));
      else if (event.key === 'End') next = addDays(startOfWeek(current, weekStartOf(this)), 6);
      else if (event.key === 'PageUp') next = addMonths(current, event.shiftKey ? -12 : -1);
      else if (event.key === 'PageDown') next = addMonths(current, event.shiftKey ? 12 : 1);
      if (!next) return;
      event.preventDefault();
      this.#move(next);
    };
  }

function navButton(dir, label, className = 'ew-calendar__nav') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.dataset.nav = dir;
  button.setAttribute('aria-label', label);
  button.textContent = dir === 'prev' ? '‹' : '›';
  return button;
}

  function periodSelects(visible, locale, monthId, yearId, min, max) {
    const wrap = document.createElement('div');
    wrap.className = 'ew-calendar__period';
    const monthLabel = document.createElement('label');
    monthLabel.className = 'ew-calendar__sr';
    monthLabel.htmlFor = monthId;
    monthLabel.textContent = 'Month';
    const month = document.createElement('select');
    month.id = monthId;
    month.className = 'ew-calendar__month';
    for (let value = 1; value <= 12; value += 1) {
      const option = document.createElement('option');
      option.value = String(value);
      option.textContent = formatDate({ year: 2026, month: value, day: 1 }, locale, { month: 'long' });
      option.selected = value === visible.month;
      month.append(option);
    }
    const yearLabel = document.createElement('label');
    yearLabel.className = 'ew-calendar__sr';
    yearLabel.htmlFor = yearId;
    yearLabel.textContent = 'Year';
    const year = document.createElement('select');
    year.id = yearId;
    year.className = 'ew-calendar__year';
    const start = Math.min(visible.year - 5, min?.year ?? visible.year);
    const end = Math.max(visible.year + 5, max?.year ?? visible.year);
    for (let value = start; value <= end; value += 1) {
      const option = document.createElement('option');
      option.value = String(value);
      option.textContent = formatDate({ year: value, month: 1, day: 1 }, locale, { year: 'numeric' });
      option.selected = value === visible.year;
      year.append(option);
    }
    wrap.append(monthLabel, month, yearLabel, year);
    return wrap;
  }

  function dayCell(state) {
    const iso = formatISODate(state.day);
    const td = document.createElement('td');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ew-calendar__day';
    button.dataset.date = iso;
    if (state.day.month !== state.visibleMonth) button.dataset.outside = 'true';
    const closed = listed(state.disabled, state.day) || outOfBounds(state.day, state.min, state.max);
    const unavailable = listed(state.unavailable, state.day);
    if (closed || unavailable) button.setAttribute('aria-disabled', 'true');
    if (unavailable) button.dataset.unavailable = 'true';
    if (sameDate(state.day, state.today)) {
      button.classList.add('is-today');
      button.setAttribute('aria-current', 'date');
    }
    const inRange = state.rangeStart && state.rangeEnd && between(state.day, state.rangeStart, state.rangeEnd);
    if (inRange) button.dataset.inRange = 'true';
    if (state.rangeMode && (sameDate(state.day, state.rangeStart) || sameDate(state.day, state.rangeEnd))) {
      button.setAttribute('aria-pressed', 'true');
    }
    if (!state.rangeMode && sameDate(state.day, state.selected)) button.setAttribute('aria-pressed', 'true');
    button.tabIndex = sameDate(state.day, state.focus) ? 0 : -1;
    const count = state.events.get(iso)?.length || 0;
    const number = document.createElement('span');
    number.className = 'ew-calendar__num';
    number.textContent = String(state.day.day);
    button.append(number);
    if (count) {
      const mark = document.createElement('span');
      mark.className = 'ew-calendar__mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = ` ${count}`;
      button.append(mark);
    }
    const notes = [count ? `${state.day.day} ${count}` : String(state.day.day), formatDate(state.day, state.locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })];
    if (sameDate(state.day, state.today)) notes.push('today');
    if (count) notes.push(`${count} ${count === 1 ? 'event' : 'events'}`);
    if (unavailable) notes.push('unavailable');
    else if (closed) notes.push('disabled');
    button.setAttribute('aria-label', notes.join(', '));
    td.append(button);
    return td;
  }

function listed(dates, day) {
    return dates.some((item) => sameDate(item, day));
  }

  function outOfBounds(day, min, max) {
    if (min && compareDates(day, min) < 0) return true;
    if (max && compareDates(day, max) > 0) return true;
    return false;
  }

  function between(day, start, end) {
    const [from, to] = compareDates(start, end) <= 0 ? [start, end] : [end, start];
    return compareDates(day, from) >= 0 && compareDates(day, to) <= 0;
  }

  class EwDatePicker extends HTMLElement {
    #syncing = false;
    #booted = false;
    #input = null;
    #panel = null;
    #button = null;
    #calendar = null;

    connectedCallback() {
      this.classList.add('ew-date-picker');
      afterParse(() => this.#boot());
    }

    #boot() {
      if (!this.isConnected || this.#booted) return;
      this.#input = this.querySelector('input[type="date"]');
      if (!this.#input) return;
      this.#booted = true;
      this.#input.classList.add('ew-date-picker__native');
      this.#button = this.querySelector('.ew-date-picker__open');
      if (!this.#button) {
        this.#button = document.createElement('button');
        this.#button.type = 'button';
        this.#button.className = 'ew-date-picker__open';
        this.#button.textContent = 'Calendar';
        this.#input.after(this.#button);
      }
      this.#panel = this.querySelector('.ew-date-picker__panel');
      if (!this.#panel) {
        this.#panel = document.createElement('div');
        this.#panel.className = 'ew-date-picker__panel';
        this.#panel.setAttribute('popover', 'auto');
        this.append(this.#panel);
      }
      if (!this.#panel.id) this.#panel.id = this.#input.id ? `${this.#input.id}-cal` : nextId('ew-date');
      this.#button.setAttribute('aria-haspopup', 'dialog');
      this.#button.setAttribute('aria-controls', this.#panel.id);
      this.#button.setAttribute('aria-expanded', 'false');
      this.#calendar = this.#panel.querySelector('ew-calendar');
      if (!this.#calendar) {
        this.#calendar = document.createElement('ew-calendar');
        this.#calendar.className = 'ew-calendar';
        this.#panel.append(this.#calendar);
      }
      this.#copy();
      this.#button.addEventListener('click', this.#toggle);
      this.#input.addEventListener('change', this.#fromInput);
      this.#calendar.addEventListener('change', this.#fromCalendar);
      this.#panel.addEventListener('toggle', this.#toggled);
      this.addEventListener('keydown', this.#onKey);
    }

    disconnectedCallback() {
      this.#booted = false;
      this.#button?.removeEventListener('click', this.#toggle);
      this.#input?.removeEventListener('change', this.#fromInput);
      this.#calendar?.removeEventListener('change', this.#fromCalendar);
      this.#panel?.removeEventListener('toggle', this.#toggled);
      this.removeEventListener('keydown', this.#onKey);
    }

    #copy() {
      const input = this.#input;
      const calendar = this.#calendar;
      if (input.value) calendar.setAttribute('value', input.value);
      if (input.min) calendar.setAttribute('min', input.min);
      if (input.max) calendar.setAttribute('max', input.max);
      for (const name of ['locale', 'week-start', 'disabled-dates', 'unavailable-dates']) {
        if (this.hasAttribute(name)) calendar.setAttribute(name, this.getAttribute(name));
      }
      if (input.value) calendar.setAttribute('month', input.value.slice(0, 7));
    }

    #toggle = () => {
      const panel = this.#panel;
      if (typeof panel.showPopover === 'function') {
        if (panel.matches(':popover-open')) panel.hidePopover();
        else panel.showPopover();
      } else {
        panel.hidden = !panel.hidden;
        this.#button.setAttribute('aria-expanded', panel.hidden ? 'false' : 'true');
      }
    };

    #toggled = () => {
      const open = this.#panel.matches(':popover-open');
      this.#button.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) this.#panel.querySelector('.ew-calendar__day[tabindex="0"]')?.focus();
    };

    #fromInput = () => {
      if (this.#syncing) return;
      this.#syncing = true;
      if (this.#input.value) {
        this.#calendar.setAttribute('value', this.#input.value);
        this.#calendar.setAttribute('month', this.#input.value.slice(0, 7));
      } else {
        this.#calendar.removeAttribute('value');
      }
      this.#syncing = false;
    };

    #fromCalendar = (event) => {
      if (event.target !== this.#calendar || this.#syncing) return;
      this.#syncing = true;
      this.#input.value = this.#calendar.getAttribute('value') || '';
      this.#input.dispatchEvent(new Event('change', { bubbles: true }));
      this.#syncing = false;
      if (typeof this.#panel.hidePopover === 'function' && this.#panel.matches(':popover-open')) this.#panel.hidePopover();
      this.dispatchEvent(new Event('change', { bubbles: true }));
    };

    #onKey = (event) => {
      if (event.key === 'Escape' && this.#panel.matches(':popover-open')) {
        this.#panel.hidePopover();
        this.#button.focus();
      }
    };
  }

  class EwDateRange extends HTMLElement {
    #syncing = false;
    #booted = false;
    #listeners = null;

    connectedCallback() {
      this.classList.add('ew-date-range');
      afterParse(() => this.#boot());
    }

    disconnectedCallback() {
      this.#listeners?.abort();
      this.#listeners = null;
      this.#booted = false;
    }

    #boot() {
      if (!this.isConnected || this.#booted) return;
      const start = this.querySelector('input.ew-date-range__start, input[name="start"], input[type="date"]');
      const end = this.querySelector('input.ew-date-range__end') || [...this.querySelectorAll('input[type="date"]')][1];
      if (start) start.classList.add('ew-date-range__start');
      if (end) end.classList.add('ew-date-range__end');
      this.#booted = true;
      this.#listeners = new AbortController();
      const options = { signal: this.#listeners.signal };
      let calendar = this.querySelector('ew-calendar');
      if (!calendar) {
        calendar = document.createElement('ew-calendar');
        calendar.className = 'ew-calendar';
        this.append(calendar);
      }
      calendar.setAttribute('data-selection', 'range');
      this.#push(start, end, calendar);
      start?.addEventListener('change', () => this.#push(start, end, calendar), options);
      end?.addEventListener('change', () => this.#push(start, end, calendar), options);
      calendar.addEventListener('change', (event) => {
        if (event.target !== calendar || this.#syncing) return;
        this.#syncing = true;
        if (start) start.value = calendar.getAttribute('start') || '';
        if (end) end.value = calendar.getAttribute('end') || '';
        start?.dispatchEvent(new Event('change', { bubbles: true }));
        this.#syncing = false;
        this.dispatchEvent(new Event('change', { bubbles: true }));
      }, options);
    }

    #push(start, end, calendar) {
      if (this.#syncing) return;
      this.#syncing = true;
      if (start?.value) calendar.setAttribute('start', start.value);
      else calendar.removeAttribute('start');
      if (end?.value) calendar.setAttribute('end', end.value);
      else calendar.removeAttribute('end');
      const month = (start?.value || end?.value || '').slice(0, 7);
      if (month) calendar.setAttribute('month', month);
      for (const name of ['locale', 'week-start', 'min', 'max', 'month', 'disabled-dates', 'unavailable-dates']) {
        if (this.hasAttribute(name)) calendar.setAttribute(name, this.getAttribute(name));
      }
      this.#syncing = false;
    }
  }

  class EwTimePicker extends HTMLElement {
    #booted = false;
    #listeners = null;

    connectedCallback() {
      this.classList.add('ew-time-picker');
      afterParse(() => this.#boot());
    }

    disconnectedCallback() {
      this.#listeners?.abort();
      this.#listeners = null;
      this.#booted = false;
    }

    #boot() {
      if (!this.isConnected || this.#booted) return;
      const input = this.querySelector('input[type="time"]');
      if (!input) return;
      this.#booted = true;
      this.#listeners = new AbortController();
      const options = { signal: this.#listeners.signal };
      input.classList.add('ew-time-picker__control');
      const slots = [...this.querySelectorAll('.ew-time-picker__slot')];
      const locale = localeOf(this);
      slots.forEach((slot, index) => {
        if (!slot.hasAttribute('role')) slot.setAttribute('role', 'option');
        if (!slot.textContent.trim() && slot.dataset.time) slot.textContent = formatTime(slot.dataset.time, locale);
        slot.tabIndex = index === 0 ? 0 : -1;
        slot.setAttribute('aria-selected', slot.dataset.time === input.value ? 'true' : 'false');
      });
      const list = this.querySelector('.ew-time-picker__slots');
      if (list && !list.hasAttribute('role')) list.setAttribute('role', 'listbox');
      this.addEventListener('click', (event) => {
        const slot = event.target.closest?.('.ew-time-picker__slot');
        if (!slot || !this.contains(slot)) return;
        this.#select(input, slots, slot);
      }, options);
      list?.addEventListener('keydown', (event) => {
        const current = slots.indexOf(document.activeElement);
        if (current < 0) return;
        let next;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = Math.min(slots.length - 1, current + 1);
        else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = Math.max(0, current - 1);
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = slots.length - 1;
        else return;
        event.preventDefault();
        this.#select(input, slots, slots[next]);
        slots[next].focus();
      }, options);
    }

    #select(input, slots, slot) {
      input.value = slot.dataset.time || input.value;
      for (const item of slots) {
        const on = item === slot;
        item.setAttribute('aria-selected', on ? 'true' : 'false');
        item.tabIndex = on ? 0 : -1;
      }
      input.dispatchEvent(new Event('change', { bubbles: true }));
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  class EwWeek extends HTMLElement {
    #rendering = false;
    #pendingFocus = '';
    #booted = false;
    #sources = null;
    #mo = null;

    static get observedAttributes() {
      return ['value', 'locale', 'week-start'];
    }

    connectedCallback() {
      this.classList.add('ew-week');
      afterParse(() => this.#boot());
    }

    #boot() {
      if (!this.isConnected || this.#booted) return;
      this.#booted = true;
      this.#sources = ensureSources(this, 'ew-week__sources');
      this.#render();
      this.#mo = new MutationObserver(() => {
        if (!this.#rendering) this.#render();
      });
      this.#mo.observe(this.#sources, { childList: true, subtree: true });
      this.addEventListener('click', this.#onClick);
      this.addEventListener('keydown', this.#onKey);
    }

    disconnectedCallback() {
      this.#booted = false;
      this.#mo?.disconnect();
      this.removeEventListener('click', this.#onClick);
      this.removeEventListener('keydown', this.#onKey);
    }

    attributeChangedCallback() {
      if (this.#rendering || !this.isConnected) return;
      this.#render();
    }

    #anchor() {
      return parseISODate(this.getAttribute('value') || '') || todayDate();
    }

    #render() {
      if (this.#rendering) return;
      this.#rendering = true;
      const hadFocus = this.contains(document.activeElement);
      const focusDate = document.activeElement?.closest?.('[data-date]')?.dataset.date || '';
      try {
        const locale = localeOf(this);
        const days = weekDates(this.#anchor(), weekStartOf(this));
        const events = eventsByDate(this.#sources);
        const view = viewOf(this, 'ew-week__view');
        view.replaceChildren();
        const header = document.createElement('div');
        header.className = 'ew-week__header';
        const title = document.createElement('h2');
        title.className = 'ew-week__title';
        title.textContent = `${formatDate(days[0], locale, { month: 'short', day: 'numeric' })} – ${formatDate(days[6], locale, { month: 'short', day: 'numeric', year: 'numeric' })}`;
        header.append(navButton('prev', 'Previous week', 'ew-week__nav'), title, navButton('next', 'Next week', 'ew-week__nav'));
        const scroller = document.createElement('div');
        scroller.className = 'ew-week__scroller';
        const grid = document.createElement('div');
        grid.className = 'ew-week__grid';
        grid.setAttribute('role', 'grid');
        grid.setAttribute('aria-label', title.textContent);
        const row = document.createElement('div');
        row.className = 'ew-week__row';
        row.setAttribute('role', 'row');
        for (const day of days) {
          const iso = formatISODate(day);
          const cell = document.createElement('div');
          cell.className = 'ew-week__day';
          cell.setAttribute('role', 'gridcell');
          cell.dataset.date = iso;
          cell.tabIndex = iso === formatISODate(this.#anchor()) ? 0 : -1;
          if (sameDate(day, todayDate())) cell.setAttribute('aria-current', 'date');
          if (iso === this.getAttribute('value')) cell.setAttribute('aria-selected', 'true');
          const name = document.createElement('span');
          name.className = 'ew-week__date';
          name.textContent = formatDate(day, locale, { weekday: 'short', day: 'numeric' });
          cell.append(name);
          const items = events.get(iso) || [];
          if (!items.length) {
            const empty = document.createElement('p');
            empty.className = 'ew-week__empty';
            empty.textContent = 'Open';
            cell.append(empty);
          }
          for (const item of items) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'ew-week__event';
            button.dataset.date = iso;
            if (item.dataset.time) button.dataset.time = item.dataset.time;
            if (item.dataset.id) button.dataset.id = item.dataset.id;
            const when = item.dataset.time ? formatTime(item.dataset.time, locale) : '';
            button.textContent = when ? `${when} ${item.textContent.trim()}` : item.textContent.trim();
            cell.append(button);
          }
          row.append(cell);
        }
        grid.append(row);
        scroller.append(grid);
        view.append(header, scroller);
        if (hadFocus || this.#pendingFocus) {
          const iso = this.#pendingFocus || focusDate;
          const next = iso ? this.querySelector(`.ew-week__day[data-date="${iso}"]`) : this.querySelector('.ew-week__day[tabindex="0"]');
          next?.focus();
        }
        this.#pendingFocus = '';
      } finally {
        this.#rendering = false;
      }
    }

    #shift(amount) {
      const next = formatISODate(addDays(this.#anchor(), amount));
      this.#pendingFocus = next;
      this.setAttribute('value', next);
      this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { date: next } }));
    }

    #onClick = (event) => {
      const nav = event.target.closest?.('[data-nav]');
      if (nav && this.contains(nav)) {
        this.#shift(nav.dataset.nav === 'prev' ? -7 : 7);
        return;
      }
      const eventButton = event.target.closest?.('.ew-week__event');
      if (eventButton && this.contains(eventButton)) {
        this.setAttribute('value', eventButton.dataset.date);
        this.dispatchEvent(new CustomEvent('change', {
          bubbles: true,
          detail: { date: eventButton.dataset.date, time: eventButton.dataset.time || '', id: eventButton.dataset.id || '', label: eventButton.textContent.trim() },
        }));
        return;
      }
      const cell = event.target.closest?.('.ew-week__day');
      if (cell && this.contains(cell)) {
        this.setAttribute('value', cell.dataset.date);
        this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { date: cell.dataset.date } }));
      }
    };

    #onKey = (event) => {
      const cell = event.target.closest?.('.ew-week__day');
      if (!cell || !this.contains(cell)) return;
      const current = parseISODate(cell.dataset.date);
      if (!current) return;
      if (event.target.classList.contains('ew-week__event')) {
        const buttons = [...cell.querySelectorAll('.ew-week__event')];
        const index = buttons.indexOf(event.target);
        if (event.key === 'ArrowDown' && buttons[index + 1]) {
          event.preventDefault();
          buttons[index + 1].focus();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          (buttons[index - 1] || cell).focus();
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          this.#shift(event.key === 'ArrowLeft' ? -1 : 1);
        }
        return;
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        this.#shift(event.key === 'ArrowLeft' ? -1 : 1);
      } else if (event.key === 'ArrowDown') {
        const first = cell.querySelector('.ew-week__event');
        if (first) {
          event.preventDefault();
          first.focus();
        }
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        this.setAttribute('value', formatISODate(current));
        this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { date: formatISODate(current) } }));
      }
    };
  }

  class EwAgenda extends HTMLElement {
    #rendering = false;
    #booted = false;
    #sources = null;
    #mo = null;

    static get observedAttributes() {
      return ['value', 'locale'];
    }

    connectedCallback() {
      this.classList.add('ew-agenda');
      afterParse(() => this.#boot());
    }

    #boot() {
      if (!this.isConnected || this.#booted) return;
      this.#booted = true;
      this.#sources = ensureSources(this, 'ew-agenda__sources');
      this.#render();
      this.#mo = new MutationObserver(() => {
        if (!this.#rendering) this.#render();
      });
      this.#mo.observe(this.#sources, { childList: true, subtree: true });
      this.addEventListener('click', this.#onClick);
    }

    disconnectedCallback() {
      this.#booted = false;
      this.#mo?.disconnect();
      this.removeEventListener('click', this.#onClick);
    }

    attributeChangedCallback() {
      if (this.#rendering || !this.isConnected) return;
      this.#render();
    }

    #render() {
      if (this.#rendering) return;
      this.#rendering = true;
      try {
        const locale = localeOf(this);
        const day = parseISODate(this.getAttribute('value') || '') || todayDate();
        const iso = formatISODate(day);
        const view = viewOf(this, 'ew-agenda__view');
        let title = view.querySelector('.ew-agenda__title');
        let list = view.querySelector('.ew-agenda__list');
        let empty = view.querySelector('.ew-agenda__empty');
        if (!title || !list || !empty) {
          view.replaceChildren();
          title = document.createElement('h2');
          title.className = 'ew-agenda__title';
          list = document.createElement('ol');
          list.className = 'ew-agenda__list';
          empty = document.createElement('div');
          empty.className = 'ew-agenda__empty';
          const heading = document.createElement('p');
          heading.className = 'ew-agenda__empty-title';
          heading.textContent = 'Nothing scheduled';
          const body = document.createElement('p');
          body.textContent = 'This day is open.';
          empty.append(heading, body);
          view.append(title, list, empty);
        }
        title.textContent = formatDate(day, locale, { weekday: 'long', month: 'long', day: 'numeric' });
        list.replaceChildren();
        const items = eventsByDate(this.#sources).get(iso) || [];
        for (const item of items) {
          const li = document.createElement('li');
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'ew-agenda__item';
          button.dataset.date = iso;
          if (item.dataset.time) button.dataset.time = item.dataset.time;
          if (item.dataset.id) button.dataset.id = item.dataset.id;
          const time = document.createElement('time');
          if (item.dataset.time) {
            time.dateTime = `${iso}T${item.dataset.time}`;
            time.textContent = formatTime(item.dataset.time, locale);
          }
          const label = document.createElement('span');
          label.textContent = item.textContent.trim();
          button.append(time, label);
          li.append(button);
          list.append(li);
        }
        const isEmpty = items.length === 0;
        list.hidden = isEmpty;
        empty.hidden = !isEmpty;
        this.classList.toggle('is-empty', isEmpty);
      } finally {
        this.#rendering = false;
      }
    }

    #onClick = (event) => {
      const button = event.target.closest?.('.ew-agenda__item');
      if (!button || !this.contains(button)) return;
      this.dispatchEvent(new CustomEvent('change', {
        bubbles: true,
        detail: { date: button.dataset.date, time: button.dataset.time || '', id: button.dataset.id || '', label: button.querySelector('span')?.textContent || '' },
      }));
    };
  }

  if (!customElements.get('ew-calendar')) customElements.define('ew-calendar', EwCalendar);
  if (!customElements.get('ew-date-picker')) customElements.define('ew-date-picker', EwDatePicker);
  if (!customElements.get('ew-date-range')) customElements.define('ew-date-range', EwDateRange);
  if (!customElements.get('ew-time-picker')) customElements.define('ew-time-picker', EwTimePicker);
  if (!customElements.get('ew-week')) customElements.define('ew-week', EwWeek);
  if (!customElements.get('ew-agenda')) customElements.define('ew-agenda', EwAgenda);
})();
