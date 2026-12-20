/**
 * Supabase client placeholder (Phase 1).
 * Not connected to a real project. Do NOT add service-role keys.
 * Real schema/auth/RLS will be implemented in a later phase.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase: SupabaseClient | null =
  url && anon ? createClient(url, anon) : null;

export const supabaseConfigured = Boolean(supabase);
