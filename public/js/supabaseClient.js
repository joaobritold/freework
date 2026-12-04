import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';

export const SUPABASE_URL = 'https://eybawmcntktkihijfwee.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_4lnaRyo3mNDbek7jUDDsdQ_zgX8hNmb';
export const ADMIN_EMAIL = 'joaobrito.ld@gmail.com';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
