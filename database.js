const ready = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(CONFIG.url || '') &&
  !!CONFIG.key && !String(CONFIG.key).startsWith('YOUR_');
const sb = ready ? supabase.createClient(CONFIG.url, CONFIG.key) : null;
const ok = r => { if (r.error) throw r.error; return r.data; };
const all = async t => { let out = [], n = 0, d; do { d = ok(await sb.from(t).select('*').order('day', {ascending:false}).range(n, n + 999)); out = out.concat(d); n += 1000; } while (d.length === 1000); return out; };
const DB = {
  items: () => all('items'), xp: () => all('xp'),
  add: row => sb.from('items').insert(row).then(ok),
  set: (id, v) => sb.from('items').update(v).eq('id', id).then(ok),
  del: async id => { const rows = ok(await sb.from('items').delete().eq('id', id).select('photos')); const p = rows.flatMap(r => r.photos || []); if (p.length) ok(await sb.storage.from('photos').remove(p)); },
  award: async (source, amount, attr, day) => { ok(await sb.rpc('claim', {p_source: source, p_day: day})); },
  async upload(files) {
    const uid = ok(await sb.auth.getUser()).user.id, paths = [];
    for (const f of files) { const p = `${uid}/${crypto.randomUUID()}.${f.name.split('.').pop()}`; ok(await sb.storage.from('photos').upload(p, f)); paths.push(p); }
    return paths;
  },
  urls: async p => p.length ? Object.fromEntries(ok(await sb.storage.from('photos').createSignedUrls(p, 3600)).map(x => [x.path, x.signedUrl])) : {}
};
if ('serviceWorker' in navigator) navigator.serviceWorker.register('service-worker.js');
// Sign out after 30 minutes without activity.
if (sb && !document.querySelector('#pass')) {
  const stamp = () => localStorage.setItem('seen', Date.now());
  const check = async () => { if (Date.now() - (+localStorage.getItem('seen') || Date.now()) > 18e5) { await sb.auth.signOut(); localStorage.removeItem('seen'); location.replace('login.html'); } };
  check().then(stamp); setInterval(check, 60000);
  ['click', 'keydown', 'touchstart'].forEach(e => addEventListener(e, async () => { await check(); stamp(); }));
}
// Never leave private content on screen without a session (expired, signed out elsewhere, or Back button).
if (sb && !document.querySelector('#pass')) {
  sb.auth.onAuthStateChange(event => { if (event === 'SIGNED_OUT') location.replace('login.html'); });
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
}
