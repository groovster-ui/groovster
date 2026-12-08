/* Shared local demo controls. Classic script so file:// and HTTP both work. */
(() => {
  function announce(text) {
    const node = document.querySelector('[data-live]');
    if (node) node.textContent = text;
  }

  function bindQuerySkin(root, params, keys) {
    for (const key of keys) {
      const control = document.querySelector(`[data-${key}-switch]`);
      if (!control || !root) continue;
      const attribute = key === 'band' ? 'fidelityBand' : key;
      const incoming = params.get(key);
      if (incoming && [...control.options].some((option) => option.value === incoming)) control.value = incoming;
      const apply = () => { root.dataset[attribute] = control.value; };
      control.addEventListener('change', apply);
      apply();
    }
  }

  function bindSkinChanges(root, fields, onChange, { clearEmpty = [] } = {}) {
    for (const [selector, key] of fields) {
      document.querySelector(selector)?.addEventListener('change', (event) => {
        const value = event.target.value;
        if (clearEmpty.includes(key) && !value) delete root.dataset[key];
        else root.dataset[key] = value;
        onChange(key, value);
      });
    }
  }

  function bindSwitchesAndDialogs() {
    document.querySelectorAll('input[role="switch"]').forEach((input) => {
      input.addEventListener('change', () => input.setAttribute('aria-checked', String(input.checked)));
    });
    document.querySelectorAll('[data-open-dialog]').forEach((button) => {
      button.addEventListener('click', () => document.getElementById(button.dataset.openDialog)?.showModal());
    });
    document.querySelectorAll('[data-close-dialog]').forEach((button) => {
      button.addEventListener('click', () => button.closest('dialog')?.close());
    });
  }

  window.GroovsterDemo = Object.freeze({ announce, bindQuerySkin, bindSkinChanges, bindSwitchesAndDialogs });
})();
