// The Map of 2027. Places are items of type "place"; memories point to them with place_id. Nothing is tracked and there is no XP.
const PCATS = { Ciudades:'🏙️', 'Restaurantes y cafés':'☕', Fútbol:'⚽', Escuela:'🎒', Naturaleza:'🌿', Eventos:'🎟️', Familia:'🏠', Amigos:'🤝', Viajes:'✈️', Otro:'📍' };
const in2027 = p => p.day.startsWith('2027');
const hasPos = p => p.meta.lat !== '' && p.meta.lat != null && p.meta.lng !== '' && p.meta.lng != null;
const places = () => byDay(of('place'));
function placeForm(p = { meta: {} }) {
  const m = p.meta;
  return input('title','Nombre del lugar', p.title) + input('city','Ciudad', m.city) + input('country','País', m.country) + input('day','Fecha de la visita', p.day || today(), 'date')
    + `<label>Categoría<select name="category">${Object.keys(PCATS).map(c => `<option ${c === m.category ? 'selected' : ''}>${c}</option>`).join('')}</select></label>`
    + area('body','Descripción corta', p.body) + area('story','Mi recuerdo o historia', m.story) + area('notes','Notas (opcional)', m.notes)
    + `<label>Valoración (opcional)<select name="rating"><option value="">Sin valorar</option>${[1,2,3,4,5].map(n => `<option value="${n}" ${+m.rating === n ? 'selected' : ''}>${'★'.repeat(n)}</option>`).join('')}</select></label>` + photo
    + input('lat','Latitud (toca el mapa)', m.lat) + input('lng','Longitud', m.lng);
}
function placeCard(p) {
  const linked = items.filter(i => i.place_id === p.id), free = items.filter(i => ['journal','experience','event','first','moment'].includes(i.type) && !i.place_id);
  return `<details id="p-${p.id}"><summary>${PCATS[p.meta.category] || '📍'} ${esc(p.title)} <small>${p.day}${in2027(p) ? '' : ' · fuera de 2027'}</small></summary>
  <p>${esc([p.meta.city, p.meta.country].filter(Boolean).join(', '))} ${'★'.repeat(+p.meta.rating || 0)}</p>${(p.photos || []).map(x => `<img src="${esc(urls[x])}" alt="">`).join('')}
  <p>${esc(p.body)}</p><p>${esc(p.meta.story)}</p><p><small>${esc(p.meta.notes)}</small></p>
  <h3>Recuerdos aquí</h3>${linked.map(i => `<p>${i.day} ${esc(i.title || 'Entrada')} <button class="link" data-unlink="${i.id}">Quitar</button></p>${(i.photos || []).map(x => `<img src="${esc(urls[x])}" alt="">`).join('')}`).join('') || '<p><small>Ninguno vinculado.</small></p>'}
  ${free.length ? `<label>Vincular un recuerdo<select data-link="${p.id}"><option value="">Elegir…</option>${free.map(i => `<option value="${i.id}">${i.day} ${esc(i.title || 'Jornada')}</option>`).join('')}</select></label>` : ''}
  <details><summary><small>Editar</small></summary><form data-edit="${p.id}">${placeForm(p)}<button>Guardar cambios</button></form></details><button class="link" data-del="${p.id}">Borrar lugar</button></details>`;
}
function placeStats() {
  const y = places().filter(in2027), key = (...a) => a.map(s => (s || '').trim().toLowerCase()).join('|');
  const uniq = f => new Set(y.map(f).filter(k => k.replace(/\|/g, ''))).size;
  const cities = {}; y.filter(p => p.meta.city).forEach(p => { const k = key(p.meta.city, p.meta.country); cities[k] ||= [p.meta.city, 0]; cities[k][1]++; });
  const top = Object.values(cities).sort((a, b) => b[1] - a[1])[0], fav = [...y].filter(p => p.meta.rating).sort((a, b) => b.meta.rating - a.meta.rating || b.day.localeCompare(a.day))[0];
  return stats([['Lugares', uniq(p => key(p.title, p.meta.city))], ['Ciudades', Object.keys(cities).length], ['Países', uniq(p => key(p.meta.country))], ['Ciudad más visitada', top ? esc(top[0]) : '—'], ['Favorito', fav ? esc(fav.title) : '—']])
    + `<h3>Visitas por mes</h3>${bars(MONTHS.map((m, i) => [m.slice(0, 3), y.filter(p => +p.day.slice(5, 7) === i + 1).length, Math.max(1, y.length)]))}
    <h3>Mi recorrido 2027</h3>${y.map((p, n) => `<p>${n + 1}. ${p.day} · ${esc(p.title)} <small>${esc(p.meta.city)}</small></p>`).join('') || '<p class="empty">Tu recorrido aparecerá cuando quieras guardar un lugar.</p>'}`;
}
function mapView() {
  return `<div id="map"></div><form id="find" data-find><input id="q" placeholder="Buscar un lugar o ciudad"><button>Buscar</button></form><div id="hits"></div>
  <details id="add"><summary>Añadir un lugar</summary><form data-type="place">${placeForm()}<button>Guardar lugar</button></form></details>
  ${places().reverse().map(placeCard).join('') || '<p class="empty">Sin lugares todavía. Añadirlos es opcional.</p>'}${placeStats()}`;
}
let map, pin;
const setPos = (lat, lng) => { const box = document.querySelector('#add'); box.open = true; box.querySelector('[name=lat]').value = (+lat).toFixed(5); box.querySelector('[name=lng]').value = (+lng).toFixed(5); };
const openPlace = id => { const d = document.querySelector('#p-' + CSS.escape(id)); d.open = true; d.scrollIntoView({ behavior: 'smooth' }); };
function mountMap() {
  if (map) { map.remove(); map = null; }
  const el = document.querySelector('#map'); if (!el) return;
  const pts = places().filter(hasPos), trip = pts.filter(in2027).map(p => [+p.meta.lat, +p.meta.lng]);
  if (typeof L === 'undefined') { // Preview without internet maps: a simple coordinate grid.
    el.innerHTML = `<svg viewBox="-180 -90 360 180" width="100%">${[-120,-60,0,60,120].map(x => `<path stroke="#344155" d="M${x} -90V90"/>`).join('')}${[-45,0,45].map(y => `<path stroke="#344155" d="M-180 ${y}H180"/>`).join('')}${pts.map(p => `<text font-size="12" text-anchor="middle" data-pin="${p.id}" x="${+p.meta.lng}" y="${-p.meta.lat}">${PCATS[p.meta.category] || '📍'}</text>`).join('')}</svg>`;
    el.firstChild.onclick = e => { const id = e.target.dataset.pin; if (id) return openPlace(id); const s = el.firstChild, q = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse()); setPos(-q.y, q.x); };
    return;
  }
  map = L.map(el).setView([20, -40], 2); pin = null;
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, referrerPolicy: 'strict-origin-when-cross-origin', attribution: '© OpenStreetMap' }).addTo(map);
  pts.forEach(p => L.marker([+p.meta.lat, +p.meta.lng], { icon: L.divIcon({ className: 'mk', html: PCATS[p.meta.category] || '📍', iconSize: [36, 36] }), title: p.title }).on('click', () => openPlace(p.id)).addTo(map));
  if (trip.length > 1) L.polyline(trip, { color: '#647fa6', dashArray: '6 8' }).addTo(map);
  if (pts.length) map.fitBounds(pts.map(p => [+p.meta.lat, +p.meta.lng]), { padding: [40, 40], maxZoom: 13 });
  map.on('click', e => { setPos(e.latlng.lat, e.latlng.lng); pin?.remove(); pin = L.circleMarker(e.latlng, { color: '#647fa6' }).addTo(map); });
}
// Search runs only when the button is pressed (OpenStreetMap usage rules).
document.addEventListener('submit', async e => {
  if (!e.target.matches('[data-find]')) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const out = document.querySelector('#hits'), q = document.querySelector('#q').value.trim(); if (!q) return;
  try {
    const r = await (await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=' + encodeURIComponent(q), { referrerPolicy: 'strict-origin-when-cross-origin' })).json();
    out.innerHTML = r.map(h => `<p><button class="link" data-hit="${+h.lat},${+h.lon}">${esc(h.display_name)}</button></p>`).join('') || '<p>Sin resultados.</p>';
  } catch { out.textContent = 'La búsqueda no está disponible aquí.'; }
}, true);
document.addEventListener('click', async e => {
  const d = e.target.closest?.('button')?.dataset; if (!d) return;
  if (d.hit) { const [a, b] = d.hit.split(','); setPos(a, b); map?.setView([a, b], 15); }
  if (d.unlink) { try { await DB.set(d.unlink, { place_id: null }); await load(); } catch (err) { alert(err.message); } }
});
document.addEventListener('change', async e => {
  const id = e.target.dataset?.link; if (!id || !e.target.value) return;
  try { await DB.set(e.target.value, { place_id: id }); await load(); } catch (err) { alert(err.message); }
});
