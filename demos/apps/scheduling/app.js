/**
 * Lumen Studio booking. Appointments stay in this page. Era switching is shell.js.
 */
(() => {
  const root = document.querySelector('[data-groovster-root]');
  if (!root || root.dataset.recipe !== 'lumen-studio') return;

  const appointments = [
    { id: 'a1', date: '2026-12-01', time: '10:00', service: 'wheel', label: 'Wheel throwing' },
    { id: 'a2', date: '2026-12-03', time: '14:00', service: 'glaze', label: 'Glaze lab' },
    { id: 'a3', date: '2026-12-06', time: '09:30', service: 'wheel', label: 'Studio visit' },
    { id: 'a4', date: '2026-12-06', time: '16:00', service: 'kiln', label: 'Kiln opening' },
    { id: 'a5', date: '2026-12-08', time: '11:00', service: 'hand', label: 'Handbuilding' },
    { id: 'a6', date: '2026-12-12', time: '13:00', service: 'glaze', label: 'Holiday glaze' },
    { id: 'a7', date: '2026-12-18', time: '15:00', service: 'kiln', label: 'Bisque load' },
  ];

  const calendar = document.getElementById('month');
  const week = document.getElementById('week');
  const agenda = document.getElementById('agenda');
  const dateInput = document.getElementById('when');
  const status = document.getElementById('picked');
  let selected = '2026-12-06';
  let filter = 'all';
  let rangeStart = '';
  let rangeEnd = '';

  function shown(item) {
    if (filter !== 'all' && item.service !== filter) return false;
    if (rangeStart && item.date < rangeStart) return false;
    if (rangeEnd && item.date > rangeEnd) return false;
    return true;
  }

  function fill(id) {
    const list = document.getElementById(id);
    list.replaceChildren();
    for (const item of appointments.filter(shown)) {
      const li = document.createElement('li');
      li.dataset.date = item.date;
      li.dataset.time = item.time;
      li.dataset.id = item.id;
      li.textContent = item.label;
      list.append(li);
    }
  }

  function paint() {
    fill('cal-sources');
    fill('week-sources');
    fill('agenda-sources');
    if (calendar.getAttribute('value') !== selected) calendar.setAttribute('value', selected);
    if (week.getAttribute('value') !== selected) week.setAttribute('value', selected);
    if (agenda.getAttribute('value') !== selected) agenda.setAttribute('value', selected);
    if (dateInput.value !== selected) dateInput.value = selected;
    const count = appointments.filter((item) => item.date === selected && shown(item)).length;
    status.textContent = count ? `${count} on ${selected}` : `Nothing on ${selected}`;
  }

  function choose(iso) {
    if (!iso || iso === selected) return;
    selected = iso;
    paint();
  }

  calendar.addEventListener('change', () => choose(calendar.getAttribute('value')));
  week.addEventListener('change', (event) => choose(event.detail?.date || week.getAttribute('value')));
  dateInput.addEventListener('change', () => choose(dateInput.value));
  agenda.addEventListener('change', (event) => {
    if (event.detail?.label) status.textContent = `${event.detail.label} on ${event.detail.date}`;
  });

  const range = document.getElementById('span');
  range.addEventListener('change', () => {
    rangeStart = range.querySelector('.ew-date-range__start')?.value || '';
    rangeEnd = range.querySelector('.ew-date-range__end')?.value || '';
    if (rangeStart && rangeEnd && rangeStart > rangeEnd) {
      const swap = rangeStart;
      rangeStart = rangeEnd;
      rangeEnd = swap;
    }
    paint();
  });

  root.addEventListener('click', (event) => {
    const density = event.target.closest('[data-density-set]');
    if (density) {
      root.dataset.density = density.dataset.densitySet;
      const size = density.dataset.densitySet === 'compact' ? 'sm' : 'md';
      for (const el of root.querySelectorAll('ew-calendar, ew-week, ew-agenda, ew-date-picker, ew-date-range, ew-time-picker')) {
        el.dataset.size = size;
      }
      for (const button of root.querySelectorAll('[data-density-set]')) {
        button.setAttribute('aria-pressed', button === density ? 'true' : 'false');
      }
      return;
    }
    const service = event.target.closest('[data-filter]');
    if (!service) return;
    filter = service.dataset.filter;
    for (const button of root.querySelectorAll('[data-filter]')) {
      button.setAttribute('aria-pressed', button === service ? 'true' : 'false');
    }
    paint();
  });

  document.getElementById('book').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const date = String(data.get('date') || '');
    const time = String(data.get('time') || '');
    const service = String(data.get('service') || 'wheel');
    const name = String(data.get('name') || 'Guest');
    appointments.push({ id: `n${appointments.length + 1}`, date, time, service, label: `${service} — ${name}` });
    selected = date;
    paint();
    const dialog = document.getElementById('hold-dialog');
    const summary = dialog.querySelector('[data-summary]');
    if (summary) summary.textContent = `${name} requested ${service} on ${date} at ${time}. Fictional — nothing is booked and no payment is taken.`;
    if (!dialog.open) dialog.showModal();
  });

  paint();
})();
