/* ==============================================
   auth.js — Lógica de autenticación con el Backend
   ============================================== */

const API_URL = 'http://localhost:3001/api/auth';

// ── Helpers compartidos ──────────────────────────────────
function showErr(id, inp, msg) {
  const el = document.getElementById(id);
  if (!el || !inp) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  inp.classList.add('err');
}
function clearErr(id, inp) {
  const el = document.getElementById(id);
  if (!el || !inp) return;
  el.classList.add('hidden');
  inp.classList.remove('err');
}
function setAlert(boxId, textId, msg, type = 'error') {
  const box = document.getElementById(boxId);
  const txt = document.getElementById(textId);
  if (!box || !txt) return;
  box.className = 'alert alert-' + type;
  box.style.display = '';
  txt.textContent = msg;
}
function hideAlert(boxId) {
  const box = document.getElementById(boxId);
  if (box) box.style.display = 'none';
}

// ── LOGIN ────────────────────────────────────────────────
(function initLogin() {
  const form      = document.getElementById('loginForm');
  if (!form) return;

  const emailInp  = document.getElementById('email');
  const passInp   = document.getElementById('password');
  const submitBtn = document.getElementById('submitBtn');
  const pwToggle  = document.getElementById('pwToggle');
  const eyeOn     = document.getElementById('eyeOn');
  const eyeOff    = document.getElementById('eyeOff');

  // Toggle visibilidad contraseña
  pwToggle.addEventListener('click', () => {
    const show = passInp.type === 'password';
    passInp.type = show ? 'text' : 'password';
    eyeOn.classList.toggle('hidden', show);
    eyeOff.classList.toggle('hidden', !show);
    pwToggle.setAttribute('aria-pressed', String(show));
    pwToggle.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
  });

  emailInp.addEventListener('input', () => clearErr('emailErr', emailInp));
  passInp.addEventListener('input',  () => clearErr('passErr',  passInp));

  function setLoading(on) {
    submitBtn.disabled = on;
    submitBtn.innerHTML = on
      ? '<span class="spinner"></span><span>Verificando...</span>'
      : '<span id="btnLabel">Iniciar sesión</span>';
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert('alertBox');

    const email = emailInp.value.trim();
    const pass  = passInp.value;
    let ok = true;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showErr('emailErr', emailInp, 'Ingresa un correo válido.');
      ok = false;
    }
    if (!pass || pass.length < 6) {
      showErr('passErr', passInp, 'Mínimo 6 caracteres.');
      ok = false;
    }
    if (!ok) return;

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: pass })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Guardar token y user
        localStorage.setItem('accessToken', data.data.accessToken);
        sessionStorage.setItem('user', JSON.stringify(data.data.user));
        
        setAlert('alertBox', 'alertText', '¡Sesión iniciada! Redirigiendo al dashboard...', 'success');
        setTimeout(() => { window.location.href = '../../pages/dashboard/index.html'; }, 1200);
      } else {
        setAlert('alertBox', 'alertText', data.message || 'Error al iniciar sesión.');
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setAlert('alertBox', 'alertText', 'Error de conexión con el servidor. Intenta de nuevo.');
      setLoading(false);
    }
  });
})();

