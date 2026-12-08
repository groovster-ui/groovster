/* Local fixture behavior only. No network, decoration, or library changes. */
const root = document.querySelector('[data-era="pop-art"]');
const params = new URLSearchParams(location.search);
window.GroovsterDemo.bindQuerySkin(root, params, ['mode','band','density']);
window.GroovsterDemo.bindSwitchesAndDialogs();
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
