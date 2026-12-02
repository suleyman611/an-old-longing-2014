import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase-config.js';
const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const form = document.getElementById('f');
const message = document.getElementById('msg');
form.addEventListener('submit', async event => {
  event.preventDefault();
  const password = document.getElementById('p').value;
  if (password.length < 8) { message.textContent = 'Şifre en az 8 karakter olmalı.'; return; }
  const button = form.querySelector('button');
  button.disabled = true;
  try {
    const { data: { session } } = await client.auth.getSession();
    if (!session) throw new Error('Şifre yenileme oturumu bulunamadı. E-postadaki bağlantıyı yeniden açın.');
    const { error } = await client.auth.updateUser({ password });
    if (error) throw error;
    message.textContent = 'Şifreniz güncellendi. Artık giriş yapabilirsiniz.';
  } catch (error) { message.textContent = error.message || 'Şifre güncellenemedi.'; }
  finally { button.disabled = false; }
});
