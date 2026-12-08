/* ew-combobox.js — Era Widgets light-DOM WC. Generated/copied by scripts/bundle-elements.mjs. Must import nothing. */
/**
 * <ew-combobox> — editable combobox with a filtered listbox (APG).
 * Focus stays on the input. No imports. Zag.js: not used.
 * Enter commits the active option and fires ew-commit.
 */
(() => {
  const TAG = 'ew-combobox';
  if (customElements.get(TAG)) return;
  let uid = 0;

  class EwCombobox extends HTMLElement {
    #input = null;
    #list = null;
    #active = -1;
    #bound = false;
    #committing = false;
    #mo = null;
    #onDoc = (event) => {
      if (!this.contains(event.target)) this.#close(false);
    };

    connectedCallback() {
      this.classList.add('ew-combobox');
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
      this.#input?.removeEventListener('input', this.#onInput);
      this.#input?.removeEventListener('keydown', this.#onKey);
      this.#list?.removeEventListener('pointerdown', this.#onPick);
      document.removeEventListener('pointerdown', this.#onDoc, true);
      this.#bound = false;
      this.#input = null;
      this.#list = null;
    }

    #upgrade() {
      const input = this.querySelector('.ew-combobox__control, input');
      const list = this.querySelector('.ew-combobox__list, [role="listbox"]');
      if (!input || !list) return;
      if (this.#bound && this.#input === input && this.#list === list) {
        this.#ensureOptions();
        return;
      }
      this.#teardown();
      this.#input = input;
      this.#list = list;
      if (!this.#list.id) this.#list.id = `${TAG}-${++uid}`;
      this.#input.setAttribute('role', 'combobox');
      this.#input.setAttribute('aria-autocomplete', 'list');
      this.#input.setAttribute('aria-controls', this.#list.id);
      this.#input.setAttribute('aria-expanded', 'false');
      if (!this.#input.hasAttribute('autocomplete')) this.#input.setAttribute('autocomplete', 'off');
      this.#list.setAttribute('role', 'listbox');
      this.#list.hidden = true;
      this.#ensureOptions();
      this.#input.addEventListener('input', this.#onInput);
      this.#input.addEventListener('keydown', this.#onKey);
      this.#list.addEventListener('pointerdown', this.#onPick);
      document.addEventListener('pointerdown', this.#onDoc, true);
      this.#bound = true;
    }

    #ensureOptions() {
      this.#options().forEach((option, index) => {
        option.setAttribute('role', 'option');
        if (!option.id) option.id = `${this.#list.id}-opt-${index}`;
      });
    }

    #options() {
      return [...(this.#list?.querySelectorAll('[role="option"], .ew-combobox__option') || [])];
    }

    #matches() {
      const query = (this.#input?.value || '').trim().toLowerCase();
      return this.#options().filter((option) => {
        const show = !query || option.textContent.trim().toLowerCase().includes(query);
        option.hidden = !show;
        return show;
      });
    }

    #setActive(index) {
      const matches = this.#matches();
      this.#active = index;
      let activeId = '';
      matches.forEach((option, i) => {
        if (i === index) {
          option.setAttribute('aria-selected', 'true');
          activeId = option.id;
        } else option.removeAttribute('aria-selected');
      });
      if (activeId) this.#input.setAttribute('aria-activedescendant', activeId);
      else this.#input.removeAttribute('aria-activedescendant');
    }

    #open(matches) {
      const open = matches.length > 0;
      this.#list.hidden = !open;
      this.#input.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open) this.#setActive(-1);
    }

    #close(clearActive) {
      if (!this.#list || !this.#input) return;
      this.#list.hidden = true;
      this.#input.setAttribute('aria-expanded', 'false');
      this.#input.removeAttribute('aria-activedescendant');
      this.#active = -1;
      if (clearActive) {
        for (const option of this.#options()) option.removeAttribute('aria-selected');
      }
    }

    #commit(option) {
      if (!option || !this.#input) return;
      this.#committing = true;
      this.#input.value = option.textContent.trim();
      this.#close(true);
      this.#input.dispatchEvent(new Event('input', { bubbles: true }));
      this.#input.dispatchEvent(new Event('change', { bubbles: true }));
      this.dispatchEvent(new CustomEvent('ew-commit', { bubbles: true, detail: { value: this.#input.value } }));
      this.#committing = false;
      this.#close(true);
      this.#input.focus();
    }

    #onInput = () => {
      if (this.#committing) return;
      const matches = this.#matches();
      this.#open(matches);
      if (matches.length) this.#setActive(0);
    };

    #onPick = (event) => {
      const option = event.target.closest?.('[role="option"]');
      if (!option || option.hidden || !this.#list.contains(option)) return;
      event.preventDefault();
      this.#commit(option);
    };

    #onKey = (event) => {
      const matches = this.#matches();
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        this.#open(matches);
        if (!matches.length) return;
        const next = event.key === 'ArrowDown'
          ? Math.min(matches.length - 1, this.#active < 0 ? 0 : this.#active + 1)
          : Math.max(0, this.#active < 0 ? 0 : this.#active - 1);
        this.#setActive(next);
      } else if (event.key === 'Enter' && this.#input.getAttribute('aria-expanded') === 'true' && matches[this.#active]) {
        event.preventDefault();
        this.#commit(matches[this.#active]);
      } else if (event.key === 'Escape' && this.#input.getAttribute('aria-expanded') === 'true') {
        event.preventDefault();
        this.#close(true);
      } else if (event.key === 'Tab') {
        this.#close(false);
      }
    };
  }

  customElements.define(TAG, EwCombobox);
})();
