/* ew-split.js — Era Widgets light-DOM WC. Generated/copied by scripts/bundle-elements.mjs. Must import nothing. */
/**
 * <ew-split> — optional resize handle for .ew-split. No imports.
 * A plain div.ew-split stays static. Arrow keys change --ew-split-side.
 */
(() => {
  const TAG = 'ew-split';
  if (customElements.get(TAG)) return;

  class EwSplit extends HTMLElement {
    #separator = null;
    #dragging = false;
    #bound = false;
    #mo = null;

    connectedCallback() {
      this.classList.add('ew-split');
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
      this.#separator?.removeEventListener('pointerdown', this.#down);
      this.#separator?.removeEventListener('keydown', this.#key);
      this.#release();
      this.#bound = false;
      this.#separator = null;
    }

    #upgrade() {
      const separator = this.querySelector('.ew-split__separator');
      if (!separator) return;
      if (this.#bound && this.#separator === separator) return;
      this.#teardown();
      this.#separator = separator;
      if (!this.#separator.getAttribute('role')) this.#separator.setAttribute('role', 'separator');
      if (!this.#separator.hasAttribute('tabindex')) this.#separator.tabIndex = 0;
      if (!this.#separator.getAttribute('aria-orientation')) {
        this.#separator.setAttribute('aria-orientation', 'vertical');
      }
      if (!this.#separator.hasAttribute('aria-valuemin')) this.#separator.setAttribute('aria-valuemin', '20');
      if (!this.#separator.hasAttribute('aria-valuemax')) this.#separator.setAttribute('aria-valuemax', '80');
      if (!this.#separator.hasAttribute('aria-valuenow')) this.#separator.setAttribute('aria-valuenow', '32');
      this.#apply(Number(this.#separator.getAttribute('aria-valuenow')));
      this.#separator.addEventListener('pointerdown', this.#down);
      this.#separator.addEventListener('keydown', this.#key);
      this.#bound = true;
    }

    #min() {
      return Number(this.#separator.getAttribute('aria-valuemin') || 20);
    }

    #max() {
      return Number(this.#separator.getAttribute('aria-valuemax') || 80);
    }

    #apply(value) {
      const next = Math.min(this.#max(), Math.max(this.#min(), Math.round(value)));
      this.#separator.setAttribute('aria-valuenow', String(next));
      this.style.setProperty('--ew-split-side', `${next}%`);
    }

    #down = (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      this.#dragging = true;
      this.#separator.setPointerCapture?.(event.pointerId);
      window.addEventListener('pointermove', this.#move);
      window.addEventListener('pointerup', this.#up);
    };

    #move = (event) => {
      if (!this.#dragging) return;
      const rect = this.getBoundingClientRect();
      if (!rect.width) return;
      const delta = getComputedStyle(this).direction === 'rtl' ? rect.right - event.clientX : event.clientX - rect.left;
      this.#apply((delta / rect.width) * 100);
    };

    #up = () => {
      this.#release();
    };

    #release() {
      this.#dragging = false;
      window.removeEventListener('pointermove', this.#move);
      window.removeEventListener('pointerup', this.#up);
    }

    #key = (event) => {
      const now = Number(this.#separator.getAttribute('aria-valuenow') || 32);
      const rtl = getComputedStyle(this).direction === 'rtl';
      const grow = rtl ? 'ArrowLeft' : 'ArrowRight';
      const shrink = rtl ? 'ArrowRight' : 'ArrowLeft';
      if (event.key === grow || event.key === 'ArrowUp') {
        event.preventDefault();
        this.#apply(now + 2);
      } else if (event.key === shrink || event.key === 'ArrowDown') {
        event.preventDefault();
        this.#apply(now - 2);
      } else if (event.key === 'Home') {
        event.preventDefault();
        this.#apply(this.#min());
      } else if (event.key === 'End') {
        event.preventDefault();
        this.#apply(this.#max());
      }
    };
  }

  customElements.define(TAG, EwSplit);
})();
