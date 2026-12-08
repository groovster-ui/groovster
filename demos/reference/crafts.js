/* Reference-page interactions. No imports, no network. */
const root = document.querySelector('[data-era="arts-and-crafts"]');
const say = (text) => {
  const el = document.querySelector('[data-live]');
  if (el) el.textContent = text;
};
for (const [selector, key] of [['[data-mode-switch]', 'mode'], ['[data-band-switch]', 'fidelityBand'], ['[data-dialect-switch]', 'dialect'], ['[data-density-switch]', 'density']]) {
  document.querySelector(selector)?.addEventListener('change', (event) => {
    if (key === 'density' && !event.target.value) delete root.dataset.density;
    else root.dataset[key] = event.target.value;
    say(key + ' set to ' + (event.target.value || 'comfortable'));
  });
}
const money = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
let cart = 0;
let items = 0;
function paintCart() {
  document.querySelectorAll('[data-cart-total]').forEach((out) => { out.textContent = money(cart); });
  document.querySelectorAll('[data-cart-count]').forEach((out) => { out.textContent = String(items); });
}
function applyFilters() {
  const kind = document.querySelector('#kind')?.value || 'all';
  const stock = document.querySelector('#stock')?.checked || false;
  document.querySelectorAll('[data-product]').forEach((el) => {
    el.hidden = (kind !== 'all' && el.dataset.kind !== kind) || (stock && el.dataset.stock !== 'true');
  });
}
document.querySelector('#kind')?.addEventListener('change', applyFilters);
document.querySelector('#stock')?.addEventListener('change', applyFilters);
document.querySelectorAll('[data-add]').forEach((el) => el.addEventListener('click', () => {
  cart += Number(el.dataset.price);
  items += 1;
  paintCart();
  say('Added to the local demonstration basket');
}));
document.querySelector('[data-open-cart]')?.addEventListener('click', () => document.querySelector('#cart-dialog')?.showModal());
document.querySelector('[data-close-cart]')?.addEventListener('click', () => document.querySelector('#cart-dialog')?.close());
document.querySelector('[data-checkout]')?.addEventListener('click', () => {
  say('Fictional checkout confirmed. No order was placed and no payment was collected.');
  document.querySelector('#cart-dialog')?.close();
  cart = 0;
  items = 0;
  paintCart();
});
document.querySelector('[data-newsletter]')?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (event.currentTarget.reportValidity()) {
    say('Fictional signup confirmed. Nothing was transmitted.');
    event.currentTarget.reset();
  }
});
document.querySelector('[data-order-filter]')?.addEventListener('input', (event) => {
  const q = event.target.value.trim().toLowerCase();
  document.querySelectorAll('[data-order]').forEach((row) => {
    row.hidden = q.length > 0 && !row.textContent.toLowerCase().includes(q);
  });
});
document.querySelectorAll('[data-advance]').forEach((button) => button.addEventListener('click', () => {
  const cell = button.closest('tr')?.querySelector('[data-status]');
  if (!cell) return;
  cell.textContent = cell.textContent === 'At press' ? 'Bound' : 'At press';
  say(cell.textContent === 'Bound' ? 'Marked bound in this local demonstration.' : 'Returned to the press in this local demonstration.');
}));
