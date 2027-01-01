// The Memory Vault: items of type "vault". Location, journal and experience are references, never copies. No XP or coins.
const VCATS = ['Fútbol y deporte','Conciertos y música','Viajes','Cine y entretenimiento','Amigos y vida social','Escuela','Familia','Logros','Momentos especiales','Invitaciones','Documentos','Otros'];
const TYPES = ['image/jpeg','image/png','image/webp','image/gif','application/pdf'];
const vf = { q: '', cat: '', sort: 'new', view: 'grid', fav: false };
const isPdf = p => /\.pdf(\?|$)|^data:application\/pdf/i.test(p || '');
const vault = () => of('vault');
const cats = () => [...new Set([...VCATS, ...vault().map(i => i.meta.category).filter(Boolean)])];
const thumb = i => { const p = i.photos?.[0]; return !p ? '<span class="doc">🗝️</span>' : isPdf(p) ? '<span class="doc">📄</span>' : `<img src="${esc(urls[p])}" alt="" loading="lazy">`; };
const refSelect = (name, label, type, value) => `<label>${label}<select name="${name}"><option value="">Ninguno</option>${of(type).map(o => `<option value="${o.id}" ${o.id === value ? 'selected' : ''}>${o.day} ${esc(o.title || 'Jornada')}</option>`).join('')}</select></label>`;
function vaultForm(i = { meta: {} }) {
  const m = i.meta;
  return `<form data-vault="${i.id || ''}">${input('title','Título', i.title)}${input('day','Fecha del recuerdo', i.day || today(), 'date')}
  <label>Categoría (elige o escribe una nueva)<input name="category" list="vcats" value="${esc(m.category || '')}" required></label><datalist id="vcats">${cats().map(c => `<option value="${esc(c)}">`).join('')}</datalist>
  <label>Archivo (imagen o PDF, hasta 10 MB)<input name="file" type="file" accept="${TYPES.join(',')}"></label>
  ${area('body','Descripción', i.body)}${area('story','Mi historia', m.story)}${input('where','Lugar o evento', m.where)}${input('tags','Etiquetas, separadas por comas', m.tags)}${area('notes','Notas personales', m.notes)}
  ${refSelect('place_id','Lugar del mapa','place', i.place_id)}${refSelect('journal_id','Jornada','journal', i.journal_id)}${refSelect('experience_id','Experiencia','experience', i.experience_id)}
  ${toTimeline(m.timeline)}<button>Guardar en la bóveda</button></form>`;
}
function vaultView() {
  let rows = vault().filter(i => (!vf.cat || i.meta.category === vf.cat) && (!vf.fav || i.meta.fav));
  const saved = i => i.meta.saved || i.day;
  rows.sort((a, b) => vf.view === 'time' || vf.sort === 'event' ? a.day.localeCompare(b.day) : vf.sort === 'old' ? saved(a).localeCompare(saved(b)) : saved(b).localeCompare(saved(a)));
  const opt = (k, list) => `<select data-vf="${k}">${list.map(([v, l]) => `<option value="${esc(v)}" ${vf[k] === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const cell = i => `<button class="piece" data-open="${i.id}" data-text="${esc([i.title, i.body, i.meta.story, i.meta.tags, i.meta.where, i.meta.category].join(' ').toLowerCase())}">${thumb(i)}<b>${i.meta.fav ? '★ ' : ''}${esc(i.title)}</b><small>${i.day} · ${esc(i.meta.category)}</small></button>`;
  const count = {}; vault().forEach(i => count[i.meta.category] = (count[i.meta.category] || 0) + 1);
  const ranked = Object.entries(count).sort((a, b) => b[1] - a[1]), n = vault().length;
  return `<p><button data-expo-start>🏛️ Entrar a la exposición</button></p><details><summary>Guardar un objeto</summary>${vaultForm()}</details>
  <input id="vq" placeholder="Buscar en tu colección" value="${esc(vf.q)}">
  <div class="filters">${opt('cat', [['', 'Todas las categorías'], ...cats().map(c => [c, c])])}${opt('view', [['grid','Cuadrícula'],['list','Lista'],['time','Cronología']])}${opt('sort', [['new','Más recientes'],['old','Más antiguos'],['event','Fecha del recuerdo']])}<button class="link" data-favs>${vf.fav ? 'Ver todos' : '★ Favoritos'}</button></div>
  <div class="vault ${vf.view}">${rows.map(cell).join('') || '<p class="empty">Tu museo está esperando su primera pieza.</p>'}</div>
  <h3>Estadísticas</h3>${stats([['Objetos', n], ['Favoritos', vault().filter(i => i.meta.fav).length], ['Categoría más activa', ranked[0] ? esc(ranked[0][0]) : '—']])}${bars(ranked.map(([c, v]) => [esc(c.slice(0, 4)), v, n]))}
  <p><small>${ranked.map(([c, v]) => `${esc(c)}: ${v}`).join(' · ')}</small></p><h3>Guardados por mes</h3>${bars(MONTHS.map((m, k) => [m.slice(0, 3), vault().filter(i => saved(i).startsWith('2027-' + String(k + 1).padStart(2, '0'))).length, Math.max(1, n)]))}
  <dialog id="piece"></dialog>`;
}
function openPiece(id) {
  const i = vault().find(i => i.id === id), d = document.querySelector('#piece'), p = i.photos?.[0];
  const ref = (label, rid) => { const o = items.find(x => x.id === rid); return o ? `<p><b>${label}:</b> ${esc(o.title || 'Jornada')} (${o.day})</p>` : ''; };
  d.innerHTML = `<button class="link" data-close>Cerrar</button>${!p ? '' : isPdf(p) ? `<p><a href="${esc(urls[p])}" target="_blank" rel="noopener">📄 Abrir el documento</a></p>` : `<img src="${esc(urls[p])}" alt="">`}
  <h2>${esc(i.title)}</h2><p><small>${i.day} · ${esc(i.meta.category)} · guardado ${esc(i.meta.saved)}</small></p><p>${esc(i.body)}</p><p>${esc(i.meta.story)}</p>
  ${i.meta.where ? `<p><b>Lugar o evento:</b> ${esc(i.meta.where)}</p>` : ''}${ref('En el mapa', i.place_id)}${ref('Jornada', i.journal_id)}${ref('Experiencia', i.experience_id)}<p><small>${esc(i.meta.notes)}</small></p><p><small>${esc(i.meta.tags)}</small></p>
  <p><button data-fav="${i.id}">${i.meta.fav ? '★ Favorito' : '☆ Marcar favorito'}</button> <button data-expo="${i.id}">${i.meta.expo ? '✓ En la exposición' : 'Añadir a la exposición'}</button></p>
  <details><summary>Editar o cambiar el archivo</summary>${vaultForm(i)}</details><button class="link" data-del="${i.id}">Borrar objeto y archivo</button>`;
  d.showModal();
}
let slide = 0;
function exhibit(step) {
  const list = byDay(vault().filter(i => i.meta.expo));
  if (!list.length) return alert('Abre un objeto y pulsa «Añadir a la exposición».');
  let d = document.querySelector('#show');
  if (!d) { d = document.createElement('dialog'); d.id = 'show'; document.body.append(d); }
  slide = (slide + step + list.length) % list.length; const i = list[slide];
  d.innerHTML = `<button class="link" data-close>Salir</button><figure>${thumb(i)}<figcaption><h2>${esc(i.title)}</h2><p>${i.day}</p><p>${esc(i.body.slice(0, 180))}</p></figcaption></figure><p><button data-step="-1">‹ Anterior</button> ${slide + 1} / ${list.length} <button data-step="1">Siguiente ›</button></p>`;
  if (!d.open) d.showModal();
}
document.addEventListener('submit', async e => {
  const f = e.target; if (!('vault' in f.dataset)) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const btn = f.querySelector('button'); btn.disabled = true;
  try {
    const old = vault().find(i => i.id === f.dataset.vault), file = f.file.files[0];
    if (file && (!TYPES.includes(file.type) || file.size > 10485760)) throw Error('Solo imágenes JPG, PNG, WebP, GIF o PDF de hasta 10 MB.');
    const { day, title, body, place_id, journal_id, experience_id, file: _, timeline = '', ...meta } = Object.fromEntries(new FormData(f));
    const row = { day, title, body, place_id: place_id || null, journal_id: journal_id || null, experience_id: experience_id || null, meta: { ...old?.meta, ...meta, timeline, saved: old?.meta.saved || today() } };
    if (file) row.photos = await DB.upload([file]);
    if (old) { await DB.set(old.id, row); if (file && old.photos?.length) await sb.storage.from('photos').remove(old.photos); }
    else await DB.add({ type: 'vault', ...row });
    await load();
  } catch (err) { alert('No se guardó: ' + err.message); btn.disabled = false; }
}, true);
document.addEventListener('click', e => {
  const b = e.target.closest?.('button'); if (!b) return; const d = b.dataset;
  if (d.open) openPiece(d.open);
  if ('close' in d) b.closest('dialog').close();
  if ('expoStart' in d) { slide = 0; exhibit(0); }
  if (d.step) exhibit(+d.step);
  if ('favs' in d) { vf.fav = !vf.fav; render(); }
  if (d.expo) { const i = vault().find(i => i.id === d.expo); DB.set(i.id, { meta: { ...i.meta, expo: !i.meta.expo } }).then(load).catch(err => alert(err.message)); }
});
document.addEventListener('change', e => { const k = e.target.dataset?.vf; if (k) { vf[k] = e.target.value; render(); } });
document.addEventListener('input', e => { if (e.target.id !== 'vq') return; vf.q = e.target.value.toLowerCase(); document.querySelectorAll('.piece').forEach(c => c.hidden = !c.dataset.text.includes(vf.q)); });
