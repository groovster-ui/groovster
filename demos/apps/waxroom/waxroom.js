/**
 * Waxroom listening room. Local catalog, simulated transport, no audio element.
 */
(() => {
  const root = document.querySelector('[data-recipe="waxroom"]');
  const stage = document.getElementById('stage');
  if (!root || !stage) return;

  const ALBUMS = [
    { id: 'sill-salt', title: 'Sill Salt', artist: 'June Pell', artistId: 'june-pell', year: 1974, genre: 'Voice', cover: 'assets/sill-salt.svg', note: 'A coast desk, a bowl of salt, and six songs that stay in the room.', tracks: [
      ['sill-1', 'Bowl on the sill', 186], ['sill-2', 'Third tread', 204], ['sill-3', 'Salt map', 171], ['sill-4', 'The porch tells the truth', 198], ['sill-5', 'October crystals', 163], ['sill-6', 'Harbor kept', 221],
    ] },
    { id: 'third-tread', title: 'Third Tread', artist: 'June Pell', artistId: 'june-pell', year: 1978, genre: 'Voice', cover: 'assets/third-tread.svg', note: 'The stair squeaks on the third tread. The songs keep the sound.', tracks: [
      ['tread-1', 'Cedar letter', 192], ['tread-2', 'Ribbon still red', 176], ['tread-3', 'A page without a machine', 210], ['tread-4', 'Rooms we keep', 188], ['tread-5', 'If this reaches you', 154],
    ] },
    { id: 'after-the-kiln', title: 'After the Kiln', artist: 'The Cedar Circuit', artistId: 'cedar-circuit', year: 1982, genre: 'Circuit', cover: 'assets/after-the-kiln.svg', note: 'Organ and drum machine, recorded while the brick was still warm.', tracks: [
      ['kiln-1', 'Kiln night', 248], ['kiln-2', 'Glaze line', 203], ['kiln-3', 'Cooling rack', 266], ['kiln-4', 'Studio after hours', 231], ['kiln-5', 'Heat in the brick', 197], ['kiln-6', 'Last shelf', 284],
    ] },
    { id: 'harbor-shift', title: 'Harbor Shift', artist: 'The Salt Operators', artistId: 'salt-operators', year: 1971, genre: 'Night', cover: 'assets/harbor-shift.svg', note: 'Night-shift songs from a harbor that keeps its own timetable.', tracks: [
      ['harbor-1', 'Platform lamp', 214], ['harbor-2', 'Switchboard rain', 239], ['harbor-3', 'Shift that will not end', 256], ['harbor-4', 'Tide chart', 188], ['harbor-5', 'Operators', 221],
    ] },
    { id: 'window-river', title: 'Window Facing the River', artist: 'Mara Voss', artistId: 'mara-voss', year: 1968, genre: 'Chamber', cover: 'assets/window-river.svg', note: 'Chamber songs set beside a window that faces the river.', tracks: [
      ['river-1', 'Captions by the window', 207], ['river-2', 'Lyon type', 183], ['river-3', 'River facing', 242], ['river-4', 'A room with a proof', 196], ['river-5', 'Margin note', 168],
    ] },
    { id: 'proof-of-weather', title: 'Proof of Weather', artist: 'North Lantern', artistId: 'north-lantern', year: 1986, genre: 'Brass', cover: 'assets/proof-of-weather.svg', note: 'Brass lines and a ledger of weather.', tracks: [
      ['weather-1', 'Barometer', 201], ['weather-2', 'Field in January', 233], ['weather-3', 'Brass and cloud', 219], ['weather-4', 'The reading', 176], ['weather-5', 'Weather we keep', 254],
    ] },
    { id: 'rooms-we-keep', title: 'Rooms We Keep', artist: 'Kit Hollow', artistId: 'kit-hollow', year: 1976, genre: 'Guitar', cover: 'assets/rooms-we-keep.svg', note: 'Solo guitar in the rooms of a cedar house.', tracks: [
      ['rooms-1', 'Mirror stays dark', 164], ['rooms-2', 'Porch light', 188], ['rooms-3', 'Decision about light', 211], ['rooms-4', 'Empty chair', 173], ['rooms-5', 'The house holds', 226],
    ] },
    { id: 'late-shelf', title: 'Late Shelf', artist: 'The Cedar Circuit', artistId: 'cedar-circuit', year: 1988, genre: 'Circuit', cover: 'assets/late-shelf.svg', note: 'The studio after the last shelf is wiped down.', tracks: [
      ['late-1', 'After hours', 273], ['late-2', 'Quiet inventory', 241], ['late-3', 'One lamp', 198], ['late-4', 'Closing the kiln', 262], ['late-5', 'Night market', 289],
    ] },
  ];

  const ARTISTS = [
    ['june-pell', 'June Pell', 'Writes at a coast desk. Voice and piano, recorded for Harbor Wax.'],
    ['cedar-circuit', 'The Cedar Circuit', 'Organ, drum machine, and the studio after the kiln cools.'],
    ['mara-voss', 'Mara Voss', 'Chamber songs set beside a window that faces a river.'],
    ['north-lantern', 'North Lantern', 'Brass lines and a ledger of weather.'],
    ['kit-hollow', 'Kit Hollow', 'Solo guitar in the rooms of a cedar house.'],
    ['salt-operators', 'The Salt Operators', 'Night-shift songs from a harbor that keeps its own timetable.'],
  ];

  const albums = ALBUMS.map((album) => ({
    ...album,
    tracks: album.tracks.map(([id, title, duration]) => ({ id, title, duration, albumId: album.id })),
  }));

  function albumById(id) { return albums.find((album) => album.id === id) || null; }
  function artistById(id) { return ARTISTS.find((artist) => artist[0] === id) || null; }
  function findTrack(id) {
    for (const album of albums) {
      const track = album.tracks.find((item) => item.id === id);
      if (track) return { track, album };
    }
    return null;
  }

  const STORE = 'waxroom-playlists';
  const seedPlaylists = [
    { id: 'opening', name: 'Opening set', trackIds: ['sill-1', 'harbor-1', 'rooms-2'] },
    { id: 'night', name: 'Night operators', trackIds: ['harbor-2', 'harbor-3', 'late-1'] },
  ];

  function loadPlaylists() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) || 'null');
      if (Array.isArray(saved) && saved.every((item) => item && typeof item.id === 'string' && typeof item.name === 'string' && Array.isArray(item.trackIds))) return saved;
    } catch { /* keep the seed */ }
    return seedPlaylists.map((item) => ({ ...item, trackIds: [...item.trackIds] }));
  }

  const state = {
    query: '',
    genre: 'all',
    decade: 'all',
    selected: new Set(),
    queue: [],
    index: -1,
    playing: false,
    position: 0,
    seeking: false,
    pendingIds: [],
    playlists: loadPlaylists(),
  };

  const status = document.getElementById('wax-status');
  const search = document.getElementById('wax-search');
  const decade = document.getElementById('wax-decade');
  const playButton = document.getElementById('transport-play');
  const position = document.getElementById('transport-position');
  const clock = document.getElementById('transport-clock');
  const volume = document.getElementById('transport-volume');
  const volumeOut = document.getElementById('transport-volume-out');

  function clockText(seconds) {
    const whole = Math.max(0, Math.floor(seconds));
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
  }

  function toast(title, body) {
    const region = document.querySelector('ew-toast-region');
    if (region && typeof region.show === 'function') region.show({ title, body, variant: 'success' });
  }

  function say(text) { if (status) status.textContent = text; }

  function savePlaylists() {
    sessionStorage.setItem(STORE, JSON.stringify(state.playlists));
    const badge = document.getElementById('playlist-count');
    if (badge) badge.textContent = String(state.playlists.length);
  }

  function current() {
    if (state.index < 0) return null;
    return state.queue[state.index] || null;
  }

  function decadeOf(year) { return String(Math.floor(year / 10) * 10); }

  function matchesAlbum(album) {
    const genreOk = state.genre === 'all' || album.genre === state.genre;
    const decadeOk = state.decade === 'all' || decadeOf(album.year) === state.decade;
    const q = state.query.trim().toLowerCase();
    if (!q) return genreOk && decadeOk;
    const hay = `${album.title} ${album.artist} ${album.genre} ${album.tracks.map((track) => track.title).join(' ')}`.toLowerCase();
    return genreOk && decadeOk && hay.includes(q);
  }

  function visibleAlbums() { return albums.filter(matchesAlbum); }

  function parseHash() {
    const raw = (location.hash || '#home').replace(/^#/, '');
    const [view, id] = raw.split('/');
    const known = new Set(['home', 'artists', 'artist', 'albums', 'album', 'playlists', 'playlist', 'queue']);
    return known.has(view) ? { view, id: id || '' } : { view: 'home', id: '' };
  }

  function go(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null || value === false) continue;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else node.setAttribute(key, value === true ? '' : String(value));
    }
    for (const child of children) if (child) node.append(child);
    return node;
  }

  function coverLink(album) {
    const link = el('a', { class: 'ew-link', href: `#album/${album.id}` });
    link.append(el('img', { class: 'ref-cover', src: album.cover, alt: '' }));
    const heading = el('h3', { class: 'ew-title--panel', text: album.title });
    link.append(heading);
    return link;
  }

  function albumCard(album) {
    return el('article', { class: 'ew-card', 'data-album-card': album.id }, [
      coverLink(album),
      el('div', { class: 'ew-card__body' }, [
        el('p', { text: `${album.artist} · ${album.year} · ${album.genre}` }),
        el('button', { type: 'button', class: 'ew-button', 'data-size': 'sm', 'data-play-album': album.id, text: `Play ${album.title}` }),
      ]),
    ]);
  }

  function shelf(title, items) {
    const row = el('div', { class: 'ew-shelf__row', tabindex: '0' });
    for (const album of items) {
      const card = el('a', { class: 'ew-media-card', 'data-ratio': 'poster', href: `#album/${album.id}` });
      card.append(el('img', { class: 'ew-media-card__media', src: album.cover, alt: '' }));
      card.append(el('span', { class: 'ew-media-card__title', text: album.title }));
      const playing = current();
      if (playing && playing.albumId === album.id) {
        const ratio = playing.duration ? Math.min(100, (state.position / playing.duration) * 100) : 0;
        const bar = el('span', { class: 'ew-media-card__progress' });
        bar.style.width = `${ratio}%`;
        card.append(bar);
      }
      row.append(card);
    }
    return el('section', { class: 'ew-shelf', 'aria-label': title }, [
      el('h2', { class: 'ew-shelf__title ew-title--section', text: title }),
      row,
    ]);
  }

  function trackRow(entry, album) {
    const checked = state.selected.has(entry.id);
    const playing = current();
    const row = el('div', { class: 'ref-track' });
    if (playing && playing.id === entry.id) row.setAttribute('aria-current', 'true');
    const label = el('label', { class: 'ew-checkbox' });
    const input = el('input', { class: 'ew-checkbox__control', type: 'checkbox', 'data-track-check': entry.id });
    if (checked) input.checked = true;
    label.append(input, el('span', { class: 'ew-checkbox__box', 'aria-hidden': 'true' }), el('span', { class: 'ew-checkbox__label', text: entry.title }));
    row.append(
      label,
      el('span', { class: 'ref-note', text: `${album.artist} · ${clockText(entry.duration)}` }),
      el('button', { type: 'button', class: 'ew-button', 'data-size': 'sm', 'data-play': entry.id, 'aria-label': `Play ${entry.title}`, text: 'Play' }),
      el('button', { type: 'button', class: 'ew-button', 'data-variant': 'secondary', 'data-size': 'sm', 'data-queue': entry.id, 'aria-label': `Queue ${entry.title}`, text: 'Queue' }),
    );
    return el('li', {}, [row]);
  }

  function trackList(tracks, album) {
    const list = el('ul', { class: 'ew-list', 'aria-label': `${album.title} tracks` });
    for (const track of tracks) list.append(trackRow(track, album));
    return list;
  }

  function selectionBar() {
    const count = state.selected.size;
    return el('div', { class: 'ref-actions' }, [
      el('p', { class: 'ref-note', text: count ? `${count} selected` : 'Select tracks to queue or save them.' }),
      el('button', { type: 'button', class: 'ew-button', 'data-size': 'sm', 'data-queue-selected': 'true', text: 'Queue selected', disabled: count ? null : 'true' }),
      el('button', { type: 'button', class: 'ew-button', 'data-variant': 'secondary', 'data-size': 'sm', 'data-save-selected': 'true', text: 'Add selected to a playlist', disabled: count ? null : 'true' }),
      el('button', { type: 'button', class: 'ew-button', 'data-variant': 'ghost', 'data-size': 'sm', 'data-clear-selected': 'true', text: 'Clear selection', disabled: count ? null : 'true' }),
    ]);
  }

  function empty(title, body) {
    return el('div', { class: 'ew-empty-state' }, [
      el('h2', { class: 'ew-empty-state__title ew-title--panel', text: title }),
      el('p', { class: 'ew-empty-state__body', text: body }),
    ]);
  }

  function renderHome() {
    const list = visibleAlbums();
    const wrap = el('div', { class: 'ref-stack' });
    if (!list.length) {
      wrap.append(empty('No records match', 'Try another genre, decade, or search.'));
      return wrap;
    }
    wrap.append(shelf('In the room', list));
    const nights = list.filter((album) => album.genre === 'Night' || album.genre === 'Circuit');
    if (nights.length) wrap.append(shelf('After hours', nights));
    return wrap;
  }

  function renderArtists() {
    const q = state.query.trim().toLowerCase();
    const grid = el('div', { class: 'ref-grid' });
    for (const [id, name, bio] of ARTISTS) {
      const own = albums.filter((album) => album.artistId === id);
      if (state.genre !== 'all' && !own.some((album) => album.genre === state.genre && matchesAlbum(album))) continue;
      if (q && !`${name} ${bio}`.toLowerCase().includes(q) && !own.some((album) => matchesAlbum(album) && q)) {
        if (!`${name} ${bio}`.toLowerCase().includes(q)) continue;
      }
      grid.append(el('article', { class: 'ew-card' }, [
        el('header', { class: 'ew-card__header' }, [
          el('span', { class: 'ew-avatar', 'data-variant': 'circle', 'aria-label': name }, [el('span', { class: 'ew-avatar__fallback', text: name.slice(0, 1) })]),
          el('h2', { class: 'ew-title--panel' }, [el('a', { class: 'ew-link', href: `#artist/${id}`, text: name })]),
        ]),
        el('div', { class: 'ew-card__body' }, [el('p', { text: bio }), el('p', { class: 'ref-note', text: `${own.length} albums` })]),
      ]));
    }
    if (!grid.childElementCount) return empty('No artists match', 'The roster is six names. Clear a filter to see them.');
    return el('div', {}, [el('h2', { class: 'ew-title--section', text: 'Artists' }), grid]);
  }

  function renderArtist(id) {
    const artist = artistById(id);
    if (!artist) return empty('Missing artist', 'That name is not on the Harbor Wax roster.');
    const own = albums.filter((album) => album.artistId === id);
    const grid = el('div', { class: 'ref-grid' });
    for (const album of own) grid.append(albumCard(album));
    return el('div', {}, [
      el('p', { class: 'ref-kicker', text: 'Artist' }),
      el('h2', { class: 'ew-title--section', text: artist[1] }),
      el('p', { class: 'ref-measure', text: artist[2] }),
      grid,
    ]);
  }

  function renderAlbums() {
    const list = visibleAlbums();
    const grid = el('div', { class: 'ref-grid' });
    for (const album of list) grid.append(albumCard(album));
    return el('div', {}, [
      el('h2', { class: 'ew-title--section', text: 'Albums' }),
      list.length ? grid : empty('No albums match', 'Change the search, genre, or decade.'),
    ]);
  }

  function renderAlbum(id) {
    const album = albumById(id);
    if (!album) return empty('Missing album', 'That record is not in the room.');
    return el('div', {}, [
      el('div', { class: 'ref-feature' }, [
        el('img', { class: 'ref-cover', src: album.cover, alt: '' }),
        el('div', {}, [
          el('p', { class: 'ref-kicker', text: album.genre }),
          el('h2', { class: 'ew-title--section', text: album.title }),
          el('p', {}, [el('a', { class: 'ew-link', href: `#artist/${album.artistId}`, text: album.artist }), document.createTextNode(` · ${album.year}`)]),
          el('p', { class: 'ref-measure', text: album.note }),
          el('div', { class: 'ref-actions' }, [
            el('button', { type: 'button', class: 'ew-button', 'data-play-album': album.id, text: 'Play album' }),
            el('button', { type: 'button', class: 'ew-button', 'data-variant': 'secondary', 'data-queue-album': album.id, text: 'Queue album' }),
          ]),
        ]),
      ]),
      selectionBar(),
      trackList(album.tracks, album),
    ]);
  }

  function renderPlaylists() {
    const list = el('div', { class: 'ref-grid' });
    for (const playlist of state.playlists) {
      list.append(el('article', { class: 'ew-card' }, [
        el('header', { class: 'ew-card__header' }, [el('h2', { class: 'ew-title--panel' }, [el('a', { class: 'ew-link', href: `#playlist/${playlist.id}`, text: playlist.name })])]),
        el('div', { class: 'ew-card__body' }, [
          el('p', { text: `${playlist.trackIds.length} tracks` }),
          el('button', { type: 'button', class: 'ew-button', 'data-size': 'sm', 'data-play-playlist': playlist.id, text: 'Play playlist' }),
        ]),
      ]));
    }
    return el('div', {}, [
      el('div', { class: 'ref-spread' }, [
        el('h2', { class: 'ew-title--section', text: 'Playlists' }),
        el('button', { type: 'button', class: 'ew-button', 'data-new-playlist': 'true', text: 'New playlist' }),
      ]),
      state.playlists.length ? list : empty('No playlists', 'Create one and add tracks from an album.'),
    ]);
  }

  function renderPlaylist(id) {
    const playlist = state.playlists.find((item) => item.id === id);
    if (!playlist) return empty('Missing playlist', 'That playlist is not saved in this session.');
    const list = el('ul', { class: 'ew-list', 'aria-label': playlist.name });
    for (const trackId of playlist.trackIds) {
      const found = findTrack(trackId);
      if (!found) continue;
      const row = trackRow(found.track, found.album);
      row.querySelector('.ref-track')?.append(el('button', {
        type: 'button', class: 'ew-button', 'data-variant': 'ghost', 'data-size': 'sm', 'data-unsave': `${playlist.id}:${trackId}`, text: 'Remove',
      }));
      list.append(row);
    }
    const name = el('input', { id: 'playlist-rename', class: 'ew-text-field__control', type: 'text', value: playlist.name, maxlength: '40' });
    return el('div', {}, [
      el('p', { class: 'ref-kicker', text: 'Playlist' }),
      el('h2', { class: 'ew-title--section', text: playlist.name }),
      el('div', { class: 'ref-actions' }, [
        el('div', { class: 'ew-text-field' }, [el('label', { class: 'ew-text-field__label', for: 'playlist-rename', text: 'Rename' }), name]),
        el('button', { type: 'button', class: 'ew-button', 'data-size': 'sm', 'data-rename': playlist.id, text: 'Save name' }),
        el('button', { type: 'button', class: 'ew-button', 'data-play-playlist': playlist.id, text: 'Play' }),
        el('button', { type: 'button', class: 'ew-button', 'data-variant': 'ghost', 'data-delete-playlist': playlist.id, text: 'Delete playlist' }),
      ]),
      selectionBar(),
      playlist.trackIds.length ? list : empty('Empty playlist', 'Open an album and add selected tracks.'),
    ]);
  }

  function renderQueue() {
    if (!state.queue.length) return empty('Queue is empty', 'Play a track or use Queue on a row. Nothing is stored as audio.');
    const list = el('ol', { class: 'ew-list', 'aria-label': 'Queue' });
    state.queue.forEach((item, index) => {
      const found = findTrack(item.id);
      const row = el('li', {}, [el('div', { class: 'ref-track' }, [
        el('span', { class: 'ew-list-item__meta', text: String(index + 1) }),
        el('span', { class: 'ew-list-item__primary', text: item.title }),
        el('span', { class: 'ref-note', text: found ? found.album.artist : '' }),
        el('button', { type: 'button', class: 'ew-button', 'data-size': 'sm', 'data-queue-play': String(index), text: 'Play' }),
        el('button', { type: 'button', class: 'ew-button', 'data-variant': 'secondary', 'data-size': 'sm', 'data-queue-move': `${index}:-1`, text: 'Earlier', disabled: index === 0 ? 'true' : null }),
        el('button', { type: 'button', class: 'ew-button', 'data-variant': 'secondary', 'data-size': 'sm', 'data-queue-move': `${index}:1`, text: 'Later', disabled: index === state.queue.length - 1 ? 'true' : null }),
        el('button', { type: 'button', class: 'ew-button', 'data-variant': 'ghost', 'data-size': 'sm', 'data-queue-remove': String(index), text: 'Remove' }),
      ])]);
      if (index === state.index) row.setAttribute('aria-current', 'true');
      list.append(row);
    });
    return el('div', {}, [
      el('div', { class: 'ref-spread' }, [
        el('h2', { class: 'ew-title--section', text: 'Queue' }),
        el('button', { type: 'button', class: 'ew-button', 'data-variant': 'ghost', 'data-queue-clear': 'true', text: 'Clear queue' }),
      ]),
      el('p', { class: 'ref-note', text: 'Order is local. Playback advances a timer and does not play a recording.' }),
      list,
    ]);
  }

  function render() {
    const { view, id } = parseHash();
    for (const link of root.querySelectorAll('[data-nav]')) {
      const on = link.dataset.nav === view || (view === 'artist' && link.dataset.nav === 'artists') || (view === 'album' && link.dataset.nav === 'albums') || (view === 'playlist' && link.dataset.nav === 'playlists');
      if (on) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    const viewNode = {
      home: renderHome,
      artists: renderArtists,
      artist: () => renderArtist(id),
      albums: renderAlbums,
      album: () => renderAlbum(id),
      playlists: renderPlaylists,
      playlist: () => renderPlaylist(id),
      queue: renderQueue,
    }[view]();
    stage.replaceChildren(viewNode);
    const names = { home: 'Home', artists: 'Artists', artist: 'Artist', albums: 'Albums', album: 'Album', playlists: 'Playlists', playlist: 'Playlist', queue: 'Queue' };
    say(`${names[view]}. ${state.query ? `Search ${state.query}. ` : ''}${visibleAlbums().length} albums match. Playback is simulated.`);
    paintTransport();
  }

  function enqueue(entries, { replace = false, start = false } = {}) {
    const items = entries.map((entry) => ({ id: entry.id, title: entry.title, albumId: entry.albumId, duration: entry.duration }));
    if (replace) {
      state.queue = items;
      state.index = 0;
      state.position = 0;
    } else {
      state.queue.push(...items);
      if (state.index < 0) state.index = 0;
    }
    if (start) state.playing = true;
    const badge = document.getElementById('queue-count');
    if (badge) badge.textContent = String(state.queue.length);
    paintTransport();
    if (parseHash().view === 'queue' || parseHash().view === 'home') render();
  }

  function paintTransport() {
    const item = current();
    const title = document.getElementById('now-title');
    const by = document.getElementById('now-by');
    const cover = document.getElementById('now-cover');
    if (item) {
      const found = findTrack(item.id);
      title.textContent = item.title;
      by.textContent = found ? `${found.album.artist} · Simulated` : 'Simulated';
      if (found) cover.src = found.album.cover;
      position.max = String(item.duration);
      if (!state.seeking) position.value = String(Math.min(item.duration, Math.floor(state.position)));
      clock.textContent = `${clockText(state.position)} / ${clockText(item.duration)}`;
    } else {
      title.textContent = 'Nothing playing';
      by.textContent = 'Choose a track. No recording is played.';
      position.value = '0';
      clock.textContent = '0:00';
    }
    playButton.textContent = state.playing ? 'Pause' : 'Play';
    playButton.setAttribute('aria-pressed', state.playing ? 'true' : 'false');
    playButton.disabled = !item && !albums.length;
    volumeOut.textContent = volume.value;
  }

  function playIds(ids, albumFallback) {
    const entries = ids.map((id) => findTrack(id)).filter(Boolean).map((found) => ({ ...found.track, albumId: found.album.id }));
    if (!entries.length && albumFallback) {
      enqueue(albumFallback.tracks.map((track) => ({ ...track, albumId: albumFallback.id })), { replace: true, start: true });
      return;
    }
    enqueue(entries, { replace: true, start: true });
  }

  function selectedEntries() {
    return [...state.selected].map((id) => findTrack(id)).filter(Boolean).map((found) => found.track);
  }

  function openAdd(ids) {
    state.pendingIds = ids;
    const body = document.getElementById('add-playlist-body');
    body.replaceChildren();
    if (!state.playlists.length) {
      body.append(empty('No playlists yet', 'Create one and these tracks will be waiting.'));
    } else {
      const list = el('div', { class: 'ref-actions' });
      for (const playlist of state.playlists) {
        list.append(el('button', { type: 'button', class: 'ew-button', 'data-variant': 'secondary', 'data-add-to': playlist.id, text: playlist.name }));
      }
      body.append(list);
    }
    document.getElementById('add-playlist-dialog').showModal();
  }

  document.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || !root.contains(button)) return;
    const genre = button.dataset.genre;
    if (genre) {
      state.genre = genre;
      for (const chip of root.querySelectorAll('[data-genre]')) chip.setAttribute('aria-pressed', chip.dataset.genre === genre ? 'true' : 'false');
      render();
      return;
    }
    if (button.dataset.play) {
      const found = findTrack(button.dataset.play);
      if (found) playIds([found.track.id]);
      return;
    }
    if (button.dataset.playAlbum) {
      const album = albumById(button.dataset.playAlbum);
      if (album) enqueue(album.tracks.map((track) => ({ ...track, albumId: album.id })), { replace: true, start: true });
      toast('Playing', `${album?.title || 'Album'} is on the simulated transport.`);
      return;
    }
    if (button.dataset.queueAlbum) {
      const album = albumById(button.dataset.queueAlbum);
      if (album) enqueue(album.tracks.map((track) => ({ ...track, albumId: album.id })));
      toast('Queued', `${album?.title || 'Album'} was added to the queue.`);
      return;
    }
    if (button.dataset.queue) {
      const found = findTrack(button.dataset.queue);
      if (found) {
        enqueue([{ ...found.track, albumId: found.album.id }]);
        toast('Queued', `${found.track.title} was added. No recording is played.`);
      }
      return;
    }
    if (button.dataset.queueSelected != null) {
      const entries = selectedEntries().map((track) => ({ ...track, albumId: track.albumId }));
      if (entries.length) enqueue(entries);
      toast('Queued', `${entries.length} selected tracks were added.`);
      return;
    }
    if (button.dataset.saveSelected != null) {
      const ids = [...state.selected];
      if (ids.length) openAdd(ids);
      return;
    }
    if (button.dataset.clearSelected != null) {
      state.selected.clear();
      render();
      return;
    }
    if (button.dataset.newPlaylist != null || button.id === 'add-playlist-new') {
      document.getElementById('add-playlist-dialog').close();
      document.getElementById('playlist-name').value = '';
      document.getElementById('playlist-dialog').showModal();
      return;
    }
    if (button.dataset.addTo) {
      const playlist = state.playlists.find((item) => item.id === button.dataset.addTo);
      if (playlist) {
        for (const id of state.pendingIds) if (!playlist.trackIds.includes(id)) playlist.trackIds.push(id);
        savePlaylists();
        toast('Saved', `${state.pendingIds.length} tracks went to ${playlist.name}.`);
        document.getElementById('add-playlist-dialog').close();
        if (parseHash().view === 'playlist') render();
      }
      return;
    }
    if (button.dataset.playPlaylist) {
      const playlist = state.playlists.find((item) => item.id === button.dataset.playPlaylist);
      if (playlist) playIds(playlist.trackIds);
      return;
    }
    if (button.dataset.rename) {
      const playlist = state.playlists.find((item) => item.id === button.dataset.rename);
      const input = document.getElementById('playlist-rename');
      const name = input?.value.trim();
      if (playlist && name) {
        playlist.name = name.slice(0, 40);
        savePlaylists();
        render();
        toast('Renamed', `Playlist is now ${playlist.name}.`);
      }
      return;
    }
    if (button.dataset.deletePlaylist) {
      state.playlists = state.playlists.filter((item) => item.id !== button.dataset.deletePlaylist);
      savePlaylists();
      toast('Deleted', 'The playlist left this session.');
      go('#playlists');
      return;
    }
    if (button.dataset.unsave) {
      const [playlistId, trackId] = button.dataset.unsave.split(':');
      const playlist = state.playlists.find((item) => item.id === playlistId);
      if (playlist) playlist.trackIds = playlist.trackIds.filter((id) => id !== trackId);
      savePlaylists();
      render();
      return;
    }
    if (button.dataset.queuePlay) {
      state.index = Number(button.dataset.queuePlay);
      state.position = 0;
      state.playing = true;
      paintTransport();
      render();
      return;
    }
    if (button.dataset.queueMove) {
      const [index, delta] = button.dataset.queueMove.split(':').map(Number);
      const next = index + delta;
      if (next < 0 || next >= state.queue.length) return;
      const [item] = state.queue.splice(index, 1);
      state.queue.splice(next, 0, item);
      if (state.index === index) state.index = next;
      else if (state.index === next) state.index = index;
      render();
      return;
    }
    if (button.dataset.queueRemove) {
      const index = Number(button.dataset.queueRemove);
      state.queue.splice(index, 1);
      if (state.index > index) state.index -= 1;
      else if (state.index === index) {
        state.position = 0;
        if (!state.queue.length) { state.index = -1; state.playing = false; }
        else if (state.index >= state.queue.length) state.index = state.queue.length - 1;
      }
      const badge = document.getElementById('queue-count');
      if (badge) badge.textContent = String(state.queue.length);
      render();
      return;
    }
    if (button.dataset.queueClear != null) {
      state.queue = [];
      state.index = -1;
      state.playing = false;
      state.position = 0;
      const badge = document.getElementById('queue-count');
      if (badge) badge.textContent = '0';
      render();
      return;
    }
    if (button.id === 'transport-play') {
      if (!current()) {
        const first = visibleAlbums()[0] || albums[0];
        enqueue(first.tracks.map((track) => ({ ...track, albumId: first.id })), { replace: true, start: true });
        return;
      }
      state.playing = !state.playing;
      paintTransport();
      return;
    }
    if (button.id === 'transport-prev') {
      if (state.position > 2) { state.position = 0; paintTransport(); return; }
      if (state.index > 0) { state.index -= 1; state.position = 0; state.playing = true; paintTransport(); render(); }
      return;
    }
    if (button.id === 'transport-next') {
      if (state.index >= 0 && state.index < state.queue.length - 1) {
        state.index += 1;
        state.position = 0;
        state.playing = true;
        paintTransport();
        render();
      }
    }
  });

  document.getElementById('playlist-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('playlist-name').value.trim();
    if (!name) return;
    const playlist = { id: `pl-${Date.now()}`, name: name.slice(0, 40), trackIds: [...state.pendingIds] };
    state.playlists.push(playlist);
    state.pendingIds = [];
    savePlaylists();
    document.getElementById('playlist-dialog').close();
    toast('Created', `${playlist.name} is saved in this session.`);
    go(`#playlist/${playlist.id}`);
  });

  search.addEventListener('input', () => { state.query = search.value; render(); });
  decade.addEventListener('change', () => { state.decade = decade.value; render(); });
  stage.addEventListener('change', (event) => {
    const input = event.target.closest('[data-track-check]');
    if (!input) return;
    if (input.checked) state.selected.add(input.dataset.trackCheck);
    else state.selected.delete(input.dataset.trackCheck);
    const { view } = parseHash();
    if (view === 'album' || view === 'playlist') render();
  });
  position.addEventListener('pointerdown', () => { state.seeking = true; });
  position.addEventListener('pointerup', () => { state.seeking = false; });
  position.addEventListener('input', () => {
    const item = current();
    if (!item) return;
    state.position = Number(position.value);
    clock.textContent = `${clockText(state.position)} / ${clockText(item.duration)}`;
  });
  volume.addEventListener('input', () => { volumeOut.textContent = volume.value; });

  document.addEventListener('keydown', (event) => {
    if (event.key !== ' ' || event.repeat) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest('input, textarea, select, button, a, [contenteditable="true"]')) return;
    event.preventDefault();
    playButton.click();
  });

  window.setInterval(() => {
    const item = current();
    if (!state.playing || !item) return;
    state.position += 0.25;
    if (state.position >= item.duration) {
      if (state.index < state.queue.length - 1) {
        state.index += 1;
        state.position = 0;
        render();
      } else {
        state.playing = false;
        state.position = item.duration;
        paintTransport();
      }
      return;
    }
    paintTransport();
  }, 250);

  window.addEventListener('hashchange', render);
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
  syncDensity();
  savePlaylists();
  if (!location.hash) history.replaceState(null, '', '#home');
  render();
  root.dataset.ready = 'true';
})();
