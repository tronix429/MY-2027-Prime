// Countdown to 1 January 2027, 00:00 (device time), then the daily streak.
const START = new Date(2027, 0, 1, 0, 0, 0);
const prevDay = d => new Date(Date.parse(d) - 864e5).toISOString().slice(0, 10);
// A day counts if it has a journal entry with a Bible verse (rest days too).
function streaks(days, now) {
  let current = 0, best = 0, run = 0, d = days.has(now) ? now : prevDay(now); // today is still open
  while (d >= '2027-01-01' && days.has(d)) { current++; d = prevDay(d); }
  for (const x of [...days].filter(x => x >= '2027-01-01' && x <= now).sort()) {
    run = days.has(prevDay(x)) && prevDay(x) >= '2027-01-01' ? run + 1 : 1; best = Math.max(best, run);
  }
  return { current, best };
}
const clockParts = ms => { const s = Math.floor(ms / 1000); return '<div>' + [[Math.floor(s / 86400), 'días'], [Math.floor(s / 3600) % 24, 'horas'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 'seg']].map(([v, l]) => `<span><strong>${String(v).padStart(2, '0')}</strong>${l}</span>`).join('') + '</div>'; };
// Important dates. Yearly ones jump to their next occurrence.
function nextDate(i) {
  if (!i.meta.yearly) return i.day;
  const now = today(), d = now.slice(0, 4) + i.day.slice(4);
  return d >= now ? d : (+now.slice(0, 4) + 1) + i.day.slice(4);
}
function upcoming() {
  const next = items.filter(i => i.type === 'event').map(i => [i, nextDate(i)]).filter(x => x[1] >= today()).sort((a, b) => a[1].localeCompare(b[1]))[0];
  if (!next) return '';
  const [i, d] = next, days = Math.round((Date.parse(d) - Date.parse(today())) / 864e5);
  if (!days) return `<p class="next">Hoy: <b>${esc(i.title)}</b> 🎉</p>`;
  return `<p class="next">Próxima fecha: <b>${esc(i.title)}</b>, en ${days} días</p>${days <= 30 ? clockParts(new Date(d + 'T00:00') - new Date()) : ''}`;
}
function tick() {
  const el = document.querySelector('#clock'), left = START - new Date();
  if (left > 0) {
    const s = Math.floor(left / 1000);
    const parts = [[Math.floor(s / 86400), 'días'], [Math.floor(s / 3600) % 24, 'horas'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 'seg']];
    el.innerHTML = '<p>2027 empieza en</p><div>' + parts.map(([v, l]) => `<span><strong>${String(v).padStart(2, '0')}</strong>${l}</span>`).join('') + '</div>' + upcoming();
  } else {
    const days = new Set(items.filter(i => i.type === 'journal' && i.meta.verse?.trim()).map(i => i.day));
    const { current, best } = streaks(days, today());
    el.innerHTML = upcoming() + `<div><span><strong>🔥 ${current}</strong>días seguidos</span><span><strong>${best}</strong>mejor racha</span></div>`;
  }
}
tick(); setInterval(tick, 1000);
