/* ew-file-drop.js — Era Widgets light-DOM WC. Generated/copied by scripts/bundle-elements.mjs. Must import nothing. */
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
