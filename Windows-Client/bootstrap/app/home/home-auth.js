import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '/account/supabase-config.js';

const identity = document.getElementById('accountIdentity');
const signOutLink = document.getElementById('signOut');
const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

function showSession(user) {
  const displayName = user.user_metadata?.player_name || user.email || 'Kaptan';
  if (identity) identity.textContent = 'Oturum: ' + displayName;
  if (signOutLink) signOutLink.hidden = false;
}

const { data, error } = await client.auth.getSession();
if (error || !data.session?.user) {
  window.location.replace('/account/');
} else {
  showSession(data.session.user);
}

signOutLink?.addEventListener('click', async event => {
  event.preventDefault();
  signOutLink.textContent = 'Çıkış yapılıyor…';
  signOutLink.setAttribute('aria-disabled', 'true');
  const { error: signOutError } = await client.auth.signOut();
  if (signOutError) {
    signOutLink.textContent = 'Çıkış başarısız — tekrar dene';
    signOutLink.removeAttribute('aria-disabled');
    return;
  }
  window.location.replace('/account/');
});

client.auth.onAuthStateChange((event, session) => {
  if (!session && event !== 'INITIAL_SESSION') window.location.replace('/account/');
});
