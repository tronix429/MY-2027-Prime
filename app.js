const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const today = () => new Date().toLocaleDateString('en-CA');
const MONTHS = 'Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ');
const LEVEL = ['Suave','Intermedio','Suave','Difícil','Intermedio','Difícil','Suave','Intermedio','Difícil','Intermedio','Difícil','Gran final'];
const MAIN = ['Crea una rutina de mañana y cúmplela 15 días','Aprende algo nuevo y practícalo 8 veces','Visita tres lugares que no conozcas','Termina un proyecto que has pospuesto','Lee un libro y escribe lo que aprendiste','Entrena un mes con constancia y descansos','Planea y disfruta una salida de un día','Enséñale a alguien algo que sabes','Completa 30 horas de aprendizaje','Organiza algo con amigos o familia','Presenta o publica algo que hiciste','Repasa tu año y escribe tu carta'];
const SIDE = [['Una tarde sin teléfono con gente que quieres','SOC'],['Estudia o lee cinco horas en total','EDU'],['Ordena tu espacio','DIS']];
const SURPRISE = [['Prueba una comida o actividad nueva','EXP'],['Envía un mensaje de agradecimiento','SOC']];
const WEEK = [['Haz tus entrenamientos y respeta tus descansos','PHY'],['Practica fútbol una vez','FTB'],['Termina algo pendiente','PRO']];
// GRL weights. All equal until José chooses different ones.
const WEIGHTS = { PHY: 15, FTB: 20, DIS: 15, SOC: 15, EXP: 15, EDU: 10, PRO: 10 };
const ATTR = ['PHY','FTB','DIS','SOC','EXP','EDU','PRO'];
const SECTIONS = ['Review','Prime','Planner','Savings','Daily Check-in','Vault','Map','Body','Faith','Wellbeing','People','Healthy Habits','Home','The 2027 Timeline','First Times','Unexpected Moments','Daily Journal','Seasons','Player Profile','Player Evolution','Monthly Report','Photo Calendar','Missions','Experiences','Bucket List','Memories','Progress','Physical Development','Achievements','Trophy Room','Rewards Store','Year Review','Letter to Future Me','Settings'];
let items = [], xp = [], urls = {}, page = 'Home';

const levelStart = n => 300 * (n - 1) + 20 * (n - 1) * (n - 2);
const levelPct = () => level() >= 30 ? 100 : (total() - levelStart(level())) / (300 + 40 * (level() - 1)) * 100;
const total = () => xp.reduce((a, x) => a + x.amount, 0);
const level = () => Math.min(30, Math.floor(Math.sqrt(49 + total() / 20)) - 6);
const rank = l => ['Comienzo','Aprendiz','Explorador','En ascenso','Destacado','Maestro','Leyenda'][[5,9,14,19,24,30].filter(n => l >= n).length];
// Ratings update monthly: only activities from earlier months count.
const attr = (a, before = today().slice(0,7)) => Math.min(99, 0 + xp.filter(x => x.attr === a && x.day.slice(0,7) < before).length);
const grl = before => Math.round(ATTR.reduce((s, a) => s + attr(a, before) * WEIGHTS[a], 0) / ATTR.reduce((s, a) => s + WEIGHTS[a], 0));
const of = t => items.filter(i => i.type === t);
const has = s => xp.some(x => x.source === s);
const bars = rows => rows.map(([n, v, max]) => `<div class="bar"><b>${n}</b><i><s style="width:${Math.min(100, v / max * 100)}%"></s></i><span>${v}</span></div>`).join('');
const TIERS = [[0,'bronce','Bronce','★'],[20,'plata','Plata','★★'],[40,'oro','Oro','★★★'],[70,'elite','Élite','★★★★'],[100,'balon','Balón de Oro','★★★★★']];
const progress = () => Math.min(100, Math.floor(total() / 249.4)); // 100% = level 30
let peek = null;
const card = () => {
  const real = TIERS.filter(t => progress() >= t[0]).length - 1, n = peek ?? real, [, css, name, stars] = TIERS[n], next = TIERS[real + 1];
  return `<div class="player t-${css}">${n === 4 ? '<div class="ball">⚽</div>' : ''}<small>${stars}</small><br><strong>${grl()}</strong><span>GRL ${ICON[equipped()?.meta.badge] || ''}</span><h2>José</h2><p>${name} · Nivel ${level()} ${rank(level())}</p>${bars(ATTR.map(a => [AREA[a].slice(0,3), attr(a), 99]))}</div>
  <p class="tag">${progress()}% hacia el Balón de Oro${next ? `. Siguiente carta: ${next[2]} al ${next[0]}%` : ''}${n !== real ? ' (vista de muestra)' : ''}</p><div class="tiers">${TIERS.map((t, i) => `<button data-peek="${i}" class="${i <= real ? '' : 'dim'}">${i <= real ? '' : '🔒 '}${t[2]}</button>`).join('')}</div>`;
};
document.addEventListener('click', e => { const b = e.target.closest('[data-peek]'); if (b) { peek = +b.dataset.peek; render(); } });
addEventListener('hashchange', () => { peek = null; });

const AREA = {PHY:'Físico',FTB:'Fútbol',DIS:'Disciplina',SOC:'Social',EXP:'Experiencias',EDU:'Estudios',PRO:'Proyectos'};
const SUB = {'Daily Journal':'Una página por cada día que quieras recordar.','Missions':'Retos a tu ritmo.','Seasons':'Doce capítulos.','Memories':'Tu año en fotografías.','Vault':'Los objetos que cuentan la historia.','Map':'Los lugares de tu año.','Achievements':'Lo que ya conseguiste.','Trophy Room':'Tus meses completados.','Year Review':'El capítulo final.','Letter to Future Me':'Para leer en diciembre.','Player Profile':'Tu temporada en números.','Body':'Tu entrenamiento, a tu ritmo.'};
const NAME = {'Review':'Weekly Review','Prime':'Build Your Prime','Monthly Report':'Monthly Report','Player Evolution':'Player Evolution','Photo Calendar':'Every Day, Every Photo','Planner':'Future Planner','Savings':'Mis ahorros','Daily Check-in':'Daily Check-in','Vault':'La bóveda','Map':'Mapa 2027','Body':'Mi cuerpo','Faith':'Fe y reflexión','Wellbeing':'Cómo estoy','People':'People of 2027','Healthy Habits':'Hábitos sanos','Home':'Inicio','The 2027 Timeline':'Línea del tiempo','First Times':'Primeras veces','Unexpected Moments':'Inesperados','Daily Journal':'Mi jornada','Seasons':'Temporadas','Player Profile':'Mi perfil','Missions':'Misiones','Experiences':'Experiencias','Bucket List':'Por hacer','Memories':'Recuerdos','Progress':'Hábitos','Physical Development':'Entrenamiento','Achievements':'Logros','Trophy Room':'Trofeos','Rewards Store':'Tienda','Year Review':'Mi año','Letter to Future Me':'Mi carta','Settings':'Ajustes'};
const GROUPS = {'Prime':['Prime','Planner','Review','Monthly Report'],'Personal':['Home','Daily Check-in','Daily Journal','The 2027 Timeline','People','First Times','Unexpected Moments'],'Desarrollo':['Savings','Player Profile','Player Evolution','Body','Photo Calendar','Physical Development','Progress','Healthy Habits','Faith','Wellbeing'],'Experiencias':['Seasons','Bucket List','Memories','Vault','Experiences','Map'],'Juego':['Missions','Achievements','Trophy Room','Rewards Store'],'Mi año':['Year Review','Letter to Future Me','Settings']};
function homeView() {
  const mine = new Set(of('journal').map(i => i.day)), now = today();
  const week = [6,5,4,3,2,1,0].map(n => { const d = new Date(); d.setDate(d.getDate() - n); return `<span class="${mine.has(d.toLocaleDateString('en-CA')) ? 'on' : ''}"><i></i>${d.toLocaleDateString('es', {weekday:'short'})}</span>`; }).join('');
  const cover = equipped()?.photos?.[0], live = now.startsWith('2027'), m = now.slice(5, 7);
  const keys = live ? [`main:${m}`, ...[0,1,2].map(n => `side:${m}:${n}`), `sur:${m}:0`, `sur:${m}:1`] : [0,1,2].map(n => `week:${weekKey()}:${n}`);
  const done = keys.filter(has).length, inLevel = level() >= 30 ? 300 : total() % 300;
  const recent = items.filter(i => i.type !== 'equip').flatMap(i => i.photos || []).filter(p => !isPdf(p)).slice(0, 3);
  return checkinCard() + `<header class="hero"><span class="label">${live ? 'Temporada ' + MONTHS[+m - 1] : 'Pretemporada'}</span><h1>MY 2027</h1><p>Que este año valga la pena.</p></header>
  <div class="cover" ${cover ? `style="background-image:url('${esc(urls[cover])}')"` : ''}><h2>Hala, a por 2027</h2></div>
  <label class="link">Cambiar foto de portada<input id="cover" type="file" accept="image/*" hidden></label>
  <p><a class="cta" href="#Daily%20Journal">${mine.has(now) ? 'Jornada registrada ✓' : 'Registrar mi día'}</a></p>
  <div class="duo"><div>${card()}</div><div>
    <article><span class="label">Nivel · ${rank(level())}</span><strong class="big">${level()}</strong><span class="meter"><s style="width:${levelPct()}%"></s></span><small>${total()} XP · ${balance()} monedas</small></article>
    <article><span class="label">${live ? 'Misiones del mes' : 'Misiones de la semana'}</span><strong class="big">${done}/${keys.length}</strong><span class="meter"><s style="width:${done / keys.length * 100}%"></s></span><a href="#Missions">Ver misiones</a></article>
    <article class="week">${week}</article></div></div>
  <h3>Últimos recuerdos</h3><a class="strip" href="#Memories">${[0,1,2].map(n => recent[n] ? `<img src="${esc(urls[recent[n]])}" alt="">` : '<span>+</span>').join('')}</a>
  <h3>Avance por mes</h3><article>${monthly()}</article>`;
}
document.addEventListener('change', async e => {
  if (e.target.id !== 'cover' || !e.target.files[0]) return;
  try { const photos = await DB.upload([e.target.files[0]]), row = equipped(); if (row) await DB.set(row.id, { photos }); else await DB.add({ type: 'equip', day: today(), photos }); await load(); } catch (err) { alert(err.message); }
});
const field = (n, label, type = 'text', req) => type === 'area' ? `<textarea name="${n}" placeholder="${label}"></textarea>` : `<label>${label}<input name="${n}" type="${type}" ${req ? 'required' : ''} ${type === 'number' ? 'step="any" min="0"' : ''}></label>`;
const pick = () => `<label>Área<select name="attr">${ATTR.map(a => `<option value="${a}">${AREA[a]}</option>`).join('')}</select></label>`;
const photo = '<label>Fotos (opcional, hasta 3)<input name="photos" type="file" accept="image/*" multiple></label>';
const day = () => `<label>Fecha<input name="day" type="date" value="${today()}" required></label>`;
const form = (type, inner) => `<form data-type="${type}">${day()}${inner}<button>Guardar</button></form>`;
// Same values as reward() in coins.sql.
const coinFor = s => /^ihabit:/.test(s) ? 5 : /^(week|side|sur):/.test(s) ? 20 : /^goal:/.test(s) ? 120 : /^main:/.test(s) ? [20,40,20,70,40,70,20,40,70,40,70,100][+s.slice(5) - 1] : 0;
const prize = (xpts, s) => `+${xpts} XP${coinFor(s) ? ` · +${coinFor(s)} monedas` : ''}`;
const norm = t => String(t).trim().toLowerCase();
const list = (rows, pts, a) => rows.map(i => `<article><time>${i.day}</time><h3>${esc(i.title)}</h3><p>${esc(i.meta.location)}</p>${i.meta.verse ? `<blockquote>${esc(i.meta.verse)}</blockquote>` : ''}<p>${esc(i.body)}</p>${i.type === 'journal' ? dayWith(i.day) : ''}${(i.photos || []).map(p => `<img src="${esc(urls[p])}" alt="">`).join('')}
<div>${pts && i.meta.base ? '<small>Marca inicial · no suma XP</small> ' : pts && i.type === 'workout' && !i.done && has('train:' + i.day) ? '<small>XP de ese día ya recibido</small> ' : pts ? i.done || has(i.id) ? '<em>Hecho ✓</em>' : `<button data-done="${i.id}" data-xp="${pts}" data-attr="${a || i.meta.attr}">Lo hice (${prize(pts, i.type === 'goal' ? 'goal:' : i.meta.important ? 'ihabit:' : '')})</button>` : ''}<button class="link" data-del="${i.id}">Borrar</button></div></article>`).join('') || '<p class="empty">Todavía no hay nada. Escribe tu primera página.</p>';
const mission = (key, text, pts, a, m) => { const locked = m && today() < `2027-${m}-01`; const sw = swaps.find(s => s.source === key && (key.startsWith('week:') || s.month.startsWith('2027'))); if (sw) text = 'Replacement: ' + sw.text; const can = !locked && !has(key) && !swaps.some(s => s.month === month()); return `<article><h3>${locked ? 'Disponible en ' + MONTHS[m - 1] : esc(text)}</h3>${locked ? '' : has(key) ? '<em>Hecho ✓</em>' : `<button data-key="${key}" data-xp="${pts}" data-attr="${a}">Lo hice (${prize(pts, key)})</button>`}${can ? `<button class="link" data-swap="${key}">Cambiar esta misión</button>` : ''}</article>`; };
const season = i => { const m = String(i + 1).padStart(2, '0'); return `<details ${today().slice(0,7) === '2027-' + m ? 'open' : ''}><summary>${MONTHS[i]} <small>${LEVEL[i]}</small></summary><h4>Misión principal</h4>${mission('main:' + m, MAIN[i], 150, 'DIS', m)}<h4>Misiones secundarias</h4>${SIDE.map(([t, a], n) => mission(`side:${m}:${n}`, t, 50, a, m)).join('')}<h4>Misiones sorpresa</h4>${SURPRISE.map(([t, a], n) => mission(`sur:${m}:${n}`, t, 40, a, m)).join('')}<h4>Lugares del mes</h4>${of('place').filter(p => p.day.startsWith('2027-' + m)).map(p => `<p><a href="#Map">${esc(p.title)}</a></p>`).join('') || '<p><small>Ninguno.</small></p>'}<h4>Bóveda del mes</h4>${of('vault').filter(v => v.day.startsWith('2027-' + m)).map(v => `<p><a href="#Vault">${esc(v.title)}</a></p>`).join('') || '<p><small>Nada todavía.</small></p>'}<h4>Mi objetivo</h4>${list(of('goal').filter(g => g.day.slice(5,7) === m), 80)}</details>`; };
const weekKey = () => { const d = new Date(today()); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0,10); };
const gallery = rows => `<div class="grid">${rows.flatMap(i => (i.photos || []).filter(p => !isPdf(p)).map(p => `<figure><img src="${esc(urls[p])}" alt=""><figcaption>${i.day} ${esc(i.title)}<button class="link" data-fav="${i.id}">${i.meta.fav ? '★ Favorita' : '☆ Favorita'}</button></figcaption></figure>`)).join('') || '<p class="empty">Aquí aparecerán tus fotos.</p>'}</div>`;
const badges = () => [['Primera misión',xp.some(x => /^(main|side|sur|week):/.test(x.source))],['10 actividades',xp.length >= 10],['100 activities',xp.length >= 100],['30 días de diario',new Set(of('journal').map(i => i.day)).size >= 30],['10 experiencias',of('experience').filter(i => has(i.id)).length >= 10],['Nivel 10',level() >= 10]].map(([n, got]) => `<article class="${got ? 'won' : 'dim'}"><h3>${n}</h3><p>${got ? 'Conseguido' : 'Pendiente'}</p></article>`).join('');
const stats = rows => `<div class="grid">${rows.map(([n, v]) => `<article><strong>${v}</strong><p>${n}</p></article>`).join('')}</div>`;
const monthly = () => bars(MONTHS.map((m, i) => [m.slice(0,3), xp.filter(x => x.day.startsWith(`2027-${String(i+1).padStart(2,'0')}`)).reduce((s, x) => s + x.amount, 0), 1000]));

const VIEWS = {
  'Daily Check-in': () => checkinView(),
  'Vault': () => vaultView(),
  'Map': () => mapView(),
  'Body': () => bodyView(),
  ...PERSONAL_VIEWS,
  'The 2027 Timeline': () => timelineView(), 'First Times': () => firstView(), 'Unexpected Moments': () => unexpectedView(),
  'Rewards Store': () => storeView(),
  'Home': () => homeView(),
  'Daily Journal': () => form('journal', field('title','Lo mejor de hoy') + field('location','Lugar') + '<label>Versículo del día<textarea name="verse" placeholder="Libro, capítulo, versículo y texto" required></textarea></label>' + field('body','¿Cómo estuvo tu día?','area') + whoPicker(today()) + photo) + list(of('journal')),
  'Seasons': () => form('goal', field('title','Mi objetivo de ese mes','text',1) + pick()) + MONTHS.map((_, i) => season(i)).join(''),
  'Player Profile': () => card() + `<article><h3>Dos medidas distintas</h3><p><b>GRL ${grl()}</b>: tu constancia en MY 2027. Empieza en 0 y el día 1 de cada mes suma lo que confirmaste antes.</p><p><b>Rango de fuerza: ${esc(of('body')[0]?.meta.overall || 'sin registrar')}</b>, el que copias de Symmetry. No cambia el GRL.</p><a href="#Body">Ver Mi cuerpo</a></article>`,
  'Missions': () => `<h3>Esta semana</h3>${WEEK.map(([t, a], n) => mission(`week:${weekKey()}:${n}`, t, 30, a)).join('')}<h3>Este mes</h3>${today().startsWith('2027') ? season(new Date().getMonth()) : '<p>Las misiones del mes empiezan el 1 de enero de 2027.</p>'}`,
  'Experiences': () => form('experience', field('title','Experiencia','text',1) + field('location','Lugar') + field('body','Notas','area') + photo) + list(of('experience'), 50, 'EXP'),
  'Bucket List': () => form('bucket', field('title','Algo que quieres hacer','text',1)) + list(of('bucket'), 40, 'EXP'),
  'Memories': () => gallery(items.filter(i => i.type !== 'equip')),
  'Progress': () => `<h3>Tu avance por mes</h3>${monthly()}<h3>Hábitos</h3>${form('habit', field('title','Hábito que cumpliste','text',1) + pick() + '<label><input type="checkbox" name="important"> Hábito importante (5 monedas)</label>')}${list(of('habit'), 10)}`,
  'Physical Development': () => { const pr = {}; of('workout').forEach(w => { const k = w.title.trim().toLowerCase(), v = +w.meta.weight || 0, r = +w.meta.reps || 0, p = pr[k]; if (!p || v > p[1] || v === p[1] && r > p[2]) pr[k] = [w.title, v, r]; });
    return healthCard() + `<p>Anota tus datos de Symmitry. Descansar también cuenta. Un entrenamiento al día da XP.</p>${form('workout', field('title','Ejercicio','text',1) + field('reps','Repeticiones','number') + field('weight','Peso (kg)','number') + field('technique','Técnica, de 1 a 5','number') + field('body','Notas','area'))}<h3>Mis récords</h3>${Object.values(pr).map(([n, v, r]) => `<p><b>${esc(n)}</b> ${v} kg × ${r}</p>`).join('')}<h3>Historial</h3>` + list(of('workout').map(w => ({...w, body: `${w.meta.reps || 0} reps, ${w.meta.weight || 0} kg, technique ${w.meta.technique || '-'}. ${w.body || ''}`})), 20, 'PHY'); },
  'Achievements': () => `<div class="grid">${badges()}</div>`,
  'Trophy Room': () => { const t = MONTHS.filter((_, i) => has('main:' + String(i+1).padStart(2,'0'))); return `<div class="grid">${t.map(m => `<article class="won"><strong>🏆</strong><h3>${m} completado</h3></article>`).join('') || '<p class="empty">Completa una misión principal para tu primer trofeo.</p>'}</div>`; },
  'Year Review': () => { const y = items.filter(i => i.day.startsWith('2027')), yx = xp.filter(x => x.day.startsWith('2027')); return `<h2>Así fue mi 2027</h2>${today() < '2027-12-31' ? '<p>Tu año todavía se está escribiendo.</p>' : ''}${stats([['XP ganado', yx.reduce((s,x) => s + x.amount, 0)], ['Nivel', level()], ['GRL inicial', grl('2027-01')], ['GRL actual', grl('2028-01')], ['Misiones', yx.filter(x => /^(main|side|sur|week):/.test(x.source)).length], ['Experiencias', y.filter(i => i.type === 'experience' && has(i.id)).length]])}
    <h3>Áreas</h3>${bars(ATTR.map(a => [AREA[a].slice(0,3), attr(a, '2028-01'), 99]))}<h3>Meses</h3>${monthly()}<h3>Lugares</h3><p>${[...new Set(y.map(i => i.meta.location).filter(Boolean))].map(esc).join(', ') || 'Sin registrar'}</p><p><a class="cta" href="#Map">Ver mi mapa de 2027</a></p>${placeStats()}<h3>De la bóveda</h3><div class="vault">${of('vault').filter(v => v.day.startsWith('2027') && (v.meta.expo || v.meta.fav)).map(v => `<a class="piece" href="#Vault">${thumb(v)}<b>${esc(v.title)}</b></a>`).join('') || '<p>Marca favoritos en la bóveda para verlos aquí.</p>'}</div><h3>Todas mis fotos de 2027</h3>${gallery(y.filter(i => i.type !== 'equip'))}<h3>Mi cuerpo</h3><p>${of('health')[0] ? `Primer registro: ${esc(of('health')[0].meta.first || of('health')[0].meta.height + ' m · ' + of('health')[0].meta.weight + ' lb')}. Actual: ${esc(of('health')[0].meta.height)} m · ${esc(of('health')[0].meta.weight)} lb.` : 'Sin registrar.'}</p><h3>Mejores momentos</h3>${y.filter(i => i.type === 'journal' && i.title).map(i => `<p>${i.day}: ${esc(i.title)}</p>`).join('')}<h3>Fotos favoritas</h3>${gallery(y.filter(i => i.meta.fav))}<h3>Logros</h3><div class="grid">${badges()}</div>${VIEWS['Letter to Future Me']()}`; },
  'Letter to Future Me': () => today() < '2027-12-01' ? `<h3>Carta a mi yo futuro</h3><p>${of('letter').length} carta(s) sellada(s) hasta el 1 de diciembre de 2027.</p>${page === 'Year Review' ? '' : form('letter', field('body','Querido yo del futuro…','area'))}` : `<h3>Carta a mi yo futuro</h3>${form('letter', field('body','Querido yo del futuro…','area'))}${list(of('letter'))}`,
  'Settings': () => `<form data-pass><label>Nueva contraseña<input type="password" name="pw" minlength="8" required></label><button>Cambiar contraseña</button></form><p><button id="export">Exportar mis datos</button> <button id="out">Cerrar sesión</button></p>`
};


// Completion modules: monthly review, football evolution, 365-day photo calendar,
// monthly Prime evaluations and the remaining personal spaces.
let selectedReportMonth = '2027-01';
const safeMonth = v => /^\d{4}-\d{2}$/.test(v) ? v : '2027-01';
function monthlyReportView() {
  const m = safeMonth(selectedReportMonth), rows = items.filter(i => i.day.startsWith(m));
  const earned = xp.filter(x => x.day.startsWith(m));
  const journals = rows.filter(i => i.type === 'journal').length;
  const photos = rows.reduce((n, i) => n + (i.photos || []).length, 0);
  const experiences = rows.filter(i => i.type === 'experience').length;
  const goals = rows.filter(i => i.type === 'plan' && i.meta.status === 'Logrado').length;
  const saved = of('monthly_review').find(i => i.day === m + '-01')?.meta || {};
  return `<label>Mes que quieres revisar<input id="report-month" type="month" value="${esc(m)}" min="2027-01" max="2027-12"></label>
    <div class="grid">${stats([['XP ganado', earned.reduce((s,x)=>s+x.amount,0)],['Jornadas',journals],['Fotografías',photos],['Experiencias',experiences],['Objetivos logrados',goals]])}</div>
    <h3>Tu resumen del mes</h3><form data-type="monthly_review"><input type="hidden" name="day" value="${m}-01">
      ${area('highlights','Lo mejor del mes',saved.highlights)}${area('challenge','Qué fue difícil y qué aprendí',saved.challenge)}
      ${area('progress','En qué avancé',saved.progress)}${area('change','Qué quiero cambiar',saved.change)}
      ${area('next','Prioridades del próximo mes',saved.next)}
      <label>Valoración<select name="rating">${[1,2,3,4,5].map(n=>`<option value="${n}" ${+saved.rating===n?'selected':''}>${n}/5</option>`).join('')}</select></label>
      <button>Guardar informe</button></form>
    <h3>Actividad por área</h3>${bars(ATTR.map(a=>[AREA[a],earned.filter(x=>x.attr===a).length,Math.max(1,earned.length)]))}
    <h3>Informes anteriores</h3>${of('monthly_review').sort((a,b)=>b.day.localeCompare(a.day)).map(i=>`<details><summary>${MONTHS[+i.day.slice(5,7)-1]} ${i.day.slice(0,4)} · ${i.meta.rating||'—'}/5</summary>${[['highlights','Lo mejor'],['challenge','Dificultades'],['progress','Avances'],['change','Cambios'],['next','Próximo mes']].map(([k,l])=>i.meta[k]?`<h4>${l}</h4><p>${esc(i.meta[k])}</p>`:'').join('')}</details>`).join('') || '<p class="empty">Todavía no hay informes guardados.</p>'}`;
}
function playerEvolutionView() {
  const rows = of('football').sort((a,b)=>a.day.localeCompare(b.day));
  const latest = rows[rows.length-1]?.meta || {};
  const metric = k => latest[k] === undefined || latest[k] === '' ? '—' : esc(latest[k]);
  const best = k => rows.reduce((v,r)=>Math.max(v,+r.meta[k]||0),0);
  return `<p>Registra tu evolución futbolística con observaciones y pruebas comparables. No inventes resultados ni te compares con otros jugadores.</p>
    <form data-type="football"><label>Fecha<input name="day" type="date" value="${today()}" required></label>
      ${input('title','Sesión, partido o evaluación', '')}
      ${input('speed','Velocidad / prueba (describe unidad)', '')}
      ${input('control','Control de balón (1–10)', '', 'number')}
      ${input('vision','Visión de juego (1–10)', '', 'number')}
      ${input('passing','Pase (1–10)', '', 'number')}
      ${input('shooting','Finalización (1–10)', '', 'number')}
      ${input('matches','Partidos jugados', '', 'number')}
      ${input('goals','Goles', '', 'number')}
      ${input('assists','Asistencias', '', 'number')}
      ${area('notes','Qué mejoró y qué debo practicar','')}
      <button>Guardar registro</button></form>
    <h3>Último registro</h3>${rows.length?`<article><b>${esc(rows.at(-1).title)}</b><p>${rows.at(-1).day}</p><div class="grid">${[['Control',metric('control')],['Visión',metric('vision')],['Pase',metric('passing')],['Finalización',metric('shooting')],['Partidos',metric('matches')],['Goles',metric('goals')],['Asistencias',metric('assists')]].map(([k,v])=>`<div><b>${v}</b><small>${k}</small></div>`).join('')}</div><p>${esc(latest.notes||'')}</p></article>`:'<p class="empty">Todavía no hay registros.</p>'}
    <h3>Historial</h3>${rows.slice().reverse().map(r=>`<details><summary>${r.day} · ${esc(r.title||'Registro')}</summary><p>Velocidad: ${esc(r.meta.speed||'—')} · Control: ${esc(r.meta.control||'—')} · Visión: ${esc(r.meta.vision||'—')}</p><p>Pase: ${esc(r.meta.passing||'—')} · Finalización: ${esc(r.meta.shooting||'—')}</p><p>Partidos: ${esc(r.meta.matches||'—')} · Goles: ${esc(r.meta.goals||'—')} · Asistencias: ${esc(r.meta.assists||'—')}</p><p>${esc(r.meta.notes||'')}</p></details>`).join('') || '<p class="empty">Tu evolución empieza con el primer registro.</p>'}`;
}
function photoCalendarView() {
  const photos = items.flatMap(i=>(i.photos||[]).map(p=>({day:i.day,path:p,title:i.title||'Recuerdo',type:i.type}))).filter(x=>x.day.startsWith('2027') && urls[x.path]);
  const cells = [];
  for(let m=0;m<12;m++){
    const first=new Date(Date.UTC(2027,m,1)), count=new Date(Date.UTC(2027,m+1,0)).getUTCDate();
    const start=(first.getUTCDay()+6)%7;
    const dayCells=Array(start).fill('<span class="photo-day empty-day"></span>');
    for(let d=1;d<=count;d++){
      const key=`2027-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const matches=photos.filter(p=>p.day===key);
      dayCells.push(`<span class="photo-day ${matches.length?'has-photo':''}" title="${key}: ${matches.length} foto(s)">${d}${matches.length?`<small>${matches.length}</small>`:''}</span>`);
    }
    cells.push(`<article><h3>${MONTHS[m]}</h3><div class="photo-calendar">${['L','M','X','J','V','S','D'].map(d=>`<b>${d}</b>`).join('')}${dayCells.join('')}</div></article>`);
  }
  return `<p>Los 365 días de 2027. Los días con fotografías aparecen marcados. Las imágenes siguen guardadas en tu bóveda privada.</p><div class="grid">${cells.join('')}</div><h3>Fotografías de 2027</h3><div class="vault grid">${photos.sort((a,b)=>b.day.localeCompare(a.day)).map(p=>`<article><img src="${esc(urls[p.path])}" alt="${esc(p.title)}" loading="lazy"><b>${esc(p.day)}</b><small>${esc(p.title)}</small></article>`).join('')||'<p class="empty">Aún no hay fotografías de 2027.</p>'}</div>`;
}
function primeHistoryView() {
 const rows=of('prime_review').sort((a,b)=>b.day.localeCompare(a.day));
 return `<p>Una evaluación mensual por área para registrar avances reales, sin modificar el GRL automáticamente.</p>
 <form data-type="prime_review"><label>Mes<input name="day" type="date" value="${today().slice(0,7)}-01" required></label>
 <label>Área<select name="area">${AREAS.map(a=>`<option>${a[0]}</option>`).join('')}</select></label>
 <label>Evaluación<select name="rating">${[1,2,3,4,5].map(n=>`<option value="${n}">${n}/5</option>`).join('')}</select></label>
 ${area('wins','Avances del mes','')}${area('next','Siguiente paso','')}<button>Guardar evaluación</button></form>
 <h3>Historial por área</h3>${rows.map(r=>`<details><summary>${esc(r.meta.area)} · ${r.day.slice(0,7)} · ${r.meta.rating}/5</summary><p>${esc(r.meta.wins||'')}</p><p><b>Siguiente paso:</b> ${esc(r.meta.next||'—')}</p></details>`).join('')||'<p class="empty">Todavía no hay evaluaciones.</p>'}`;
}
const simpleCollection = (type,title,fields) => `<form data-type="${type}"><label>Fecha<input name="day" type="date" value="${today()}" required></label>${fields}<button>Guardar</button></form>${of(type).slice().sort((a,b)=>b.day.localeCompare(a.day)).map(i=>`<article><time>${i.day}</time><h3>${esc(i.title||i.meta.title||title)}</h3><p>${esc(i.body||i.meta.body||'')}</p>${(i.photos||[]).map(p=>`<img src="${esc(urls[p])}" alt="">`).join('')}</article>`).join('')||'<p class="empty">Todavía no hay registros.</p>'}`;
VIEWS['Monthly Report'] = monthlyReportView;
VIEWS['Player Evolution'] = playerEvolutionView;
VIEWS['Photo Calendar'] = photoCalendarView;
VIEWS['Prime History'] = primeHistoryView;
VIEWS['Soundtrack'] = () => simpleCollection('soundtrack','Canción',input('title','Canción')+input('artist','Artista')+area('body','Por qué representa este momento'));
VIEWS['Photo Challenge'] = () => simpleCollection('photo_challenge','Reto fotográfico',input('title','Tema de la fotografía')+area('body','Descripción')+photo);
VIEWS['Year Promises'] = () => simpleCollection('promise','Promesa del año',input('title','Promesa')+`<label>Estado<select name="status"><option>Pendiente</option><option>En curso</option><option>Cumplida</option></select></label>`+area('body','Por qué importa'));
VIEWS['Summer 2027'] = () => simpleCollection('summer','Verano 2027',input('title','Momento')+area('body','Qué pasó')+photo);
VIEWS['Museum'] = () => vaultView();
VIEWS['Academic Development'] = () => simpleCollection('academic','Estudio',input('title','Materia o tema')+input('result','Resultado o avance')+area('body','Qué aprendí / siguiente paso'));
VIEWS['My Space'] = () => simpleCollection('space','Mi espacio',input('title','Título')+area('body','Notas personales')+photo);
VIEWS['2027 Wrapped'] = () => {
 const y=items.filter(i=>i.day.startsWith('2027')), yxp=xp.filter(x=>x.day.startsWith('2027'));
 const photos=y.reduce((n,i)=>n+(i.photos||[]).length,0), journals=y.filter(i=>i.type==='journal');
 const best=[...journals].sort((a,b)=>(b.body||'').length-(a.body||'').length).slice(0,5);
 return `<header class="hero"><span class="label">THE YEAR IN REVIEW</span><h2>2027 Wrapped</h2><p>Un resumen construido con tus registros reales.</p></header>
 ${today()<'2027-12-31'?'<p>Tu año sigue en marcha. Este resumen se actualizará a medida que guardes recuerdos.</p>':''}
 <div class="grid">${stats([['XP',yxp.reduce((s,x)=>s+x.amount,0)],['Nivel',level()],['GRL',grl('2028-01')],['Jornadas',journals.length],['Fotos',photos],['Experiencias',y.filter(i=>i.type==='experience').length]])}</div>
 <h3>Los doce capítulos</h3>${MONTHS.map((m,k)=>{const key='2027-'+String(k+1).padStart(2,'0'), rows=y.filter(i=>i.day.startsWith(key)), earned=yxp.filter(x=>x.day.startsWith(key));return `<details><summary>${m} · ${rows.length} recuerdos · ${earned.reduce((s,x)=>s+x.amount,0)} XP</summary>${rows.slice().sort((a,b)=>a.day.localeCompare(b.day)).map(i=>`<p><b>${i.day}</b> · ${esc(i.title||i.body||i.type)}</p>`).join('')||'<p>Este capítulo todavía no tiene registros.</p>'}</details>`}).join('')}
 <h3>Momentos destacados</h3>${best.map(i=>`<article><time>${i.day}</time><b>${esc(i.title||'Mi jornada')}</b><p>${esc(i.body)}</p></article>`).join('')||'<p class="empty">Los momentos destacados aparecerán cuando registres tus jornadas.</p>'}
 <h3>Mis áreas</h3>${bars(ATTR.map(a=>[AREA[a],attr(a,'2028-01'),99]))}
 <p><a class="cta" href="#Photo%20Calendar">Ver todas mis fotografías</a> <a class="cta" href="#Museum">Visitar mi museo</a></p>`;
};
VIEWS['Sealed Messages'] = () => `<p>Los mensajes sellados se habilitarán cuando la migración segura correspondiente esté aplicada en Supabase. No se guardarán como texto visible en la tabla pública.</p>`;
SECTIONS.push('2027 Wrapped','Prime History','Soundtrack','Photo Challenge','Year Promises','Summer 2027','Museum','Academic Development','My Space','Sealed Messages');
Object.assign(NAME, {'2027 Wrapped':'2027 Wrapped','Prime History':'Historial Prime','Soundtrack':'Banda sonora','Photo Challenge':'Reto fotográfico','Year Promises':'Promesas del año','Summer 2027':'Verano 2027','Museum':'2027 Museum','Academic Development':'Desarrollo académico','My Space':'Mi espacio','Sealed Messages':'Mensajes sellados'});
GROUPS['Prime'].push('Prime History');
GROUPS['Personal'].push('My Space');
GROUPS['Desarrollo'].push('Academic Development','Player Evolution');
GROUPS['Experiencias'].push('Photo Calendar','Soundtrack','Photo Challenge','Summer 2027','Museum');
GROUPS['Mi año'].push('Monthly Report','2027 Wrapped','Year Promises','Sealed Messages');
document.addEventListener('change', e => { if(e.target.id==='report-month'){ selectedReportMonth=safeMonth(e.target.value); render(); } });

function render() {
  
  $('#hud').innerHTML = `<a class="me" href="#Player%20Profile"><span>J</span>José</a><a href="#Rewards%20Store"><b>${balance()}</b> monedas</a><a href="#Player%20Profile"><b>Nivel ${level()}</b> · ${total()} XP<i><s style="width:${levelPct()}%"></s></i></a><a href="#Body">Mi cuerpo</a><a href="#Experiences">Experiencias</a>`;
  const group = Object.keys(GROUPS).find(g => GROUPS[g].includes(page));
  const link = (to, text, on) => `<a href="#${encodeURIComponent(to)}" ${on ? 'aria-current="page"' : ''}>${text}</a>`;
  $('#nav').innerHTML = navHtml();
  $('#view').innerHTML = (page === 'Home' ? '' : `<header class="mast"><span class="label">${group || 'MY 2027'}</span><h1>${NAME[page]}</h1>${SUB[page] ? `<p>${SUB[page]}</p>` : ''}</header>`) + VIEWS[page]();
  document.body.dataset.page = page.toLowerCase().replaceAll(' ', '-');
  mountMap();
}
async function load() {
  try { [items, xp] = await Promise.all([DB.items(), DB.xp()]); await loadEconomy(); applyLook(); urls = await DB.urls(items.flatMap(i => i.photos || [])); render(); }
  catch (e) { $('#view').textContent = 'Could not load your data: ' + e.message; }
}
const route = () => { const h = decodeURIComponent(location.hash.slice(1)); page = SECTIONS.includes(h) ? h : 'Home'; render(); };
addEventListener('hashchange', route);

document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, btn = f.querySelector('button'), d = Object.fromEntries(new FormData(f)); btn.disabled = true;
  try {
    if ('pass' in f.dataset) { const {error} = await sb.auth.updateUser({password: d.pw}); if (error) throw error; alert('Password changed.'); }
    else if (f.dataset.one) {
      const { day, ...meta } = d, type = f.dataset.one, row = of(type).find(i => type === 'health' || type === 'body' || type === 'savegoal' || i.day === day);
      if (row && type === 'health') meta.first = row.meta.first || `${row.meta.height} m · ${row.meta.weight} lb`;
      if (row) await DB.set(row.id, { meta }); else await DB.add({ type, day, meta });
    }
    else if (f.dataset.edit) await saveEdit(f);
    else if (['monthly_review','prime_review'].includes(f.dataset.type)) {
      const {day, title = '', body = '', photos, ...meta} = d;
      const type = f.dataset.type;
      const existing = of(type).find(i => i.day === day && (type !== 'prime_review' || i.meta.area === meta.area));
      if (existing) await DB.set(existing.id, {title, body, meta});
      else await DB.add({type, day, title, body, meta, photos: []});
    }
    else {
      const files = f.photos ? [...f.photos.files] : []; if (files.length > 3) throw Error('Choose up to 3 photos.');
      const {day, title = '', body = '', photos, ...meta} = d;
      const picks = {}; Object.keys(meta).filter(k => k.startsWith('p_')).forEach(k => { picks[k] = meta[k]; delete meta[k]; });
      await DB.add({type: f.dataset.type, day, title, body, meta, photos: await DB.upload(files)});
      if (f.dataset.type === 'journal' && f.querySelector('.who')) await saveWith(day, picks);
    }
    await load();
  } catch (err) { alert('Not saved: ' + err.message); }
  btn.disabled = false;
});
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  try {
    if (b.id === 'out') { await sb.auth.signOut(); return location.replace('login.html'); }
    if (b.id === 'export') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({items, xp}, null, 2)])); a.download = 'my-2027.json'; return a.click(); }
    if (d.del && confirm('Delete this entry? Earned XP is kept.')) await DB.del(d.del);
    else if (d.fav) { const i = items.find(i => i.id === d.fav); await DB.set(i.id, {meta: {...i.meta, fav: !i.meta.fav}}); }
    else if (d.key) { if (!confirm('Did you really complete it?')) return; await DB.award(d.key, +d.xp, d.attr, today()); }
    else if (d.done) { const i = items.find(i => i.id === d.done); if (i.day > today()) return alert('That date is in the future.');
      const src = i.type === 'workout' ? 'train:' + i.day : i.type === 'habit' ? `${i.meta.important ? 'i' : ''}habit:${i.day}:${norm(i.title)}` : i.type === 'goal' ? 'goal:' + i.day.slice(0,7) : i.id;
      if (src !== i.id && (has(src) || i.type === 'habit' && has(src.startsWith('i') ? src.slice(1) : 'i' + src))) return alert('XP for this was already earned that day.');
      if (['experience','bucket'].includes(i.type) && items.some(o => o.id !== i.id && o.type === i.type && norm(o.title) === norm(i.title) && has(o.id))) return alert('Ya ganaste XP por esta.');
      await DB.award(src, +d.xp, d.attr, i.day); if (src !== i.id) await DB.set(i.id, {done: true}); }
    else return;
    await load();
  } catch (err) { alert(err.message); }
});
(async () => {
  await new Promise(r => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', r) : r());
  if (!ready) return location.replace('login.html');
  const {data} = await sb.auth.getSession(); if (!data.session) return location.replace('login.html');
  route(); await load();
})();
