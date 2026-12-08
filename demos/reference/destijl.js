const root = document.querySelector('[data-era]');
const { announce: say, bindSkinChanges } = window.GroovsterDemo;
const labels = { mode: 'Mode', fidelityBand: 'Fidelity', density: 'Density' };
bindSkinChanges(root, [['[data-mode-switch]', 'mode'], ['[data-band-switch]', 'fidelityBand'], ['[data-density-switch]', 'density']], (key, value) => {
  say(labels[key] + ' ' + value);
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
