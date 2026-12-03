import { places } from './poi-places.js?v=20261203-landmarks';

const photoUrl = photo => './assets/poi/' + photo.filename;

function sourceLink(url, label) {
  const link = document.createElement('a');
  link.href = url;
  link.textContent = label;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

export function installPlaceGuide({ map, layer, beforePin, mayPreview }) {
  const card = document.createElement('article');
  card.id = 'poiGuide';
  card.className = 'poi-guide';
  card.hidden = true;
  card.setAttribute('aria-labelledby', 'poiGuideTitle');
  card.innerHTML = `
    <header class="poi-guide-head">
      <div class="poi-guide-tag"></div><h2 id="poiGuideTitle" tabindex="-1"></h2>
      <button class="poi-guide-close" type="button" aria-label="Yer bilgi kartını kapat">×</button>
    </header>
    <div class="poi-guide-scroll">
      <figure class="poi-guide-gallery">
        <div class="poi-guide-frame"><img class="poi-guide-photo" alt=""><span class="poi-guide-count" aria-hidden="true"></span></div>
        <figcaption class="poi-guide-film">
          <span class="poi-guide-caption" aria-live="polite"></span>
          <span class="poi-guide-thumbs" role="group" aria-label="Yer fotoğrafları"></span>
        </figcaption>
      </figure>
      <section class="poi-guide-story"><h3>Kısa tarihçe</h3><p></p></section>
      <details class="poi-guide-near" hidden><summary></summary><div></div></details>
      <details class="poi-guide-credits"><summary>Bilgi ve fotoğraf kaynakları</summary><div></div></details>
    </div>`;
  map.getContainer().parentElement.append(card);

  const el = selector => card.querySelector(selector);
  const heading = el('h2'), mainPhoto = el('.poi-guide-photo'), caption = el('.poi-guide-caption');
  const thumbs = el('.poi-guide-thumbs'), counter = el('.poi-guide-count'), credits = el('.poi-guide-credits');
  const nearby = el('.poi-guide-near'), markers = [];
  let active = null, pinned = false, returningFocus = false;
  let previewTimer = 0, leaveTimer = 0, frame = 0;

  function showPhoto(place, index) {
    const photo = place.photos[index];
    mainPhoto.alt = caption.textContent = photo.caption;
    mainPhoto.src = photoUrl(photo);
    counter.textContent = (index + 1) + ' / ' + place.photos.length;
    Array.from(thumbs.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }

  function render(place) {
    heading.textContent = place.title;
    el('.poi-guide-tag').textContent = place.location + ' · ' + place.category;
    el('.poi-guide-story p').textContent = place.history;
    credits.open = false;
    const sources = credits.querySelector('div'), history = document.createElement('p');
    history.append('Tarihçe: ', sourceLink(place.sourceUrl, place.source));
    const photos = document.createElement('ul');
    thumbs.replaceChildren();
    place.photos.forEach((photo, index) => {
      const button = document.createElement('button'), image = new Image();
      button.type = 'button';
      button.setAttribute('aria-label', (index + 1) + '. fotoğrafı göster: ' + photo.caption);
      image.alt = '';
      image.src = photoUrl(photo);
      button.append(image);
      button.onclick = () => showPhoto(place, index);
      thumbs.append(button);
      const li = document.createElement('li');
      li.append(sourceLink(photo.fileUrl, photo.caption), ' · ' + photo.author + ' · ', sourceLink(photo.licenseUrl, photo.license));
      photos.append(li);
    });
    const note = document.createElement('small');
    note.textContent = 'Fotoğraflar Wikimedia Commons’tan alınmış ve WebP biçiminde küçültülmüştür.';
    sources.replaceChildren(history, photos, note);
    showPhoto(place, 0);
    el('.poi-guide-scroll').scrollTop = 0;
  }

  // At city zoom the three historic Athens stars overlap. Keep each one reachable
  // without moving its geographic coordinates or adding another permanent map control.
  function refreshNearby() {
    if (!active) return;
    const here = map.latLngToContainerPoint(active.getLatLng());
    const neighbors = markers.filter(m => m !== active && here.distanceTo(map.latLngToContainerPoint(m.getLatLng())) <= 36);
    nearby.open = false;
    nearby.hidden = !neighbors.length;
    nearby.querySelector('summary').textContent = 'Bu ölçekte yakın noktalar (' + neighbors.length + ')';
    const list = nearby.querySelector('div');
    list.replaceChildren();
    for (const m of neighbors) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = places[m.options.pvPoiName].title;
      button.onclick = () => open(m, true);
      list.append(button);
    }
  }

  // Keep the card next to its star without panning the map. On a phone use a bottom sheet.
  function position() {
    if (!active) return;
    const size = map.getSize(), point = map.latLngToContainerPoint(active.getLatLng());
    const docked = size.x < 620;
    card.classList.toggle('is-docked', docked);
    if (docked) {
      card.style.removeProperty('left');
      card.style.removeProperty('top');
      return;
    }
    const w = card.offsetWidth, h = card.offsetHeight, gap = 22, edge = 10;
    const x = point.x + gap + w <= size.x - edge ? point.x + gap : point.x - gap - w;
    const clamp = (v, max) => Math.max(edge, Math.min(v, max));
    card.style.left = Math.round(clamp(x, size.x - w - edge)) + 'px';
    card.style.top = Math.round(clamp(point.y - h * .45, size.y - h - edge)) + 'px';
  }
  function schedulePosition() {
    if (!active || frame) return;
    frame = requestAnimationFrame(() => { frame = 0; position(); });
  }
  function clearTimers() {
    clearTimeout(previewTimer);
    clearTimeout(leaveTimer);
  }
  function mark(marker, open) {
    const icon = marker?.getElement();
    if (!icon) return;
    icon.setAttribute('aria-expanded', String(open));
    icon.classList.toggle('poi-guide-active', open);
  }
  function close(restoreFocus = false) {
    clearTimers();
    if (!active) return false;
    const old = active;
    active = null;
    pinned = false;
    card.hidden = true;
    mark(old, false);
    if (restoreFocus && old.getElement()?.isConnected) {
      returningFocus = true;
      old.getElement().focus({ preventScroll: true });
      returningFocus = false;
    }
    return true;
  }
  function open(marker, pin) {
    if (!map.hasLayer(layer) || (!pin && (pinned || !mayPreview()))) return;
    clearTimers();
    if (pin) beforePin();
    if (marker !== active) {
      mark(active, false);
      active = marker;
      render(places[marker.options.pvPoiName]);
      refreshNearby();
      mark(marker, true);
    }
    pinned = pin;
    card.hidden = false;
    position();
    if (pin) heading.focus({ preventScroll: true });
  }
  function activate(marker) {
    if (pinned && active === marker) close(true);
    else open(marker, true);
  }
  function preview(marker) {
    if (pinned || !mayPreview()) return;
    clearTimers();
    if (active !== marker) previewTimer = setTimeout(() => open(marker, false), 100);
  }
  function leave(marker) {
    clearTimeout(previewTimer);
    if (pinned || !active || (marker && marker !== active)) return;
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(() => {
      if (!pinned && !card.matches(':hover') && !card.contains(document.activeElement)) close();
    }, 420);
  }
  el('.poi-guide-close').onclick = () => close(true);
  card.addEventListener('pointerenter', clearTimers);
  card.addEventListener('pointerleave', () => leave());
  card.addEventListener('focusin', clearTimers);
  card.addEventListener('focusout', () => leave());
  card.addEventListener('click', () => { if (active) pinned = true; });
  thumbs.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    const buttons = Array.from(thumbs.children), i = buttons.indexOf(event.target);
    if (i < 0) return;
    event.preventDefault();
    const next = buttons[(i + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length];
    next.focus();
    next.click();
  });
  const wired = new WeakSet();
  layer.eachLayer(marker => {
    const place = places[marker.options.pvPoiName];
    if (!place) return; // New stock POIs still have the original name tooltip.
    markers.push(marker);
    marker.unbindTooltip();
    const wireIcon = () => {
      const icon = marker.getElement();
      if (!icon || wired.has(icon)) return;
      wired.add(icon);
      icon.classList.add('poi-guide-marker');
      icon.setAttribute('aria-label', place.title + ' · yer bilgisi');
      icon.setAttribute('aria-controls', card.id);
      mark(marker, false);
      icon.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') preview(marker); });
      icon.addEventListener('pointerleave', () => leave(marker));
      icon.addEventListener('focus', () => { if (!returningFocus && icon.matches(':focus-visible')) preview(marker); });
      icon.addEventListener('blur', () => leave(marker));
      icon.addEventListener('keydown', e => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) activate(marker);
      });
    };
    marker.on('add', wireIcon).on('click', () => activate(marker));
    wireIcon();
  });
  function setPriority() {
    // At a city scale keep stars clickable over housing clusters; at country scale
    // the portfolio still takes precedence.
    for (const marker of markers) marker.setZIndexOffset(map.getZoom() >= 10 ? 80 : -1000);
  }
  setPriority();
  map.on('zoomend', () => { setPriority(); refreshNearby(); schedulePosition(); });
  map.on('click', () => close());
  layer.on('remove', () => close());
  map.on('movestart', () => { if (!pinned) close(); });
  map.on('move resize', schedulePosition);
  map.on('moveend', () => {
    if (active && !map.getBounds().contains(active.getLatLng())) close();
    else schedulePosition();
  });
  if (window.ResizeObserver) new ResizeObserver(schedulePosition).observe(card);
  return { close };
}
