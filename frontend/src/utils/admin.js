/* ==============================================
   admin.js — Lógica del panel de administrador
   ============================================== */

(function () {
  'use strict';

  // ─── Toggle Sidebar ───
  const sidebar = document.getElementById('sidebar');
  const btnToggle = document.getElementById('btnToggleSidebar');

  if (btnToggle && sidebar) {
    btnToggle.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
      // Guardar estado
      localStorage.setItem('sidebar-collapsed', sidebar.classList.contains('collapsed'));
    });

    // Restaurar estado
    if (localStorage.getItem('sidebar-collapsed') === 'true') {
      sidebar.classList.add('collapsed');
    }
  }

  // ─── Navegación activa ───
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      // No prevenir logout
      if (item.id === 'navLogout') return;
      e.preventDefault();
      navItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });

  // ─── Animación de barra de almacenamiento ───
  const storageFill = document.querySelector('.storage-bar-fill');
  if (storageFill) {
    storageFill.style.width = '0%';
    setTimeout(() => {
      storageFill.style.width = '24%';
    }, 400);
  }

  // ─── Upload zone interacción ───
  const uploadZone = document.querySelector('.upload-zone');
  if (uploadZone) {
    uploadZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadZone.style.borderColor = 'rgba(91,127,206,0.5)';
      uploadZone.style.background = 'rgba(91,127,206,0.04)';
    });
    uploadZone.addEventListener('dragleave', () => {
      uploadZone.style.borderColor = 'transparent';
      uploadZone.style.background = '';
    });
    uploadZone.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadZone.style.borderColor = 'transparent';
      uploadZone.style.background = '';
      // Futuro: manejar archivos
      alert('Funcionalidad de upload próximamente');
    });
    uploadZone.addEventListener('click', () => {
      alert('Funcionalidad de upload próximamente');
    });
  }

})();
