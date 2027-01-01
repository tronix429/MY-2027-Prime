// Sealed letters, weekly review, achievements and photo compression.
let letters = [], lettersError = false, sealedMessages = [], messagesError = false;
async function compress(file) {
  if (!/^image\/(jpeg|png|webp)/.test(file.type)) return file;
  const img = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .8));
  return blob && blob.size < file.size ? new File([blob], 'photo.jpg', { type: 'image/jpeg' }) : file;
}
const rawUpload = DB.upload;
DB.upload = async files => rawUpload(await Promise.all([...files].map(compress)));

VIEWS['Letter to Future Me'] = () => `<form data-seal>${input('title','Título')}${area('body','Mensaje')}<label>Se abre<select name="open">${['2027-03-01','2027-06-01','2027-09-01','2027-12-01','2027-12-31'].filter(d => d > today()).map(d => `<option>${d}</option>`).join('')}</select></label><button>Sellar (no se puede editar)</button></form>
  ${lettersError ? '<p class="empty">Las cartas necesitan phase.sql en Supabase.</p>' : letters.map(l => `<details><summary>${l.body === null ? '🔒' : '✉️'} ${esc(l.title)} <small>${l.body === null ? 'Se abre el ' + l.open_at : 'Abierta'}</small></summary><p style="white-space:pre-line">${l.body === null ? 'Sellada.' : esc(l.body)}</p></details>`).join('') || '<p class="empty">Aún no hay cartas.</p>'}`;

const REVIEW = [['wins','Logros'],['hard','Dificultades y aprendizajes'],['best','Mejor momento'],['goals','Objetivos cumplidos y pendientes'],['next','Prioridades de la próxima semana']];
VIEWS.Review = () => {
  const week = weekKey(), rows = [...of('review')].sort((a, b) => b.day.localeCompare(a.day)), m = rows.find(r => r.day === week)?.meta || {};
  return `<p>Semana del ${week}: ${xp.filter(x => x.day >= week).length} actividades confirmadas.</p><form data-one="review"><input type="hidden" name="day" value="${week}">${REVIEW.map(([k, l]) => area(k, l, m[k])).join('')}<label>Mi evaluación<select name="rating">${[1,2,3,4,5].map(n => `<option ${+m.rating === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label><button>Guardar revisión</button></form>
  <h3>Anteriores</h3>${rows.filter(r => r.day !== week).map(r => `<details><summary>Semana del ${r.day} <small>${r.meta.rating}/5</small></summary>${REVIEW.map(([k, l]) => r.meta[k] ? `<h4>${l}</h4><p>${esc(r.meta[k])}</p>` : '').join('')}</details>`).join('') || '<p>Todavía no hay revisiones anteriores.</p>'}`;
};
const ACH = { first: () => xp.some(x => /^(main|side|sur|week):/.test(x.source)), ten: () => xp.filter(x => !x.source.startsWith('ach:')).length >= 10, hundred: () => xp.filter(x => !x.source.startsWith('ach:')).length >= 100,
  journal30: () => new Set(of('journal').map(i => i.day)).size >= 30, exp10: () => of('experience').filter(i => has(i.id)).length >= 10, level10: () => level() >= 10 };
const plainLoad = load;
load = async function () {
  await plainLoad();
  const due = Object.keys(ACH).filter(k => !has('ach:' + k) && ACH[k]());
  try { for (const k of due) await DB.award('ach:' + k, 100, 'DIS', today()); if (due.length) await plainLoad(); } catch (e) { console.warn(e.message); }
  try { letters = ok(await sb.rpc('my_letters')) || []; lettersError = false; } catch { lettersError = true; }
  try { sealedMessages = ok(await sb.rpc('my_messages')) || []; messagesError = false; } catch { messagesError = true; }
  VIEWS['Sealed Messages'] = () => `<p>Mensajes privados que solo revelan su contenido cuando llega la fecha de apertura.</p>
    ${messagesError ? '<p class="empty">Aplica la parte de mensajes de phase.sql en Supabase para activar esta sección.</p>' : ''}
    <form data-sealed-message><label>Título<input name="title" required maxlength="100"></label>
    <label>Mensaje<textarea name="body" required maxlength="10000"></textarea></label>
    <label>Fecha de apertura<input name="open" type="date" min="${new Date(Date.now()+86400000).toISOString().slice(0,10)}" required></label>
    <button>Sellar mensaje</button></form>
    <h3>Mensajes guardados</h3>${sealedMessages.map(m=>`<details><summary>${m.body===null?'🔒':'✉️'} ${esc(m.title)} · ${m.body===null?'Se abre '+m.open_at:'Abierto'}</summary><p>${m.body===null?'Este mensaje sigue sellado.':esc(m.body)}</p></details>`).join('')||'<p class="empty">Todavía no hay mensajes.</p>'}`;
  render();
};
document.addEventListener('submit', async e => {
  if (!e.target.matches('[data-seal]')) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const f = e.target; f.querySelector('button').disabled = true;
  try { ok(await sb.rpc('seal', { p_title: f.elements.title.value, p_body: f.elements.body.value, p_open: f.elements.open.value })); await load(); }
  catch (err) { alert('No se selló: ' + err.message); f.querySelector('button').disabled = false; }
}, true);

document.addEventListener('submit', async e => {
  if (!e.target.matches('[data-sealed-message]')) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const f=e.target, b=f.querySelector('button'); b.disabled=true;
  try { ok(await sb.rpc('seal_message',{p_title:f.elements.title.value.trim(),p_body:f.elements.body.value,p_open:f.elements.open.value})); await load(); }
  catch(err) { alert('No se pudo sellar el mensaje: '+err.message); b.disabled=false; }
}, true);
