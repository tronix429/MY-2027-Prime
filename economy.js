let coins = [], shop = [], owned = [], swaps = [];
const ICON = { star: '⭐', crown: '👑' };
const balance = () => coins.reduce((a, c) => a + c.amount, 0);
const equipped = () => items.find(i => i.type === 'equip');
const month = () => new Date().toISOString().slice(0, 7);
async function loadEconomy() {
  [coins, shop, owned, swaps] = await Promise.all(['coins', 'store', 'purchases', 'swaps'].map(async t => ok(await sb.from(t).select('*'))));
}
function applyLook() {
  const m = equipped()?.meta || {};
  for (const k of ['theme', 'album', 'wallpaper', 'card', 'journal']) document.body.dataset[k] = m[k] || '';
}
function storeView() {
  const eq = equipped()?.meta || {}, mine = new Set(owned.map(o => o.item)), used = swaps.some(s => s.month === month());
  return `<article><strong>🪙 ${balance()}</strong><p>Cambio de misión este mes: ${used ? 'usado' : 'disponible'}</p></article>
  <h3>Tienda</h3><div class="grid">${shop.map(s => `<article><h3>${ICON[s.id] || ''} ${esc(s.name)}</h3><p>${s.price} monedas</p>${mine.has(s.id)
    ? `<button data-equip="${s.id}">${eq[s.kind] === s.id ? 'Quitar' : 'Usar'}</button>`
    : `<button data-buy="${s.id}" ${balance() < s.price ? 'disabled' : ''}>Conseguir</button>`}</article>`).join('')}</div>
  <h3>Lo que tienes</h3><p>${shop.filter(s => mine.has(s.id)).map(s => esc(s.name)).join(', ') || 'Todavía nada.'}</p>
  <h3>Historial de monedas</h3>${[...coins].sort((a, b) => b.at.localeCompare(a.at)).map(c => `<p>${c.at.slice(0, 10)} <b>${c.amount > 0 ? '+' : ''}${c.amount}</b> ${esc(c.source)}</p>`).join('') || '<p class="empty">Complete a mission to earn your first coins.</p>'}`;
}
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (!d.buy && !d.equip && !d.swap) return;
  b.disabled = true;
  try {
    if (d.buy) {
      const s = shop.find(s => s.id === d.buy);
      if (confirm(`Unlock ${s.name} for ${s.price} coins?`)) ok(await sb.rpc('buy', { p_item: s.id }));
    } else if (d.equip) {
      const s = shop.find(s => s.id === d.equip), row = equipped(), meta = { ...row?.meta };
      meta[s.kind] = meta[s.kind] === s.id ? '' : s.id;
      if (row) await DB.set(row.id, { meta }); else await DB.add({ type: 'equip', day: today(), meta });
    } else {
      const text = prompt('Your replacement mission (similar effort). Uses this month’s only card:')?.trim();
      if (text) ok(await sb.from('swaps').insert({ source: d.swap, text }));
    }
    await load();
  } catch (err) { alert(err.message); }
  b.disabled = false;
});
