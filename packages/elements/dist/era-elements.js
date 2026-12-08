/* era-elements.js — Era Widgets light-DOM WC. Generated/copied by scripts/bundle-elements.mjs. Must import nothing. */
/* Bundle of Tabs, Select, Menu, Popover, Tooltip, Toast, Slider, and scheduling. Zag.js not used. */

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
      if (toast._ewRemaining <= 0 || toast._ewTimer) return;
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


/* ---- ew-calendar.js ---- */
/* global addDays, addMonths, compareDates, daysInMonth, formatDate, formatISODate, formatTime, monthGrid, parseISODate, startOfWeek, weekDates, weekStartFromLocale */
/**
 * Scheduling family: ew-calendar, ew-date-picker, ew-date-range, ew-time-picker, ew-week, ew-agenda.
 * Date math is inlined from dates.mjs at build time. No imports. Zag.js is not used.
 * Native date and time inputs stay the form value. The grid exists because a native
 * input cannot show events, ranges, unavailable days, or a week schedule.
 */
(() => {
  /**
 * Date-only arithmetic. ISO dates stay civil dates: no local timezone conversion.
 * A date-only string is never parsed with `new Date(iso)`, which is UTC midnight
 * and shifts the calendar day in timezones behind UTC.
 */

const MONTH_LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function isLeapYear(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function daysInMonth(year, month) {
  if (month === 2 && isLeapYear(year)) return 29;
  return MONTH_LENGTHS[month - 1];
}

function parseISODate(value) {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

function formatISODate(date) {
  const year = String(date.year).padStart(4, '0');
  const month = String(date.month).padStart(2, '0');
  const day = String(date.day).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function toUTCDate(date) {
  return new Date(Date.UTC(date.year, date.month - 1, date.day));
}

function compareDates(a, b) {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

function addDays(date, amount) {
  const utc = new Date(Date.UTC(date.year, date.month - 1, date.day + amount));
  return { year: utc.getUTCFullYear(), month: utc.getUTCMonth() + 1, day: utc.getUTCDate() };
}

function addMonths(date, amount) {
  const index = date.year * 12 + (date.month - 1) + amount;
  const year = Math.floor(index / 12);
  const month = index - year * 12 + 1;
  return { year, month, day: Math.min(date.day, daysInMonth(year, month)) };
}

function weekday(date) {
  return toUTCDate(date).getUTCDay();
}

function startOfWeek(date, weekStartsOn) {
  const delta = (weekday(date) - weekStartsOn + 7) % 7;
  return addDays(date, -delta);
}

function monthGrid(year, month, weekStartsOn) {
  const start = startOfWeek({ year, month, day: 1 }, weekStartsOn);
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

function weekDates(anchor, weekStartsOn) {
  const start = startOfWeek(anchor, weekStartsOn);
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

/** Intl firstDay is 1–7 (Monday–Sunday). Returns 0–6, Sunday = 0. */
function weekStartFromLocale(locale) {
  try {
    const loc = new Intl.Locale(locale || 'en');
    const info = typeof loc.getWeekInfo === 'function' ? loc.getWeekInfo() : loc.weekInfo;
    if (info && Number.isInteger(info.firstDay)) return info.firstDay % 7;
  } catch {
    /* Unknown locale tags fall back to Sunday. */
  }
  return 0;
}

function formatDate(date, locale, options) {
  return new Intl.DateTimeFormat(locale || undefined, {
    timeZone: 'UTC',
    ...options,
  }).format(toUTCDate(date));
}

function parseTime(value) {
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value || '');
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

function formatTime(value, locale) {
  const time = parseTime(value);
  if (!time) return value || '';
  return new Intl.DateTimeFormat(locale || undefined, {
    timeZone: 'UTC',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(Date.UTC(1970, 0, 1, time.hour, time.minute)));
}

  let uid = 0;
  const nextId = (prefix) => `${prefix}-${++uid}`;

  function localeOf(el) {
    return el.getAttribute('locale') || document.documentElement.lang || undefined;
  }

  function weekStartOf(el) {
    const raw = el.getAttribute('week-start');
    if (raw != null && raw !== '' && raw !== 'locale') {
      const value = Number(raw);
      if (value >= 0 && value <= 6) return value;
    }
    return weekStartFromLocale(localeOf(el));
  }

  function listedDates(value) {
    return String(value || '')
      .split(/[\s,]+/)
      .map(parseISODate)
      .filter(Boolean);
  }

  function sameDate(a, b) {
    return Boolean(a && b && compareDates(a, b) === 0);
  }

  function isoMonth(date) {
    return `${String(date.year).padStart(4, '0')}-${String(date.month).padStart(2, '0')}`;
  }

  function todayDate() {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  }

  function weekdayLabel(index, locale, width) {
    return formatDate({ year: 2023, month: 1, day: 1 + index }, locale, { weekday: width });
  }

  function eventsByDate(list) {
    const map = new Map();
    if (!list) return map;
    for (const item of list.querySelectorAll('[data-date]')) {
      const iso = item.getAttribute('data-date');
      if (!parseISODate(iso)) continue;
      const bucket = map.get(iso) || [];
      bucket.push(item);
      map.set(iso, bucket);
    }
    return map;
  }

  function ensureSources(host, className) {
    let list = host.querySelector(`:scope > .${className}`);
    if (!list) {
      list = document.createElement('ul');
      list.className = className;
      const existing = [...host.querySelectorAll('[data-date]')];
      host.append(list);
      for (const item of existing) {
        if (!list.contains(item)) list.append(item);
      }
    }
    list.hidden = true;
    return list;
  }

  function afterParse(run) {
  if (document.readyState !== 'loading') run();
  else document.addEventListener('DOMContentLoaded', run, { once: true });
}

function viewOf(host, className) {
    let view = host.querySelector(`:scope > .${className}`);
    if (!view) {
      view = document.createElement('div');
      view.className = className;
      host.prepend(view);
    }
    return view;
  }

  class EwCalendar extends HTMLElement {
    #rendering = false;
    #pendingFocus = '';
    #booted = false;
    #sources = null;
    #mo = null;

    static get observedAttributes() {
      return ['value', 'start', 'end', 'month', 'locale', 'week-start', 'min', 'max', 'disabled-dates', 'unavailable-dates', 'data-selection'];
    }

    connectedCallback() {
      this.classList.add('ew-calendar');
      afterParse(() => this.#boot());
    }

    #boot() {
      if (!this.isConnected || this.#booted) return;
      this.#booted = true;
      this.#sources = ensureSources(this, 'ew-calendar__sources');
      this.#render();
      this.#observe();
      this.addEventListener('click', this.#onClick);
      this.addEventListener('change', this.#onSelect);
      this.addEventListener('keydown', this.#onKey);
    }

    disconnectedCallback() {
      this.#booted = false;
      this.#mo?.disconnect();
      this.removeEventListener('click', this.#onClick);
      this.removeEventListener('change', this.#onSelect);
      this.removeEventListener('keydown', this.#onKey);
    }

    attributeChangedCallback() {
      if (this.#rendering || !this.isConnected) return;
      this.#render();
    }

    #observe() {
      this.#mo?.disconnect();
      this.#mo = new MutationObserver(() => {
        if (!this.#rendering) this.#render();
      });
      this.#mo.observe(this.#sources, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-date'] });
    }

    #visible() {
      const fromAttr = parseISODate(`${this.getAttribute('month') || ''}-01`);
      if (fromAttr) return fromAttr;
      return parseISODate(this.getAttribute('value') || '') || parseISODate(this.getAttribute('start') || '') || todayDate();
    }

    #focusDate(grid) {
      const pending = parseISODate(this.#pendingFocus);
      if (pending && grid.some((day) => sameDate(day, pending))) return pending;
      const selected = parseISODate(this.getAttribute('value') || '') || parseISODate(this.getAttribute('start') || '');
      if (selected && grid.some((day) => sameDate(day, selected))) return selected;
      const today = todayDate();
      if (grid.some((day) => sameDate(day, today))) return today;
      return grid.find((day) => day.month === this.#visible().month && day.day === 1) || grid[0];
    }

    #render() {
      if (this.#rendering) return;
      this.#rendering = true;
      const hadFocus = this.contains(document.activeElement) || Boolean(this.#pendingFocus);
      try {
        const locale = localeOf(this);
        const weekStartsOn = weekStartOf(this);
        const visible = this.#visible();
        const monthValue = isoMonth(visible);
        if (this.getAttribute('month') !== monthValue) this.setAttribute('month', monthValue);
        const grid = monthGrid(visible.year, visible.month, weekStartsOn);
        const focus = this.#focusDate(grid);
        const selected = parseISODate(this.getAttribute('value') || '');
        const rangeStart = parseISODate(this.getAttribute('start') || '');
        const rangeEnd = parseISODate(this.getAttribute('end') || '');
        const min = parseISODate(this.getAttribute('min') || '');
        const max = parseISODate(this.getAttribute('max') || '');
        const disabled = listedDates(this.getAttribute('disabled-dates'));
        const unavailable = listedDates(this.getAttribute('unavailable-dates'));
        const events = eventsByDate(this.#sources);
        const today = todayDate();
        const rangeMode = this.getAttribute('data-selection') === 'range';
        const monthId = this.querySelector('.ew-calendar__month')?.id || nextId('ew-month');
        const yearId = this.querySelector('.ew-calendar__year')?.id || nextId('ew-year');
        const view = viewOf(this, 'ew-calendar__view');
        view.replaceChildren();

        const header = document.createElement('div');
        header.className = 'ew-calendar__header';
        header.append(
          navButton('prev', 'Previous month'),
          periodSelects(visible, locale, monthId, yearId, min, max),
          navButton('next', 'Next month'),
        );

        const table = document.createElement('table');
        table.className = 'ew-calendar__grid';
        const caption = document.createElement('caption');
        caption.className = 'ew-calendar__sr';
        caption.textContent = formatDate({ year: visible.year, month: visible.month, day: 1 }, locale, { month: 'long', year: 'numeric' });
        const head = document.createElement('thead');
        const headRow = document.createElement('tr');
        for (let index = 0; index < 7; index += 1) {
          const dayIndex = (weekStartsOn + index) % 7;
          const th = document.createElement('th');
          th.scope = 'col';
          th.abbr = weekdayLabel(dayIndex, locale, 'long');
          th.textContent = weekdayLabel(dayIndex, locale, 'short');
          headRow.append(th);
        }
        head.append(headRow);
        const body = document.createElement('tbody');
        for (let row = 0; row < 6; row += 1) {
          const tr = document.createElement('tr');
          for (let col = 0; col < 7; col += 1) {
            const day = grid[row * 7 + col];
            tr.append(dayCell({
              day, locale, today, selected, rangeStart, rangeEnd, rangeMode, min, max, disabled, unavailable, events, focus,
              visibleMonth: visible.month,
            }));
          }
          body.append(tr);
        }
        table.append(caption, head, body);
        view.append(header, table);
        if (hadFocus) {
          const next = this.querySelector(`.ew-calendar__day[data-date="${formatISODate(focus)}"]`);
          next?.focus();
        }
        this.#pendingFocus = '';
      } finally {
        this.#rendering = false;
      }
    }

    #move(next) {
      this.#pendingFocus = formatISODate(next);
      const month = isoMonth(next);
      if (this.getAttribute('month') !== month) this.setAttribute('month', month);
      else this.#render();
    }

    #choose(iso) {
      const day = parseISODate(iso);
      if (!day) return;
      if (this.getAttribute('data-selection') === 'range') {
        const start = parseISODate(this.getAttribute('start') || '');
        const end = parseISODate(this.getAttribute('end') || '');
        if (!start || end) {
          this.setAttribute('start', iso);
          this.removeAttribute('end');
        } else if (compareDates(day, start) < 0) {
          this.setAttribute('end', formatISODate(start));
          this.setAttribute('start', iso);
        } else {
          this.setAttribute('end', iso);
        }
      } else {
        this.setAttribute('value', iso);
      }
      if (isoMonth(day) !== this.getAttribute('month')) this.setAttribute('month', isoMonth(day));
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }

    #onClick = (event) => {
      const nav = event.target.closest?.('[data-nav]');
      if (nav && this.contains(nav)) {
        const amount = nav.dataset.nav === 'prev' ? -1 : 1;
        const next = addMonths(this.#visible(), amount);
        this.#pendingFocus = formatISODate(next);
        this.setAttribute('month', isoMonth(next));
        return;
      }
      const day = event.target.closest?.('.ew-calendar__day');
      if (!day || !this.contains(day) || day.getAttribute('aria-disabled') === 'true') return;
      this.#choose(day.dataset.date);
    };

    #onSelect = (event) => {
      const target = event.target;
      if (!(target instanceof HTMLSelectElement) || !this.contains(target)) return;
      const visible = this.#visible();
      const month = target.classList.contains('ew-calendar__month') ? Number(target.value) : visible.month;
      const year = target.classList.contains('ew-calendar__year') ? Number(target.value) : visible.year;
      const next = { year, month, day: Math.min(visible.day, daysInMonth(year, month)) };
      this.#pendingFocus = formatISODate(next);
      this.setAttribute('month', isoMonth(next));
    };

    #onKey = (event) => {
      const day = event.target.closest?.('.ew-calendar__day');
      if (!day || !this.contains(day)) return;
      const current = parseISODate(day.dataset.date);
      if (!current) return;
      let next = null;
      if (event.key === 'ArrowLeft') next = addDays(current, -1);
      else if (event.key === 'ArrowRight') next = addDays(current, 1);
      else if (event.key === 'ArrowUp') next = addDays(current, -7);
      else if (event.key === 'ArrowDown') next = addDays(current, 7);
      else if (event.key === 'Home') next = startOfWeek(current, weekStartOf(this));
      else if (event.key === 'End') next = addDays(startOfWeek(current, weekStartOf(this)), 6);
      else if (event.key === 'PageUp') next = addMonths(current, event.shiftKey ? -12 : -1);
      else if (event.key === 'PageDown') next = addMonths(current, event.shiftKey ? 12 : 1);
      if (!next) return;
      event.preventDefault();
      this.#move(next);
    };
  }

function navButton(dir, label, className = 'ew-calendar__nav') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.dataset.nav = dir;
  button.setAttribute('aria-label', label);
  button.textContent = dir === 'prev' ? '‹' : '›';
  return button;
}

  function periodSelects(visible, locale, monthId, yearId, min, max) {
    const wrap = document.createElement('div');
    wrap.className = 'ew-calendar__period';
    const monthLabel = document.createElement('label');
    monthLabel.className = 'ew-calendar__sr';
    monthLabel.htmlFor = monthId;
    monthLabel.textContent = 'Month';
    const month = document.createElement('select');
    month.id = monthId;
    month.className = 'ew-calendar__month';
    for (let value = 1; value <= 12; value += 1) {
      const option = document.createElement('option');
      option.value = String(value);
      option.textContent = formatDate({ year: 2026, month: value, day: 1 }, locale, { month: 'long' });
      option.selected = value === visible.month;
      month.append(option);
    }
    const yearLabel = document.createElement('label');
    yearLabel.className = 'ew-calendar__sr';
    yearLabel.htmlFor = yearId;
    yearLabel.textContent = 'Year';
    const year = document.createElement('select');
    year.id = yearId;
    year.className = 'ew-calendar__year';
    const start = Math.min(visible.year - 5, min?.year ?? visible.year);
    const end = Math.max(visible.year + 5, max?.year ?? visible.year);
    for (let value = start; value <= end; value += 1) {
      const option = document.createElement('option');
      option.value = String(value);
      option.textContent = formatDate({ year: value, month: 1, day: 1 }, locale, { year: 'numeric' });
      option.selected = value === visible.year;
      year.append(option);
    }
    wrap.append(monthLabel, month, yearLabel, year);
    return wrap;
  }

  function dayCell(state) {
    const iso = formatISODate(state.day);
    const td = document.createElement('td');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ew-calendar__day';
    button.dataset.date = iso;
    if (state.day.month !== state.visibleMonth) button.dataset.outside = 'true';
    const closed = listed(state.disabled, state.day) || outOfBounds(state.day, state.min, state.max);
    const unavailable = listed(state.unavailable, state.day);
    if (closed || unavailable) button.setAttribute('aria-disabled', 'true');
    if (unavailable) button.dataset.unavailable = 'true';
    if (sameDate(state.day, state.today)) {
      button.classList.add('is-today');
      button.setAttribute('aria-current', 'date');
    }
    const inRange = state.rangeStart && state.rangeEnd && between(state.day, state.rangeStart, state.rangeEnd);
    if (inRange) button.dataset.inRange = 'true';
    if (state.rangeMode && (sameDate(state.day, state.rangeStart) || sameDate(state.day, state.rangeEnd))) {
      button.setAttribute('aria-pressed', 'true');
    }
    if (!state.rangeMode && sameDate(state.day, state.selected)) button.setAttribute('aria-pressed', 'true');
    button.tabIndex = sameDate(state.day, state.focus) ? 0 : -1;
    const count = state.events.get(iso)?.length || 0;
    const number = document.createElement('span');
    number.className = 'ew-calendar__num';
    number.textContent = String(state.day.day);
    button.append(number);
    if (count) {
      const mark = document.createElement('span');
      mark.className = 'ew-calendar__mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = ` ${count}`;
      button.append(mark);
    }
    const notes = [count ? `${state.day.day} ${count}` : String(state.day.day), formatDate(state.day, state.locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })];
    if (sameDate(state.day, state.today)) notes.push('today');
    if (count) notes.push(`${count} ${count === 1 ? 'event' : 'events'}`);
    if (unavailable) notes.push('unavailable');
    else if (closed) notes.push('disabled');
    button.setAttribute('aria-label', notes.join(', '));
    td.append(button);
    return td;
  }

function listed(dates, day) {
    return dates.some((item) => sameDate(item, day));
  }

  function outOfBounds(day, min, max) {
    if (min && compareDates(day, min) < 0) return true;
    if (max && compareDates(day, max) > 0) return true;
    return false;
  }

  function between(day, start, end) {
    const [from, to] = compareDates(start, end) <= 0 ? [start, end] : [end, start];
    return compareDates(day, from) >= 0 && compareDates(day, to) <= 0;
  }

  class EwDatePicker extends HTMLElement {
    #syncing = false;
    #booted = false;
    #input = null;
    #panel = null;
    #button = null;
    #calendar = null;

    connectedCallback() {
      this.classList.add('ew-date-picker');
      afterParse(() => this.#boot());
    }

    #boot() {
      if (!this.isConnected || this.#booted) return;
      this.#input = this.querySelector('input[type="date"]');
      if (!this.#input) return;
      this.#booted = true;
      this.#input.classList.add('ew-date-picker__native');
      this.#button = this.querySelector('.ew-date-picker__open');
      if (!this.#button) {
        this.#button = document.createElement('button');
        this.#button.type = 'button';
        this.#button.className = 'ew-date-picker__open';
        this.#button.textContent = 'Calendar';
        this.#input.after(this.#button);
      }
      this.#panel = this.querySelector('.ew-date-picker__panel');
      if (!this.#panel) {
        this.#panel = document.createElement('div');
        this.#panel.className = 'ew-date-picker__panel';
        this.#panel.setAttribute('popover', 'auto');
        this.append(this.#panel);
      }
      if (!this.#panel.id) this.#panel.id = this.#input.id ? `${this.#input.id}-cal` : nextId('ew-date');
      this.#button.setAttribute('aria-haspopup', 'dialog');
      this.#button.setAttribute('aria-controls', this.#panel.id);
      this.#button.setAttribute('aria-expanded', 'false');
      this.#calendar = this.#panel.querySelector('ew-calendar');
      if (!this.#calendar) {
        this.#calendar = document.createElement('ew-calendar');
        this.#calendar.className = 'ew-calendar';
        this.#panel.append(this.#calendar);
      }
      this.#copy();
      this.#button.addEventListener('click', this.#toggle);
      this.#input.addEventListener('change', this.#fromInput);
      this.#calendar.addEventListener('change', this.#fromCalendar);
      this.#panel.addEventListener('toggle', this.#toggled);
      this.addEventListener('keydown', this.#onKey);
    }

    disconnectedCallback() {
      this.#booted = false;
      this.#button?.removeEventListener('click', this.#toggle);
      this.#input?.removeEventListener('change', this.#fromInput);
      this.#calendar?.removeEventListener('change', this.#fromCalendar);
      this.#panel?.removeEventListener('toggle', this.#toggled);
      this.removeEventListener('keydown', this.#onKey);
    }

    #copy() {
      const input = this.#input;
      const calendar = this.#calendar;
      if (input.value) calendar.setAttribute('value', input.value);
      if (input.min) calendar.setAttribute('min', input.min);
      if (input.max) calendar.setAttribute('max', input.max);
      for (const name of ['locale', 'week-start', 'disabled-dates', 'unavailable-dates']) {
        if (this.hasAttribute(name)) calendar.setAttribute(name, this.getAttribute(name));
      }
      if (input.value) calendar.setAttribute('month', input.value.slice(0, 7));
    }

    #toggle = () => {
      const panel = this.#panel;
      if (typeof panel.showPopover === 'function') {
        if (panel.matches(':popover-open')) panel.hidePopover();
        else panel.showPopover();
      } else {
        panel.hidden = !panel.hidden;
        this.#button.setAttribute('aria-expanded', panel.hidden ? 'false' : 'true');
      }
    };

    #toggled = () => {
      const open = this.#panel.matches(':popover-open');
      this.#button.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) this.#panel.querySelector('.ew-calendar__day[tabindex="0"]')?.focus();
    };

    #fromInput = () => {
      if (this.#syncing) return;
      this.#syncing = true;
      if (this.#input.value) {
        this.#calendar.setAttribute('value', this.#input.value);
        this.#calendar.setAttribute('month', this.#input.value.slice(0, 7));
      } else {
        this.#calendar.removeAttribute('value');
      }
      this.#syncing = false;
    };

    #fromCalendar = (event) => {
      if (event.target !== this.#calendar || this.#syncing) return;
      this.#syncing = true;
      this.#input.value = this.#calendar.getAttribute('value') || '';
      this.#input.dispatchEvent(new Event('change', { bubbles: true }));
      this.#syncing = false;
      if (typeof this.#panel.hidePopover === 'function' && this.#panel.matches(':popover-open')) this.#panel.hidePopover();
      this.dispatchEvent(new Event('change', { bubbles: true }));
    };

    #onKey = (event) => {
      if (event.key === 'Escape' && this.#panel.matches(':popover-open')) {
        this.#panel.hidePopover();
        this.#button.focus();
      }
    };
  }

  class EwDateRange extends HTMLElement {
    #syncing = false;
    #booted = false;

    connectedCallback() {
      this.classList.add('ew-date-range');
      afterParse(() => this.#boot());
    }

    disconnectedCallback() {
      this.#booted = false;
    }

    #boot() {
      if (!this.isConnected || this.#booted) return;
      const start = this.querySelector('input.ew-date-range__start, input[name="start"], input[type="date"]');
      const end = this.querySelector('input.ew-date-range__end') || [...this.querySelectorAll('input[type="date"]')][1];
      if (start) start.classList.add('ew-date-range__start');
      if (end) end.classList.add('ew-date-range__end');
      this.#booted = true;
      let calendar = this.querySelector('ew-calendar');
      if (!calendar) {
        calendar = document.createElement('ew-calendar');
        calendar.className = 'ew-calendar';
        this.append(calendar);
      }
      calendar.setAttribute('data-selection', 'range');
      this.#push(start, end, calendar);
      start?.addEventListener('change', () => this.#push(start, end, calendar));
      end?.addEventListener('change', () => this.#push(start, end, calendar));
      calendar.addEventListener('change', (event) => {
        if (event.target !== calendar || this.#syncing) return;
        this.#syncing = true;
        if (start) start.value = calendar.getAttribute('start') || '';
        if (end) end.value = calendar.getAttribute('end') || '';
        start?.dispatchEvent(new Event('change', { bubbles: true }));
        this.#syncing = false;
        this.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }

    #push(start, end, calendar) {
      if (this.#syncing) return;
      this.#syncing = true;
      if (start?.value) calendar.setAttribute('start', start.value);
      else calendar.removeAttribute('start');
      if (end?.value) calendar.setAttribute('end', end.value);
      else calendar.removeAttribute('end');
      const month = (start?.value || end?.value || '').slice(0, 7);
      if (month) calendar.setAttribute('month', month);
      for (const name of ['locale', 'week-start', 'min', 'max', 'month', 'disabled-dates', 'unavailable-dates']) {
        if (this.hasAttribute(name)) calendar.setAttribute(name, this.getAttribute(name));
      }
      this.#syncing = false;
    }
  }

  class EwTimePicker extends HTMLElement {
    #booted = false;

    connectedCallback() {
      this.classList.add('ew-time-picker');
      afterParse(() => this.#boot());
    }

    #boot() {
      if (!this.isConnected || this.#booted) return;
      const input = this.querySelector('input[type="time"]');
      if (!input) return;
      this.#booted = true;
      input.classList.add('ew-time-picker__control');
      const slots = [...this.querySelectorAll('.ew-time-picker__slot')];
      const locale = localeOf(this);
      slots.forEach((slot, index) => {
        if (!slot.hasAttribute('role')) slot.setAttribute('role', 'option');
        if (!slot.textContent.trim() && slot.dataset.time) slot.textContent = formatTime(slot.dataset.time, locale);
        slot.tabIndex = index === 0 ? 0 : -1;
        slot.setAttribute('aria-selected', slot.dataset.time === input.value ? 'true' : 'false');
      });
      const list = this.querySelector('.ew-time-picker__slots');
      if (list && !list.hasAttribute('role')) list.setAttribute('role', 'listbox');
      this.addEventListener('click', (event) => {
        const slot = event.target.closest?.('.ew-time-picker__slot');
        if (!slot || !this.contains(slot)) return;
        this.#select(input, slots, slot);
      });
      list?.addEventListener('keydown', (event) => {
        const current = slots.indexOf(document.activeElement);
        if (current < 0) return;
        let next;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = Math.min(slots.length - 1, current + 1);
        else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = Math.max(0, current - 1);
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = slots.length - 1;
        else return;
        event.preventDefault();
        this.#select(input, slots, slots[next]);
        slots[next].focus();
      });
    }

    #select(input, slots, slot) {
      input.value = slot.dataset.time || input.value;
      for (const item of slots) {
        const on = item === slot;
        item.setAttribute('aria-selected', on ? 'true' : 'false');
        item.tabIndex = on ? 0 : -1;
      }
      input.dispatchEvent(new Event('change', { bubbles: true }));
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  class EwWeek extends HTMLElement {
    #rendering = false;
    #pendingFocus = '';
    #booted = false;
    #sources = null;
    #mo = null;

    static get observedAttributes() {
      return ['value', 'locale', 'week-start'];
    }

    connectedCallback() {
      this.classList.add('ew-week');
      afterParse(() => this.#boot());
    }

    #boot() {
      if (!this.isConnected || this.#booted) return;
      this.#booted = true;
      this.#sources = ensureSources(this, 'ew-week__sources');
      this.#render();
      this.#mo = new MutationObserver(() => {
        if (!this.#rendering) this.#render();
      });
      this.#mo.observe(this.#sources, { childList: true, subtree: true });
      this.addEventListener('click', this.#onClick);
      this.addEventListener('keydown', this.#onKey);
    }

    disconnectedCallback() {
      this.#booted = false;
      this.#mo?.disconnect();
      this.removeEventListener('click', this.#onClick);
      this.removeEventListener('keydown', this.#onKey);
    }

    attributeChangedCallback() {
      if (this.#rendering || !this.isConnected) return;
      this.#render();
    }

    #anchor() {
      return parseISODate(this.getAttribute('value') || '') || todayDate();
    }

    #render() {
      if (this.#rendering) return;
      this.#rendering = true;
      const hadFocus = this.contains(document.activeElement);
      const focusDate = document.activeElement?.closest?.('[data-date]')?.dataset.date || '';
      try {
        const locale = localeOf(this);
        const days = weekDates(this.#anchor(), weekStartOf(this));
        const events = eventsByDate(this.#sources);
        const view = viewOf(this, 'ew-week__view');
        view.replaceChildren();
        const header = document.createElement('div');
        header.className = 'ew-week__header';
        const title = document.createElement('h2');
        title.className = 'ew-week__title';
        title.textContent = `${formatDate(days[0], locale, { month: 'short', day: 'numeric' })} – ${formatDate(days[6], locale, { month: 'short', day: 'numeric', year: 'numeric' })}`;
        header.append(navButton('prev', 'Previous week', 'ew-week__nav'), title, navButton('next', 'Next week', 'ew-week__nav'));
        const scroller = document.createElement('div');
        scroller.className = 'ew-week__scroller';
        const grid = document.createElement('div');
        grid.className = 'ew-week__grid';
        grid.setAttribute('role', 'grid');
        grid.setAttribute('aria-label', title.textContent);
        const row = document.createElement('div');
        row.className = 'ew-week__row';
        row.setAttribute('role', 'row');
        for (const day of days) {
          const iso = formatISODate(day);
          const cell = document.createElement('div');
          cell.className = 'ew-week__day';
          cell.setAttribute('role', 'gridcell');
          cell.dataset.date = iso;
          cell.tabIndex = iso === formatISODate(this.#anchor()) ? 0 : -1;
          if (sameDate(day, todayDate())) cell.setAttribute('aria-current', 'date');
          if (iso === this.getAttribute('value')) cell.setAttribute('aria-selected', 'true');
          const name = document.createElement('span');
          name.className = 'ew-week__date';
          name.textContent = formatDate(day, locale, { weekday: 'short', day: 'numeric' });
          cell.append(name);
          const items = events.get(iso) || [];
          if (!items.length) {
            const empty = document.createElement('p');
            empty.className = 'ew-week__empty';
            empty.textContent = 'Open';
            cell.append(empty);
          }
          for (const item of items) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'ew-week__event';
            button.dataset.date = iso;
            if (item.dataset.time) button.dataset.time = item.dataset.time;
            if (item.dataset.id) button.dataset.id = item.dataset.id;
            const when = item.dataset.time ? formatTime(item.dataset.time, locale) : '';
            button.textContent = when ? `${when} ${item.textContent.trim()}` : item.textContent.trim();
            cell.append(button);
          }
          row.append(cell);
        }
        grid.append(row);
        scroller.append(grid);
        view.append(header, scroller);
        if (hadFocus || this.#pendingFocus) {
          const iso = this.#pendingFocus || focusDate;
          const next = iso ? this.querySelector(`.ew-week__day[data-date="${iso}"]`) : this.querySelector('.ew-week__day[tabindex="0"]');
          next?.focus();
        }
        this.#pendingFocus = '';
      } finally {
        this.#rendering = false;
      }
    }

    #shift(amount) {
      const next = formatISODate(addDays(this.#anchor(), amount));
      this.#pendingFocus = next;
      this.setAttribute('value', next);
      this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { date: next } }));
    }

    #onClick = (event) => {
      const nav = event.target.closest?.('[data-nav]');
      if (nav && this.contains(nav)) {
        this.#shift(nav.dataset.nav === 'prev' ? -7 : 7);
        return;
      }
      const eventButton = event.target.closest?.('.ew-week__event');
      if (eventButton && this.contains(eventButton)) {
        this.setAttribute('value', eventButton.dataset.date);
        this.dispatchEvent(new CustomEvent('change', {
          bubbles: true,
          detail: { date: eventButton.dataset.date, time: eventButton.dataset.time || '', id: eventButton.dataset.id || '', label: eventButton.textContent.trim() },
        }));
        return;
      }
      const cell = event.target.closest?.('.ew-week__day');
      if (cell && this.contains(cell)) {
        this.setAttribute('value', cell.dataset.date);
        this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { date: cell.dataset.date } }));
      }
    };

    #onKey = (event) => {
      const cell = event.target.closest?.('.ew-week__day');
      if (!cell || !this.contains(cell)) return;
      const current = parseISODate(cell.dataset.date);
      if (!current) return;
      if (event.target.classList.contains('ew-week__event')) {
        const buttons = [...cell.querySelectorAll('.ew-week__event')];
        const index = buttons.indexOf(event.target);
        if (event.key === 'ArrowDown' && buttons[index + 1]) {
          event.preventDefault();
          buttons[index + 1].focus();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          (buttons[index - 1] || cell).focus();
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          this.#shift(event.key === 'ArrowLeft' ? -1 : 1);
        }
        return;
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        this.#shift(event.key === 'ArrowLeft' ? -1 : 1);
      } else if (event.key === 'ArrowDown') {
        const first = cell.querySelector('.ew-week__event');
        if (first) {
          event.preventDefault();
          first.focus();
        }
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        this.setAttribute('value', formatISODate(current));
        this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { date: formatISODate(current) } }));
      }
    };
  }

  class EwAgenda extends HTMLElement {
    #rendering = false;
    #booted = false;
    #sources = null;
    #mo = null;

    static get observedAttributes() {
      return ['value', 'locale'];
    }

    connectedCallback() {
      this.classList.add('ew-agenda');
      afterParse(() => this.#boot());
    }

    #boot() {
      if (!this.isConnected || this.#booted) return;
      this.#booted = true;
      this.#sources = ensureSources(this, 'ew-agenda__sources');
      this.#render();
      this.#mo = new MutationObserver(() => {
        if (!this.#rendering) this.#render();
      });
      this.#mo.observe(this.#sources, { childList: true, subtree: true });
      this.addEventListener('click', this.#onClick);
    }

    disconnectedCallback() {
      this.#booted = false;
      this.#mo?.disconnect();
      this.removeEventListener('click', this.#onClick);
    }

    attributeChangedCallback() {
      if (this.#rendering || !this.isConnected) return;
      this.#render();
    }

    #render() {
      if (this.#rendering) return;
      this.#rendering = true;
      try {
        const locale = localeOf(this);
        const day = parseISODate(this.getAttribute('value') || '') || todayDate();
        const iso = formatISODate(day);
        const view = viewOf(this, 'ew-agenda__view');
        let title = view.querySelector('.ew-agenda__title');
        let list = view.querySelector('.ew-agenda__list');
        let empty = view.querySelector('.ew-agenda__empty');
        if (!title || !list || !empty) {
          view.replaceChildren();
          title = document.createElement('h2');
          title.className = 'ew-agenda__title';
          list = document.createElement('ol');
          list.className = 'ew-agenda__list';
          empty = document.createElement('div');
          empty.className = 'ew-agenda__empty';
          const heading = document.createElement('p');
          heading.className = 'ew-agenda__empty-title';
          heading.textContent = 'Nothing scheduled';
          const body = document.createElement('p');
          body.textContent = 'This day is open.';
          empty.append(heading, body);
          view.append(title, list, empty);
        }
        title.textContent = formatDate(day, locale, { weekday: 'long', month: 'long', day: 'numeric' });
        list.replaceChildren();
        const items = eventsByDate(this.#sources).get(iso) || [];
        for (const item of items) {
          const li = document.createElement('li');
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'ew-agenda__item';
          button.dataset.date = iso;
          if (item.dataset.time) button.dataset.time = item.dataset.time;
          if (item.dataset.id) button.dataset.id = item.dataset.id;
          const time = document.createElement('time');
          if (item.dataset.time) {
            time.dateTime = `${iso}T${item.dataset.time}`;
            time.textContent = formatTime(item.dataset.time, locale);
          }
          const label = document.createElement('span');
          label.textContent = item.textContent.trim();
          button.append(time, label);
          li.append(button);
          list.append(li);
        }
        const isEmpty = items.length === 0;
        list.hidden = isEmpty;
        empty.hidden = !isEmpty;
        this.classList.toggle('is-empty', isEmpty);
      } finally {
        this.#rendering = false;
      }
    }

    #onClick = (event) => {
      const button = event.target.closest?.('.ew-agenda__item');
      if (!button || !this.contains(button)) return;
      this.dispatchEvent(new CustomEvent('change', {
        bubbles: true,
        detail: { date: button.dataset.date, time: button.dataset.time || '', id: button.dataset.id || '', label: button.querySelector('span')?.textContent || '' },
      }));
    };
  }

  if (!customElements.get('ew-calendar')) customElements.define('ew-calendar', EwCalendar);
  if (!customElements.get('ew-date-picker')) customElements.define('ew-date-picker', EwDatePicker);
  if (!customElements.get('ew-date-range')) customElements.define('ew-date-range', EwDateRange);
  if (!customElements.get('ew-time-picker')) customElements.define('ew-time-picker', EwTimePicker);
  if (!customElements.get('ew-week')) customElements.define('ew-week', EwWeek);
  if (!customElements.get('ew-agenda')) customElements.define('ew-agenda', EwAgenda);
})();
