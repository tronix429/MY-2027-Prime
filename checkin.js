// Navigation and Daily Check-in. Everything is derived from saved entries; nothing is invented.
const ICON_PATH = { Prime:'M12 3l3 6 6 1-4 4 1 7-6-3-6 3 1-7-4-4 6-1z', Personal:'M12 12a4 4 0 100-8 4 4 0 000 8zm-7 9c1-4 4-6 7-6s6 2 7 6', Desarrollo:'M4 20V10m8 10V4m8 16v-7', Experiencias:'M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11zM12 8v4', Juego:'M8 4h8v5a4 4 0 01-8 0zM12 13v4m-4 3h8', 'Mi año':'M4 6h16v14H4zM4 10h16M8 3v5m8-5v5', Inicio:'M3 11l9-7 9 7v9H3z', Jornada:'M5 4h14v16H5zM8 9h8m-8 4h8', 'Check-in':'M4 12l5 5L20 6', Menú:'M4 7h16M4 12h16M4 17h16' };
const icon = n => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="${ICON_PATH[n]}"/></svg>`;
function navHtml() {
  const link = (p, text = NAME[p]) => `<a href="#${encodeURIComponent(p)}" ${p === page ? 'aria-current="page"' : ''}>${text}</a>`;
  const tab = (p, t) => link(p, icon(t) + `<span>${t}</span>`);
  return `<aside class="menu" id="menu"><button class="link close" data-menu>Cerrar</button>${Object.entries(GROUPS).map(([g, list]) => `<section><h4>${icon(g)} ${g}</h4>${list.map(p => link(p)).join('')}</section>`).join('')}</aside>
  <div class="tabbar">${tab('Home','Inicio')}${tab('Daily Journal','Jornada')}${tab('Daily Check-in','Check-in')}<button data-menu aria-label="Abrir menú">${icon('Menú')}<span>Menú</span></button></div>`;
}
const filled = v => !!String(v || '').trim();
function dayStatus(date) {
  const on = items.filter(i => i.day === date), j = on.find(i => i.type === 'journal');
  const task = (label, done, to) => ({ label, done: !!done, to });
  const required = [task('Escribir la jornada', j, 'Daily Journal'), task('Versículo del día', filled(j?.meta.verse), 'Daily Journal'), task('Lo mejor del día', filled(j?.title), 'Daily Journal'), task('Contar cómo estuvo el día', filled(j?.body), 'Daily Journal')];
  // Only for things that really exist on that date.
  on.filter(i => ['experience','moment','vault'].includes(i.type) && !filled(i.body)).forEach(i => required.push(task(`Añadir descripción a «${i.title}»`, false, i.type === 'vault' ? 'Vault' : i.type === 'moment' ? 'Unexpected Moments' : 'Experiences')));
  on.filter(i => ['experience','goal'].includes(i.type) && !i.done && !has(i.id)).forEach(i => required.push(task(`Revisar sin confirmar: «${i.title}»`, false, i.type === 'goal' ? 'Seasons' : 'Experiences')));
  const optional = [task('Fotos del día', on.some(i => i.photos?.length), 'Daily Journal'), task('Lugar', filled(j?.meta.location), 'Daily Journal'), task('Hábitos sanos', on.some(i => i.type === 'care'), 'Healthy Habits'), task('Cómo estoy', on.some(i => i.type === 'wellbeing'), 'Wellbeing'), task('Fe y reflexión', on.some(i => i.type === 'faith'), 'Faith')];
  return { j, required, optional, done: required.filter(t => t.done).length };
}
let checkDate = null;
const shift = (date, n) => new Date(Date.parse(date) + n * 864e5).toISOString().slice(0, 10);
function checkinView() {
  const date = checkDate || today(), s = dayStatus(date);
  const row = (t, pending) => `<li class="${t.done ? 'ok' : ''}"><span>${t.done ? '✓' : '○'} ${esc(t.label)}</span>${t.done ? '<small>Completado</small>' : `<a href="#${encodeURIComponent(t.to)}">${pending}</a>`}</li>`;
  const missing = s.j && s.required.slice(1, 4).some(t => !t.done), m = s.j?.meta || {};
  const past = [1,2,3,4,5,6,7].map(n => shift(today(), -n)).filter(d => d >= '2027-01-01');
  return `<label>Día<input type="date" id="cdate" value="${date}" max="${today()}"></label>
  <article><span class="label">Progreso del día</span><strong class="big">${s.done}/${s.required.length}</strong><span class="meter"><s style="width:${s.done / s.required.length * 100}%"></s></span></article>
  <h3>Pendiente y completado</h3><ul class="checks">${s.required.map(t => row(t, 'Pendiente')).join('')}</ul>
  ${missing ? `<form data-edit="${s.j.id}"><input type="hidden" name="day" value="${date}"><input type="hidden" name="timeline" value="${esc(m.timeline)}">${input('title','Lo mejor del día', s.j.title)}${area('verse','Versículo del día', m.verse)}${area('body','Cómo estuvo el día', s.j.body)}<button>Completar mi jornada</button></form>` : ''}
  <h3>Opcional</h3><ul class="checks">${s.optional.map(t => row(t, 'Si quieres')).join('')}</ul>
  <h3>Días anteriores</h3>${past.map(d => { const p = dayStatus(d), left = p.required.length - p.done; return `<p><button class="link" data-day="${d}">${d}</button> ${left ? left + ' pendientes' : 'completo'}</p>`; }).join('') || '<p><small>Los días anteriores aparecerán a partir de enero.</small></p>'}`;
}
function checkinCard() {
  const s = dayStatus(today()), left = s.required.length - s.done;
  return `<article><span class="label">Daily Check-in</span><h3>${left ? `Te faltan ${left} cosas hoy` : 'Todo al día'}</h3><a class="cta" href="#Daily%20Check-in">Ver mi día</a></article>`;
}
document.addEventListener('change', e => { if (e.target.id === 'cdate' && e.target.value) { checkDate = e.target.value; render(); } });
document.addEventListener('click', e => {
  if (e.target.closest('[data-menu]')) document.querySelector('#menu').classList.toggle('open');
  else if (e.target.closest('#menu a')) document.querySelector('#menu').classList.remove('open');
  const d = e.target.closest('[data-day]'); if (d) { checkDate = d.dataset.day; render(); scrollTo(0, 0); }
});
let seenDay = new Date().toDateString();
setInterval(() => { if (new Date().toDateString() !== seenDay) { seenDay = new Date().toDateString(); checkDate = null; render(); } }, 30000);
