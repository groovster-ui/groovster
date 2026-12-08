/* Local fixture behavior only; no network, decoration or library runtime changes. */
const root = document.querySelector('[data-era="groovy"]');
const params = new URLSearchParams(location.search);
window.GroovsterDemo.bindQuerySkin(root, params, ['mode','band']);
window.GroovsterDemo.bindSwitchesAndDialogs();
document.querySelectorAll('[data-scene]').forEach(button => button.addEventListener('click', () => {
  document.querySelector('[data-live]').textContent = `${button.textContent.trim()} scene selected. Demonstration only.`;
}));
document.querySelector('[data-toast]')?.addEventListener('click', () => document.querySelector('ew-toast-region').show({ title: 'Saved locally', body: 'Your demonstration preferences are ready.', variant: 'success' }));
