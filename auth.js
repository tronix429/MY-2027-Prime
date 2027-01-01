const $ = s => document.querySelector(s);
const say = t => {
  $('#msg').textContent = t;
};

const form = $('#f');
const emailInput = $('#email');
const passInput = $('#pass');
const button = $('#go');
const eye = $('#eye');

eye.onclick = () => {
  const show = passInput.type === 'password';
  passInput.type = show ? 'text' : 'password';
  eye.textContent = show ? 'Hide' : 'Show';
  eye.setAttribute('aria-pressed', String(show));
};

if (typeof ready === 'undefined' || !ready || typeof sb === 'undefined' || !sb) {
  say('No se pudo conectar con Supabase. Revisa config.js y database.js.');
} else {
  sb.auth.getSession()
    .then(({ data, error }) => {
      if (error) throw error;
      if (data.session) location.replace('index.html');
    })
    .catch(error => {
      console.error('Session error:', error);
      say('No se pudo comprobar la sesión.');
    });
}

form.onsubmit = async e => {
  e.preventDefault();

  if (typeof ready === 'undefined' || !ready || typeof sb === 'undefined' || !sb) {
    say('Supabase no está conectado.');
    return;
  }

  button.disabled = true;
  button.textContent = 'Entering...';
  say('Verificando acceso...');

  try {
    const email = emailInput.value.trim().toLowerCase();
    const password = passInput.value;

    const { data, error } = await sb.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    if (!data.session) throw new Error('No se creó una sesión.');

    localStorage.setItem('seen', Date.now());
    location.replace('index.html');

  } catch (error) {
    console.error('Login error:', error);

    say(
      error.status === 400
        ? 'Correo o contraseña incorrectos.'
        : 'Error: ' + (error.message || 'No se pudo iniciar sesión.')
    );

    button.disabled = false;
    button.textContent = 'Enter';
  }
};
