import type { Session, User } from '@supabase/supabase-js';
import { requireSupabase, supabaseConfigured } from '@/lib/supabase';
import type { AppRole, Profile } from '@/types';

export interface AuthResult {
  user: User | null;
  session: Session | null;
}

export function isSupabaseReady() {
  return supabaseConfigured;
}

export async function getSession() {
  const sb = requireSupabase();
  const { data, error } = await sb.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function getCurrentUser() {
  const sb = requireSupabase();
  const { data, error } = await sb.auth.getUser();
  if (error) throw error;
  return data.user;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('profiles')
    .select('id, full_name, phone, role, account_status, staff_skills, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return (data as Profile | null) ?? null;
}

export async function signInWithPassword(email: string, password: string) {
  const sb = requireSupabase();
  const { data, error } = await sb.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (error) throw error;
  return data;
}

export async function signUpCitizen(input: { fullName: string; email: string; password: string }) {
  const sb = requireSupabase();
  const email = input.email.trim().toLowerCase();
  const fullName = input.fullName.trim();
  const { data, error } = await sb.auth.signUp({
    email,
    password: input.password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${window.location.origin}/login`,
    },
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const sb = requireSupabase();
  const { error } = await sb.auth.signOut();
  if (error) throw error;
}


export async function requestPasswordReset(email: string) {
  const sb = requireSupabase();

  const redirectTo = import.meta.env.PROD
    ? 'https://karya-drishti-mu.vercel.app/forgot-password'
    : `${window.location.origin}/forgot-password`;

  const { error } = await sb.auth.resetPasswordForEmail(
    email.trim().toLowerCase(),
    { redirectTo },
  );

  if (error) throw error;
}



export async function updatePassword(
  password: string,
  expectedEmail: string,
) {
  const sb = requireSupabase();

  const { data, error: userError } = await sb.auth.getUser();

  if (userError) throw userError;

  const actualEmail = data.user?.email?.trim().toLowerCase();
  const expected = expectedEmail.trim().toLowerCase();

  if (!actualEmail || actualEmail !== expected) {
    throw new Error(
      'Recovery session does not match the requested email address. Request a new reset link.',
    );
  }

  const { error } = await sb.auth.updateUser({ password });

  if (error) throw error;
}


export function roleHomePath(role: AppRole) {
  switch (role) {
    case 'admin': return '/admin/dashboard';
    case 'staff': return '/staff/dashboard';
    case 'citizen': default: return '/citizen/dashboard';
  }
}

export function formatAuthError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  const normalized = message.toLowerCase();
  if (normalized.includes('invalid login credentials')) return 'Incorrect email or password.';
  if (normalized.includes('email not confirmed')) return 'Please confirm your email address before signing in.';
  if (normalized.includes('user already registered')) return 'An account with this email already exists. Try signing in or resetting your password.';
  if (normalized.includes('password should be at least')) return 'Password does not meet the minimum security requirements.';
  if (normalized.includes('signup is disabled')) return 'New account registration is currently unavailable.';
  if (normalized.includes('rate limit')) return 'Too many attempts. Please wait a moment and try again.';
  if (normalized.includes('supabase is not configured')) return message;
  return 'Something went wrong. Please try again.';
}
