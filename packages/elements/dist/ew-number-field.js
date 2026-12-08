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
    #bound = false;
    #mo = null;

    connectedCallback() {
      this.classList.add('ew-number-field');
      this.#upgrade();
      this.#mo?.disconnect();
      this.#mo = new MutationObserver(() => this.#upgrade());
      this.#mo.observe(this, { childList: true, subtree: true });
    }

    disconnectedCallback() {
      this.#mo?.disconnect();
      this.#mo = null;
      this.#teardown();
    }

    #teardown() {
      this.removeEventListener('click', this.#onClick);
      this.#input?.removeEventListener('input', this.#sync);
      this.#bound = false;
      this.#input = null;
    }

    #upgrade() {
      const input = this.querySelector('input[type="number"]');
      if (!input) return;
      if (this.#bound && this.#input === input) {
        this.#sync();
        return;
      }
      this.#teardown();
      this.#input = input;
      this.addEventListener('click', this.#onClick);
      this.#input.addEventListener('input', this.#sync);
      this.#bound = true;
      this.#sync();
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
