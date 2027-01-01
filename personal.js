// Optional private modules. None of them gives XP or coins. Data lives in the "items" table.
const FORMS = {
  faith: ['Fe y reflexión', 'Título', [['body','Reflexión del día'],['verse','Versículo'],['prayer','Notas de oración'],['thanks','Gratitud'],['goal','Meta espiritual (si quieres)']]],
  wellbeing: ['¿Cómo estás?', '¿Cómo te sientes?', [['good','Qué salió bien'],['hard','Qué fue difícil'],['learned','Qué aprendiste'],['thanks','Qué agradeces'],['better','Qué te gustaría mejorar']]],
  person: ['Personas de 2027', 'Nombre o apodo', [['body','Cómo se conocieron'],['moments','Momentos importantes'],['talks','Conversaciones para recordar'],['shared','Experiencias juntos'],['reflection','Mi reflexión']]]
};
const personForm = (type, i = { meta: {} }) => { const [, title, list] = FORMS[type];
  return input('day','Fecha', i.day || today(), 'date') + input('title', title, i.title) + list.map(([n, l]) => area(n, l, n === 'body' ? i.body : i.meta[n])).join('') + (type === 'person' ? photo + '<small>Sube fotos de otras personas solo con su permiso.</small>' : ''); };
const personal = type => `<details><summary>Escribir (opcional)</summary><form data-type="${type}">${personForm(type)}<button>Guardar</button></form></details>` + (of(type).map(i => `<details><summary>${esc(i.title)} <small>${i.day}</small></summary>
  ${(i.photos || []).map(p => `<img src="${esc(urls[p])}" alt="">`).join('')}${FORMS[type][2].map(([n, l]) => { const v = n === 'body' ? i.body : i.meta[n]; return v ? `<p><b>${l}:</b> ${esc(v)}</p>` : ''; }).join('')}
  <details><summary><small>Editar</small></summary><form data-edit="${i.id}">${personForm(type, i)}<button>Guardar cambios</button></form></details><button class="link" data-del="${i.id}">Borrar</button></details>`).join('') || '<p class="empty">Este espacio es tuyo. Úsalo cuando quieras.</p>');

const CARE = [['water','Hidratación'],['food','Comidas completas'],['hygiene','Higiene personal'],['football','Fútbol'],['routine','Rutina saludable']];
function careView() {
  const mine = of('care'), now = mine.find(i => i.day === today()), week = new Date(); week.setDate(week.getDate() - 6);
  const count = (k, from) => mine.filter(i => i.meta[k] && i.day >= from && i.day <= today()).length;
  return `<form data-one="care"><input type="hidden" name="day" value="${today()}">${CARE.map(([k, l]) => `<label><input type="checkbox" name="${k}" ${now?.meta[k] ? 'checked' : ''}> ${l}</label>`).join('')}<button>Guardar hoy</button></form>
  <h3>Resumen</h3>${CARE.map(([k, l]) => `<p>${l}: <b>${count(k, week.toLocaleDateString('en-CA'))}</b> esta semana, <b>${count(k, today().slice(0, 8) + '01')}</b> este mes</p>`).join('')}`;
}
function birthdayLeft(date) {
  const now = new Date(today() + 'T00:00'), [, m, d] = date.split('-').map(Number);
  let next = new Date(now.getFullYear(), m - 1, d); if (next < now) next.setFullYear(next.getFullYear() + 1);
  let months = (next.getFullYear() - now.getFullYear()) * 12 + next.getMonth() - now.getMonth();
  const step = n => new Date(now.getFullYear(), now.getMonth() + n, now.getDate());
  if (step(months) > next) months--;
  return `${months} meses y ${Math.round((next - step(months)) / 864e5)} días`;
}
function healthCard() {
  const h = of('health')[0]?.meta || {};
  return `<article><h3>Nutrición y crecimiento</h3>${h.birthday ? `<p>Para tu cumpleaños faltan <b>${birthdayLeft(h.birthday)}</b>.</p>` : ''}
  <form data-one="health"><input type="hidden" name="day" value="${today()}">${input('height','Estatura (m)', h.height, 'text')}${input('weight','Peso (lb)', h.weight, 'text')}${input('age','Edad', h.age, 'text')}${input('birthday','Mi cumpleaños', h.birthday, 'date')}<button>Guardar mis datos</button></form>
  <p>Los genes pesan mucho en la estatura; la alimentación y otros factores también influyen. Nada garantiza crecer cierta cantidad. <a href="https://medlineplus.gov/genetics/understanding/traits/height" target="_blank" rel="noopener">MedlinePlus</a></p>
  <p>Entre los 14 y 18 años se recomiendan 1,300 mg de calcio y 600 UI de vitamina D al día. <a href="https://medlineplus.gov/calcium.html" target="_blank" rel="noopener">Calcio</a>, <a href="https://medlineplus.gov/vitamind.html" target="_blank" rel="noopener">vitamina D</a></p>
  <p>Duerme de 8 a 10 horas. <a href="https://www.cdc.gov/physical-activity-education/staying-healthy/sleep.html" target="_blank" rel="noopener">CDC</a></p>
  <p>Come suficiente, incluye proteína y descansa entre entrenamientos. Revisa tu crecimiento y peso con un pediatra, y consúltale antes de tomar suplementos.</p></article>`;
}
const PERSONAL_VIEWS = { 'Faith': () => personal('faith'), 'Wellbeing': () => personal('wellbeing'), 'People': () => personal('person'), 'Healthy Habits': () => careView() };
// People of 2027: one "person" record per character. One "with" record per day links them; nobody is ever duplicated.
FORMS.person = ['Personajes', 'Nombre o apodo', [['about','Descripción'],['likes','Gustos'],['personality','Características'],['body','Cómo nos conocimos'],['moments','Recuerdos'],['talks','Conversaciones para recordar'],['shared','Experiencias juntos'],['reflection','Mi reflexión']]];
const people = () => [...of('person')].sort((a, b) => a.day.localeCompare(b.day));
const withRow = date => of('with').find(i => i.day === date);
const namesOn = row => people().filter(p => row?.meta['p_' + p.id]).map(p => esc(p.title)).join(', ');
function whoPicker(date) {
  const m = withRow(date)?.meta || {};
  return people().length ? `<fieldset class="who"><legend class="label">Who I Spent Time With</legend>${people().map(p => `<label><input type="checkbox" name="p_${p.id}" ${m['p_' + p.id] ? 'checked' : ''}><span>${esc(p.title)}</span></label>`).join('')}</fieldset>`
    : '<p class="who"><a href="#People">Desbloquea un personaje</a> para marcar con quién estuviste.</p>';
}
async function saveWith(day, meta) {
  const row = withRow(day);
  if (row) await DB.set(row.id, { meta }); else if (Object.keys(meta).length) await DB.add({ type: 'with', day, meta });
}
// Shown under each journal entry.
const dayWith = date => people().length ? `<details><summary><small>Con: ${namesOn(withRow(date)) || 'nadie marcado'}</small></summary><form data-one="with"><input type="hidden" name="day" value="${date}">${whoPicker(date)}<button>Guardar</button></form></details>` : '';
function castView() {
  const n = people().length;
  const poster = (p, k) => { const days = of('with').filter(w => w.meta['p_' + p.id]).sort((a, b) => b.day.localeCompare(a.day));
    return `<details class="cast"><summary>${p.photos?.[0] ? `<img src="${esc(urls[p.photos[0]])}" alt="">` : `<span class="face">${esc((p.title || '?')[0].toUpperCase())}</span>`}<span class="name"><small>Nº ${String(k + 1).padStart(2, '0')}</small>${esc(p.title)}</span></summary>
    ${FORMS.person[2].map(([f, l]) => { const v = f === 'body' ? p.body : p.meta[f]; return v ? `<h4>${l}</h4><p>${esc(v)}</p>` : ''; }).join('')}
    <h4>Días juntos</h4>${days.map(w => { const j = of('journal').find(x => x.day === w.day); return `<p><b>${w.day}</b> ${esc(j?.title || '')}</p>`; }).join('') || '<p>Todavía ninguno marcado.</p>'}
    <details><summary>Editar perfil</summary><form data-edit="${p.id}">${personForm('person', p)}<button>Guardar cambios</button></form></details><button class="link" data-del="${p.id}">Borrar</button></details>`; };
  return `<h2>Unlocked Characters</h2><p><b>${n}</b> ${n === 1 ? 'personaje desbloqueado' : 'personajes desbloqueados'}</p><details><summary>Desbloquear un personaje</summary><form data-type="person">${personForm('person')}<button>Desbloquear</button></form></details>
  <div class="castgrid">${people().map(poster).join('') || '<p class="empty">Tu reparto de 2027 empieza cuando conozcas a alguien.</p>'}</div>
  <h2>Who I Spent Time With</h2>${n ? `<form data-one="with"><label>Día<input type="date" name="day" value="${today()}" max="${today()}" required></label>${whoPicker(today())}<button>Guardar el día</button></form>` : ''}
  ${of('with').filter(namesOn).map(w => `<p><small>${w.day}</small><br>${namesOn(w)}</p>`).join('') || '<p><small>Aquí verás con quién estuviste cada día.</small></p>'}`;
}
PERSONAL_VIEWS.People = castView;
// Picking another day shows what was already saved for it.
document.addEventListener('change', e => {
  const f = e.target.name === 'day' && e.target.closest('form');
  if (!f || !f.querySelector('.who')) return;
  const m = withRow(e.target.value)?.meta || {};
  f.querySelectorAll('.who input').forEach(c => c.checked = !!m[c.name]);
});
// Savings: a private notebook of what you set aside. Real money, unrelated to game coins; no XP.
const cash = n => n.toLocaleString('es', { maximumFractionDigits: 2 });
const num = (name, label, v = '') => `<label>${label}<input name="${name}" type="number" inputmode="decimal" min="0.01" step="0.01" value="${esc(v)}" required></label>`;
PERSONAL_VIEWS.Savings = () => {
  const rows = [...of('money')].sort((a, b) => b.day.localeCompare(a.day)), goal = +of('savegoal')[0]?.meta.amount || 0;
  const total = rows.reduce((s, i) => s + (i.meta.kind === 'out' ? -1 : 1) * (+i.meta.amount || 0), 0);
  return `<article><span class="label">Tengo ahorrado</span><strong class="big">${cash(total)}</strong>${goal ? `<span class="meter"><s style="width:${Math.max(0, Math.min(100, total / goal * 100))}%"></s></span><small>Meta: ${cash(goal)}</small>` : ''}</article>
  <form data-type="money"><input type="hidden" name="day" value="${today()}"><label>Movimiento<select name="kind"><option value="in">Guardé dinero</option><option value="out">Saqué dinero</option></select></label>${num('amount','Cantidad')}${input('title','¿Por qué? (opcional)').replace(' required', '')}<button>Anotar</button></form>
  <details><summary>Mi meta de ahorro</summary><form data-one="savegoal"><input type="hidden" name="day" value="${today()}">${num('amount','Meta', goal || '')}<button>Guardar meta</button></form></details>
  <h3>Historial</h3>${rows.map(i => `<p><small>${i.day}</small><br><b>${i.meta.kind === 'out' ? '−' : '+'}${cash(+i.meta.amount)}</b> ${esc(i.title)} <button class="link" data-del="${i.id}">Borrar</button></p>`).join('') || '<p class="empty">Anota lo primero que guardes.</p>'}`;
};
