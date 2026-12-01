(function () {
  'use strict';
  const form = document.getElementById('sr-account-delete-form');
  const userEl = document.getElementById('del-username');
  const passEl = document.getElementById('del-password');
  const reasonEl = document.getElementById('del-reason');
  const confirmEl = document.getElementById('del-confirm');
  const submitBtn = document.getElementById('del-submit');
  const statusBox = document.getElementById('del-status');
  if (!form || !userEl || !passEl || !confirmEl || !submitBtn || !statusBox) return;

  function showStatus(ok, text) {
    statusBox.hidden = false;
    statusBox.setAttribute('data-ok', ok ? 'true' : 'false');
    statusBox.textContent = text;
  }

  form.addEventListener('submit', async function (ev) {
    ev.preventDefault();
    const username = userEl.value.trim();
    const password = passEl.value;
    const reason = reasonEl ? reasonEl.value.trim() : '';
    const confirmDelete = Boolean(confirmEl.checked);

    if (username.length < 2) {
      showStatus(false, 'Lütfen geçerli kaptan adınızı (kullanıcı adınızı) girin.');
      userEl.focus();
      return;
    }
    if (!password) {
      showStatus(false, 'Hesap sahipliğini doğrulamak için mevcut parolanızı girin.');
      passEl.focus();
      return;
    }
    if (!confirmDelete) {
      showStatus(false, 'Devam etmek için kalıcı silme onay kutusunu işaretleyin.');
      confirmEl.focus();
      return;
    }

    submitBtn.disabled = true;
    showStatus(true, 'Hesap doğrulanıyor ve silme talebi kaydediliyor...');
    try {
      const response = await fetch('/api/account/deletion-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ username, password, reason, confirmDelete: true }),
      });
      const payload = await response.json().catch(function () { return {}; });
      if (response.ok && payload && payload.ok) {
        passEl.value = '';
        confirmEl.checked = false;
        showStatus(true, payload.message || ('Hesap silme talebiniz (#' + (payload.ticketId || '') + ') kaydedildi.'));
      } else {
        showStatus(false, (payload && payload.error) || 'Hesap silme talebi gönderilemedi. Bilgilerinizi kontrol edip tekrar deneyin.');
      }
    } catch (_) {
      showStatus(false, 'Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.');
    } finally {
      submitBtn.disabled = false;
    }
  });
})();
