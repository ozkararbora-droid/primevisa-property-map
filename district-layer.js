// The municipal polygons share TopoJSON arcs. Draw each arc once, including coastlines.
function districtLines(topology) {
  const { scale, translate } = topology.transform;
  const buckets = new Map();
  const arcs = [];
  for (const arc of topology.arcs) {
    let x = 0;
    let y = 0;
    const line = arc.map(([dx, dy]) => {
      x += dx;
      y += dy;
      return [y * scale[1] + translate[1], x * scale[0] + translate[0]];
    });
    // Small regional paths let Leaflet skip off-screen boundaries at street zoom.
    const key = Math.floor(line[0][0]) + ',' + Math.floor(line[0][1]);
    arcs.push(line);
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(line);
  }
  return { lines: [...buckets.values()], arcs };
}

export async function addDistricts(map, control, referenceTiles, onGeometry) {
  const response = await fetch('./municipalities-2021.topo.json');
  if (!response.ok) throw new Error('İlçe sınırları yüklenemedi.');
  const topology = await response.json();
  const labels = topology.objects.municipalities.geometries.map(({ properties }) => properties);
  const region = L.latLngBounds([34.7, 19.3], [41.8, 29.7]);
  for (const [name, level] of [['districtBorders', 410], ['districtNames', 430]]) {
    const pane = map.createPane(name);
    pane.style.zIndex = level;
    pane.style.pointerEvents = 'none';
  }

  const halo = L.layerGroup();
  const borders = L.layerGroup();
  const names = L.layerGroup();
  const overlay = L.layerGroup([halo, borders, names], {
    attribution: 'İlçe sınırları: <a href="https://www.statistics.gr/digital-cartographical-data" title="ELSTAT 2021 sayım sınırları harita için sadeleştirildi. Latin harfli adlar ELSTAT kayıtlarından uyarlandı. ELSTAT uyarlamadan sorumlu değildir.">ELSTAT 2021</a>'
  });
  const style = { pane: 'districtBorders', interactive: false, smoothFactor: 0.6, dashArray: '6 4', lineCap: 'butt' };
  const decoded = districtLines(topology);
  for (const lines of decoded.lines) {
    L.polyline(lines, { ...style, color: '#172d40', opacity: 0.8 }).addTo(halo);
    L.polyline(lines, { ...style, color: '#fff', opacity: 0.96 }).addTo(borders);
  }
  function setLineWidths() {
    const zoom = map.getZoom();
    const width = zoom <= 6 ? 0.7 : zoom <= 8 ? 1.12 : zoom <= 10 ? 1.68 : 2.38;
    halo.eachLayer(line => line.setStyle({ weight: width + (zoom <= 8 ? 0.77 : 1.4) }));
    borders.eachLayer(line => line.setStyle({ weight: width }));
  }

  const context = document.createElement('canvas').getContext('2d');
  context.font = '600 12px system-ui, sans-serif';
  const captions = labels.map(({ name, anchor }) => ({
    name, point: L.latLng(anchor[1], anchor[0]), width: Math.ceil(context.measureText(name).width) + 12
  }));
  function refreshNames() {
    const active = map.hasLayer(overlay);
    const zoom = map.getZoom();
    // The hybrid tile labels are baked in. Use our Latin district labels for its overview.
    referenceTiles.setOpacity(active && zoom <= 12 && region.intersects(map.getBounds()) ? 0 : 1);
    names.clearLayers();
    if (!active || zoom > 15) return;

    const size = map.getSize();
    const container = map.getContainer();
    const frame = container.getBoundingClientRect();
    const occupied = [];
    for (const pin of container.querySelectorAll('.leaflet-marker-pane .leaflet-marker-icon')) {
      const b = pin.getBoundingClientRect();
      if (b.width && b.height) {
        occupied.push(L.bounds([b.left - frame.left, b.top - frame.top], [b.right - frame.left, b.bottom - frame.top]));
      }
    }
    const visibleAnchors = [];
    // The dataset is ordered by population, keeping major municipalities legible first.
    for (const { name, point, width } of captions) {
      const p = map.latLngToContainerPoint(point);
      if (p.x < 0 || p.y < 0 || p.x > size.x || p.y > size.y) continue;
      if (zoom <= 8 && visibleAnchors.some(other => other.distanceTo(p) < 34)) continue;
      const besidePin = Math.ceil(width / 2) + 24;
      for (const [dx, dy] of [[0, 0], [0, -32], [0, 32], [-besidePin, 0], [besidePin, 0], [-besidePin, -30], [besidePin, -30], [-besidePin, 30], [besidePin, 30], [0, -45], [0, 45]]) {
        const box = L.bounds([p.x + dx - width / 2, p.y + dy - 10], [p.x + dx + width / 2, p.y + dy + 10]);
        if (box.min.x < 0 || box.min.y < 0 || box.max.x > size.x || box.max.y > size.y) continue;
        if (occupied.some(other => other.intersects(box))) continue;
        if (zoom <= 10 && (dx || dy)) {
          const edge = L.point(p.x + dx - Math.sign(dx) * (width / 2 - 3), p.y + dy - Math.sign(dy) * 7);
          L.polyline([point, map.containerPointToLatLng(edge)], {
            pane: 'districtNames', interactive: false, color: '#fff', weight: 1, opacity: 0.85
          }).addTo(names);
        }
        const caption = document.createElement('span');
        caption.textContent = name;
        const icon = L.divIcon({ className: 'district-label', html: caption, iconSize: [0, 0], iconAnchor: [-dx, -dy] });
        L.marker(point, { icon, pane: 'districtNames', interactive: false, keyboard: false }).addTo(names);
        const gap = L.point(zoom <= 8 ? 8 : 3, zoom <= 8 ? 5 : 2);
        occupied.push(L.bounds(box.min.subtract(gap), box.max.add(gap)));
        visibleAnchors.push(p);
        break;
      }
    }
  }
  let frameId = 0;
  function scheduleNames() {
    cancelAnimationFrame(frameId);
    frameId = requestAnimationFrame(refreshNames);
  }
  setLineWidths();
  overlay.on('add remove', scheduleNames).addTo(map);
  control.addOverlay(overlay, 'İlçe sınırları ve adları');
  map.on('zoomend', setLineWidths);
  map.on('moveend resize baselayerchange', scheduleNames);
  scheduleNames();
  onGeometry?.(topology.objects.municipalities.geometries, decoded.arcs);
}
