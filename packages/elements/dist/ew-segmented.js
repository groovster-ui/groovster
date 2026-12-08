/* ew-segmented.js — Era Widgets light-DOM WC. Generated/copied by scripts/bundle-elements.mjs. Must import nothing. */
/* global moveIndex */
/**
 * <ew-segmented> — radiogroup with arrow-key roving. No imports.
 */
(() => {
  /** Shared index movement for roving-focus widgets. Inlined at build time. */
function moveIndex(key, index, length, previousKey, nextKey) {
  if (index < 0 || !length) return -1;
  if (key === previousKey) return (index - 1 + length) % length;
  if (key === nextKey) return (index + 1) % length;
  if (key === 'Home') return 0;
  if (key === 'End') return length - 1;
  return -1;
}
  const TAG = 'ew-segmented';
  if (customElements.get(TAG)) return;

  class EwSegmented extends HTMLElement {
    connectedCallback() {
      this.classList.add('ew-segmented');
      if (!this.getAttribute('role')) this.setAttribute('role', 'radiogroup');
      this.addEventListener('keydown', this.#onKey);
      this.addEventListener('click', this.#onClick);
      this.#sync();
    }

    disconnectedCallback() {
      this.removeEventListener('keydown', this.#onKey);
      this.removeEventListener('click', this.#onClick);
    }

    #items() {
      return [...this.querySelectorAll('.ew-segmented__item, [role="radio"]')];
    }

    #sync() {
      const items = this.#items();
      if (!items.some((item) => item.getAttribute('aria-checked') === 'true') && items[0]) {
        items[0].setAttribute('aria-checked', 'true');
      }
      for (const item of items) {
        const on = item.getAttribute('aria-checked') === 'true';
        item.setAttribute('role', 'radio');
        item.tabIndex = on ? 0 : -1;
      }
    }

    #select(next) {
      for (const item of this.#items()) item.setAttribute('aria-checked', item === next ? 'true' : 'false');
      this.#sync();
      next.focus();
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }

    #onClick = (event) => {
      const item = event.target.closest?.('.ew-segmented__item, [role="radio"]');
      if (item && this.contains(item)) this.#select(item);
    };

    #onKey = (event) => {
      const items = this.#items();
      const index = items.findIndex((item) => item.getAttribute('aria-checked') === 'true');
      if (index < 0) return;
      const key = event.key === 'ArrowUp' ? 'ArrowLeft' : event.key === 'ArrowDown' ? 'ArrowRight' : event.key;
      const next = moveIndex(key, index, items.length, 'ArrowLeft', 'ArrowRight');
      if (next === -1) return;
      event.preventDefault();
      this.#select(items[next]);
    };
  }

  customElements.define(TAG, EwSegmented);
})();
