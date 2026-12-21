import { corsHeaders, json } from '../_shared/cors.ts';
import { getAdminClient, getUserClient } from '../_shared/auth.ts';

type Payload = {
  applicationSource: 'direct_registration' | 'citizen_conversion';
  fullName: string;
  email?: string;
  phone: string;
  address: string;
  skills: string[];
  experienceYears: number;
  qualifications?: string;
  preferredCategories?: string[];
  message?: string;
};

function clean(v: unknown, max = 500) {
  return String(v ?? '').trim().slice(0, max);
}
function cleanEmail(v: unknown) {
  return clean(v, 254).toLowerCase();
}
function isEmail(v: string) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
function normalizeSkills(v: unknown) {
  const arr = Array.isArray(v) ? v : [];
  return [...new Set(arr.map((s) => clean(s, 80)).filter(Boolean))].slice(0, 20);
}
async function sha256(input: string) {
  const bytes = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
function makeToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  try {
    let body: Payload;
    try { body = (await req.json()) as Payload; }
    catch { return json({ error: 'Request body must be valid JSON.' }, 400); }
    const admin = getAdminClient();
    const source = body.applicationSource;

    if (source !== 'direct_registration' && source !== 'citizen_conversion') {
      return json({ error: 'Invalid application source.' }, 400);
    }

    const fullName = clean(body.fullName, 120);
    const phone = clean(body.phone, 30);
    const address = clean(body.address, 300);
    const skills = normalizeSkills(body.skills);
    const experienceYears = Number.isFinite(Number(body.experienceYears)) ? Math.max(0, Math.min(60, Math.trunc(Number(body.experienceYears)))) : NaN;
    const qualifications = clean(body.qualifications, 1000) || null;
    const message = clean(body.message, 1500) || null;
    const preferredCategories = normalizeSkills(body.preferredCategories);

    if (fullName.length < 2) return json({ error: 'Full name is required.' }, 400);
    if (phone.length < 8) return json({ error: 'Phone number is required.' }, 400);
    if (address.length < 8) return json({ error: 'Address is required.' }, 400);
    if (skills.length === 0) return json({ error: 'Select at least one skill.' }, 400);
    if (!Number.isFinite(experienceYears)) return json({ error: 'Experience years is invalid.' }, 400);

    if (source === 'citizen_conversion') {
      const userClient = getUserClient(req);
      const { data: { user }, error: userError } = await userClient.auth.getUser();
      if (userError || !user) return json({ error: 'Authentication required.' }, 401);

      const { data: profile, error: profileError } = await admin
        .from('profiles')
        .select('id, role, account_status, full_name, phone')
        .eq('id', user.id)
        .maybeSingle();
      if (profileError || !profile) return json({ error: 'Profile not found.' }, 404);
      if (profile.role !== 'citizen' || profile.account_status !== 'active') {
        return json({ error: 'Only an active citizen account can submit a conversion application.' }, 403);
      }

      const { data: existing, error: existingError } = await admin
        .from('staff_applications')
        .select('id, status')
        .eq('application_source', 'citizen_conversion')
        .eq('user_id', user.id)
        .in('status', ['pending', 'approved_pending_account_creation'])
        .maybeSingle();
      if (existingError) return json({ error: 'Could not verify existing applications.' }, 500);
      if (existing) return json({ error: 'You already have a staff application under review.' }, 409);

      const email = cleanEmail(user.email);
      const { data: inserted, error: insertError } = await admin
        .from('staff_applications')
        .insert({
          application_source: 'citizen_conversion',
          user_id: user.id,
          submitted_from_profile_id: user.id,
          applicant_full_name: fullName,
          applicant_email: email || null,
          applicant_phone: phone,
          applicant_address: address,
          skills,
          experience_years: experienceYears,
          qualifications,
          preferred_categories: preferredCategories,
          message,
          status: 'pending',
        })
        .select('id, status')
        .single();

      if (insertError) {
        if (String(insertError.message).toLowerCase().includes('duplicate') || String(insertError.code) === '23505') {
          return json({ error: 'You already have a staff application under review.' }, 409);
        }
        return json({ error: insertError.message }, 400);
      }

      return json({ ok: true, applicationId: inserted.id, status: inserted.status, message: 'Application submitted for administrator review.' });
    }

    // direct_registration
    const email = cleanEmail(body.email);
    if (!isEmail(email)) return json({ error: 'A valid email address is required.' }, 400);

    // Prevent duplicate pending direct application by email.
    const { data: existingDirect, error: existingDirectError } = await admin
      .from('staff_applications')
      .select('id')
      .eq('application_source', 'direct_registration')
      .eq('applicant_email', email)
      .in('status', ['pending', 'approved_pending_account_creation', 'account_creation_failed'])
      .maybeSingle();
    if (existingDirectError) return json({ error: 'Could not verify existing applications.' }, 500);
    if (existingDirect) {
      return json({ error: 'An application for this email is already under review. Use the status check page if you need an update.' }, 409);
    }

    // Do not probe auth users by email (account-enumeration risk).
    // Duplicate pending direct applications are blocked by table constraints.

    const statusToken = makeToken();
    const statusTokenHash = await sha256(statusToken);
    const tokenExpires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString(); // 30 days

    const { data: inserted, error: insertError } = await admin
      .from('staff_applications')
      .insert({
        application_source: 'direct_registration',
        user_id: null,
        submitted_from_profile_id: null,
        applicant_full_name: fullName,
        applicant_email: email,
        applicant_phone: phone,
        applicant_address: address,
        skills,
        experience_years: experienceYears,
        qualifications,
        preferred_categories: preferredCategories,
        message,
        status: 'pending',
        status_token_hash: statusTokenHash,
        status_token_expires_at: tokenExpires,
      })
      .select('id, status')
      .single();

    if (insertError) {
      if (String(insertError.code) === '23505') {
        return json({ error: 'An application for this email is already under review. Use the status check page if you need an update.' }, 409);
      }
      return json({ error: insertError.message }, 400);
    }

    return json({
      ok: true,
      applicationId: inserted.id,
      status: inserted.status,
      statusToken,
      message: 'Application submitted for administrator review. Save your status token.',
    });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : 'Unexpected error' }, 500);
  }
});
