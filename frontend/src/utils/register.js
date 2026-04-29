/* register.js — Lógica del formulario de registro con backend */

const API_URL = 'http://localhost:3001/api/auth';

(function () {
  const form      = document.getElementById('registerForm');
  if (!form) return;

  const nameInp   = document.getElementById('regName');
  const emailInp  = document.getElementById('regEmail');
  const passInp   = document.getElementById('regPassword');
  const confirmInp= document.getElementById('regConfirm');
  const termsChk  = document.getElementById('terms');
  const submitBtn = document.getElementById('submitBtn');
  const pwToggle  = document.getElementById('pwToggle');
  const eyeOn     = document.getElementById('eyeOn');
  const eyeOff    = document.getElementById('eyeOff');

  // Toggle contraseña
  pwToggle.addEventListener('click', () => {
    const show = passInp.type === 'password';
    passInp.type = show ? 'text' : 'password';
    eyeOn.classList.toggle('hidden', show);
    eyeOff.classList.toggle('hidden', !show);
  });

  // Indicador de fortaleza
  passInp.addEventListener('input', () => {
    updateStrength(passInp.value);
    clearErr('passErr', passInp);
  });

  function updateStrength(val) {
    const bars  = [document.getElementById('bar1'), document.getElementById('bar2'), document.getElementById('bar3')];
    const label = document.getElementById('strengthLabel');
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
    if (/[0-9]/.test(val) && /[^A-Za-z0-9]/.test(val)) score++;
    bars.forEach((b, i) => {
      b.className = 'pw-strength__bar';
      if (i < score) b.classList.add('active-' + score);
    });
    label.textContent = val.length ? ['', 'Débil', 'Media', 'Fuerte'][score] : '';
  }

  function showErr(id, inp, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    if (inp) inp.classList.add('err');
  }
  function clearErr(id, inp) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('hidden');
    if (inp) inp.classList.remove('err');
  }

  // Limpiar en tiempo real
  nameInp.addEventListener('input',    () => clearErr('nameErr',    nameInp));
  emailInp.addEventListener('input',   () => clearErr('emailErr',   emailInp));
  confirmInp.addEventListener('input', () => clearErr('confirmErr', confirmInp));

  function validate() {
    let ok = true;
    if (!nameInp.value.trim()) { showErr('nameErr', nameInp, 'El nombre es requerido.'); ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInp.value.trim())) { showErr('emailErr', emailInp, 'Correo inválido.'); ok = false; }
    if (passInp.value.length < 8) { showErr('passErr', passInp, 'Mínimo 8 caracteres.'); ok = false; }
    if (confirmInp.value !== passInp.value) { showErr('confirmErr', confirmInp, 'Las contraseñas no coinciden.'); ok = false; }
    if (!termsChk.checked) { showErr('termsErr', null, 'Debes aceptar los términos.'); ok = false; }
    return ok;
  }

  function setLoading(on) {
    submitBtn.disabled = on;
    submitBtn.innerHTML = on
      ? '<span class="spinner"></span><span>Creando cuenta...</span>'
      : '<span>Crear cuenta</span>';
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const alertBox = document.getElementById('alertBox');
    const alertTxt = document.getElementById('alertText');
    if (alertBox) alertBox.style.display = 'none';

    if (!validate()) return;
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameInp.value.trim(),
          email: emailInp.value.trim(),
          password: passInp.value
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        if (alertBox && alertTxt) {
          alertBox.className = 'alert alert-success';
          alertBox.style.display = '';
          alertTxt.textContent = '¡Cuenta creada con éxito! Redirigiendo al login...';
        }
        setTimeout(() => { window.location.href = 'login.html'; }, 2000);
      } else {
        if (alertBox && alertTxt) {
          alertBox.className = 'alert alert-error';
          alertBox.style.display = '';
          alertTxt.textContent = data.message || 'Error al crear la cuenta.';
          if (data.errors) {
            alertTxt.textContent += ' ' + data.errors.join(', ');
          }
        }
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      if (alertBox && alertTxt) {
        alertBox.className = 'alert alert-error';
        alertBox.style.display = '';
        alertTxt.textContent = 'Error de conexión con el servidor. Intenta de nuevo.';
      }
      setLoading(false);
    }
  });
})();
