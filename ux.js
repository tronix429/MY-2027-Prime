// Usability layer: wraps render/load without changing what they do.
NAME.Progress = 'Hábitos con XP'; NAME['Healthy Habits'] = 'Rutina diaria';
const baseRender = render, baseLoad = load;
let shown = '', saving = false;
const openKeys = () => [...document.querySelectorAll('#view details[open]>summary')].map(s => s.textContent);
render = function () {
  const same = shown === page, open = same ? openKeys() : [], piece = same && document.querySelector('#piece[open] [data-fav]')?.dataset.fav, y = scrollY;
  baseRender(); shown = page;
  document.body.classList.toggle('same', same);
  document.querySelectorAll('#view details>summary').forEach(s => { if (open.includes(s.textContent)) s.parentElement.open = true; });
  if (page !== 'Home') document.querySelector('#view .mast')?.insertAdjacentHTML('afterbegin', '<a class="back" href="#Home">← Inicio</a>');
  document.title = page === 'Home' ? 'MY 2027' : `${NAME[page]} · MY 2027`;
  if (piece && items.some(i => i.id === piece)) openPiece(piece);
  scrollTo(0, same ? y : 0);
};
function notice(text) { const d = document.createElement('div'); d.className = 'saved'; d.setAttribute('role', 'status'); d.textContent = text; document.body.append(d); setTimeout(() => d.remove(), 2200); }
load = async function () { await baseLoad(); if (saving) notice('Guardado ✓'); saving = false; };
addEventListener('submit', e => { saving = !e.target.matches('[data-find],#f'); }, true);
const baseAlert = window.alert; window.alert = m => { saving = false; baseAlert(m); };
addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelector('#menu')?.classList.remove('open'); });
addEventListener('click', e => { if (e.target.tagName === 'DIALOG') e.target.close(); });
NAME.Memories = 'Todas mis fotos';
// Accessibility: names for filters and photos, keyboard access to the cover picker.
new MutationObserver(() => {
  document.querySelectorAll('textarea[placeholder]').forEach(t => t.ariaLabel ||= t.placeholder);
  document.querySelectorAll('[data-vf],#vq,#q,#afilter,[data-link]').forEach(e => e.ariaLabel ||= { vq: 'Buscar en la bóveda', q: 'Buscar un lugar', cat: 'Categoría', view: 'Vista', sort: 'Orden' }[e.dataset.vf || e.id] || 'Seleccionar');
  document.querySelectorAll('#view img:not([alt]), #view img[alt=""]').forEach(i => i.alt = 'Foto de mi recuerdo');
  const c = document.querySelector('label:has(#cover)'); if (c && !c.tabIndex) { c.tabIndex = 0; c.onkeydown = e => e.key === 'Enter' && c.click(); }
}).observe(document.body, { childList: true, subtree: true });
