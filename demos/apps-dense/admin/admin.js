const people = [
  { id: 'ada', name: 'Ada Lovelace', role: 'Admin', dept: 'Studio', status: 'Active' },
  { id: 'grace', name: 'Grace Hopper', role: 'Admin', dept: 'Ops', status: 'Active' },
  { id: 'alan', name: 'Alan Turing', role: 'Editor', dept: 'Field', status: 'Active' },
  { id: 'katherine', name: 'Katherine Johnson', role: 'Editor', dept: 'Studio', status: 'Invited' },
  { id: 'margaret', name: 'Margaret Hamilton', role: 'Admin', dept: 'Ops', status: 'Active' },
  { id: 'radia', name: 'Radia Perlman', role: 'Viewer', dept: 'Field', status: 'Suspended' },
];

const pageSize = 4;
const state = {
  query: '',
  dept: '',
  sortKey: 'name',
  sortDir: 'ascending',
  page: 1,
  selected: new Set(),
  current: '',
  inviteStep: 0,
};

const table = document.querySelector('#user-table');
const tbody = table.querySelector('tbody');
const pager = document.querySelector('#user-pager');
const empty = document.querySelector('#people-empty');
const filter = document.querySelector('#people-filter');
const bulk = document.querySelector('#bulk-suspend');
const selectPage = document.querySelector('#select-page');
const detailTitle = document.querySelector('#detail-title');
const detailMeta = document.querySelector('#detail-meta');
const roleField = document.querySelector('#role-field');
const roleInput = document.querySelector('#role-input');
const status = document.querySelector('#status');

function compare(a, b) {
  const dir = state.sortDir === 'ascending' ? 1 : -1;
  return a[state.sortKey].localeCompare(b[state.sortKey]) * dir;
}

function visiblePeople() {
  const query = state.query.trim().toLowerCase();
  return people
    .filter((person) => !state.dept || person.dept === state.dept)
    .filter((person) => !query || `${person.name} ${person.role} ${person.dept} ${person.status}`.toLowerCase().includes(query))
    .sort(compare);
}

function paintDetail() {
  const person = people.find((item) => item.id === state.current);
  if (!person) {
    detailTitle.textContent = 'Select a person';
    detailMeta.textContent = '';
    roleField.hidden = true;
    return;
  }
  detailTitle.textContent = person.name;
  detailMeta.textContent = `${person.dept} · ${person.status}`;
  roleField.hidden = false;
  roleInput.value = person.role;
}

function paint() {
  const rows = visiblePeople();
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  state.page = Math.min(state.page, pages);
  const start = (state.page - 1) * pageSize;
  const slice = rows.slice(start, start + pageSize);
  tbody.replaceChildren();
  for (const person of slice) {
    const tr = document.createElement('tr');
    tr.dataset.id = person.id;
    if (person.id === state.current) {
      tr.setAttribute('aria-selected', 'true');
      tr.classList.add('is-selected');
    }
    const select = document.createElement('td');
    select.dataset.label = 'Select';
    const label = document.createElement('label');
    label.className = 'ew-checkbox';
    const input = document.createElement('input');
    input.className = 'ew-checkbox__control';
    input.type = 'checkbox';
    input.checked = state.selected.has(person.id);
    input.setAttribute('aria-label', `Select ${person.name}`);
    input.addEventListener('click', (event) => event.stopPropagation());
    input.addEventListener('change', () => {
      if (input.checked) state.selected.add(person.id);
      else state.selected.delete(person.id);
      bulk.disabled = state.selected.size === 0;
      selectPage.checked = slice.every((item) => state.selected.has(item.id));
    });
    const box = document.createElement('span');
    box.className = 'ew-checkbox__box';
    box.setAttribute('aria-hidden', 'true');
    label.append(input, box);
    select.append(label);
    tr.append(select);
    for (const key of ['name', 'role', 'dept', 'status']) {
      const cell = document.createElement('td');
      cell.dataset.label = key;
      cell.textContent = person[key];
      tr.append(cell);
    }
    tr.addEventListener('click', () => {
      state.current = person.id;
      paint();
    });
    tbody.append(tr);
  }
  empty.hidden = rows.length > 0;
  table.hidden = rows.length === 0;
  selectPage.checked = slice.length > 0 && slice.every((item) => state.selected.has(item.id));
  bulk.disabled = state.selected.size === 0;
  pager.replaceChildren();
  const prev = document.createElement('a');
  prev.className = 'ew-pagination__prev';
  prev.href = '#people';
  prev.textContent = 'Prev';
  if (state.page === 1) prev.setAttribute('aria-disabled', 'true');
  const next = document.createElement('a');
  next.className = 'ew-pagination__next';
  next.href = '#people';
  next.textContent = 'Next';
  if (state.page === pages) next.setAttribute('aria-disabled', 'true');
  pager.append(prev);
  for (let index = 1; index <= pages; index += 1) {
    const link = document.createElement('a');
    link.className = 'ew-pagination__page';
    link.href = '#people';
    link.dataset.page = String(index);
    link.textContent = String(index);
    if (index === state.page) link.setAttribute('aria-current', 'page');
    pager.append(link);
  }
  pager.append(next);
  paintDetail();
}

filter.addEventListener('input', () => {
  state.query = filter.value;
  state.page = 1;
  paint();
});

table.querySelector('thead').addEventListener('click', (event) => {
  const header = event.target.closest('th[data-sort]');
  if (!header) return;
  const key = header.dataset.sort;
  state.sortDir = state.sortKey === key && state.sortDir === 'ascending' ? 'descending' : 'ascending';
  state.sortKey = key;
  for (const cell of table.querySelectorAll('th[data-sort]')) {
    cell.setAttribute('aria-sort', cell === header ? state.sortDir : 'none');
  }
  paint();
});

selectPage.addEventListener('change', () => {
  const rows = visiblePeople();
  const start = (state.page - 1) * pageSize;
  for (const person of rows.slice(start, start + pageSize)) {
    if (selectPage.checked) state.selected.add(person.id);
    else state.selected.delete(person.id);
  }
  paint();
});

bulk.addEventListener('click', () => {
  for (const person of people) {
    if (state.selected.has(person.id)) person.status = 'Suspended';
  }
  const count = state.selected.size;
  state.selected.clear();
  status.textContent = `Suspended ${count} people.`;
  paint();
});

pager.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || link.getAttribute('aria-disabled') === 'true') {
    event.preventDefault();
    return;
  }
  event.preventDefault();
  const rows = visiblePeople();
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  if (link.classList.contains('ew-pagination__prev')) state.page = Math.max(1, state.page - 1);
  else if (link.classList.contains('ew-pagination__next')) state.page = Math.min(pages, state.page + 1);
  else state.page = Number(link.dataset.page);
  paint();
});

document.querySelector('#dept-tree').addEventListener('change', (event) => {
  const item = event.currentTarget.querySelector('[aria-selected="true"]');
  state.dept = item?.dataset.dept || '';
  state.page = 1;
  paint();
});
roleField.addEventListener('ew-commit', () => {
  const person = people.find((item) => item.id === state.current);
  if (!person) return;
  person.role = roleInput.value.trim() || person.role;
  status.textContent = `${person.name} is now ${person.role}.`;
  paint();
});

function showPanel(id) {
  const name = ['people', 'activity', 'settings'].includes(id) ? id : 'people';
  for (const panel of document.querySelectorAll('[data-panel]')) {
    panel.hidden = panel.dataset.panel !== name;
  }
  for (const link of document.querySelectorAll('.ew-nav-rail__item')) {
    if (link.getAttribute('href') === `#${name}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

window.addEventListener('hashchange', () => showPanel(location.hash.slice(1)));
showPanel(location.hash.slice(1));

document.querySelector('#settings-filter').addEventListener('input', (event) => {
  const query = event.target.value.trim().toLowerCase();
  for (const item of document.querySelectorAll('#settings-accordion .ew-accordion__item')) {
    const text = item.textContent.toLowerCase();
    item.hidden = Boolean(query) && !text.includes(query);
    if (query && text.includes(query)) item.open = true;
  }
});

const notices = new Set(['import', 'role']);
document.querySelector('#notice-list').addEventListener('click', (event) => {
  const button = event.target.closest('[data-notice]');
  if (!button || !notices.has(button.dataset.notice)) return;
  notices.delete(button.dataset.notice);
  button.closest('li').remove();
  const badge = document.querySelector('#notice-count');
  badge.textContent = String(notices.size);
  badge.hidden = notices.size === 0;
  status.textContent = 'Notification dismissed.';
});

const commandDialog = document.querySelector('#command-dialog');
document.querySelector('#open-command').addEventListener('click', () => commandDialog.showModal());
document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    commandDialog.showModal();
    document.querySelector('#command-input').focus();
  }
});
document.querySelector('#command-box').addEventListener('ew-commit', (event) => {
  const option = [...document.querySelectorAll('#command-box [role="option"]')].find(
    (item) => item.textContent.trim() === event.detail.value
  );
  const command = option?.dataset.command;
  commandDialog.close();
  if (command === 'invite') document.querySelector('#invite-dialog').showModal();
  else if (command) location.hash = command;
});

const inviteDialog = document.querySelector('#invite-dialog');
const inviteSteps = [...document.querySelectorAll('#invite-steps .ew-stepper__step')];
const invitePanels = [...document.querySelectorAll('[data-invite-step]')];
function paintInvite() {
  inviteSteps.forEach((step, index) => {
    step.removeAttribute('aria-current');
    if (index < state.inviteStep) step.dataset.state = 'complete';
    else if (index === state.inviteStep) {
      step.dataset.state = 'current';
      step.setAttribute('aria-current', 'step');
    } else delete step.dataset.state;
  });
  invitePanels.forEach((panel, index) => {
    panel.hidden = index !== state.inviteStep;
  });
  document.querySelector('#invite-back').disabled = state.inviteStep === 0;
  document.querySelector('#invite-next').textContent = state.inviteStep === 2 ? 'Send invite' : 'Next';
  if (state.inviteStep === 2) {
    const name = document.querySelector('#invite-name').value.trim() || 'New person';
    const role = document.querySelector('#invite-role').value.trim() || 'Editor';
    document.querySelector('#invite-review').textContent = `Invite ${name} as ${role}. This stays on this page.`;
  }
}
document.querySelector('#open-invite').addEventListener('click', () => {
  state.inviteStep = 0;
  paintInvite();
  inviteDialog.showModal();
});
document.querySelector('#invite-back').addEventListener('click', () => {
  state.inviteStep = Math.max(0, state.inviteStep - 1);
  paintInvite();
});
document.querySelector('#invite-next').addEventListener('click', () => {
  if (state.inviteStep < 2) {
    state.inviteStep += 1;
    paintInvite();
    return;
  }
  const name = document.querySelector('#invite-name').value.trim();
  if (name) {
    people.push({
      id: name.toLowerCase().replace(/\s+/g, '-'),
      name,
      role: document.querySelector('#invite-role').value.trim() || 'Editor',
      dept: 'Studio',
      status: 'Invited',
    });
    status.textContent = `Invited ${name}.`;
    paint();
  }
  inviteDialog.close();
});
paintInvite();
paint();
