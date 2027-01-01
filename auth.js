const $ = s => document.querySelector(s), say = t => $('#msg').textContent = t;
$('#eye').onclick = () => { const p = $('#pass'), show = p.type === 'password'; p.type = show ? 'text' : 'password'; $('#eye').textContent = show ? 'Hide' : 'Show'; $('#eye').setAttribute('aria-pressed', show); };
if (ready) sb.auth.getSession().then(({data}) => { if (data.session) location.replace('index.html'); });
else say('Not connected yet: add your Supabase URL and anon key in config.js.');
$('#f').onsubmit = async e => {
  e.preventDefault(); if (!ready) return;
  $('#go').disabled = true; say('');
  const email = $('#email').value.trim().toLowerCase();
  const {error} = await sb.auth.signInWithPassword({ email, password: $('#pass').value });
  if (!error) { localStorage.setItem('seen', Date.now()); return location.replace('index.html'); }
  $('#pass').value = ''; say(error.status === 400 ? 'Email or password is incorrect.' : 'Could not sign in. Check your connection and try again.');
  setTimeout(() => $('#go').disabled = false, 2000);
};
