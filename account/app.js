import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase-config.js';

const $ = id => document.getElementById(id);
const form = $('authForm');
const message = $('message');
let mode = 'login';
let supabase = null;

const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(SUPABASE_URL)
  && Boolean(SUPABASE_ANON_KEY)
  && !/YOUR[-_]/i.test(SUPABASE_ANON_KEY);

if (configured) {
  supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
} else {
  message.textContent = 'Hesap sistemi yapılandırılmamış. Supabase Project URL ve publishable/anon key ayarlarını kontrol edin.';
}

function showMessage(text, isError = false) {
  message.textContent = text;
  message.style.color = isError ? '#ff9b91' : '#f2c779';
}

function setMode(next) {
  mode = next;
  $('loginTab').classList.toggle('active', mode === 'login');
  $('registerTab').classList.toggle('active', mode === 'register');
  $('nameWrap').hidden = mode !== 'register';
  $('confirmWrap').hidden = mode !== 'register';
  $('playerName').required = mode === 'register';
  $('confirmPassword').required = mode === 'register';
  $('submit').textContent = mode === 'login' ? 'Giriş yap' : 'Hesap oluştur';
  $('password').autocomplete = mode === 'login' ? 'current-password' : 'new-password';
  showMessage('');
}

async function connectGameSession(session) {
  if (!session?.access_token) throw new Error('Oturum anahtarı alınamadı. Yeniden giriş yapın.');
  const response = await fetch('https://an-old-longing-2014-game-server.onrender.com/auth/bridge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accessToken: session.access_token }),
    cache: 'no-store'
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok || !result.token) {
    const messages = {
      AUTH_BRIDGE_NOT_CONFIGURED: 'Oyun sunucusunun hesap bağlantısı henüz yapılandırılmamış.',
      SUPABASE_SESSION_INVALID: 'Hesap oturumu doğrulanamadı. Yeniden giriş yapın.'
    };
    throw new Error(messages[result.error] || 'Oyun sunucusuna güvenli hesap bağlantısı kurulamadı.');
  }
  // The legacy portal reads its resume ticket from these exact storage keys.
  // The bridge token is 32 random bytes encoded as 43 base64url characters.
  localStorage.setItem('searetro.resume', result.token);
  localStorage.removeItem('searetro.resume.request');
  sessionStorage.setItem('searetro.seaResume', result.token);
  sessionStorage.removeItem('searetro.seaResume.request');
  sessionStorage.setItem('searetro.gameBridgeName', result.name || '');
  return result;
}


function showPortalReturn() {
  let back = $('returnPortal');
  if (!back) {
    back = document.createElement('a');
    back.id = 'returnPortal';
    back.href = '/';
    back.textContent = 'Oyun portalına dön';
    back.style.cssText = 'display:block;text-align:center;margin-top:14px;color:#f2c779;font-weight:700';
    $('message').insertAdjacentElement('afterend', back);
  }
}

function showSignedIn(user, gameConnected = false) {
  if (!user) return;
  const display = user.user_metadata?.player_name || user.email || 'Oyuncu';
  showMessage(gameConnected
    ? `Oturum açık: ${display}. Oyun sunucusu hesabı doğruladı.`
    : `Oturum açık: ${display}. Oyun sunucusu bağlantısı kurulamadı; tekrar giriş yapın.`, !gameConnected);
  let signOut = $('signOut');
  if (!signOut) {
    signOut = document.createElement('button');
    signOut.id = 'signOut';
    signOut.type = 'button';
    signOut.className = 'secondary';
    signOut.textContent = 'Oturumu kapat';
    $('forgot').insertAdjacentElement('afterend', signOut);
    signOut.addEventListener('click', async () => {
      const { error } = await supabase.auth.signOut();
      if (error) showMessage(error.message, true);
      else { signOut.remove(); showMessage('Oturum kapatıldı.'); }
    });
  }
}

$('loginTab').addEventListener('click', () => setMode('login'));
$('registerTab').addEventListener('click', () => setMode('register'));

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!supabase) return showMessage('Önce Supabase bağlantı ayarlarını tamamlayın.', true);
  const email = $('email').value.trim();
  const password = $('password').value;
  $('submit').disabled = true;
  try {
    if (mode === 'register') {
      const playerName = $('playerName').value.trim();
      if (!/^[\p{L}\p{N}_ -]{3,20}$/u.test(playerName)) throw new Error('Oyuncu adı 3–20 karakter olmalı; harf, rakam, boşluk, tire veya alt çizgi kullanın.');
      if (password.length < 8) throw new Error('Şifre en az 8 karakter olmalı.');
      if (password !== $('confirmPassword').value) throw new Error('Şifreler eşleşmiyor.');
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: { data: { player_name: playerName }, emailRedirectTo: `${location.origin}/account/` }
      });
      if (error) throw error;
      showMessage(data.session ? 'Kayıt başarılı. Hesabınız oluşturuldu.' : 'Kayıt isteği alındı. E-posta adresinizi doğrulamak için gelen kutunuzu kontrol edin.');
      if (data.user && data.session) { await connectGameSession(data.session); showSignedIn(data.user, true); showPortalReturn(); }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await connectGameSession(data.session);
      showSignedIn(data.user, true);
      showPortalReturn();
    }
  } catch (error) {
    showMessage(error.message || 'İşlem başarısız.', true);
  } finally {
    $('submit').disabled = false;
  }
});

$('forgot').addEventListener('click', async () => {
  if (!supabase) return showMessage('Önce Supabase bağlantı ayarlarını tamamlayın.', true);
  const email = $('email').value.trim();
  if (!email) return showMessage('Önce e-posta adresinizi yazın.', true);
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/account/reset-password.html` });
    if (error) throw error;
    showMessage('Şifre sıfırlama bağlantısı gönderildiyse e-posta kutunuzu kontrol edin.');
  } catch (error) { showMessage(error.message || 'İşlem başarısız.', true); }
});

const requestedMode = new URLSearchParams(location.search).get('mode');
if (requestedMode === 'register') setMode('register');
else if (requestedMode === 'login') setMode('login');

if (supabase) {
  // A Supabase session can outlive the Render process. Always mint a fresh
  // in-memory game ticket before returning an already-signed-in player
  // from /account/ to the legacy portal.
  supabase.auth.getSession().then(async ({ data, error }) => {
    if (error) {
      showMessage(error.message, true);
      return;
    }
    if (!data.session?.user) return;
    showMessage('Hesap oturumu bulundu. Oyun sunucusu bağlantısı yenileniyor…');
    try {
      await connectGameSession(data.session);
      showSignedIn(data.session.user, true);
      showPortalReturn();
    } catch (bridgeError) {
      showSignedIn(data.session.user, false);
      showMessage(bridgeError.message || 'Oyun sunucusuna bağlantı kurulamadı.', true);
    }
  });
  supabase.auth.onAuthStateChange((_event, session) => {
    if (session?.user) {
      if (!$('returnPortal')) showSignedIn(session.user, false);
    } else {
      $('signOut')?.remove();
      $('returnPortal')?.remove();
    }
  });
}
