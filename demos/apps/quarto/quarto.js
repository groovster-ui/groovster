/**
 * Quarto issue. Stories are in the page. Bookmarks stay in sessionStorage.
 */
(() => {
  const root = document.querySelector('[data-recipe="quarto"]');
  if (!root) return;
  const front = document.getElementById('front');
  const reader = document.getElementById('reader');
  const bookmarksView = document.getElementById('bookmarks');
  const status = document.getElementById('quarto-status');
  const search = document.getElementById('quarto-search');
  const empty = document.getElementById('story-empty');
  const KEY = 'quarto-bookmarks';
  const STORIES = {
    salt: ['Salt on the sill', 'Rooms'],
    printer: ["The printer's window", 'Craft'],
    platform: ['Platform 4', 'City'],
    weather: ['A ledger of weather', 'Science'],
    souvenir: ['Against the souvenir', 'Letters'],
    tread: ['The third tread', 'Rooms'],
  };

  function load() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) || '[]');
      if (Array.isArray(saved)) return new Set(saved.filter((id) => STORIES[id]));
    } catch { /* empty set */ }
    return new Set();
  }

  const bookmarks = load();
  let query = '';

  function save() {
    sessionStorage.setItem(KEY, JSON.stringify([...bookmarks]));
    const badge = document.getElementById('bookmark-count');
    if (badge) badge.textContent = String(bookmarks.size);
    for (const button of root.querySelectorAll('[data-bookmark]')) {
      const id = button.dataset.bookmark;
      const on = bookmarks.has(id);
      const title = STORIES[id]?.[0] || 'story';
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
      button.textContent = on ? 'Bookmarked' : 'Bookmark';
      button.setAttribute('aria-label', `${on ? 'Bookmarked' : 'Bookmark'} ${title}`);
    }
  }

  function toast(title, body) {
    const region = document.querySelector('ew-toast-region');
    if (region && typeof region.show === 'function') region.show({ title, body });
  }

  function route() {
    const raw = (location.hash || '#issue').replace(/^#/, '');
    if (raw === 'bookmarks') return { view: 'bookmarks', topic: 'all', id: '' };
    if (raw.startsWith('story/')) return { view: 'story', topic: 'all', id: raw.split('/')[1] || '' };
    if (raw.startsWith('topic/')) return { view: 'issue', topic: raw.split('/')[1] || 'all', id: '' };
    return { view: 'issue', topic: 'all', id: '' };
  }

  function paintBookmarks() {
    const list = document.getElementById('bookmark-list');
    const blank = document.getElementById('bookmark-empty');
    list.replaceChildren();
    for (const id of bookmarks) {
      const [title, topic] = STORIES[id];
      const card = document.createElement('article');
      card.className = 'ew-card';
      const header = document.createElement('header');
      header.className = 'ew-card__header';
      const kicker = document.createElement('p');
      kicker.className = 'ref-kicker';
      kicker.textContent = topic;
      const heading = document.createElement('h3');
      const link = document.createElement('a');
      link.className = 'ew-link';
      link.href = `#story/${id}`;
      link.textContent = title;
      heading.append(link);
      header.append(kicker, heading);
      const footer = document.createElement('footer');
      footer.className = 'ew-card__footer';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'ew-button';
      remove.dataset.variant = 'ghost';
      remove.dataset.size = 'sm';
      remove.dataset.bookmark = id;
      remove.textContent = 'Remove bookmark';
      footer.append(remove);
      card.append(header, footer);
      list.append(card);
    }
    blank.hidden = bookmarks.size > 0;
  }

  function paint() {
    const { view, topic, id } = route();
    const q = query.trim().toLowerCase();
    let shown = 0;
    for (const card of root.querySelectorAll('[data-story-card]')) {
      const topicOk = topic === 'all' || card.dataset.topic === topic;
      const textOk = !q || (card.dataset.search || '').includes(q);
      const on = view === 'issue' && topicOk && textOk;
      card.hidden = !on;
      if (on) shown += 1;
    }
    front.hidden = view !== 'issue';
    reader.hidden = view !== 'story';
    bookmarksView.hidden = view !== 'bookmarks';
    empty.hidden = view !== 'issue' || shown > 0;
    for (const article of reader.querySelectorAll('[data-article]')) article.hidden = article.dataset.article !== id;
    for (const chip of root.querySelectorAll('button[data-topic]')) chip.setAttribute('aria-pressed', chip.dataset.topic === topic ? 'true' : 'false');
    for (const link of root.querySelectorAll('[data-topic-link]')) {
      const on = view === 'issue' && link.dataset.topicLink === topic;
      if (on) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    if (view === 'bookmarks') paintBookmarks();
    const story = STORIES[id];
    if (view === 'story' && story) status.textContent = `${story[0]}. ${story[1]}. Fictional essay.`;
    else if (view === 'bookmarks') status.textContent = `${bookmarks.size} bookmarks in this session.`;
    else status.textContent = `${shown} stories. ${topic === 'all' ? 'All topics.' : `${topic}.`} ${q ? `Search ${query}.` : ''}`.trim();
    if (view === 'story') reader.scrollIntoView({ block: 'start' });
  }

  document.addEventListener('click', (event) => {
    const chip = event.target.closest('button[data-topic]');
    if (chip && root.contains(chip)) {
      const topic = chip.dataset.topic;
      location.hash = topic === 'all' ? '#issue' : `#topic/${topic}`;
      return;
    }
    const mark = event.target.closest('[data-bookmark]');
    if (!mark || !root.contains(mark)) return;
    const id = mark.dataset.bookmark;
    if (!STORIES[id]) return;
    if (bookmarks.has(id)) {
      bookmarks.delete(id);
      toast('Removed', `${STORIES[id][0]} left the bookmarks.`);
    } else {
      bookmarks.add(id);
      toast('Bookmarked', `${STORIES[id][0]} is saved in this session.`);
    }
    save();
    if (route().view === 'bookmarks') paint();
  });

  search.addEventListener('input', () => {
    query = search.value;
    if (route().view !== 'issue') location.hash = '#issue';
    else paint();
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

  window.addEventListener('hashchange', paint);
  save();
  syncDensity();
  paint();
  root.dataset.ready = 'true';
})();
