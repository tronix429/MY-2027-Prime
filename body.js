// Body map (own drawing). Ranks are copied by hand from Symmetry. No XP or coins.
const RANKS = [['Sin datos','#35465e','#667085'],['Hierro','#4d515a','#9aa0ab'],['Bronce','#8a4a22','#d0844a'],['Plata','#7d8798','#e3e8f0'],['Oro','#b98200','#ffcf3f'],['Rubí','#930c22','#f0304c'],['Esmeralda','#0c6b3c','#24c172'],['Diamante','#2a7fc4','#bfe8ff'],['Campeón','#5b1a8a','#c05cf0'],['Simétrico','#1c4fd1','#ffe58a']];
const LADDER = RANKS.slice(1, 9).flatMap(([n]) => ['I', 'II', 'III'].map(x => `${n} ${x}`)).concat('Simétrico');
const MUSCLES = { traps:'Trapecio', shoulders:'Hombros', chest:'Pecho', biceps:'Bíceps', triceps:'Tríceps', forearms:'Antebrazos', abs:'Abdomen', back:'Espalda', glutes:'Glúteos', quads:'Cuádriceps', hams:'Femorales', calves:'Pantorrillas' };
let backView = false;
function figure(ranks) {
  const p = (k, d) => `<path fill="url(#r${+ranks[k] || 0})" d="${d}"/>`;
  const skin = 'M101 52H92V62C86 68 76 68 68 71C58 74 56 84 55 96L50 132C46 148 42 160 40 176L36 204C31 211 30 222 33 232L38 231 40 222 42 232 47 230 49 214 47 205 56 178C61 164 65 150 66 136L72 104C76 122 80 140 80 160C80 174 74 188 74 206C72 236 76 262 80 288C75 306 74 322 78 340L84 384 76 398C78 404 90 404 94 398L93 384C96 356 99 330 95 306C94 298 95 292 95 286C97 262 99 236 101 214Z';
  const arm = 'M57 103C52 112 50 126 52 138C58 140 64 132 67 120C70 108 70 98 71 92C66 100 62 102 57 103Z';
  const muscles = p('shoulders','M76 72C63 72 57 82 57 100C66 100 73 90 82 76Z') + p('forearms','M51 141C45 154 42 170 39 200L45 202C54 184 62 164 64 142C60 146 55 146 51 141Z')
    + p('calves','M80 296C74 312 77 332 83 352C86 332 86 312 84 298ZM89 298C96 312 95 330 87 350C86 330 87 312 89 298Z') + (backView
    ? p('traps','M99 58L92 64C86 70 80 71 74 73C86 85 94 102 99 126Z') + p('triceps', arm) + p('back','M75 92C77 118 82 138 87 154L98 168V132C91 112 84 100 75 92Z')
      + p('glutes','M99 182C86 174 76 188 75 204C77 220 90 223 99 214Z') + p('hams','M76 225C74 245 78 268 82 283C86 273 90 273 93 283C96 262 98 242 98 222C90 229 82 229 76 225Z')
    : p('traps','M91 62C87 68 81 70 73 71L97 75V65Z') + p('chest','M99 77C92 74 84 75 80 79C76 88 70 97 74 104C82 112 94 111 99 106Z') + p('biceps', arm)
      + p('abs','M89 113H99V126H89C87 126 87 113 89 113ZM89 129H99V142H89C87 142 87 129 89 129ZM89 145H99V158H89C87 158 87 145 89 145ZM89 161H99V196C94 190 90 178 89 161ZM78 110L85 115C86 135 85 158 87 176L82 165C83 146 81 126 78 110Z')
      + p('quads','M81 190C74 215 77 250 82 281C86 270 89 268 92 280C96 255 98 235 99 216C92 210 85 200 81 190Z'));
  const half = `<g stroke="#151f2e" stroke-width="1.2">${muscles}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 410" role="img" aria-label="Mapa muscular" style="width:100%;max-width:300px;display:block;margin:auto"><defs>${RANKS.map(([, a, b], i) => `<linearGradient id="r${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>`).join('')}</defs>${['stroke="#8993a3" stroke-width="2"', ''].map(a => `<path fill="#263449" ${a} d="${skin}"/><path fill="#263449" ${a} transform="matrix(-1 0 0 1 200 0)" d="${skin}"/>`).join('')}<g>${half}</g><g transform="matrix(-1 0 0 1 200 0)">${half}</g><path fill="#263449" stroke="#8993a3" stroke-width=".8" d="M100 9C90 9 85 17 86 30C87 44 93 54 100 54S113 44 114 30C115 17 110 9 100 9Z"/></svg>`;
}
function bodyView() {
  const row = of('body')[0], m = row?.meta || {}, done = row?.day.slice(0, 7) === today().slice(0, 7);
  const next = new Date(+today().slice(0, 4), +today().slice(5, 7), 1).toLocaleDateString('es', { day: 'numeric', month: 'long' });
  return `<article style="background:#151f2e"><small>RANGO SYMMETRY</small><h2 style="margin:0;color:#e5e7eb">${esc(m.overall || 'Sin registrar')}</h2></article>
  <article style="background:#151f2e;color:#fff"><p style="display:flex;justify-content:space-around;margin:0"><span><b>${esc(of('health')[0]?.meta.height || '—')} m</b><br><small>Estatura</small></span><span><b>${esc(of('health')[0]?.meta.weight || '—')} lb</b><br><small>Peso</small></span></p>${figure(m)}<p style="text-align:center"><button data-turn>↻ Ver ${backView ? 'de frente' : 'de espalda'}</button></p><p style="text-align:center">${RANKS.map(([n, , c]) => `<span style="white-space:nowrap;margin:0 6px"><span style="color:${c}">●</span> ${n}</span>`).join(' ')}</p></article>
  <details><summary>Todos los rangos</summary>${[...LADDER].reverse().map(r => `<p style="margin:4px 0"><span style="color:${RANKS.find(k => r.startsWith(k[0]))[2]}">◆</span> ${r === m.overall ? `<b>${r} (estás aquí)</b>` : r}</p>`).join('')}</details>
  <p class="tag">${done ? `✓ Rangos de este mes guardados. Próxima actualización: ${next}.` : '📅 Toca actualizar tus rangos de este mes.'}</p>
  <details><summary>${done ? 'Corregir un error' : 'Actualizar mis rangos'}</summary><form data-one="body"><input type="hidden" name="day" value="${today()}"><label>Rango general<select name="overall"><option></option>${LADDER.map(r => `<option ${r === m.overall ? 'selected' : ''}>${r}</option>`).join('')}</select></label>${Object.entries(MUSCLES).map(([k, l]) => `<label>${l}<select name="${k}">${RANKS.map(([n], i) => `<option value="${i}" ${+m[k] === i ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`).join('')}<button>Guardar rangos</button></form></details>
  <p><a class="cta" href="#Physical%20Development">Ver mis pesos y récords</a></p>`;
}
// Repaint the body as soon as a rank is chosen (Guardar keeps it).
document.addEventListener('change', e => {
  const f = e.target.closest('form[data-one="body"]'); if (!f) return;
  document.querySelector('svg[aria-label="Mapa muscular"]').outerHTML = figure(Object.fromEntries(new FormData(f)));
});
document.addEventListener('click', e => { if (e.target.closest('[data-turn]')) { backView = !backView; render(); } });
