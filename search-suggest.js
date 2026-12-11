import { fold, kindLabel } from './search-index.js?v=20261211-santheos2';
export { fold, createIndex } from './search-index.js?v=20261211-santheos2';

export function bindSuggestions(inputs, { suggest, onType, onChoose, onSubmit }) {
  const popup = document.createElement('div'), list = document.createElement('div');
  const status = document.createElement('div');
  popup.className = 'pv-suggest'; popup.hidden = true;
  status.className = 'pv-suggest-status';
  status.setAttribute('role', 'status');
  list.id = 'pvSearchOptions';
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', 'Haritadaki eşleşmeler');
  popup.append(status, list);
  document.body.append(popup);
  let owner = null, options = [], active = -1, frame = 0, pressing = false;

  function close() {
    if (owner) {
      owner.setAttribute('aria-expanded', 'false');
      owner.removeAttribute('aria-activedescendant');
    }
    owner = null; options = []; active = -1; popup.hidden = true;
  }
  function position() {
    if (!owner || popup.hidden) return;
    const r = owner.getBoundingClientRect(), vv = window.visualViewport;
    const left = vv?.offsetLeft || 0, top = vv?.offsetTop || 0;
    const width = vv?.width || document.documentElement.clientWidth;
    const height = vv?.height || document.documentElement.clientHeight;
    if (!r.width || r.bottom <= top || r.top >= top + height) { close(); return; }
    const below = top + height - r.bottom - 10, above = r.top - top - 10;
    const up = below < 160 && above > below;
    const room = Math.max(40, Math.min(340, up ? above : below));
    const w = Math.min(Math.max(282, r.width), 620, width - 12);
    popup.style.width = w + 'px';
    popup.style.left = Math.max(left + 6, Math.min(r.left, left + width - w - 6)) + 'px';
    popup.style.maxHeight = room + 'px';
    popup.style.top = (up ? r.top - 4 - popup.offsetHeight : r.bottom + 4) + 'px';
  }
  function reposition() {
    if (!owner || frame) return;
    frame = requestAnimationFrame(() => { frame = 0; position(); });
  }
  function highlight(i, scroll = true) {
    if (active !== -1) list.children[active]?.setAttribute('aria-selected', 'false');
    active = i;
    if (!owner || i < 0) { owner?.removeAttribute('aria-activedescendant'); return; }
    const item = list.children[i];
    item.setAttribute('aria-selected', 'true');
    owner.setAttribute('aria-activedescendant', item.id);
    if (scroll) {
      const bottom = item.offsetTop + item.offsetHeight;
      if (item.offsetTop < popup.scrollTop) popup.scrollTop = item.offsetTop;
      else if (bottom > popup.scrollTop + popup.clientHeight) popup.scrollTop = bottom - popup.clientHeight;
    }
  }
  function render(input, keep = false) {
    if (!fold(input.value)) { close(); return; }
    const old = keep && owner === input ? options[active]?.entry.id : null;
    if (owner !== input) close();
    owner = input;
    const root = document.fullscreenElement || document.webkitFullscreenElement || input.closest('.map-wrap.is-fullscreen') || document.body;
    if (popup.parentElement !== root) root.append(popup);
    options = suggest(input.value);
    active = -1; owner.removeAttribute('aria-activedescendant');
    const fragment = document.createDocumentFragment();
    options.forEach(({entry, count}, i) => {
      const row = document.createElement('div'), name = document.createElement('strong');
      const type = document.createElement('span'), detail = document.createElement('small');
      row.id = 'pvSearchOpt-' + i; row.className = 'pv-suggest-option';
      row.setAttribute('role', 'option'); row.setAttribute('aria-selected', 'false');
      row.dataset.index = i;
      name.textContent = entry.label;
      type.className = 'pv-suggest-type'; type.textContent = kindLabel[entry.kind];
      const note = count ? count.toLocaleString('tr-TR') + ' konut' : entry.ids.size ? 'Bu filtrelerde konut yok' : 'Haritada göster';
      detail.textContent = [entry.hint, note].filter(Boolean).join(' · ');
      row.append(name, type, detail); fragment.append(row);
    });
    list.replaceChildren(fragment);
    status.textContent = options.length ? options.length + ' öneri' : 'Kayıtlı ad önerisi bulunamadı.';
    popup.hidden = false;
    owner.setAttribute('aria-expanded', 'true');
    if (!keep) popup.scrollTop = 0;
    const next = old ? options.findIndex(h => h.entry.id === old) : -1;
    highlight(next, false); position();
  }
  function choose(i) {
    const hit = options[i], input = owner;
    if (!hit || !input) return;
    close();
    onChoose(hit.entry);
    if (window.matchMedia('(pointer: coarse)').matches) input.blur();
  }

  for (const input of inputs) {
    input.setAttribute('role', 'combobox'); input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-controls', list.id); input.setAttribute('aria-expanded', 'false');
    input.setAttribute('autocomplete', 'off'); input.setAttribute('spellcheck', 'false');
    input.addEventListener('input', e => {
      onType(input.value);
      if (e.isComposing) close(); else render(input);
    });
    input.addEventListener('focus', () => { if (input.value.trim()) render(input); });
    input.addEventListener('keydown', e => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Escape' && owner === input) {
        e.preventDefault(); e.stopPropagation(); close(); return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (owner !== input) render(input);
        if (!options.length) return;
        e.preventDefault(); e.stopPropagation();
        const down = e.key === 'ArrowDown';
        highlight(active === -1 ? (down ? 0 : options.length - 1) : (active + (down ? 1 : -1) + options.length) % options.length);
      } else if (e.key === 'Enter') {
        e.preventDefault(); e.stopPropagation();
        if (owner === input && options.length) choose(active < 0 ? 0 : active);
        else { close(); onSubmit(); }
      } else if (e.key === 'Tab') {
        if (owner === input && active >= 0) choose(active);
        else close();
      }
    });
    input.addEventListener('blur', () => {
      requestAnimationFrame(() => { if (!pressing && owner === input && document.activeElement !== input) close(); });
    });
  }
  popup.addEventListener('pointerdown', () => { pressing = true; });
  popup.addEventListener('mousedown', e => e.preventDefault());
  for (const type of ['pointerup','pointercancel']) document.addEventListener(type, () => { pressing = false; }, true);
  list.addEventListener('click', e => {
    const row = e.target.closest('[role="option"]');
    if (row && list.contains(row)) choose(Number(row.dataset.index));
  });
  document.addEventListener('pointerdown', e => { if (!popup.contains(e.target) && !inputs.includes(e.target)) close(); }, true);
  document.addEventListener('scroll', e => { if (!popup.contains(e.target)) reposition(); }, true);
  window.addEventListener('resize', reposition);
  window.visualViewport?.addEventListener('resize', reposition);
  window.visualViewport?.addEventListener('scroll', reposition);
  document.addEventListener('fullscreenchange', close);
  document.addEventListener('webkitfullscreenchange', close);
  return { close, refresh: () => { if (owner) render(owner, true); } };
}
