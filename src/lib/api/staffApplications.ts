import { requireSupabase, supabase, supabaseConfigured } from '@/lib/supabase';
import type { StaffApplication, StaffApplicationEvent, StaffApplicationSource, StaffApplicationStatus } from '@/types';

export interface StaffApplicationInput {
  applicationSource: StaffApplicationSource;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  skills: string[];
  experienceYears: number;
  qualifications?: string;
  preferredCategories?: string[];
  message?: string;
  password?: string;
}

export interface SubmitStaffApplicationResult {
  ok: boolean;
  applicationId: string;
  status: StaffApplicationStatus;
  statusToken?: string; // returned only for direct registration; show once.
  message: string;
}

const fnUrl = (name: string) => {
  const base = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim().replace(/\/$/, '');
  if (!base) throw new Error('Supabase is not configured.');
  return `${base}/functions/v1/${name}`;
};

async function fnFetch<T>(name: string, body: unknown, token?: string): Promise<T> {
  const res = await fetch(fnUrl(name), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'apikey': ((import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) || (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || '').trim(),
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (data && (data.error || data.message)) || `Request failed (${res.status})`;
    throw new Error(String(msg));
  }
  return data as T;
}

export async function submitDirectStaffApplication(input: StaffApplicationInput & { password: string }): Promise<SubmitStaffApplicationResult> {
  return fnFetch<SubmitStaffApplicationResult>('submit-staff-application', {
    ...input,
    applicationSource: 'direct_registration',
  });
}

export async function submitCitizenConversionApplication(input: Omit<StaffApplicationInput, 'applicationSource' | 'email' | 'password'> & { email?: string }): Promise<StaffApplicationResultSimple> {
  const sb = requireSupabase();
  const { data: sessionData } = await sb.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) throw new Error('You must be signed in to submit this application.');
  return fnFetch<StaffApplicationResultSimple>('submit-staff-application', {
    ...input,
    applicationSource: 'citizen_conversion',
  }, token);
}

export interface StaffApplicationResultSimple {
  ok: boolean;
  applicationId: string;
  status: StaffApplicationStatus;
  message: string;
}

export async function getMyLatestStaffApplication(): Promise<StaffApplication | null> {
  const sb = requireSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data, error } = await sb
    .from('staff_applications')
    .select('*')
    .or(`user_id.eq.${user.id},submitted_from_profile_id.eq.${user.id}`)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return (data as StaffApplication | null) ?? null;
}

export async function getMyStaffApplications(): Promise<StaffApplication[]> {
  const sb = requireSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return [];
  const { data, error } = await sb
    .from('staff_applications')
    .select('*')
    .or(`user_id.eq.${user.id},submitted_from_profile_id.eq.${user.id}`)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as StaffApplication[]) || [];
}


export async function listStaffApplicationsForAdmin(): Promise<StaffApplication[]> {
  const sb = requireSupabase();

  const {
    data: { session },
    error: sessionError,
  } = await sb.auth.getSession();

  if (sessionError) {
    throw new Error(`Session error: ${sessionError.message}`);
  }

  if (!session?.access_token) {
    throw new Error('Your session has expired. Please sign in again.');
  }

  const {
    data: { user },
    error: userError,
  } = await sb.auth.getUser();

  if (userError || !user) {
    throw new Error(
      `Authentication failed: ${userError?.message || 'User not found.'}`
    );
  }

  const { data, error } = await sb
    .from('staff_applications')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[Staff Applications]', error);
    throw error;
  }

  return (data as StaffApplication[]) || [];
}


export async function getStaffApplicationEvents(applicationId: string): Promise<StaffApplicationEvent[]> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('staff_application_events')
    .select('*')
    .eq('application_id', applicationId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as StaffApplicationEvent[]) || [];
}

export async function reviewStaffApplication(input: {
  applicationId: string;
  decision: 'approve' | 'reject';
  reviewNote?: string;
}): Promise<{ ok: boolean; message: string; status: StaffApplicationStatus; applicantEmail?: string; applicationSource?: StaffApplicationSource; }> {
  const sb = requireSupabase();
  const { data: sessionData } = await sb.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) throw new Error('You must be signed in as an administrator.');
  return fnFetch('review-staff-application', input, token);
}

export async function checkDirectApplicationStatus(input: { applicationId: string; email: string; statusToken: string }) {
  return fnFetch<{
    ok: boolean;
    status: StaffApplicationStatus;
    applicationSource: StaffApplicationSource;
    applicantFullName: string;
    submittedAt: string;
    reviewedAt: string | null;
    reviewNote: string | null;
    message: string;
  }>('staff-application-status', input);
}

export function canSubmitNewApplication(latest: StaffApplication | null): { allowed: boolean; reason?: string } {
  if (!latest) return { allowed: true };
  if (latest.status === 'pending' || latest.status === 'approved_pending_account_creation') {
    return { allowed: false, reason: 'You already have an application under review.' };
  }
  if (latest.status === 'approved') {
    return { allowed: false, reason: 'This application has already been approved.' };
  }
  // rejected or account_creation_failed: allow resubmission (policy can be tightened later)
  return { allowed: true };
}

export function isSupabaseReadyForApplications() {
  return supabaseConfigured && Boolean(supabase);
}
