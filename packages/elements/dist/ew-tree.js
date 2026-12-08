/* ew-tree.js — Era Widgets light-DOM WC. Generated/copied by scripts/bundle-elements.mjs. Must import nothing. */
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
