// Stage 1: Timeline, First Times, Unexpected Moments. All use the existing "items" table.
const CATS = ['Personal','Football','Friends','School','Travel','Family','Projects','Other'];
const ES = {Personal:'Personal',Football:'Fútbol',Friends:'Amigos',School:'Escuela',Travel:'Viajes',Family:'Familia',Projects:'Proyectos',Other:'Otro'};
const select = v => `<label>Categoría<select name="category">${CATS.map(c => `<option value="${c}" ${c === v ? 'selected' : ''}>${ES[c]}</option>`).join('')}</select></label>`;
const input = (n, label, v = '', type = 'text') => `<label>${label}<input name="${n}" type="${type}" value="${esc(v)}" ${n === 'title' || n === 'day' ? 'required' : ''}></label>`;
const area = (n, label, v = '') => `<label>${label}<textarea name="${n}">${esc(v)}</textarea></label>`;
const toTimeline = on => `<label><input type="checkbox" name="timeline" ${on ? 'checked' : ''}> Mostrar en la línea del tiempo</label>`;
const EXTRA = { event: [], first: [['reflection','Qué pensé']], moment: [['why','Por qué fue especial']] };
const fields = (type, i = { meta: {} }) => input('day','Fecha', i.day || today(), 'date') + input('title','Título', i.title) + select(i.meta.category)
  + area('body', type === 'moment' ? 'Qué pasó' : 'Descripción', i.body)
  + (EXTRA[type] || []).map(([n, l]) => area(n, l, i.meta[n])).join('') + (type === 'event' ? `<label><input type="checkbox" name="yearly" ${i.meta.yearly ? 'checked' : ''}> Se repite cada año</label>` : '') + (type === 'moment' || type === 'first' ? toTimeline(i.meta.timeline) : '') + photo;

const entry = i => `<details class="entry"><summary>${esc(i.title || 'Entrada del diario')} <small>${i.day}${i.meta.category ? ', ' + ES[i.meta.category] : ''}</small></summary>
  ${(i.photos || []).map(p => `<img src="${esc(urls[p])}" alt="">`).join('')}<p>${esc(i.body)}</p><p>${esc(i.meta.reflection || i.meta.why)}</p>
  ${i.type === 'place' ? '<a href="#Map">Ver en el mapa</a>' : EXTRA[i.type] ? `<details><summary><small>Editar</small></summary><form data-edit="${i.id}">${fields(i.type, i)}<button>Guardar cambios</button></form></details><button class="link" data-del="${i.id}">Borrar</button>`
    : `<button class="link" data-time="${i.id}">Quitar de la línea</button>`}</details>`;

const byDay = rows => [...rows].sort((a, b) => a.day.localeCompare(b.day));
const creator = (type, label) => `<details class="new"><summary>${label}</summary><form data-type="${type}">${fields(type)}<button>Guardar</button></form></details>`;

function timelineView() {
  const rows = byDay(items.filter(i => i.type === 'event' || i.type === 'place' || i.meta.timeline));
  const months = [...new Set(rows.map(i => i.day.slice(0, 7)))];
  const linkable = items.filter(i => ['journal','experience'].includes(i.type) && !i.meta.timeline);
  return creator('event', 'Añadir un acontecimiento') + (months.map(m => `<h2>${MONTHS[+m.slice(5) - 1]} ${m.slice(0, 4)}</h2><div class="line">${rows.filter(i => i.day.startsWith(m)).map(entry).join('')}</div>`).join('') || '<p class="empty">Tu historia empieza con el primer acontecimiento.</p>')
    + (linkable.length ? `<details><summary><small>Traer del diario o experiencias</small></summary>${linkable.map(i => `<p>${i.day} ${esc(i.title || 'Entrada del diario')} <button class="link" data-time="${i.id}">Añadir</button></p>`).join('')}</details>` : '');
}
function firstView() {
  const rows = byDay(of('first')), year = rows.filter(i => i.day.startsWith('2027'));
  return creator('first', 'Anotar una primera vez')
    + `<p><b>${year.length}</b> primeras veces en 2027. ${CATS.map(c => [ES[c], year.filter(i => ES[i.meta.category] === c).length]).filter(x => x[1]).map(x => x.join(': ')).join(', ')}</p>`
    + (rows.map(entry).join('') || '<p class="empty">Aún no hay ninguna. No hay ninguna meta que cumplir.</p>');
}
function unexpectedView() {
  return `<form data-type="moment"><input name="day" type="hidden" value="${today()}">${input('title','¿Qué acaba de pasar?')}<input name="timeline" type="hidden" value="on"><button>Guardar momento</button></form>`
    + creator('moment', 'Añadir con detalles') + (byDay(of('moment')).reverse().map(entry).join('') || '<p class="empty">Aquí vivirán los momentos que no planeaste.</p>');
}
async function saveEdit(f) {
  const i = items.find(i => i.id === f.dataset.edit);
  const { day, title, body = '', photos, ...rest } = Object.fromEntries(new FormData(f));
  const files = f.photos ? [...f.photos.files] : []; if (files.length > 3) throw Error('Choose up to 3 photos.');
  const added = files.length ? await DB.upload(files) : null;
  const meta = { ...i.meta, ...rest, timeline: rest.timeline || '', yearly: rest.yearly || '' };
  await DB.set(i.id, { day, title, body, meta, ...(added && { photos: added }) });
  if (added && i.photos?.length) await sb.storage.from('photos').remove(i.photos);
}
document.addEventListener('click', async e => {
  const id = e.target.closest('button')?.dataset.time; if (!id) return;
  const i = items.find(i => i.id === id);
  try { await DB.set(id, { meta: { ...i.meta, timeline: i.meta.timeline ? '' : 'on' } }); await load(); } catch (err) { alert(err.message); }
});
