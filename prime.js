// The Prime System and Future Planner. Goals are "plan" records, weekly priorities are "priority" records. No XP, nothing estimated.
const AREAS = [['Desarrollo físico','PHY','Physical Development'],['Fútbol','FTB','Experiences'],['Educación','EDU'],['Disciplina','DIS','Progress'],['Vida social','SOC','People'],['Negocios y proyectos','PRO'],['Crecimiento personal','EXP','Wellbeing']];
const TERMS = ['Corto plazo','Medio plazo','Largo plazo'], STATES = ['Pendiente','En curso','Logrado','En pausa'];
let areaFilter = '';
const stepsOf = g => String(g.meta.steps || '').split('\n').map(s => s.trim()).filter(Boolean);
const ticked = g => String(g.meta.ticked || '').split('|').filter(Boolean);
const progressOf = g => g.meta.status === 'Logrado' ? 100 : stepsOf(g).length ? Math.round(stepsOf(g).filter(s => ticked(g).includes(s)).length / stepsOf(g).length * 100) : 0;
const choose = (name, label, list, v) => `<label>${label}<select name="${name}">${list.map(o => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
const goalForm = (g = { meta: { area: areaFilter } }) => input('title','Objetivo', g.title) + choose('area','Área', AREAS.map(a => a[0]), g.meta.area) + choose('term','Plazo', TERMS, g.meta.term) + choose('status','Estado', STATES, g.meta.status)
  + input('day','Fecha objetivo', g.day || '2027-12-31', 'date') + area('steps','Pasos (uno por línea)', g.meta.steps) + area('body','Notas', g.body);
const goalCard = g => `<details><summary>${esc(g.title)} <small>${esc(g.meta.area)} · ${esc(g.meta.status)} · ${g.day}</small></summary><span class="meter"><s style="width:${progressOf(g)}%"></s></span><p>${progressOf(g)}%</p>
  ${stepsOf(g).map((s, n) => `<p><button class="link" data-tick="${g.id}" data-n="${n}">${ticked(g).includes(s) ? '✓' : '○'} ${esc(s)}</button></p>`).join('')}<p>${esc(g.body)}</p>
  <h4>Actualizaciones</h4><p style="white-space:pre-line">${esc(g.meta.log) || 'Ninguna todavía.'}</p><form data-log="${g.id}">${input('note','Nueva actualización')}<button>Añadir</button></form>
  <details><summary>Editar</summary><form data-edit="${g.id}">${goalForm(g)}<button>Guardar cambios</button></form></details><button class="link" data-del="${g.id}">Borrar</button></details>`;
function primeView() {
  const goals = of('plan'), open = goals.filter(g => !['Logrado','En pausa'].includes(g.meta.status)), week = weekKey(), month = today().slice(0, 7);
  const prio = of('priority').filter(p => p.day === week), late = open.filter(g => g.day < today());
  const next = open.map(g => [g, stepsOf(g).find(s => !ticked(g).includes(s))]).filter(x => x[1]).slice(0, 5);
  const empty = AREAS.filter(a => !open.some(g => g.meta.area === a[0])).map(a => a[0]);
  return `<p class="tag">THE 2027 PROJECT — BUILD YOUR PRIME</p>
  <h3>Prioridades de la semana</h3>${prio.map(p => `<p><button class="link" data-prio="${p.id}">${p.done ? '✓' : '○'} ${esc(p.title)}</button> <button class="link" data-del="${p.id}">Borrar</button></p>`).join('')}<form data-type="priority"><input type="hidden" name="day" value="${week}">${input('title','Nueva prioridad')}<button>Añadir</button></form>
  <h3>Próximos pasos</h3>${next.map(([g, s]) => `<p><b>${esc(s)}</b><br><small>${esc(g.title)}</small></p>`).join('') || '<p class="empty">Añade pasos a un objetivo y aparecerán aquí.</p>'}
  <h3>Necesita atención</h3>${late.map(g => `<p>Fecha pasada: ${esc(g.title)}</p>`).join('')}<p>${empty.length ? 'Áreas sin objetivo activo: ' + empty.join(', ') + '.' : 'Todas las áreas tienen un objetivo activo.'}</p>
  <h3>Este mes</h3>${stats([['Días de jornada', new Set(of('journal').filter(i => i.day.startsWith(month)).map(i => i.day)).size], ['Actividades confirmadas', xp.filter(x => x.day.startsWith(month)).length], ['Objetivos logrados', goals.filter(g => g.meta.status === 'Logrado').length + '/' + goals.length]])}
  <h3>Siete áreas</h3><p><a class="cta" href="#Prime%20History">Abrir historial y evaluación mensual</a></p>${AREAS.map(([name, code, link]) => { const mine = goals.filter(g => g.meta.area === name); return `<details><summary>${name} <small>GRL ${code} ${attr(code)} · ${mine.length} objetivos</small></summary><span class="meter"><s style="width:${mine.length ? Math.round(mine.reduce((s, g) => s + progressOf(g), 0) / mine.length) : 0}%"></s></span>
    ${mine.map(g => `<p>${esc(g.title)} · ${progressOf(g)}%</p>`).join('') || '<p>Sin objetivos todavía.</p>'}<p><button class="link" data-area="${name}">Ver y añadir objetivos</button>${link ? ` <a href="#${encodeURIComponent(link)}">Abrir registros</a>` : ''}</p></details>`; }).join('')}`;
}
function plannerView() {
  const rows = of('plan').filter(g => !areaFilter || g.meta.area === areaFilter).sort((a, b) => a.day.localeCompare(b.day));
  return `<label>Área<select id="afilter"><option value="">Todas</option>${AREAS.map(a => `<option ${a[0] === areaFilter ? 'selected' : ''}>${a[0]}</option>`).join('')}</select></label><details><summary>Nuevo objetivo</summary><form data-type="plan">${goalForm()}<button>Guardar objetivo</button></form></details>
  ${TERMS.map(t => { const g = rows.filter(r => r.meta.term === t); return g.length ? `<h3>${t}</h3>` + g.map(goalCard).join('') : ''; }).join('') || '<p class="empty">Tu primer objetivo empieza con un paso.</p>'}`;
}
Object.assign(PERSONAL_VIEWS, { Prime: primeView, Planner: plannerView });
document.addEventListener('change', e => { if (e.target.id === 'afilter') { areaFilter = e.target.value; render(); } });
document.addEventListener('click', async e => {
  const d = e.target.closest?.('button')?.dataset; if (!d) return;
  try {
    if (d.area) { areaFilter = d.area; location.hash = 'Planner'; }
    if (d.prio) { const p = items.find(i => i.id === d.prio); await DB.set(p.id, { done: !p.done }); await load(); }
    if (d.tick) { const g = items.find(i => i.id === d.tick), s = stepsOf(g)[+d.n], t = ticked(g); await DB.set(g.id, { meta: { ...g.meta, ticked: (t.includes(s) ? t.filter(x => x !== s) : [...t, s]).join('|') } }); await load(); }
  } catch (err) { alert(err.message); }
});
document.addEventListener('submit', async e => {
  const id = e.target.dataset.log; if (!id) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const g = items.find(i => i.id === id), note = e.target.note.value.trim(); if (!note) return;
  try { await DB.set(id, { meta: { ...g.meta, log: `${today()}: ${note}\n${g.meta.log || ''}` } }); await load(); } catch (err) { alert(err.message); }
}, true);
