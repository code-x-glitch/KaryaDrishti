/**
 * Development-only dashboard preview flag.
 *
 * The preview bypass is allowed only when Supabase is NOT configured.
 * When Supabase is configured, protected dashboards always require a real
 * Supabase Auth session so database requests cannot silently run as anon.
 */
import { supabaseConfigured } from '@/lib/supabase';

export function isDevAuthBypass(): boolean {
  return import.meta.env.DEV
    && !supabaseConfigured
    && import.meta.env.VITE_DEV_BYPASS_AUTH === 'true';
}
