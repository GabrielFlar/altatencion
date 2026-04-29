/* reset.js — Lógica de recuperación de contraseña */

(function () {
  const form = document.getElementById('resetForm');
  if (!form) return;

  const emailInp  = document.getElementById('resetEmail');
  const submitBtn = document.getElementById('submitBtn');
  const step1     = document.getElementById('step1');
  const step2     = document.getElementById('step2');
  const sentTo    = document.getElementById('sentTo');

  function showErr(id, inp, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    if (inp) inp.classList.add('err');
  }

  function setLoading(on) {
    submitBtn.disabled = on;
    submitBtn.innerHTML = on
      ? '<span class="spinner"></span><span>Enviando...</span>'
      : '<span>Enviar enlace</span>';
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const val = emailInp.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      showErr('emailErr', emailInp, 'Ingresa un correo válido.');
      return;
    }

    setLoading(true);
    await new Promise(r => setTimeout(r, 1500));

    // TODO: llamada real a la API cuando exista el backend
    sentTo.textContent = val;
    step1.classList.add('hidden');
    step2.classList.remove('hidden');
  });
})();
