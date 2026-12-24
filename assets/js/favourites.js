/* Guest favourites. Shortlist links contain only public item IDs. Notes stay separate. */
(() => {
  const nav = document.querySelector('.fav-nav');
  if (!nav) return;
  const key = 'm2d.favourites.v1';
  const notePrefix = key + '.note.';
  const enquiryKey = key + '.includeNotes';
  const $ = (s, root = document) => root.querySelector(s);
  const board = $('.favs');
  const attachment = $('.fav-attach');
  const catalog = new Map();
  const data = $('#favourites-data');
  if (data) {
    for (const home of JSON.parse(data.textContent)) {
      catalog.set(home.id, {home});
      for (const photo of home.photos) catalog.set(photo.id, {home, photo});
    }
  }
  const valid = id => typeof id === 'string' && /^[a-zA-Z0-9_-]{8}$/.test(id) && (!data || catalog.has(id));
  const pack = ids => [...ids].join('');
  function unpack(text) {
    if (!text || text.length % 8 || text.length > 64000) return new Set();
    return new Set(text.match(/.{8}/gs).filter(valid));
  }

  let storage, storageType, saved = new Set();
  for (const area of ['localStorage', 'sessionStorage']) {
    try {
      const store = window[area];
      store.setItem(key + '.test', '1');
      store.removeItem(key + '.test');
      storage = store;
      storageType = area;
      break;
    } catch {}
  }
  function read() {
    if (!storage) return;
    try { saved = unpack(storage.getItem(key)); }
    catch { storage = null; }
  }
  read();
  const homeURL = nav.href;
  const shareURL = ids => homeURL + '#list=' + pack(ids);
  const status = $('.fav-status');
  const icon = () => $('svg', nav).cloneNode(true);
  let dismiss;

  function announce(text, link = false) {
    clearTimeout(dismiss);
    status.textContent = text;
    if (link) {
      const view = document.createElement('a');
      view.href = nav.href;
      view.textContent = 'View favourites ↗';
      status.append(view);
    }
    status.hidden = false;
    dismiss = setTimeout(() => {
      if (!status.contains(document.activeElement)) status.hidden = true;
    }, 3200);
  }
  status.addEventListener('focusout', () => { status.hidden = true; });
  addEventListener('scroll', () => {
    if (!status.hidden && !status.contains(document.activeElement)) status.hidden = true;
  }, {passive:true});

  function heart(id, label) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fav-toggle fav-pin';
    btn.dataset.save = id;
    btn.dataset.item = label;
    btn.append(icon());
    return btn;
  }
  function paint(btn) {
    const active = saved.has(btn.dataset.save);
    const label = btn.dataset.item;
    btn.setAttribute('aria-pressed', active);
    btn.title = active ? 'Remove ' + label + ' from favourites' : 'Save ' + label + ' to favourites';
    btn.setAttribute('aria-label', btn.title);
    const text = $('span', btn);
    if (text) text.textContent = active ? 'Saved' : 'Save project';
    btn.hidden = false;
  }
  function updateNav() {
    const counter = $('span', nav);
    counter.hidden = !saved.size;
    counter.textContent = saved.size > 99 ? '99+' : saved.size;
    nav.setAttribute('aria-label', 'My favourites (' + saved.size + ')');
    // If browser storage is completely unavailable, keep this page's picks
    // reachable from the heart until the visitor leaves the page.
    nav.href = !storage && saved.size ? shareURL(saved) : homeURL;
  }

  // Individual photos can be saved directly or while viewing the enlarged image.
  const gallery = [...document.querySelectorAll('img[data-photo-id]')];
  const photoLabels = new Map();
  for (const img of gallery) {
    const id = img.dataset.photoId;
    if (!photoLabels.has(id)) {
      photoLabels.set(id, img.dataset.photoLabel || 'photo ' + (photoLabels.size + 1));
    }
    img.parentElement.append(heart(id, photoLabels.get(id)));
  }
  const viewer = $('.lightbox');
  if (viewer && gallery.length) {
    const save = heart('', '');
    save.classList.remove('fav-pin');
    save.classList.add('fav-viewer');
    $('.lightbox__toolbar', viewer).insertBefore(save, $('.lightbox__close', viewer));
    viewer.addEventListener('photochange', () => {
      status.hidden = true;
      save.dataset.save = $('.lightbox__stage img', viewer).dataset.photoId;
      save.dataset.item = photoLabels.get(save.dataset.save);
      paint(save);
    });
    function openPhoto() {
      const matches = gallery.filter(img => location.hash === '#photo-' + img.dataset.photoId);
      const target = matches.find(img => img.getClientRects().length) || matches[0];
      if (target && !viewer.open) target.click();
    }
    openPhoto();
    addEventListener('hashchange', openPhoto);
  }

  const photoLabel = photo => 'Photo ' + String(photo.number).padStart(2, '0');
  function noteFor(id) {
    if (!saved.has(id)) return '';
    try { return storage?.getItem(notePrefix + id) || ''; }
    catch { return ''; }
  }

  const editor = $('.fav-editor');
  function updateEditor() {
    const input = $('textarea', editor);
    $('.fav-editor__count').textContent = input.value.length + ' / ' + input.maxLength;
    $('button[type=submit]', editor).disabled = !input.value.trim();
  }
  function noteControl(id, home, photo) {
    const block = $('#fav-note').content.firstElementChild.cloneNode(true);
    const value = noteFor(id);
    const label = home.name + ' · ' + photoLabel(photo);
    if (value) {
      $('p', block).textContent = value;
      $('p', block).hidden = false;
      $('span', block).textContent = 'Edit note';
    }
    const button = $('button', block);
    button.setAttribute('aria-label', $('span', block).textContent + ' for ' + label);
    button.addEventListener('click', () => {
      editor.dataset.id = id;
      $('img', editor).src = photo.image;
      $('#fav-editor-photo').textContent = label;
      $('#fav-editor-title').textContent = value ? 'Edit note' : 'Add a note';
      $('.fav-editor__delete').hidden = !value;
      $('.fav-editor__error').hidden = true;
      const input = $('textarea', editor);
      input.value = input.defaultValue = value;
      updateEditor();
      editor.showModal();
    });
    return block;
  }
  if (editor) {
    const input = $('textarea', editor);
    const error = $('.fav-editor__error');
    if (storageType === 'sessionStorage') {
      $('#fav-editor-help').textContent = 'Saved only until you close this tab.';
    }
    input.addEventListener('input', updateEditor);
    editor.addEventListener('close', () => {
      input.value = input.defaultValue = '';
    });
    function saveNote(value) {
      const id = editor.dataset.id;
      read();
      if (!saved.has(id) || noteFor(id) !== input.defaultValue) {
        error.textContent = 'This favourite changed in another tab. Copy your text and reopen the photo.';
        error.hidden = false;
        return;
      }
      try {
        if (value) storage.setItem(notePrefix + id, value);
        else storage.removeItem(notePrefix + id);
      } catch {
        error.textContent = 'Browser storage is unavailable. Copy your text before closing.';
        error.hidden = false;
        return;
      }
      editor.close();
      refresh();
      const card = $('.fav-card [data-save="' + id + '"]')?.closest('.fav-card');
      if (card) {
        const block = $('.fav-note', card);
        $('button', block).focus({preventScroll:true});
        block.scrollIntoView({block:'nearest', behavior:'instant'});
      }
      announce(value ? 'Note saved' : 'Note deleted');
    }
    $('form', editor).addEventListener('submit', event => {
      event.preventDefault();
      if (input.value.trim()) saveNote(input.value.trim());
    });
    $('.fav-editor__cancel').addEventListener('click', () => editor.close());
    $('.fav-editor__delete').addEventListener('click', () => {
      if (confirm('Delete this note and keep the photo?')) saveNote('');
    });
  }

  function summary(ids) {
    const picks = [...ids].map(id => catalog.get(id));
    const photos = picks.filter(p => p.photo).length;
    const projects = picks.length - photos;
    const count = (n, label) => n ? n + ' ' + label + (n === 1 ? '' : 's') : '';
    const total = [count(projects, 'project'), count(photos, 'photo')].filter(Boolean).join(' · ');
    const homes = [...new Set(picks.map(p => p.home.name))];
    const names = homes.length > 3 ? homes.slice(0, 3).join(', ') + ' and more' : homes.join(', ');
    return {total, names, url: shareURL(ids)};
  }

  // Choose a shortlist explicitly. Never append an unrelated saved list to a
  // general enquiry or replace the existing single-project WhatsApp message.
  const chatLinks = board || attachment
    ? [...document.querySelectorAll('a[href^="https://wa.me/"]')] : [];
  const originalChat = chatLinks.map(a => {
    const url = new URL(a.href);
    url.searchParams.delete('text');
    return url.href;
  });
  // Never look up personal notes for a shared board. Switching lists or
  // changing a note requires a fresh opt-in before anything can be sent.
  const option = $('.fav-share-notes');
  const include = $('.fav-share-notes input');
  let noteText = '';
  function prepareNotes(ids, checked = false) {
    const lines = [];
    for (const id of ids) {
      const {home, photo} = catalog.get(id);
      const text = photo && noteFor(id);
      if (text) lines.push(home.name + ' · ' + photoLabel(photo) + '\n' + text);
    }
    noteText = lines.join('\n\n');
    option.hidden = !lines.length;
    include.checked = checked && !!noteText;
    $('span', option).textContent = 'Include photo notes (' + lines.length + ')';
    if (attachment) {
      $('details', option).open = false;
    }
  }

  function setChat(selection) {
    const notes = selection && include.checked ? noteText : '';
    const message = selection ? (notes ? '\n' + notes + '\n\n' : '') + selection.url : '';
    if (board) {
      const friend = $('.favs__friend');
      if (friend.hidden) friend.removeAttribute('href');
      else friend.href = 'https://wa.me/?text=' + encodeURIComponent('What do you think of these M2D ideas?\n' + message);
    }
    if (attachment) {
      const field = $('[name="favourite_notes"]', attachment);
      field.disabled = !notes;
      field.value = notes;
      $('details', option).hidden = !notes;
      $('p', option).textContent = notes;
    }
    chatLinks.forEach((a, i) => {
      const url = new URL(originalChat[i]);
      if (selection) {
        url.searchParams.set('text', 'Hi M2D! Could we discuss these ideas for my home?\n' +
          selection.total + ' — ' + selection.names + '\n' + message);
      }
      a.href = url.href;
    });
  }

  let shown;
  function renderBoard() {
    const shared = location.hash.startsWith('#list=');
    const ids = shared ? unpack(location.hash.slice(6)) : saved;
    shown = ids;
    prepareNotes(shared ? [] : ids);
    const empty = $('.favs__empty');
    const grid = $('.favs__grid');
    grid.replaceChildren();
    $('#fav-title span').textContent = shared ? 'Shared favourites' : 'My favourites';
    const note = $('.favs__note span');
    const friend = $('.favs__friend');
    friend.hidden = shared || !ids.size;
    if (shared) note.textContent = 'Tap a heart to keep a shared project or photo in your own favourites.';
    else if (!storage || storageType !== 'localStorage') note.textContent = 'Browser storage is limited. Copy a link before leaving to keep your shortlist.';
    else note.textContent = 'Saved in this browser only.';
    empty.hidden = !!ids.size;
    $('.favs__tools').hidden = $('.fav-more').hidden = !ids.size;
    $('.favs__manual').hidden = true;
    if (!ids.size) {
      $('h2', empty).textContent = shared ? 'No items available' : 'Start your shortlist';
      $('p', empty).textContent = shared ? 'The link may be incomplete or these homes are no longer published.'
        : 'Tap the heart on a project or photo to save it here. No sign-in needed.';
      setChat(null);
      return;
    }
    const selection = summary(ids);
    $('.favs__counts').textContent = selection.total;
    const contact = new URL($('.fav-enquire').href);
    contact.searchParams.set('favourites', pack(ids));
    $('.fav-enquire').href = contact.href;
    setChat(selection);
    for (const id of ids) {
      const {home, photo} = catalog.get(id);
      const card = $('#fav-card').content.firstElementChild.cloneNode(true);
      const number = photo ? photoLabel(photo) : 'Project';
      const url = home.url + (location.pathname.endsWith('.html') ? '.html' : '');
      $('a', card).href = url + (photo ? '#photo-' + id : '');
      $('img', card).src = (photo || home).image;
      $('.fav-card__kind', card).textContent = number;
      $('h2', card).textContent = home.name;
      for (const part of home.info) {
        const item = document.createElement('span');
        item.textContent = part.replace(/ (sqft|sqm)\b/g, '\u00a0$1');
        $('.fav-card__info', card).append(item);
      }
      card.append(heart(id, home.name + (photo ? ' ' + number.toLowerCase() : '')));
      if (photo && !shared) card.append(noteControl(id, home, photo));
      grid.append(card);
    }
  }
  if (board) {
    include.addEventListener('change', () => setChat(summary(shown)));
    $('.fav-enquire').addEventListener('click', event => {
      // Carry only this choice to the next page in this tab. Keep notes out of URLs.
      try {
        sessionStorage.removeItem(enquiryKey);
        if (include.checked && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
          sessionStorage.setItem(enquiryKey, JSON.stringify({items:pack(shown), time:Date.now()}));
        }
      } catch {} // The form can still opt in independently.
    });
    $('.fav-copy').addEventListener('click', async () => {
      const url = shareURL(shown);
      try {
        await navigator.clipboard.writeText(url);
        announce('Shortlist link copied');
      } catch {
        const field = $('.favs__manual input');
        field.parentElement.parentElement.hidden = false;
        field.value = url;
        field.focus();
        field.select();
      }
    });
    addEventListener('hashchange', () => {
      if (editor.open) editor.close();
      refresh();
    });
  }

  let attached;
  function takeNoteChoice(ids) {
    try {
      const intent = JSON.parse(sessionStorage.getItem(enquiryKey));
      sessionStorage.removeItem(enquiryKey);
      return intent && intent.items === pack(ids) && Date.now() - intent.time < 60000;
    } catch { return false; }
  }
  function updateAttachment() {
    const single = $('.form__project');
    if (!single.hidden) { attachment.hidden = true; return; }
    const params = new URLSearchParams(location.search);
    const ids = unpack(params.get('favourites'));
    const add = $('.fav-attach__add');
    const selection = $('.fav-attach__selection');
    const field = $('[name="favourites"]', attachment);
    prepareNotes(ids, takeNoteChoice(ids));
    attachment.hidden = !ids.size && !saved.size;
    selection.hidden = field.disabled = !ids.size;
    add.hidden = !!ids.size;
    $('span', add).textContent = 'Attach my favourites (' + saved.size + ')';
    if (ids.size) {
      const details = summary(ids);
      attached = details;
      $('span', selection).textContent = details.total;
      $('a', selection).href = details.url;
      field.value = details.total + ' — ' + details.names + '\n' + details.url;
      setChat(details);
    } else if (attached) {
      attached = null;
      field.value = '';
      setChat(null);
    }
  }
  if (attachment) {
    include.addEventListener('change', () => setChat(attached));
    attachment.closest('form').addEventListener('reset', () => {
      include.checked = false;
      if (attached) setChat(attached);
    });
    function attach(ids) {
      const url = new URL(location.href);
      if (ids.size) url.searchParams.set('favourites', pack(ids));
      else url.searchParams.delete('favourites');
      history.replaceState(history.state, '', url);
      updateAttachment();
      const next = ids.size ? $('.fav-attach__selection button') : $('.fav-attach__add');
      if (!attachment.hidden) next.focus({preventScroll:true});
      else $('#f-name').focus({preventScroll:true});
    }
    $('.fav-attach__add').addEventListener('click', () => attach(saved));
    $('.fav-attach__selection button').addEventListener('click', () => attach(new Set()));
    $('.form__project button').addEventListener('click', updateAttachment);
  }

  function refresh() {
    read();
    updateNav();
    if (board) renderBoard();
    if (attachment) updateAttachment();
    document.querySelectorAll('[data-save]').forEach(paint);
  }
  document.addEventListener('click', event => {
    const btn = event.target.closest('[data-save]');
    if (!btn || !valid(btn.dataset.save)) return;
    const id = btn.dataset.save;
    const index = board ? [...shown].indexOf(id) : -1;
    read();
    const adding = !saved.has(id);
    const removingNote = !adding && noteFor(id);
    if (removingNote && !confirm('Remove this photo and delete its saved note?')) return;
    if (adding) saved.add(id);
    else saved.delete(id);
    try {
      storage?.setItem(key, pack(saved));
      if (removingNote) storage.removeItem(notePrefix + id);
    } catch {
      if (removingNote) {
        read();
        announce('Could not remove this photo and note. Check browser storage.');
        return;
      }
      storage = null;
    }
    updateNav();
    if (board && !location.hash.startsWith('#list=')) {
      renderBoard();
      const buttons = board.querySelectorAll('[data-save]');
      (buttons[Math.min(index, buttons.length - 1)] || $('.favs__empty a')).focus({preventScroll:true});
    }
    document.querySelectorAll('[data-save]').forEach(paint);
    if (!viewer?.open) {
      announce(!storage ? 'Storage unavailable. Copy your link now.'
        : adding ? 'Saved to favourites' : 'Removed from favourites', adding && !board);
    }
  });
  addEventListener('storage', e => { if (!e.key || e.key === key || e.key.startsWith(notePrefix)) refresh(); });
  addEventListener('pageshow', e => { if (e.persisted) refresh(); });
  refresh();
})();
