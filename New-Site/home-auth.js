import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '/account/supabase-config.js';

const identity = document.getElementById('accountIdentity');
const signOutLink = document.getElementById('signOut');
const validConfig = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(SUPABASE_URL)
  && Boolean(SUPABASE_ANON_KEY)
  && !/YOUR[-_]/i.test(SUPABASE_ANON_KEY);

function goToAccount(reason) {
  const target = new URL('/account/', window.location.origin);
  if (reason) target.searchParams.set('reason', reason);
  window.location.replace(target.href);
}

if (!validConfig) {
  goToAccount('configuration');
} else {
  const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  function showSession(user) {
    const displayName = user.user_metadata?.player_name || user.email || 'Kaptan';
    if (identity) identity.textContent = 'Oturum: ' + displayName;
    if (signOutLink) {
      signOutLink.hidden = false;
      signOutLink.removeAttribute('aria-disabled');
      signOutLink.textContent = 'Çıkış yap';
    }
  }

  try {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    if (!data.session?.user) {
      goToAccount('session-required');
    } else {
      showSession(data.session.user);
    }
  } catch {
    goToAccount('session-check-failed');
  }

  signOutLink?.addEventListener('click', async event => {
    event.preventDefault();
    signOutLink.textContent = 'Çıkış yapılıyor…';
    signOutLink.setAttribute('aria-disabled', 'true');
    try {
      const { error } = await client.auth.signOut();
      if (error) throw error;
      goToAccount('signed-out');
    } catch {
      signOutLink.textContent = 'Çıkış başarısız — tekrar dene';
      signOutLink.removeAttribute('aria-disabled');
    }
  });

  client.auth.onAuthStateChange((event, session) => {
    if (!session && event !== 'INITIAL_SESSION') goToAccount('signed-out');
  });
}
