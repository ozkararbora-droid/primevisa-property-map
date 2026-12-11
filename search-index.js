// Suggestions come only from the displayed inventory, registered map points and boundary layer.
export function fold(value) {
  return String(value ?? '').normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '')
    .replace(/ı/g, 'i').replace(/ς/g, 'σ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export const kindLabel = {
  city: 'Şehir', district: 'İlçe', area: 'Bölge', island: 'Ada',
  project: 'Proje', address: 'Adres', poi: 'Önemli nokta'
};
const priority = { city: 0, project: 1, district: 2, area: 3, island: 3, poi: 4, address: 5 };
const collate = new Intl.Collator('tr', { numeric: true, sensitivity: 'base' }).compare;
// Alternate spellings do not add standalone destinations. A name has to exist on the map.
const variants = [
  ['city', 'Atina', 'Athens', 'Athina', 'Αθήνα'],
  ['city', 'Selanik', 'Thessaloniki', 'Thessalonike', 'Salonica', 'Salonika', 'Θεσσαλονίκη'],
  ['city', 'Pire', 'Pireas', 'Piraeus', 'Peiraias', 'Πειραιάς'],
  ['city', 'Patra', 'Patras', 'Πάτρα'],
  ['city', 'Larissa', 'Larisa', 'Λάρισα'],
  ['city', 'Kavala', 'Καβάλα'],
  ['city', 'Volos', 'Βόλος'],
  ['city', 'Hanya', 'Chania', 'Χανιά'],
  ['city', 'Yanya', 'Ioannina', 'Ιωάννινα'],
  ['city', 'Dedeağaç', 'Alexandroupoli', 'Alexandroupolis', 'Αλεξανδρούπολη'],
  ['city', 'Gümülcine', 'Komotini', 'Κομοτηνή'],
  ['city', 'İskeçe', 'Xanthi', 'Ξάνθη'],
  ['island', 'Rodos', 'Rhodes', 'Ρόδος'],
  ['island', 'Kythnos', 'Kythnos Island', 'Κύθνος'],
  ['island', 'Eğriboz', 'Evia', 'Euboea', 'Εύβοια'],
  ['area', 'Atina Merkez', 'Athens Center'],
  ['area', 'Agios Ioannis Rentis', 'Ag. Ioannis Rentis', 'Aghios Ioannis Rentis', 'Rentis'],
  ['area', 'Gerakas', 'Geraka', 'Γέρακας'],
  ['area', 'Nikaia', 'Nikea', 'Νίκαια'],
  ['district', 'Agios Dimitrios', 'Ag. Dimitrios', 'Aghios Dimitrios', 'Άγιος Δημήτριος'],
  ['district', 'Egaleo', 'Aegaleo', 'Aigaleo', 'Αιγάλεω'],
  ['district', 'Kifisia', 'Kifissia', 'Κηφισιά'],
  ['district', 'Ilion', 'Ilio', 'Ίλιον'],
  ['district', 'Kallithea', 'Kalithea', 'Καλλιθέα'],
  ['district', 'Nea Smyrni', 'Nea Smirni', 'Nea Smyrni Municipality', 'Νέα Σμύρνη', 'Νέας Σμύρνης'],
  ['area', 'Ano Glyfada', 'Ano Glifada', 'Άνω Γλυφάδα'],
  ['district', 'Glyfada', 'Glifada', 'Γλυφάδα'],
  ['district', 'Alimos', 'Άλιμος'],
  ['district', 'Moschato', 'Moshato', 'Μοσχάτο'],
  ['district', 'Metamorfosi', 'Metamorphosi', 'Μεταμόρφωση'],
  ['area', 'Artemida', 'Artemis', 'Αρτέμιδα', 'Άρτεμις'],
  ['area', 'Koukaki', 'Κουκάκι'],
  ['area', 'Mati', 'Μάτι'],
  ['district', 'Peristeri', 'Περιστέρι']
];
const aliases = new Map();
for (const row of variants) for (const name of row.slice(1)) aliases.set(fold(name), row);

function addBounds(box, lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return box;
  if (!box) return [lat, lng, lat, lng];
  box[0] = Math.min(box[0], lat); box[1] = Math.min(box[1], lng);
  box[2] = Math.max(box[2], lat); box[3] = Math.max(box[3], lng);
  return box;
}

// Leaflet and these decoded arcs both use [latitude, longitude]. Only test the unique
// building pins, and only against rings whose municipality bounding box contains the pin.
function containsPin(polygons, arcs, lat, lng) {
  function inRing(ring) {
    let inside = false;
    for (const ref of ring) {
      // Crossing parity is independent of the direction of a shared TopoJSON arc.
      const line = arcs[ref < 0 ? ~ref : ref];
      for (let i = 1; i < line.length; i++) {
        const [a, x] = line[i - 1], [b, y] = line[i];
        if ((a > lat) !== (b > lat) && lng < x + (lat - a) * (y - x) / (b - a)) inside = !inside;
      }
    }
    return inside;
  }
  return polygons.some(([outer, ...holes]) => inRing(outer) && !holes.some(inRing));
}

export function createIndex(rows, pois = []) {
  const entries = new Map(), words = new Map(), pins = new Map();
  function entry(id, kind, label, alternatives = [], hint = '') {
    if (!entries.has(id)) {
      const terms = [...new Set([label, ...alternatives].map(fold).filter(Boolean))];
      entries.set(id, { id, kind, label, hint, terms, ids: new Set(), box: null, center: null, population: 0 });
    }
    return entries.get(id);
  }
  function place(raw, fallback = 'area') {
    const [kind, label, ...other] = aliases.get(fold(raw)) || [fallback, raw];
    const e = entry('place:' + fold(label), kind, label, other, other[0] || '');
    if (fallback === 'district' && e.kind === 'area') e.kind = 'district';
    return e;
  }
  function link(e, r) {
    if (e.ids.has(r.id)) return;
    e.ids.add(r.id);
    e.box = addBounds(e.box, r.lat, r.lng);
    if (['project','address'].includes(e.kind)) return;
    words.set(r.id, words.get(r.id) + ' ' + e.terms.join(' '));
  }
  for (const r of rows) {
    words.set(r.id, fold([r.city, r.district, r.area, r.project, r.address, r.unit, r.firm].filter(Boolean).join(' ')));
    if (Number.isFinite(r.lat) && Number.isFinite(r.lng)) {
      const key = r.lat + ',' + r.lng;
      if (!pins.has(key)) pins.set(key, { lat: r.lat, lng: r.lng, rows: [] });
      pins.get(key).rows.push(r);
    }
    if (r.project) link(entry('project:' + fold(r.firm) + '|' + fold(r.project),
      'project', r.project, [], [r.firm, r.area].filter(Boolean).join(' · ')), r);
    if (r.address) link(entry('address:' + fold(r.area) + '|' + fold(r.address),
      'address', r.address, [], r.area || ''), r);
    if (r.city) link(place(r.city, 'city'), r);
    if (r.district) link(place(r.district, 'district'), r);
    for (const part of String(r.area || '').split(/[,/]/).map(x => x.trim()).filter(Boolean)) {
      // A few area fields include a street number, already indexed in the address.
      if (!/\d/.test(part)) link(place(part), r);
    }
  }
  for (const p of pois) {
    if (!p.name || !Number.isFinite(p.lat) || !Number.isFinite(p.lng)) continue;
    const e = entry('poi:' + fold(p.name), 'poi', p.name,
      p.name === 'Stavros Niarchos Foundation' ? ['Stavros Niarchos Vakfı Kültür Merkezi', 'SNFCC'] : []);
    e.center = [p.lat, p.lng]; e.poiName = p.name;
  }

  function addMunicipalities(geometries, arcs) {
    const arcBoxes = arcs.map(line => line.reduce((b, [lat, lng]) => addBounds(b, lat, lng), null));
    for (const geo of geometries) {
      const { name, anchor, population } = geo.properties;
      if (!name || !anchor || !['Polygon','MultiPolygon'].includes(geo.type)) continue;
      // Two distinct municipalities on the layer are named Iraklio.
      const e = name === 'Iraklio'
        ? (geo.id === 309
          ? entry('municipality:' + geo.id, 'city', 'Kandiye (Girit)', ['Iraklio', 'Heraklion', 'Ηράκλειο'], 'Iraklio · Girit')
          : entry('municipality:' + geo.id, 'district', 'Iraklio (Atina)', ['Iraklio', 'Heraklion', 'Ηράκλειο'], 'Atina çevresi'))
        : place(name, 'district');
      e.center = [anchor[1], anchor[0]];
      e.population = population || 0;
      const polygons = geo.type === 'Polygon' ? [geo.arcs] : geo.arcs;
      let bounds = null;
      for (const polygon of polygons) for (const ref of polygon[0]) {
        const b = arcBoxes[ref < 0 ? ~ref : ref];
        if (b) { bounds = addBounds(bounds, b[0], b[1]); addBounds(bounds, b[2], b[3]); }
      }
      e.mapBox = bounds;
      if (!bounds) continue;
      for (const pin of pins.values()) {
        if (pin.lat < bounds[0] || pin.lng < bounds[1] || pin.lat > bounds[2] || pin.lng > bounds[3]) continue;
        if (containsPin(polygons, arcs, pin.lat, pin.lng)) for (const r of pin.rows) link(e, r);
      }
    }
  }
  function matches(row, q) {
    if (!q) return true;
    const haystack = words.get(row.id) || '';
    return haystack.includes(q) || (q.includes(' ') && q.split(' ').every(t => haystack.includes(t)));
  }
  function suggest(value, eligible, limit = Infinity) {
    const q = fold(value);
    if (!q) return [];
    const hits = [], tokens = q.split(' ');
    for (const e of entries.values()) {
      let rank = 99;
      for (const t of e.terms) {
        if (t === q) rank = 0;
        else if (t.startsWith(q)) rank = Math.min(rank, 1);
        else if (t.includes(' ' + q)) rank = Math.min(rank, 2);
        else if (tokens.length > 1 && tokens.every(k => t.split(' ').some(w => w.startsWith(k)))) rank = Math.min(rank, 3);
        else if (q.length >= 3 && t.includes(q)) rank = Math.min(rank, 4);
      }
      if (rank === 99) continue;
      let count = 0;
      for (const id of e.ids) if (!eligible || eligible.has(id)) count++;
      hits.push({ entry: e, rank, count });
    }
    hits.sort((a, b) => a.rank - b.rank || Number(b.count > 0) - Number(a.count > 0)
      || priority[a.entry.kind] - priority[b.entry.kind] || b.count - a.count
      || b.entry.population - a.entry.population || collate(a.entry.label, b.entry.label));
    if (q.length > 2 || hits.length <= 8) return hits.slice(0, limit);
    // With just one letter, show both names and places before filling the rest
    // of the menu. E.g. "E" should not be fourteen addresses or fourteen projects.
    const top = [], used = new Set();
    for (const h of hits) {
      const group = h.entry.kind === 'island' ? 'area' : h.entry.kind;
      if (h.rank === 0 || (!used.has(group) && h.rank <= 1)) { top.push(h); used.add(group); }
    }
    const first = new Set(top);
    return top.concat(hits.filter(h => !first.has(h))).slice(0, limit);
  }
  return { addMunicipalities, matches, suggest };
}
