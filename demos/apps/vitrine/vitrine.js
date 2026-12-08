/**
 * Vitrine shop. Prices and checkout are local sample data. Nothing is charged.
 */
(() => {
  const root = document.querySelector('[data-recipe="vitrine"]');
  const catalog = document.getElementById('catalog');
  if (!root || !catalog) return;

  const DETAILS = {
    'sill-bowl': {
      blurb: 'A stoneware bowl for a windowsill. The glaze names are inventions.',
      image: 'assets/sill-bowl.svg',
      groups: [{ id: 'glaze', label: 'Glaze', options: [
        { id: 'salt', label: 'Salt', price: 48, stock: true },
        { id: 'ink', label: 'Ink', price: 52, stock: true },
        { id: 'ochre', label: 'Ochre', price: 48, stock: false },
      ] }],
    },
    'cedar-lamp': {
      blurb: 'A cedar stem and a paper shade. The finish changes the sample price.',
      image: 'assets/cedar-lamp.svg',
      groups: [{ id: 'finish', label: 'Finish', options: [
        { id: 'brass', label: 'Brass', price: 186, stock: true },
        { id: 'blackened', label: 'Blackened', price: 176, stock: true },
        { id: 'linen', label: 'Linen shade', price: 198, stock: true },
      ] }],
    },
    'river-linen': {
      blurb: 'A folded cloth. Choose a size and a dye. Indigo runners are a sample waitlist.',
      image: 'assets/river-linen.svg',
      groups: [
        { id: 'size', label: 'Size', options: [
          { id: 'throw', label: 'Throw', price: 92, stock: true },
          { id: 'runner', label: 'Runner', price: 64, stock: true },
        ] },
        { id: 'dye', label: 'Dye', options: [
          { id: 'undyed', label: 'Undyed', extra: 0, stock: true },
          { id: 'indigo', label: 'Indigo', extra: 8, stock: true },
          { id: 'madder', label: 'Madder', extra: 8, stock: true },
        ] },
      ],
      unavailable: ['runner|indigo'],
    },
    'proofing-stool': {
      blurb: 'A stool for a press that does not exist. Oak is the taller price.',
      image: 'assets/proofing-stool.svg',
      groups: [{ id: 'wood', label: 'Wood', options: [
        { id: 'oak', label: 'Oak', price: 240, stock: true },
        { id: 'painted', label: 'Painted', price: 220, stock: true },
      ] }],
    },
    'harbor-mug': {
      blurb: 'Porcelain mugs drawn for this page. A pair is two of the same glaze.',
      image: 'assets/harbor-mug.svg',
      groups: [{ id: 'set', label: 'Set', options: [
        { id: 'single', label: 'Single', price: 18, stock: true },
        { id: 'pair', label: 'Pair', price: 36, stock: true },
      ] }],
    },
    'night-tray': {
      blurb: 'A brass tray for a night table. Both sizes are on a fictional waitlist.',
      image: 'assets/night-tray.svg',
      groups: [{ id: 'size', label: 'Size', options: [
        { id: 'small', label: 'Small', price: 64, stock: false },
        { id: 'wide', label: 'Wide', price: 88, stock: false },
      ] }],
    },
    ledger: {
      blurb: 'A notebook with a red spine. Ruled and plain are the same sample price.',
      image: 'assets/ledger.svg',
      groups: [{ id: 'ruling', label: 'Ruling', options: [
        { id: 'ruled', label: 'Ruled', price: 22, stock: true },
        { id: 'plain', label: 'Plain', price: 22, stock: true },
      ] }],
    },
    'stair-rod': {
      blurb: 'A rod for a stair that announces itself. Iron is out of the sample stock.',
      image: 'assets/stair-rod.svg',
      groups: [{ id: 'metal', label: 'Metal', options: [
        { id: 'brass', label: 'Brass', price: 58, stock: true },
        { id: 'iron', label: 'Iron', price: 48, stock: false },
      ] }],
    },
  };

  const cart = [];
  let openId = '';

  const status = document.getElementById('shop-status');
  const search = document.getElementById('shop-search');
  const sort = document.getElementById('shop-sort');
  const maxPrice = document.getElementById('shop-max');
  const maxOut = document.getElementById('shop-max-out');
  const stockOnly = document.getElementById('shop-stock');
  const empty = document.getElementById('shop-empty');

  function money(cents) { return `$${cents}`; }

  function toast(title, body) {
    const region = document.querySelector('ew-toast-region');
    if (region && typeof region.show === 'function') region.show({ title, body, variant: 'success' });
  }

  function selection(id) {
    const detail = DETAILS[id];
    const chosen = [];
    for (const group of detail.groups) {
      const input = document.querySelector(`input[name="variant-${group.id}"]:checked`);
      const option = group.options.find((item) => item.id === input?.value) || group.options[0];
      chosen.push(option);
    }
    const price = chosen.reduce((sum, option) => sum + (option.price || 0) + (option.extra || 0), 0);
    const key = `${id}|${chosen.map((option) => option.id).join('|')}`;
    const blocked = (detail.unavailable || []).includes(chosen.map((option) => option.id).join('|'));
    const stock = chosen.every((option) => option.stock) && !blocked;
    return { detail, chosen, price, key, stock, label: chosen.map((option) => option.label).join(' · ') };
  }

  function paintProduct() {
    if (!openId) return;
    const card = catalog.querySelector(`[data-product="${openId}"]`);
    const picked = selection(openId);
    document.getElementById('product-title').textContent = card.dataset.name;
    document.getElementById('product-blurb').textContent = picked.detail.blurb;
    document.getElementById('product-image').src = picked.detail.image;
    document.getElementById('product-price').textContent = money(picked.price);
    document.getElementById('product-stock').hidden = picked.stock;
    document.getElementById('product-add').disabled = !picked.stock;
  }

  function renderOptions(id) {
    const host = document.getElementById('product-options');
    host.replaceChildren();
    for (const group of DETAILS[id].groups) {
      const field = document.createElement('fieldset');
      field.className = 'ew-radio-group';
      const legend = document.createElement('legend');
      legend.textContent = group.label;
      field.append(legend);
      group.options.forEach((option, index) => {
        const label = document.createElement('label');
        label.className = 'ew-radio';
        const input = document.createElement('input');
        input.className = 'ew-radio__control';
        input.type = 'radio';
        input.name = `variant-${group.id}`;
        input.value = option.id;
        if (index === 0) input.checked = true;
        const disc = document.createElement('span');
        disc.className = 'ew-radio__disc';
        disc.setAttribute('aria-hidden', 'true');
        const text = document.createElement('span');
        text.className = 'ew-radio__label';
        text.textContent = option.stock ? option.label : `${option.label} (out of stock)`;
        label.append(input, disc, text);
        field.append(label);
      });
      host.append(field);
    }
  }

  function openProduct(id) {
    if (!DETAILS[id]) return;
    openId = id;
    renderOptions(id);
    document.getElementById('product-qty').value = '1';
    paintProduct();
    for (const card of catalog.querySelectorAll('.ew-product-card')) card.classList.toggle('is-selected', card.dataset.product === id);
    document.getElementById('product-dialog').showModal();
  }

  function count() { return cart.reduce((sum, line) => sum + line.qty, 0); }

  function paintCart() {
    const totalQty = count();
    document.getElementById('cart-count').textContent = String(totalQty);
    document.getElementById('cart-count-button').textContent = String(totalQty);
    const lines = document.getElementById('cart-lines');
    const blank = document.getElementById('cart-empty');
    const total = document.getElementById('cart-total');
    lines.replaceChildren();
    blank.hidden = cart.length > 0;
    let cents = 0;
    for (const line of cart) {
      cents += line.price * line.qty;
      const item = document.createElement('li');
      item.className = 'ref-line';
      const name = document.createElement('span');
      name.textContent = `${line.name} — ${line.label}`;
      const qty = document.createElement('span');
      qty.textContent = `${line.qty} × ${money(line.price)}`;
      const controls = document.createElement('span');
      controls.className = 'ref-actions';
      const less = document.createElement('button');
      less.type = 'button';
      less.className = 'ew-button';
      less.dataset.size = 'sm';
      less.dataset.cartQty = line.key;
      less.dataset.delta = '-1';
      less.textContent = 'Fewer';
      less.setAttribute('aria-label', `Fewer ${line.name}`);
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'ew-button';
      more.dataset.size = 'sm';
      more.dataset.cartQty = line.key;
      more.dataset.delta = '1';
      more.textContent = 'More';
      more.setAttribute('aria-label', `More ${line.name}`);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'ew-button';
      remove.dataset.variant = 'ghost';
      remove.dataset.size = 'sm';
      remove.dataset.cartRemove = line.key;
      remove.textContent = 'Remove';
      controls.append(less, more, remove);
      item.append(name, qty, controls);
      lines.append(item);
    }
    total.textContent = cart.length ? `Sample total ${money(cents)}. Nothing is charged.` : '';
    status.textContent = `${document.querySelectorAll('#catalog .ew-product-card:not([hidden])').length} objects. Cart ${totalQty}. Fictional.`;
  }

  function applyFilters() {
    const q = search.value.trim().toLowerCase();
    const categories = [...root.querySelectorAll('[data-category]:checked')].map((input) => input.value);
    const max = Number(maxPrice.value);
    maxOut.textContent = money(max);
    const cards = [...catalog.querySelectorAll('.ew-product-card')];
    for (const card of cards) {
      const hay = `${card.dataset.name} ${card.dataset.material} ${card.dataset.category}`.toLowerCase();
      const categoryOk = !categories.length || categories.includes(card.dataset.category);
      const priceOk = Number(card.dataset.price) <= max;
      const stockOk = !stockOnly.checked || card.dataset.stock === 'in';
      const textOk = !q || hay.includes(q);
      card.hidden = !(categoryOk && priceOk && stockOk && textOk);
    }
    const mode = sort.value;
    const visible = cards.filter((card) => !card.hidden);
    const ranked = [...cards].sort((a, b) => {
      if (mode === 'name') return a.dataset.name.localeCompare(b.dataset.name);
      if (mode === 'price-asc') return Number(a.dataset.price) - Number(b.dataset.price);
      if (mode === 'price-desc') return Number(b.dataset.price) - Number(a.dataset.price);
      return Number(a.dataset.order) - Number(b.dataset.order);
    });
    catalog.append(...ranked);
    empty.hidden = visible.length > 0;
    paintCart();
  }

  document.getElementById('nav-cart').addEventListener('click', (event) => {
    event.preventDefault();
    document.getElementById('cart-dialog').showModal();
  });

  document.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-open-product]');
    if (opener && root.contains(opener)) {
      openProduct(opener.dataset.openProduct);
      return;
    }
    const button = event.target.closest('button');
    if (!button || !root.contains(button)) return;
    if (button.id === 'open-cart') {
      document.getElementById('cart-dialog').showModal();
      return;
    }
    if (button.id === 'product-add' && openId) {
      const picked = selection(openId);
      if (!picked.stock) return;
      const qty = Math.min(9, Math.max(1, Number(document.getElementById('product-qty').value) || 1));
      const card = catalog.querySelector(`[data-product="${openId}"]`);
      const found = cart.find((line) => line.key === picked.key);
      if (found) found.qty = Math.min(9, found.qty + qty);
      else cart.push({ key: picked.key, name: card.dataset.name, label: picked.label, price: picked.price, qty });
      paintCart();
      toast('Added', `${card.dataset.name} is in the fictional cart. Nothing is charged.`);
      document.getElementById('product-dialog').close();
      return;
    }
    if (button.id === 'open-checkout') {
      if (!cart.length) return;
      document.getElementById('cart-dialog').close();
      document.getElementById('checkout-status').hidden = true;
      document.getElementById('checkout-dialog').showModal();
      return;
    }
    if (button.dataset.cartQty) {
      const line = cart.find((item) => item.key === button.dataset.cartQty);
      if (!line) return;
      line.qty = Math.min(9, Math.max(1, line.qty + Number(button.dataset.delta)));
      paintCart();
      return;
    }
    if (button.dataset.cartRemove) {
      const index = cart.findIndex((item) => item.key === button.dataset.cartRemove);
      if (index >= 0) cart.splice(index, 1);
      paintCart();
    }
  });

  document.getElementById('product-options').addEventListener('change', paintProduct);
  search.addEventListener('input', applyFilters);
  sort.addEventListener('change', applyFilters);
  maxPrice.addEventListener('input', applyFilters);
  stockOnly.addEventListener('change', applyFilters);
  for (const input of root.querySelectorAll('[data-category]')) input.addEventListener('change', applyFilters);

  document.getElementById('checkout-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (!cart.length) return;
    const summary = cart.map((line) => `${line.qty} × ${line.name} (${line.label})`).join(', ');
    cart.splice(0, cart.length);
    paintCart();
    const note = document.getElementById('checkout-status');
    note.hidden = false;
    note.querySelector('.ew-alert__body').textContent = `${summary}. Fictional order. No payment is taken and no message is sent.`;
    toast('Recorded', 'Fictional order saved on this page. Nothing was charged.');
    form.reset();
  });

  const density = root.querySelector('[aria-label="Density"]');
  function syncDensity() {
    const value = root.dataset.density === 'compact' ? 'compact' : 'comfortable';
    for (const item of density.querySelectorAll('[data-density-pick]')) {
      item.setAttribute('aria-checked', item.dataset.densityPick === value ? 'true' : 'false');
    }
  }
  density.addEventListener('change', () => {
    const chosen = density.querySelector('[aria-checked="true"]');
    if (chosen?.dataset.densityPick) root.dataset.density = chosen.dataset.densityPick;
  });
  new MutationObserver(syncDensity).observe(root, { attributes: true, attributeFilter: ['data-density'] });

  window.addEventListener('hashchange', () => {
    if (location.hash === '#cart') document.getElementById('cart-dialog').showModal();
  });

  syncDensity();
  applyFilters();
  root.dataset.ready = 'true';
})();
