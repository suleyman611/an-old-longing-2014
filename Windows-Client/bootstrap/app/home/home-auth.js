import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '/account/supabase-config.js';

// The original portal renders its own account header and sign-out controls.
// This file is only the route guard; it must not expect New-Site DOM elements.
const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

const { data, error } = await client.auth.getSession();
if (error || !data.session?.user) {
  window.location.replace('/');
}

client.auth.onAuthStateChange((event, session) => {
  if (!session && event !== 'INITIAL_SESSION') window.location.replace('/');
});
