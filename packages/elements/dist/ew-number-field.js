/* ew-number-field.js — Era Widgets light-DOM WC. Generated/copied by scripts/bundle-elements.mjs. Must import nothing. */
/**
 * <ew-number-field> — step buttons for a native number input. No imports.
 * Arrow keys stay on the input. Buttons call stepDown and stepUp.
 */
(() => {
  const TAG = 'ew-number-field';
  if (customElements.get(TAG)) return;

  class EwNumberField extends HTMLElement {
    #input = null;

    connectedCallback() {
      this.classList.add('ew-number-field');
      this.#input = this.querySelector('input[type="number"]');
      if (!this.#input) return;
      this.addEventListener('click', this.#onClick);
      this.#input.addEventListener('input', this.#sync);
      this.#sync();
    }

    disconnectedCallback() {
      this.removeEventListener('click', this.#onClick);
      this.#input?.removeEventListener('input', this.#sync);
    }

    #onClick = (event) => {
      const button = event.target.closest?.('[data-step]');
      if (!button || !this.contains(button) || !this.#input || button.disabled) return;
      const dir = button.getAttribute('data-step');
      if (dir === 'up' || dir === '1') this.#input.stepUp();
      else this.#input.stepDown();
      this.#input.dispatchEvent(new Event('input', { bubbles: true }));
      this.#input.dispatchEvent(new Event('change', { bubbles: true }));
      this.#sync();
    };

    #sync = () => {
      if (!this.#input) return;
      const value = this.#input.value === '' ? NaN : Number(this.#input.value);
      const min = this.#input.min === '' ? null : Number(this.#input.min);
      const max = this.#input.max === '' ? null : Number(this.#input.max);
      for (const button of this.querySelectorAll('[data-step]')) {
        const dir = button.getAttribute('data-step');
        const decrease = dir === 'down' || dir === '-1';
        const atMin = min != null && !Number.isNaN(value) && value <= min;
        const atMax = max != null && !Number.isNaN(value) && value >= max;
        button.disabled = decrease ? atMin : atMax;
      }
    };
  }

  customElements.define(TAG, EwNumberField);
})();
