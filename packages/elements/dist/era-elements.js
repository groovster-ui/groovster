/* era-elements.js — Era Widgets light-DOM WC. Generated/copied by scripts/bundle-elements.mjs. Must import nothing. */
/* Bundle of Tabs, Select, Menu, Popover, Tooltip, Toast, Slider, Search, Segmented, Chip, Code, Shelf, Pagination, Tree, Combobox, Number field, File drop, and Split. Zag.js not used. */

/* ---- ew-tabs.js ---- */
/**
 * <ew-tabs> — light-DOM Tabs web component (WAI-ARIA APG pattern).
 * Progressive enhancement over role=tablist/tab/tabpanel markup.
 * No dependencies. This published file must import nothing.
 *
 * Keyboard: Left/Right (horizontal), Up/Down (vertical), Home/End, Enter/Space.
 * Activation: automatic on arrow by default; data-activation="manual" for Enter/Space only.
 */
(() => {
  const TAG = 'ew-tabs';
  if (customElements.get(TAG)) return;
  let uid = 0;

  class EwTabs extends HTMLElement {
    #mo = null;

    static get observedAttributes() {
      return ['data-orientation', 'data-activation'];
    }

    connectedCallback() {
      this.classList.add('ew-tabs');
      if (!this.hasAttribute('data-orientation')) {
        this.dataset.orientation = 'horizontal';
      }
      this.#bind();
      this.#upgrade();
      this.#mo?.disconnect();
      this.#mo = new MutationObserver(() => this.#upgrade());
      this.#mo.observe(this, { childList: true, subtree: true });
    }

    disconnectedCallback() {
      this.#mo?.disconnect();
      this.#mo = null;
      this.#unbind();
    }

    attributeChangedCallback() {
      if (this.isConnected) this.#upgrade();
    }

    #upgrade() {
      if (!this.#list) return;
      this.#ensureIds();
      this.#syncFromDom();
      const list = this.#list;
      if (list) list.setAttribute('aria-orientation', this.#orientation);
    }

    get #list() {
      return this.querySelector('[role="tablist"]');
    }

    get #tabs() {
      return [...this.querySelectorAll('[role="tab"]')];
    }

    get #panels() {
      return [...this.querySelectorAll('[role="tabpanel"]')];
    }

    get #orientation() {
      return this.dataset.orientation === 'vertical' ? 'vertical' : 'horizontal';
    }

    get #manual() {
      return this.dataset.activation === 'manual';
    }

    #onClick = (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (!tab || !this.contains(tab) || tab.getAttribute('aria-disabled') === 'true') return;
      this.#select(tab, { focus: true });
    };

    #onKeyDown = (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (!tab || !this.contains(tab)) return;
      const tabs = this.#tabs.filter((t) => t.getAttribute('aria-disabled') !== 'true');
      const i = tabs.indexOf(tab);
      if (i < 0) return;

      const vertical = this.#orientation === 'vertical';
      const prevKey = vertical ? 'ArrowUp' : 'ArrowLeft';
      const nextKey = vertical ? 'ArrowDown' : 'ArrowRight';
      let next;

      switch (e.key) {
        case prevKey:
          next = tabs[(i - 1 + tabs.length) % tabs.length];
          break;
        case nextKey:
          next = tabs[(i + 1) % tabs.length];
          break;
        case 'Home':
          next = tabs[0];
          break;
        case 'End':
          next = tabs[tabs.length - 1];
          break;
        case 'Enter':
        case ' ':
          if (this.#manual) {
            e.preventDefault();
            this.#select(tab, { focus: true });
          }
          return;
        default:
          return;
      }

      if (next) {
        e.preventDefault();
        if (this.#manual) {
          next.focus();
        } else {
          this.#select(next, { focus: true });
        }
      }
    };

    #bind() {
      this.#unbind();
      this.addEventListener('click', this.#onClick);
      this.addEventListener('keydown', this.#onKeyDown);
      const list = this.#list;
      if (list) {
        list.setAttribute('aria-orientation', this.#orientation);
      }
    }

    #unbind() {
      this.removeEventListener('click', this.#onClick);
      this.removeEventListener('keydown', this.#onKeyDown);
    }

    #ensureIds() {
      for (const tab of this.#tabs) {
        if (!tab.id) tab.id = `${TAG}-tab-${++uid}`;
        const panelId = tab.getAttribute('aria-controls');
        let panel = panelId ? this.querySelector(`#${CSS.escape(panelId)}`) : null;
        if (!panel) {
          // pair by index
          panel = this.#panels[this.#tabs.indexOf(tab)];
        }
        if (panel) {
          if (!panel.id) panel.id = `${tab.id}-panel`;
          tab.setAttribute('aria-controls', panel.id);
          panel.setAttribute('role', 'tabpanel');
          panel.setAttribute('aria-labelledby', tab.id);
        }
      }
    }

    #syncFromDom() {
      const selected =
        this.#tabs.find((t) => t.getAttribute('aria-selected') === 'true') || this.#tabs[0];
      if (selected) this.#select(selected, { focus: false });
    }

    #select(tab, { focus }) {
      for (const t of this.#tabs) {
        const on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        const panel = this.querySelector(`#${CSS.escape(t.getAttribute('aria-controls') || '')}`);
        if (panel) {
          if (on) panel.removeAttribute('hidden');
          else panel.setAttribute('hidden', '');
        }
      }
      if (focus) tab.focus();
      this.dispatchEvent(
        new CustomEvent('ew-tabs-change', {
          bubbles: true,
          detail: { tabId: tab.id, panelId: tab.getAttribute('aria-controls') },
        })
      );
    }
  }

  customElements.define(TAG, EwTabs);
})();


/* ---- ew-select.js ---- */
/**
 * <ew-select> — light-DOM Select-Only Combobox (WAI-ARIA APG).
 * Progressive enhancement. Public classes: ew-select*. No dependencies. No imports.
 * Zag.js: not used.
 *
 * Focus stays on the combobox; options use aria-activedescendant.
 * Outside click closes without restoring focus. Escape/selection restore focus.
 * Tab closes and commits the active option.
 *
 * Sync contract:
 * - Option DOM mutations (add, remove, text, disabled, selected, label) refresh the listbox.
 * - input/change and form reset refresh the trigger.
 * - Assigning the native select's value or selectedIndex refreshes the trigger.
 * - ew-select.value sets the native value and refreshes the trigger.
 * Attribute observation alone does not see every property write; the value hooks cover that.
 */
(() => {
  const TAG = 'ew-select';
  if (customElements.get(TAG)) return;
  let uid = 0;

  class EwSelect extends HTMLElement {
    #open = false;
    #mo = null;
    #form = null;
    #wrapped = null;
    #syncing = false;
    #activeId = null;
    #typeahead = '';
    #typeaheadTimer = null;
    #onDocPointer = (e) => {
      if (!this.#open) return;
      if (!this.contains(e.target)) this.#setOpen(false, { restoreFocus: false });
    };

    connectedCallback() {
      this.classList.add('ew-select');
      this.#upgrade();
    }

    disconnectedCallback() {
      if (this.#open) this.#setOpen(false, { restoreFocus: false });
      this.#teardown();
    }

    get value() {
      return this.#native?.value ?? '';
    }
    set value(next) {
      const native = this.#native;
      if (!native) return;
      native.value = next;
      this.#syncFromNative();
    }

    get #native() {
      return this.querySelector('select.ew-select__control, select');
    }
    get #trigger() {
      return this.querySelector('.ew-select__trigger');
    }
    get #list() {
      return this.querySelector('[role="listbox"]');
    }
    get #options() {
      return [...(this.#list?.querySelectorAll('[role="option"]') || [])];
    }

    #teardown() {
      this.#mo?.disconnect();
      this.#mo = null;
      this.#unbind();
      this.#form?.removeEventListener('reset', this.#onFormReset);
      this.#form = null;
      this.#unwrapNative();
      document.removeEventListener('pointerdown', this.#onDocPointer, true);
      clearTimeout(this.#typeaheadTimer);
    }

    #upgrade() {
      const native = this.#native;
      if (!native) {
        this.#observePending();
        return;
      }
      this.#unbind();
      this.#ensureStructure();
      this.#wrapNative(native);
      this.#bind();
      this.#observeNative(native);
      this.#syncFromNative();
    }

    #observePending() {
      this.#mo?.disconnect();
      this.#mo = new MutationObserver(() => this.#upgrade());
      this.#mo.observe(this, { childList: true });
    }

    #observeNative(native) {
      this.#mo?.disconnect();
      this.#mo = new MutationObserver(() => this.#onNativeMutation());
      this.#mo.observe(native, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['selected', 'disabled', 'label', 'value'],
      });
      const label = this.querySelector('label');
      if (label) {
        this.#mo.observe(label, {
          childList: true,
          subtree: true,
          characterData: true,
          attributes: true,
          attributeFilter: ['for'],
        });
      }
    }

    #onNativeMutation() {
      if (this.#syncing || !this.#native) return;
      this.#syncing = true;
      try {
        this.#rebuildOptions();
        this.#syncFromNative();
      } finally {
        this.#syncing = false;
      }
    }

    #wrapNative(native) {
      this.#unwrapNative();
      const host = this;
      const valueDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
      const indexDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');
      this.#wrapped = native;
      if (valueDesc?.get && valueDesc?.set) {
        Object.defineProperty(native, 'value', {
          configurable: true,
          enumerable: valueDesc.enumerable,
          get() {
            return valueDesc.get.call(this);
          },
          set(next) {
            valueDesc.set.call(this, next);
            host.#syncFromNative();
          },
        });
      }
      if (indexDesc?.get && indexDesc?.set) {
        Object.defineProperty(native, 'selectedIndex', {
          configurable: true,
          enumerable: indexDesc.enumerable,
          get() {
            return indexDesc.get.call(this);
          },
          set(next) {
            indexDesc.set.call(this, next);
            host.#syncFromNative();
          },
        });
      }
    }

    #unwrapNative() {
      const native = this.#wrapped;
      if (!native) return;
      delete native.value;
      delete native.selectedIndex;
      this.#wrapped = null;
    }

    #onFormReset = () => {
      queueMicrotask(() => this.#syncFromNative());
    };

    #ensureStructure() {
      const native = this.#native;
      if (!native) return;
      native.hidden = true;
      native.tabIndex = -1;
      if (!native.id) native.id = `${TAG}-${++uid}`;
      const anchorName = `--ew-select-${native.id}`;

      let trigger = this.#trigger;
      if (!trigger) {
        trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'ew-select__trigger';
        native.insertAdjacentElement('afterend', trigger);
      }
      trigger.setAttribute('role', 'combobox');
      trigger.setAttribute('aria-haspopup', 'listbox');
      trigger.setAttribute('aria-expanded', this.#open ? 'true' : 'false');
      trigger.setAttribute('aria-autocomplete', 'none');
      if (!trigger.id) trigger.id = `${native.id}-trigger`;
      trigger.style.setProperty('anchor-name', anchorName);

      const label = this.querySelector('label.ew-select__label, label');
      if (label) {
        if (!label.id) label.id = `${native.id}-label`;
        if (label.htmlFor === native.id) label.removeAttribute('for');
      }
      let valueSpan = trigger.querySelector('.ew-select__value');
      if (!valueSpan) {
        valueSpan = document.createElement('span');
        valueSpan.className = 'ew-select__value';
        trigger.replaceChildren(valueSpan);
      }
      if (!valueSpan.id) valueSpan.id = `${native.id}-value`;
      if (label) trigger.setAttribute('aria-labelledby', `${label.id} ${valueSpan.id}`);
      else trigger.removeAttribute('aria-labelledby');

      let list = this.#list;
      if (!list) {
        list = document.createElement('ul');
        list.className = 'ew-select__list';
        trigger.insertAdjacentElement('afterend', list);
      }
      list.setAttribute('role', 'listbox');
      list.setAttribute('popover', 'manual');
      list.style.setProperty('position-anchor', anchorName);
      list.hidden = true;
      list.id = list.id || `${native.id}-list`;
      trigger.setAttribute('aria-controls', list.id);

      list.replaceChildren();
      [...native.options].forEach((opt, i) => {
        const li = document.createElement('li');
        li.className = 'ew-select__option';
        li.setAttribute('role', 'option');
        li.id = `${list.id}-opt-${i}`;
        li.dataset.value = opt.value;
        li.textContent = opt.textContent;
        li.tabIndex = -1;
        if (opt.disabled) li.setAttribute('aria-disabled', 'true');
        li.setAttribute('aria-selected', opt.selected ? 'true' : 'false');
        list.appendChild(li);
      });
      this.#updateTriggerLabel();
    }

    #rebuildOptions() {
      const native = this.#native;
      const list = this.#list;
      if (!native || !list) return;
      list.replaceChildren();
      [...native.options].forEach((opt, i) => {
        const li = document.createElement('li');
        li.className = 'ew-select__option';
        li.setAttribute('role', 'option');
        li.id = `${list.id}-opt-${i}`;
        li.dataset.value = opt.value;
        li.textContent = opt.textContent;
        li.tabIndex = -1;
        if (opt.disabled) li.setAttribute('aria-disabled', 'true');
        li.setAttribute('aria-selected', opt.selected ? 'true' : 'false');
        list.appendChild(li);
      });
    }

    #bind() {
      this.#unbind();
      this.addEventListener('click', this.#onClick);
      this.addEventListener('keydown', this.#onKeyDown);
      const form = this.#native?.form || null;
      if (form) {
        this.#form = form;
        form.addEventListener('reset', this.#onFormReset);
      }
    }
    #unbind() {
      this.removeEventListener('click', this.#onClick);
      this.removeEventListener('keydown', this.#onKeyDown);
      this.#form?.removeEventListener('reset', this.#onFormReset);
    }

    #onClick = (e) => {
      const opt = e.target.closest('[role="option"]');
      if (opt && this.contains(opt)) {
        if (opt.getAttribute('aria-disabled') === 'true') return;
        this.#choose(opt, { restoreFocus: true });
        return;
      }
      if (e.target.closest('.ew-select__trigger')) {
        this.#setOpen(!this.#open, { restoreFocus: true });
      }
    };

    #onKeyDown = (e) => {
      const trigger = this.#trigger;
      const options = this.#options.filter((o) => o.getAttribute('aria-disabled') !== 'true');
      if (!trigger) return;
      const onTrigger = e.target === trigger || trigger.contains(e.target);

      if (onTrigger || this.#open) {
        if (e.key === 'Tab') {
          if (this.#open) {
            const active = this.#activeOption() || options[0];
            if (active) this.#choose(active, { restoreFocus: false, keepOpen: false });
            else this.#setOpen(false, { restoreFocus: false });
          }
          return;
        }
        if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
          e.preventDefault();
          if (!this.#open) {
            this.#setOpen(true, { restoreFocus: true });
            return;
          }
          const cur = this.#activeOption() || options.find((o) => o.getAttribute('aria-selected') === 'true') || options[0];
          const i = options.indexOf(cur);
          const next =
            e.key === 'ArrowDown'
              ? options[Math.min(Math.max(i, 0) + 1, options.length - 1)]
              : options[Math.max(i <= 0 ? 0 : i - 1, 0)];
          this.#setActive(next);
          return;
        }
        if (e.key === 'Home' && this.#open) {
          e.preventDefault();
          this.#setActive(options[0]);
          return;
        }
        if (e.key === 'End' && this.#open) {
          e.preventDefault();
          this.#setActive(options[options.length - 1]);
          return;
        }
        if ((e.key === 'Enter' || e.key === ' ') && onTrigger) {
          e.preventDefault();
          if (!this.#open) this.#setOpen(true, { restoreFocus: true });
          else {
            const active = this.#activeOption() || options[0];
            if (active) this.#choose(active, { restoreFocus: true });
            else this.#setOpen(false, { restoreFocus: true });
          }
          return;
        }
        if (e.key === 'Escape' && this.#open) {
          e.preventDefault();
          this.#setOpen(false, { restoreFocus: true });
          return;
        }
        // Typeahead
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          if (!this.#open) this.#setOpen(true, { restoreFocus: true });
          this.#typeahead += e.key.toLowerCase();
          clearTimeout(this.#typeaheadTimer);
          this.#typeaheadTimer = setTimeout(() => {
            this.#typeahead = '';
          }, 500);
          const match = options.find((o) =>
            (o.textContent || '').trim().toLowerCase().startsWith(this.#typeahead)
          );
          if (match) this.#setActive(match);
        }
      }
    };

    #activeOption() {
      return this.#activeId ? this.#options.find((o) => o.id === this.#activeId) : null;
    }

    #setActive(opt) {
      if (!opt) return;
      this.#activeId = opt.id;
      const trigger = this.#trigger;
      trigger?.setAttribute('aria-activedescendant', opt.id);
      this.#options.forEach((o) => {
        o.classList.toggle('is-active', o === opt);
      });
      opt.scrollIntoView?.({ block: 'nearest' });
    }

    #setOpen(open, { restoreFocus = false } = {}) {
      this.#open = open;
      const list = this.#list;
      const trigger = this.#trigger;
      if (!list || !trigger) return;
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        list.hidden = false;
        document.addEventListener('pointerdown', this.#onDocPointer, true);
        const selected =
          this.#options.find((o) => o.getAttribute('aria-selected') === 'true') || this.#options[0];
        this.#setActive(selected);
        try {
          if (typeof list.showPopover === 'function') list.showPopover();
        } catch {
          /* already open or not eligible; the list stays usable via hidden */
        }
        trigger.focus();
      } else {
        try {
          if (typeof list.hidePopover === 'function' && list.matches?.(':popover-open')) {
            list.hidePopover();
          }
        } catch {
          /* ignore */
        }
        list.hidden = true;
        document.removeEventListener('pointerdown', this.#onDocPointer, true);
        trigger.removeAttribute('aria-activedescendant');
        this.#activeId = null;
        this.#options.forEach((o) => o.classList.remove('is-active'));
        if (restoreFocus) trigger.focus();
      }
    }

    #choose(opt, { restoreFocus = true } = {}) {
      const native = this.#native;
      this.#options.forEach((o) => {
        o.setAttribute('aria-selected', o === opt ? 'true' : 'false');
      });
      if (native) {
        native.value = opt.dataset.value;
        native.dispatchEvent(new Event('change', { bubbles: true }));
      }
      this.#updateTriggerLabel();
      this.#setOpen(false, { restoreFocus });
      this.dispatchEvent(
        new CustomEvent('ew-select-change', { bubbles: true, detail: { value: opt.dataset.value } })
      );
    }

    #updateTriggerLabel() {
      const native = this.#native;
      const trigger = this.#trigger;
      if (!native || !trigger) return;
      const opt = native.selectedOptions[0];
      const valueSpan = trigger.querySelector('.ew-select__value');
      const text = opt ? opt.textContent : 'Select';
      if (valueSpan) valueSpan.textContent = text;
      else trigger.textContent = text;
    }

    #syncFromNative() {
      const native = this.#native;
      if (!native) return;
      const val = native.value;
      this.#options.forEach((o) => {
        o.setAttribute('aria-selected', o.dataset.value === val ? 'true' : 'false');
      });
      this.#updateTriggerLabel();
    }
  }

  customElements.define(TAG, EwSelect);
})();


/* ---- ew-menu.js ---- */
/**
 * <ew-menu> — light-DOM Menu Button (WAI-ARIA APG).
 * Public classes: ew-menu*. No dependencies. No imports. Zag.js: not used.
 * Outside click closes without restoring focus. Escape/selection restore focus.
 * Typeahead jumps to matching menuitems.
 */
(() => {
  const TAG = 'ew-menu';
  if (customElements.get(TAG)) return;
  let uid = 0;

  class EwMenu extends HTMLElement {
    #open = false;
    #mo = null;
    #typeahead = '';
    #typeaheadTimer = null;
    #onDoc = (e) => {
      if (!this.#open) return;
      if (!this.contains(e.target)) this.#setOpen(false, { restoreFocus: false });
    };

    connectedCallback() {
      this.classList.add('ew-menu');
      this.removeEventListener('click', this.#onClick);
      this.removeEventListener('keydown', this.#onKey);
      this.addEventListener('click', this.#onClick);
      this.addEventListener('keydown', this.#onKey);
      this.#upgrade();
      this.#mo?.disconnect();
      this.#mo = new MutationObserver(() => this.#upgrade());
      this.#mo.observe(this, { childList: true, subtree: true, characterData: true });
    }
    disconnectedCallback() {
      if (this.#open) this.#setOpen(false, { restoreFocus: false });
      this.#mo?.disconnect();
      this.#mo = null;
      this.removeEventListener('click', this.#onClick);
      this.removeEventListener('keydown', this.#onKey);
      document.removeEventListener('pointerdown', this.#onDoc, true);
      clearTimeout(this.#typeaheadTimer);
      this.#open = false;
    }

    get #trigger() {
      return this.querySelector('.ew-menu__trigger, [aria-haspopup="menu"]');
    }
    get #panel() {
      return this.querySelector('.ew-menu__panel, [role="menu"]');
    }
    get #items() {
      return [...(this.#panel?.querySelectorAll('[role="menuitem"]') || [])].filter(
        (i) => i.getAttribute('aria-disabled') !== 'true'
      );
    }

    #upgrade() {
      if (!this.#trigger || !this.#panel) return;
      this.#ensure();
    }

    #ensure() {
      const trigger = this.#trigger;
      const panel = this.#panel;
      if (!trigger || !panel) return;
      if (!panel.id) panel.id = `${TAG}-${++uid}`;
      trigger.setAttribute('aria-haspopup', 'menu');
      trigger.setAttribute('aria-controls', panel.id);
      trigger.setAttribute('aria-expanded', this.#open ? 'true' : 'false');
      panel.setAttribute('role', 'menu');
      panel.hidden = !this.#open;
      this.#items.forEach((item, i) => {
        item.tabIndex = -1;
        if (!item.id) item.id = `${panel.id}-item-${i}`;
      });
    }

    #onClick = (e) => {
      const item = e.target.closest('[role="menuitem"]');
      if (item && this.contains(item)) {
        this.#activate(item);
        return;
      }
      if (e.target.closest('.ew-menu__trigger, [aria-haspopup="menu"]')) {
        e.preventDefault();
        this.#setOpen(!this.#open, { restoreFocus: true });
      }
    };

    #onKey = (e) => {
      const trigger = this.#trigger;
      const items = this.#items;
      if (e.target === trigger || trigger?.contains(e.target)) {
        if (['ArrowDown', 'Enter', ' '].includes(e.key)) {
          e.preventDefault();
          this.#setOpen(true, { restoreFocus: true });
          items[0]?.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.#setOpen(true, { restoreFocus: true });
          items[items.length - 1]?.focus();
        } else if (e.key === 'Escape' && this.#open) {
          e.preventDefault();
          this.#setOpen(false, { restoreFocus: true });
        }
        return;
      }
      const item = e.target.closest('[role="menuitem"]');
      if (!item) return;
      const i = items.indexOf(item);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        items[(i + 1) % items.length]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        items[(i - 1 + items.length) % items.length]?.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        items[0]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        items[items.length - 1]?.focus();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.#activate(item);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this.#setOpen(false, { restoreFocus: true });
      } else if (e.key === 'Tab') {
        this.#setOpen(false, { restoreFocus: false });
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        this.#typeahead += e.key.toLowerCase();
        clearTimeout(this.#typeaheadTimer);
        this.#typeaheadTimer = setTimeout(() => {
          this.#typeahead = '';
        }, 500);
        const match = items.find((it) =>
          (it.textContent || '').trim().toLowerCase().startsWith(this.#typeahead)
        );
        match?.focus();
      }
    };

    #setOpen(open, { restoreFocus = false } = {}) {
      this.#open = open;
      const trigger = this.#trigger;
      const panel = this.#panel;
      if (!trigger || !panel) return;
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      panel.hidden = !open;
      if (open) document.addEventListener('pointerdown', this.#onDoc, true);
      else {
        document.removeEventListener('pointerdown', this.#onDoc, true);
        if (restoreFocus) trigger.focus();
      }
    }

    #activate(item) {
      this.dispatchEvent(
        new CustomEvent('ew-menu-select', {
          bubbles: true,
          detail: { id: item.id, label: item.textContent?.trim() },
        })
      );
      this.#setOpen(false, { restoreFocus: true });
    }
  }

  customElements.define(TAG, EwMenu);
})();


/* ---- ew-popover.js ---- */
/**
 * <ew-popover> — light-DOM non-modal popover (APG Disclosure / Popover pattern).
 * Uses Popover API when available; falls back to hidden toggle. No imports. Zag.js: not used.
 * Listens for the native `toggle` event so aria-expanded never goes stale.
 */
(() => {
  const TAG = 'ew-popover';
  if (customElements.get(TAG)) return;
  let uid = 0;

  class EwPopover extends HTMLElement {
    #mo = null;
    #onDoc = (e) => {
      if (!this.#isOpen()) return;
      if (!this.contains(e.target)) this.#close();
    };
    #onToggle = () => {
      this.#syncAria();
    };

    connectedCallback() {
      this.classList.add('ew-popover');
      this.removeEventListener('click', this.#onClick);
      this.removeEventListener('keydown', this.#onKey);
      this.addEventListener('click', this.#onClick);
      this.addEventListener('keydown', this.#onKey);
      this.#upgrade();
      this.#mo?.disconnect();
      this.#mo = new MutationObserver(() => this.#upgrade());
      this.#mo.observe(this, { childList: true, subtree: true });
    }
    disconnectedCallback() {
      this.#mo?.disconnect();
      this.#mo = null;
      this.removeEventListener('click', this.#onClick);
      this.removeEventListener('keydown', this.#onKey);
      this.#panel?.removeEventListener('toggle', this.#onToggle);
      document.removeEventListener('pointerdown', this.#onDoc, true);
    }

    get #trigger() {
      return this.querySelector('.ew-popover__trigger, [popovertarget], [aria-expanded]');
    }
    get #panel() {
      return this.querySelector('.ew-popover__panel, [popover]');
    }

    #upgrade() {
      if (!this.#trigger || !this.#panel) return;
      this.#ensure();
    }

    #ensure() {
      const trigger = this.#trigger;
      const panel = this.#panel;
      if (!trigger || !panel) return;
      if (!panel.id) panel.id = `${TAG}-${++uid}`;
      trigger.setAttribute('aria-controls', panel.id);
      if (!trigger.hasAttribute('aria-expanded')) trigger.setAttribute('aria-expanded', 'false');
      if (!panel.hasAttribute('popover') && trigger.getAttribute('aria-expanded') !== 'true') {
        panel.hidden = true;
      }
      panel.removeEventListener('toggle', this.#onToggle);
      panel.addEventListener('toggle', this.#onToggle);
    }

    #isOpen() {
      const panel = this.#panel;
      if (!panel) return false;
      try {
        if (typeof panel.matches === 'function' && panel.matches(':popover-open')) return true;
      } catch {
        /* :popover-open is unsupported */
      }
      return panel.hidden === false && !panel.hasAttribute('popover');
    }

    #onClick = (e) => {
      if (e.target.closest('.ew-popover__trigger, [popovertarget]')) {
        queueMicrotask(() => this.#syncAria());
        if (!this.#panel?.hasAttribute('popover')) {
          e.preventDefault();
          this.#isOpen() ? this.#close() : this.#open();
        } else {
          document.addEventListener('pointerdown', this.#onDoc, true);
        }
      }
    };

    #onKey = (e) => {
      if (e.key === 'Escape' && this.#isOpen()) {
        e.preventDefault();
        this.#close();
        this.#trigger?.focus();
      }
    };

    #open() {
      const panel = this.#panel;
      const trigger = this.#trigger;
      if (!panel || !trigger) return;
      if (typeof panel.showPopover === 'function' && panel.hasAttribute('popover')) {
        try {
          panel.showPopover();
        } catch {
          panel.hidden = false;
        }
      } else {
        panel.hidden = false;
      }
      this.#syncAria();
      document.addEventListener('pointerdown', this.#onDoc, true);
      this.dispatchEvent(new CustomEvent('ew-popover-open', { bubbles: true }));
    }

    #close() {
      const panel = this.#panel;
      if (!panel) return;
      if (typeof panel.hidePopover === 'function' && panel.hasAttribute('popover')) {
        try {
          panel.hidePopover();
        } catch {
          panel.hidden = true;
        }
      } else {
        panel.hidden = true;
      }
      this.#syncAria();
      document.removeEventListener('pointerdown', this.#onDoc, true);
      this.dispatchEvent(new CustomEvent('ew-popover-close', { bubbles: true }));
    }

    #syncAria() {
      const open = this.#isOpen();
      this.#trigger?.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) document.addEventListener('pointerdown', this.#onDoc, true);
      else document.removeEventListener('pointerdown', this.#onDoc, true);
    }
  }

  customElements.define(TAG, EwPopover);
})();


/* ---- ew-tooltip.js ---- */
/**
 * <ew-tooltip> — light-DOM Tooltip (WAI-ARIA APG).
 * Shows on focus/hover; Escape hides; not the only accessible name. No imports. Zag.js: not used.
 */
(() => {
  const TAG = 'ew-tooltip';
  if (customElements.get(TAG)) return;
  let uid = 0;

  class EwTooltip extends HTMLElement {
    #mo = null;
    #showTimer = 0;
    #hideTimer = 0;

    connectedCallback() {
      this.classList.add('ew-tooltip');
      this.#unbind();
      this.addEventListener('pointerenter', this.#onEnter);
      this.addEventListener('pointerleave', this.#onLeave);
      this.addEventListener('focusin', this.#onEnter);
      this.addEventListener('focusout', this.#onLeave);
      this.addEventListener('keydown', this.#onKey);
      this.#upgrade();
      this.#mo?.disconnect();
      this.#mo = new MutationObserver(() => this.#upgrade());
      this.#mo.observe(this, { childList: true, subtree: true });
    }
    disconnectedCallback() {
      this.#hide();
      this.#mo?.disconnect();
      this.#mo = null;
      this.#unbind();
      clearTimeout(this.#showTimer);
      clearTimeout(this.#hideTimer);
    }
    #unbind() {
      this.removeEventListener('pointerenter', this.#onEnter);
      this.removeEventListener('pointerleave', this.#onLeave);
      this.removeEventListener('focusin', this.#onEnter);
      this.removeEventListener('focusout', this.#onLeave);
      this.removeEventListener('keydown', this.#onKey);
    }

    get #trigger() {
      return this.querySelector('button, a, [tabindex], .ew-button, .ew-icon-button');
    }
    get #tip() {
      return this.querySelector('.ew-tooltip__tip, [role="tooltip"]');
    }

    #upgrade() {
      if (!this.#tip || !this.#trigger) return;
      this.#ensure();
    }

    #ensure() {
      const tip = this.#tip;
      const trigger = this.#trigger;
      if (!tip || !trigger) return;
      if (!tip.id) tip.id = `${TAG}-${++uid}`;
      const anchorName = `--ew-tooltip-${tip.id}`;
      tip.setAttribute('role', 'tooltip');
      tip.setAttribute('popover', 'manual');
      tip.dataset.ewOpen = 'false';
      trigger.style.setProperty('anchor-name', anchorName);
      tip.style.setProperty('position-anchor', anchorName);
      if (!trigger.getAttribute('aria-describedby')?.includes(tip.id)) {
        const prev = trigger.getAttribute('aria-describedby') || '';
        trigger.setAttribute('aria-describedby', `${prev} ${tip.id}`.trim());
      }
    }

    #onEnter = () => {
      clearTimeout(this.#hideTimer);
      this.#showTimer = window.setTimeout(() => this.#show(), 300);
    };
    #onLeave = () => {
      clearTimeout(this.#showTimer);
      this.#hideTimer = window.setTimeout(() => this.#hide(), 100);
    };
    #onKey = (e) => {
      if (e.key === 'Escape') this.#hide();
    };

    #show() {
      const tip = this.#tip;
      if (!tip) return;
      if (typeof tip.showPopover === 'function') {
        try {
          tip.showPopover();
        } catch {
          /* already open */
        }
      }
      tip.dataset.ewOpen = 'true';
      tip.style.opacity = '1';
    }
    #hide() {
      const tip = this.#tip;
      if (!tip) return;
      let open = tip.dataset.ewOpen === 'true';
      try {
        open = open || tip.matches(':popover-open');
      } catch {
        /* selector unsupported */
      }
      if (!open) return;
      if (typeof tip.hidePopover === 'function') {
        try {
          tip.hidePopover();
        } catch {
          /* already closed */
        }
      }
      tip.dataset.ewOpen = 'false';
      tip.style.opacity = '';
    }
  }

  customElements.define(TAG, EwTooltip);
})();


/* ---- ew-toast.js ---- */
/**
 * <ew-toast-region> — light-DOM toast host with polite live region (APG live regions).
 * Method: region.show({ title, body, variant, timeout }). No imports. Zag.js: not used.
 * Timer pauses on hover/focus. Uses role=status only (region is already live — no nested alert).
 */
(() => {
  const TAG = 'ew-toast-region';
  if (customElements.get(TAG)) return;

  class EwToastRegion extends HTMLElement {
    connectedCallback() {
      this.classList.add('ew-toast-region');
      if (!this.hasAttribute('aria-live')) this.setAttribute('aria-live', 'polite');
      if (!this.hasAttribute('aria-relevant')) this.setAttribute('aria-relevant', 'additions');
      this.setAttribute('aria-atomic', 'false');
      for (const toast of this.querySelectorAll('.ew-toast')) this.#resume(toast);
    }

    disconnectedCallback() {
      for (const toast of this.querySelectorAll('.ew-toast')) this.#pause(toast);
    }

    /** @param {{title?: string, body: string, variant?: string, timeout?: number}} opts */
    show(opts = {}) {
      const toast = document.createElement('div');
      toast.className = 'ew-toast';
      toast.dataset.variant = opts.variant || 'info';
      // Region already has aria-live; keep a single status role (never nest role=alert).
      toast.setAttribute('role', 'status');
      if (opts.title) {
        const t = document.createElement('strong');
        t.className = 'ew-toast__title';
        t.textContent = opts.title;
        toast.appendChild(t);
      }
      const body = document.createElement('p');
      body.className = 'ew-toast__body';
      body.textContent = opts.body || '';
      toast.appendChild(body);

      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'ew-icon-button';
      close.dataset.variant = 'ghost';
      close.setAttribute('aria-label', 'Dismiss');
      close.innerHTML = '<span class="ew-icon-button__icon" aria-hidden="true">×</span>';
      close.addEventListener('click', () => this.#dismiss(toast));
      toast.appendChild(close);

      const timeout = opts.timeout ?? 5000;
      toast._ewRemaining = timeout;
      toast._ewDeadline = 0;
      toast._ewTimer = 0;

      const pause = () => this.#pause(toast);
      const resume = () => this.#resume(toast);
      toast.addEventListener('pointerenter', pause);
      toast.addEventListener('pointerleave', resume);
      toast.addEventListener('focusin', pause);
      toast.addEventListener('focusout', resume);

      this.appendChild(toast);
      if (timeout > 0) this.#resume(toast);
      this.dispatchEvent(new CustomEvent('ew-toast-show', { bubbles: true, detail: opts }));
      return toast;
    }

    #pause(toast) {
      if (!toast._ewTimer) return;
      clearTimeout(toast._ewTimer);
      toast._ewTimer = 0;
      toast._ewRemaining = Math.max(0, toast._ewDeadline - Date.now());
    }

    #resume(toast) {
      if (typeof toast._ewRemaining !== 'number' || toast._ewRemaining <= 0 || toast._ewTimer) return;
      toast._ewDeadline = Date.now() + toast._ewRemaining;
      toast._ewTimer = window.setTimeout(() => this.#dismiss(toast), toast._ewRemaining);
    }

    #dismiss(toast) {
      if (!toast.isConnected) return;
      if (toast._ewTimer) clearTimeout(toast._ewTimer);
      toast.remove();
      this.dispatchEvent(new CustomEvent('ew-toast-dismiss', { bubbles: true }));
    }
  }

  customElements.define(TAG, EwToastRegion);
})();


/* ---- ew-slider.js ---- */
/**
 * <ew-slider> — light-DOM Slider enhancing native <input type="range"> (APG).
 * Syncs optional output. Keyboard via native range. No imports. Zag.js: not used.
 *
 * Sync contract: input/change, form reset, and assignments to value/min/max/step/disabled
 * update aria-valuenow and the output. Attribute changes for those names do the same.
 */
(() => {
  const TAG = 'ew-slider';
  if (customElements.get(TAG)) return;
  let uid = 0;

  class EwSlider extends HTMLElement {
    #mo = null;
    #form = null;
    #wrapped = null;
    #listening = null;

    connectedCallback() {
      this.classList.add('ew-slider');
      this.#upgrade();
    }

    disconnectedCallback() {
      this.#teardown();
    }

    get value() {
      return this.#native?.value ?? '';
    }
    set value(next) {
      const input = this.#native;
      if (!input) return;
      input.value = next;
      this.#sync();
    }

    get #native() {
      return this.querySelector('input.ew-slider__control, input[type="range"]');
    }
    get #output() {
      return this.querySelector('.ew-slider__value, output');
    }

    #teardown() {
      this.#mo?.disconnect();
      this.#mo = null;
      this.#detachInput();
      this.#form?.removeEventListener('reset', this.#onReset);
      this.#form = null;
      this.#unwrap();
    }

    #detachInput() {
      if (!this.#listening) return;
      this.#listening.removeEventListener('input', this.#onInput);
      this.#listening.removeEventListener('change', this.#onInput);
      this.#listening = null;
    }

    #upgrade() {
      const input = this.#native;
      if (!input) {
        if (!this.#mo) {
          this.#mo = new MutationObserver(() => this.#upgrade());
          this.#mo.observe(this, { childList: true, subtree: true });
        }
        return;
      }
      this.#detachInput();
      this.#ensure(input);
      input.addEventListener('input', this.#onInput);
      input.addEventListener('change', this.#onInput);
      this.#listening = input;
      this.#wrap(input);
      this.#form?.removeEventListener('reset', this.#onReset);
      this.#form = input.form || null;
      this.#form?.addEventListener('reset', this.#onReset);
      this.#observe(input);
      this.#sync();
    }

    #ensure(input) {
      if (!input.id) input.id = `${TAG}-${++uid}`;
      if (!input.hasAttribute('min')) input.min = '0';
      if (!input.hasAttribute('max')) input.max = '100';
      const label = this.querySelector('label');
      if (label && !label.htmlFor) label.htmlFor = input.id;
    }

    #observe(input) {
      this.#mo?.disconnect();
      this.#mo = new MutationObserver(() => this.#sync());
      this.#mo.observe(input, {
        attributes: true,
        attributeFilter: ['min', 'max', 'step', 'value', 'disabled'],
      });
    }

    #wrap(input) {
      this.#unwrap();
      const host = this;
      const proto = HTMLInputElement.prototype;
      this.#wrapped = input;
      for (const key of ['value', 'min', 'max', 'step', 'disabled']) {
        const desc = Object.getOwnPropertyDescriptor(proto, key);
        if (!desc?.get || !desc?.set) continue;
        Object.defineProperty(input, key, {
          configurable: true,
          enumerable: desc.enumerable,
          get() {
            return desc.get.call(this);
          },
          set(next) {
            desc.set.call(this, next);
            host.#sync();
          },
        });
      }
    }

    #unwrap() {
      const input = this.#wrapped;
      if (!input) return;
      for (const key of ['value', 'min', 'max', 'step', 'disabled']) delete input[key];
      this.#wrapped = null;
    }

    #onInput = () => {
      this.#sync();
    };

    #onReset = () => {
      queueMicrotask(() => this.#sync());
    };

    #sync() {
      const input = this.#native;
      if (!input) return;
      input.setAttribute('aria-valuemin', input.min);
      input.setAttribute('aria-valuemax', input.max);
      input.setAttribute('aria-valuenow', input.value);
      if (input.disabled) input.setAttribute('aria-disabled', 'true');
      else input.removeAttribute('aria-disabled');
      const out = this.#output;
      if (out) out.textContent = input.value;
    }
  }

  customElements.define(TAG, EwSlider);
})();


/* ---- ew-search.js ---- */
/**
 * <ew-search> — search field with a clear button. No imports.
 * Clear hides while the field is empty, then clears, refocuses, and fires input.
 */
(() => {
  const TAG = 'ew-search';
  if (customElements.get(TAG)) return;

  class EwSearch extends HTMLElement {
    #input = null;
    #clear = null;

    connectedCallback() {
      this.classList.add('ew-search');
      if (!this.getAttribute('role')) this.setAttribute('role', 'search');
      this.#input = this.querySelector('input');
      this.#clear = this.querySelector('.ew-search__clear, [data-clear]');
      if (!this.#input || !this.#clear) return;
      this.#input.addEventListener('input', this.#sync);
      this.#input.addEventListener('keydown', this.#onKey);
      this.#clear.addEventListener('click', this.#onClear);
      this.#sync();
    }

    disconnectedCallback() {
      this.#input?.removeEventListener('input', this.#sync);
      this.#input?.removeEventListener('keydown', this.#onKey);
      this.#clear?.removeEventListener('click', this.#onClear);
    }

    #sync = () => {
      if (!this.#clear || !this.#input) return;
      this.#clear.hidden = this.#input.value.length === 0;
    };

    #onClear = () => {
      if (!this.#input) return;
      this.#input.value = '';
      this.#input.dispatchEvent(new Event('input', { bubbles: true }));
      this.#input.focus();
      this.#sync();
    };

    #onKey = (event) => {
      if (event.key === 'Escape' && this.#input?.value) {
        event.preventDefault();
        this.#onClear();
      }
    };
  }

  customElements.define(TAG, EwSearch);
})();


/* ---- ew-segmented.js ---- */
/**
 * <ew-segmented> — radiogroup with arrow-key roving. No imports.
 */
(() => {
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
      const dir = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
      if (!dir && event.key !== 'Home' && event.key !== 'End') return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
        : (index + dir + items.length) % items.length;
      this.#select(items[next]);
    };
  }

  customElements.define(TAG, EwSegmented);
})();


/* ---- ew-chip.js ---- */
/**
 * <ew-chip> — selectable and removable chips. No imports.
 */
(() => {
  const TAG = 'ew-chip';
  if (customElements.get(TAG)) return;

  class EwChip extends HTMLElement {
    connectedCallback() {
      this.classList.add('ew-chip');
      if (this.hasAttribute('aria-pressed') && !this.getAttribute('role')) this.setAttribute('role', 'button');
      if (this.getAttribute('role') === 'button' && !this.hasAttribute('tabindex')) this.tabIndex = 0;
      this.addEventListener('click', this.#onClick);
      this.addEventListener('keydown', this.#onKey);
    }

    disconnectedCallback() {
      this.removeEventListener('click', this.#onClick);
      this.removeEventListener('keydown', this.#onKey);
    }

    #onKey = (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      if (event.target !== this) return;
      event.preventDefault();
      this.click();
    };

    #onClick = (event) => {
      const remove = event.target.closest?.('.ew-chip__remove, [data-remove]');
      if (remove && this.contains(remove)) {
        this.dispatchEvent(new Event('ew-chip-remove', { bubbles: true }));
        this.remove();
        return;
      }
      if (this.hasAttribute('aria-pressed')) {
        const next = this.getAttribute('aria-pressed') !== 'true';
        this.setAttribute('aria-pressed', next ? 'true' : 'false');
        this.dispatchEvent(new Event('change', { bubbles: true }));
      }
    };
  }

  customElements.define(TAG, EwChip);
})();


/* ---- ew-code.js ---- */
/**
 * <ew-code> — copy button writes the code text. No imports.
 */
(() => {
  const TAG = 'ew-code';
  if (customElements.get(TAG)) return;

  class EwCode extends HTMLElement {
    connectedCallback() {
      this.classList.add('ew-code');
      this.addEventListener('click', this.#onClick);
    }

    disconnectedCallback() {
      this.removeEventListener('click', this.#onClick);
    }

    #onClick = async (event) => {
      const button = event.target.closest?.('.ew-code__copy, [data-copy]');
      if (!button || !this.contains(button)) return;
      const text = (this.querySelector('code') || this).innerText.replace(/\s*Copy\s*$/, '').trim();
      try {
        await navigator.clipboard.writeText(text);
        button.dataset.copied = 'true';
      } catch {
        button.dataset.copied = 'false';
      }
    };
  }

  customElements.define(TAG, EwCode);
})();


/* ---- ew-shelf.js ---- */
/**
 * <ew-shelf> — horizontal row, arrow keys, and prev/next buttons. No imports.
 */
(() => {
  const TAG = 'ew-shelf';
  if (customElements.get(TAG)) return;

  class EwShelf extends HTMLElement {
    connectedCallback() {
      this.classList.add('ew-shelf');
      this.addEventListener('keydown', this.#onKey);
      this.addEventListener('click', this.#onClick);
    }

    disconnectedCallback() {
      this.removeEventListener('keydown', this.#onKey);
      this.removeEventListener('click', this.#onClick);
    }

    #row() {
      return this.querySelector('.ew-shelf__row');
    }

    #step(dir) {
      const row = this.#row();
      if (!row) return;
      const card = row.querySelector(':scope > *');
      const amount = (card?.getBoundingClientRect().width || 180) + 12;
      const motion = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      row.scrollBy({ left: dir * amount, behavior: motion });
    }

    #onClick = (event) => {
      if (event.target.closest?.('[data-shelf="prev"]')) this.#step(-1);
      if (event.target.closest?.('[data-shelf="next"]')) this.#step(1);
    };

    #onKey = (event) => {
      if (event.key === 'ArrowRight') { event.preventDefault(); this.#step(1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); this.#step(-1); }
    };
  }

  customElements.define(TAG, EwShelf);
})();


/* ---- ew-pagination.js ---- */
/**
 * <ew-pagination> — moves aria-current when a page is chosen. No imports.
 */
(() => {
  const TAG = 'ew-pagination';
  if (customElements.get(TAG)) return;

  class EwPagination extends HTMLElement {
    connectedCallback() {
      this.classList.add('ew-pagination');
      if (!this.getAttribute('role')) this.setAttribute('role', 'navigation');
      this.addEventListener('click', this.#onClick);
    }

    disconnectedCallback() {
      this.removeEventListener('click', this.#onClick);
    }

    #pages() {
      return [...this.querySelectorAll('.ew-pagination__page')];
    }

    #onClick = (event) => {
      const page = event.target.closest?.('.ew-pagination__page');
      if (!page || !this.contains(page) || page.hasAttribute('aria-disabled')) return;
      if (page.classList.contains('ew-pagination__prev') || page.classList.contains('ew-pagination__next')) return;
      for (const item of this.#pages()) {
        if (item === page) item.setAttribute('aria-current', 'page');
        else item.removeAttribute('aria-current');
      }
      this.dispatchEvent(new Event('change', { bubbles: true }));
    };
  }

  customElements.define(TAG, EwPagination);
})();


/* ---- ew-tree.js ---- */
/**
 * <ew-tree> — light-DOM tree view (WAI-ARIA APG). No imports. Zag.js: not used.
 * Arrow keys move among visible items. Right expands. Left collapses.
 * Enter and Space select. Click selects and toggles a parent.
 */
(() => {
  const TAG = 'ew-tree';
  if (customElements.get(TAG)) return;

  class EwTree extends HTMLElement {
    #mo = null;

    connectedCallback() {
      this.classList.add('ew-tree');
      if (!this.getAttribute('role')) this.setAttribute('role', 'tree');
      this.addEventListener('click', this.#onClick);
      this.addEventListener('keydown', this.#onKey);
      this.#sync();
      this.#mo?.disconnect();
      this.#mo = new MutationObserver(() => this.#sync());
      this.#mo.observe(this, { childList: true, subtree: true });
    }

    disconnectedCallback() {
      this.#mo?.disconnect();
      this.#mo = null;
      this.removeEventListener('click', this.#onClick);
      this.removeEventListener('keydown', this.#onKey);
    }

    #items() {
      return [...this.querySelectorAll('[role="treeitem"]')];
    }

    #group(item) {
      return [...item.children].find(
        (el) => el.getAttribute?.('role') === 'group' || el.classList?.contains('ew-tree__group')
      );
    }

    #visible(item) {
      let parent = item.parentElement?.closest('[role="treeitem"]');
      while (parent && this.contains(parent)) {
        if (parent.getAttribute('aria-expanded') === 'false') return false;
        parent = parent.parentElement?.closest('[role="treeitem"]');
      }
      return true;
    }

    #visibleItems() {
      return this.#items().filter((item) => this.#visible(item));
    }

    #sync() {
      const items = this.#items();
      const visible = items.filter((item) => this.#visible(item));
      let current = visible.find((item) => item.tabIndex === 0) || visible[0];
      for (const item of items) {
        const group = this.#group(item);
        if (group) group.hidden = item.getAttribute('aria-expanded') === 'false';
        item.tabIndex = item === current ? 0 : -1;
      }
    }

    #focus(item) {
      if (!item) return;
      for (const other of this.#items()) other.tabIndex = other === item ? 0 : -1;
      item.focus();
    }

    #select(item) {
      for (const other of this.#items()) {
        other.setAttribute('aria-selected', other === item ? 'true' : 'false');
      }
      this.#focus(item);
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }

    #setExpanded(item, open) {
      if (!item.hasAttribute('aria-expanded')) return;
      item.setAttribute('aria-expanded', open ? 'true' : 'false');
      this.#sync();
    }

    #onClick = (event) => {
      const item = event.target.closest?.('[role="treeitem"]');
      if (!item || !this.contains(item)) return;
      this.#select(item);
      if (item.hasAttribute('aria-expanded')) {
        this.#setExpanded(item, item.getAttribute('aria-expanded') !== 'true');
      }
    };

    #onKey = (event) => {
      const current = event.target.closest?.('[role="treeitem"]');
      if (!current || !this.contains(current)) return;
      const items = this.#visibleItems();
      const index = items.indexOf(current);
      if (index < 0) return;
      const key = event.key;
      if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Home' || key === 'End') {
        event.preventDefault();
        const next =
          key === 'ArrowDown' ? items[Math.min(items.length - 1, index + 1)] :
          key === 'ArrowUp' ? items[Math.max(0, index - 1)] :
          key === 'Home' ? items[0] :
          items[items.length - 1];
        this.#focus(next);
      } else if (key === 'ArrowRight') {
        event.preventDefault();
        if (current.getAttribute('aria-expanded') === 'false') this.#setExpanded(current, true);
        else {
          const child = this.#group(current)?.querySelector('[role="treeitem"]');
          if (child) this.#focus(child);
        }
      } else if (key === 'ArrowLeft') {
        event.preventDefault();
        if (current.getAttribute('aria-expanded') === 'true') this.#setExpanded(current, false);
        else {
          const parent = current.parentElement?.closest('[role="treeitem"]');
          if (parent && this.contains(parent)) this.#focus(parent);
        }
      } else if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        this.#select(current);
      }
    };
  }

  customElements.define(TAG, EwTree);
})();


/* ---- ew-combobox.js ---- */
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


/* ---- ew-number-field.js ---- */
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


/* ---- ew-file-drop.js ---- */
/**
 * <ew-file-drop> — drop target around a native file input. No imports.
 * Drop assigns input.files, fires change, and lists the names.
 */
(() => {
  const TAG = 'ew-file-drop';
  if (customElements.get(TAG)) return;

  class EwFileDrop extends HTMLElement {
    #input = null;
    #list = null;
    #bound = false;
    #mo = null;

    connectedCallback() {
      this.classList.add('ew-file-drop');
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
      this.#input?.removeEventListener('change', this.#render);
      this.removeEventListener('dragenter', this.#over);
      this.removeEventListener('dragover', this.#over);
      this.removeEventListener('dragleave', this.#leave);
      this.removeEventListener('drop', this.#drop);
      this.#bound = false;
      this.#input = null;
      this.#list = null;
    }

    #upgrade() {
      const input = this.querySelector('input[type="file"]');
      const list = this.querySelector('.ew-file-drop__files');
      if (!input) return;
      if (this.#bound && this.#input === input) {
        this.#list = list;
        return;
      }
      this.#teardown();
      this.#input = input;
      this.#list = list;
      this.#input.addEventListener('change', this.#render);
      this.addEventListener('dragenter', this.#over);
      this.addEventListener('dragover', this.#over);
      this.addEventListener('dragleave', this.#leave);
      this.addEventListener('drop', this.#drop);
      this.#bound = true;
    }

    #over = (event) => {
      event.preventDefault();
      this.dataset.drag = 'true';
    };

    #leave = (event) => {
      if (!this.contains(event.relatedTarget)) delete this.dataset.drag;
    };

    #drop = (event) => {
      event.preventDefault();
      delete this.dataset.drag;
      if (!this.#input || !event.dataTransfer) return;
      const incoming = [...event.dataTransfer.files];
      const files = this.#input.multiple ? incoming : incoming.slice(0, 1);
      const transfer = new DataTransfer();
      for (const file of files) transfer.items.add(file);
      this.#input.files = transfer.files;
      this.#input.dispatchEvent(new Event('change', { bubbles: true }));
    };

    #render = () => {
      if (!this.#list || !this.#input) return;
      this.#list.replaceChildren();
      for (const file of this.#input.files || []) {
        const item = document.createElement('li');
        item.textContent = file.name;
        this.#list.append(item);
      }
    };
  }

  customElements.define(TAG, EwFileDrop);
})();


/* ---- ew-split.js ---- */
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
