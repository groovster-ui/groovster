/* Local fixture behavior only. No network, decoration, or library changes. */
const root = document.querySelector('[data-era="pop-art"]');
const params = new URLSearchParams(location.search);
for (const key of ['mode', 'band', 'density']) {
  const control = document.querySelector(`[data-${key}-switch]`);
  if (!control || !root) continue;
  const attribute = key === 'band' ? 'fidelityBand' : key;
  const incoming = params.get(key);
  if (incoming && [...control.options].some((option) => option.value === incoming)) control.value = incoming;
  const apply = () => { root.dataset[attribute] = control.value; };
  control.addEventListener('change', apply);
  apply();
}
document.querySelectorAll('input[role="switch"]').forEach((input) => {
  input.addEventListener('change', () => input.setAttribute('aria-checked', String(input.checked)));
});
document.querySelectorAll('[data-open-dialog]').forEach((button) => {
  button.addEventListener('click', () => document.getElementById(button.dataset.openDialog).showModal());
});
document.querySelectorAll('[data-close-dialog]').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog').close());
});
document.querySelector('[data-toast]')?.addEventListener('click', () => {
  document.querySelector('ew-toast-region')?.show({ title: 'Saved locally', body: 'Demonstration only. Nothing was sent.', variant: 'success' });
});

const catalog = document.querySelector('[data-catalog]');
const category = document.querySelector('[data-filter-cat]');
if (catalog && category) {
  const apply = () => {
    for (const card of catalog.querySelectorAll('[data-cat]')) {
      card.hidden = category.value !== 'all' && card.dataset.cat !== category.value;
    }
  };
  category.addEventListener('change', apply);
}
let cart = 0;
document.querySelectorAll('[data-add]').forEach((button) => {
  button.addEventListener('click', () => {
    cart += 1;
    const live = document.querySelector('[data-cart]');
    if (live) live.textContent = `${cart} in the fictional cart.`;
  });
});

const jobs = document.querySelector('[data-jobs]');
const query = document.querySelector('[data-job-query]');
const status = document.querySelector('[data-job-status]');
if (jobs && query && status) {
  const apply = () => {
    const text = query.value.trim().toLowerCase();
    for (const row of jobs.querySelectorAll('tbody tr')) {
      const matchesText = row.textContent.toLowerCase().includes(text);
      const matchesStatus = status.value === 'all' || row.dataset.status === status.value;
      row.hidden = !(matchesText && matchesStatus);
    }
  };
  query.addEventListener('input', apply);
  status.addEventListener('change', apply);
}
