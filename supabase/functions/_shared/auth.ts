import { createClient } from 'npm:@supabase/supabase-js@2';

export function getAdminClient() {
  const url = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceKey) throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  return createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function getUserClient(req: Request) {
  const url = Deno.env.get('SUPABASE_URL');
  const anon = Deno.env.get('SUPABASE_ANON_KEY') || Deno.env.get('SUPABASE_PUBLISHABLE_KEY');
  if (!url || !anon) throw new Error('Missing SUPABASE_URL or anon key');
  const authHeader = req.headers.get('Authorization') ?? '';
  return createClient(url, anon, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function requireAdmin(req: Request) {
  const userClient = getUserClient(req);
  const { data: { user }, error } = await userClient.auth.getUser();
  if (error || !user) return { error: 'Unauthorized', status: 401 as const };
  const admin = getAdminClient();
  const { data: profile, error: profileError } = await admin
    .from('profiles')
    .select('id, role, account_status')
    .eq('id', user.id)
    .maybeSingle();
  if (profileError || !profile || profile.role !== 'admin' || profile.account_status !== 'active') {
    return { error: 'Forbidden', status: 403 as const };
  }
  return { user, profile, admin };
}
