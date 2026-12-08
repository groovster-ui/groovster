const root = document.querySelector('[data-era]');
const say = (message) => {
  const node = document.querySelector('[data-live]');
  if (node) node.textContent = message;
};
document.querySelector('[data-mode-switch]')?.addEventListener('change', (event) => {
  root.dataset.mode = event.target.value;
  say('Mode ' + event.target.value);
});
document.querySelector('[data-band-switch]')?.addEventListener('change', (event) => {
  root.dataset.fidelityBand = event.target.value;
  say('Fidelity ' + event.target.value);
});
document.querySelector('[data-density-switch]')?.addEventListener('change', (event) => {
  root.dataset.density = event.target.value;
  say('Density ' + event.target.value);
});
document.querySelector('[data-filter]')?.addEventListener('input', (event) => {
  const term = event.target.value.toLowerCase();
  document.querySelectorAll('[data-filterable]').forEach((node) => {
    const match = node.textContent.toLowerCase().includes(term);
    node.hidden = !match;
    node.style.display = match ? '' : 'none';
  });
});
let cart = 0;
document.querySelectorAll('[data-buy]').forEach((button) => {
  button.addEventListener('click', () => {
    cart += Number(button.dataset.buy);
    const node = document.querySelector('[data-cart]');
    if (node) node.textContent = cart.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    document.querySelector('ew-toast-region')?.show({
      title: 'Held',
      body: 'Fictional cart. Nothing is charged.',
      variant: 'info',
    });
    say('Cart updated');
  });
});
document.querySelectorAll('[data-open-dialog]').forEach((button) => {
  button.addEventListener('click', () => {
    document.getElementById(button.dataset.openDialog)?.showModal();
  });
});
document.querySelectorAll('[data-close]').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog')?.close());
});
document.querySelector('[data-checkout]')?.addEventListener('submit', (event) => {
  event.preventDefault();
  say('Fictional order recorded. Nothing was charged.');
  event.target.closest('dialog')?.close();
});
document.querySelector('[data-subscribe]')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const field = event.currentTarget.querySelector('input');
  if (field.checkValidity()) {
    say('Subscribed locally: ' + field.value);
    event.currentTarget.reset();
  }
});
document.querySelectorAll('[data-resolve]').forEach((button) => {
  button.addEventListener('click', () => {
    const row = button.closest('tr');
    row.querySelector('[data-status]').textContent = 'Resolved';
    button.disabled = true;
    say('Issue resolved');
  });
});
document.querySelector('[data-sheet]')?.addEventListener('click', () => {
  const sheet = document.querySelector('.ew-sheet');
  if (!sheet) return;
  sheet.hidden = !sheet.hidden;
});
