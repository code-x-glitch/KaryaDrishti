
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
  password?: string;
};

function clean(v: unknown, max = 500): string {
  return String(v ?? '').trim().slice(0, max);
}

function cleanEmail(v: unknown): string {
  return clean(v, 254).toLowerCase();
}

function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function normalizeSkills(v: unknown): string[] {
  const arr = Array.isArray(v) ? v : [];
  return [
    ...new Set(
      arr.map((s) => clean(s, 80)).filter(Boolean)
    ),
  ].slice(0, 20);
}

async function sha256(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest('SHA-256', bytes);

  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function makeToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);

  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function logDatabaseError(
  operation: string,
  error: {
    code?: string;
    message?: string;
    details?: string;
    hint?: string;
  }
) {
  console.error(`[submit-staff-application] ${operation} failed`, {
    code: error.code,
    message: error.message,
    details: error.details,
    hint: error.hint,
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405);
  }

  try {
    let body: Payload;

    try {
      body = (await req.json()) as Payload;
    } catch {
      return json({ error: 'Request body must be valid JSON.' }, 400);
    }

    if (!body || typeof body !== 'object') {
      return json({ error: 'Invalid request body.' }, 400);
    }

    const source = body.applicationSource;

    if (
      source !== 'direct_registration' &&
      source !== 'citizen_conversion'
    ) {
      return json({ error: 'Invalid application source.' }, 400);
    }

    const fullName = clean(body.fullName, 120);
    const phone = clean(body.phone, 30);
    const address = clean(body.address, 300);
    const skills = normalizeSkills(body.skills);

    const experienceYears = Number.isFinite(
      Number(body.experienceYears)
    )
      ? Math.max(
          0,
          Math.min(60, Math.trunc(Number(body.experienceYears)))
        )
      : NaN;

    const qualifications = clean(body.qualifications, 1000) || null;
    const message = clean(body.message, 1500) || null;
    const preferredCategories = normalizeSkills(
      body.preferredCategories
    );

    if (fullName.length < 2) {
      return json({ error: 'Full name is required.' }, 400);
    }

    if (phone.length < 8) {
      return json({ error: 'Phone number is required.' }, 400);
    }

    if (address.length < 8) {
      return json({ error: 'Address is required.' }, 400);
    }

    if (skills.length === 0) {
      return json({ error: 'Select at least one skill.' }, 400);
    }

    if (!Number.isFinite(experienceYears)) {
      return json({ error: 'Experience years is invalid.' }, 400);
    }

    const admin = getAdminClient();

    // ==========================================
    // CITIZEN TO MAINTENANCE STAFF CONVERSION
    // ==========================================

    if (source === 'citizen_conversion') {
      const userClient = getUserClient(req);

      const {
        data: { user },
        error: userError,
      } = await userClient.auth.getUser();

      if (userError || !user) {
        return json({ error: 'Authentication required.' }, 401);
      }

      const { data: profile, error: profileError } = await admin
        .from('profiles')
        .select('id, role, account_status, full_name, phone')
        .eq('id', user.id)
        .maybeSingle();

      if (profileError) {
        logDatabaseError('Citizen profile lookup', profileError);
        return json({ error: 'Could not verify your profile.' }, 500);
      }

      if (!profile) {
        return json({ error: 'Profile not found.' }, 404);
      }

      if (
        profile.role !== 'citizen' ||
        profile.account_status !== 'active'
      ) {
        return json({
          error: 'Only an active citizen account can submit a conversion application.',
        }, 403);
      }

      const {
        data: existingApplications,
        error: existingError,
      } = await admin
        .from('staff_applications')
        .select('id, status')
        .eq('application_source', 'citizen_conversion')
        .eq('user_id', user.id)
        .in('status', [
          'pending',
          'approved_pending_account_creation',
        ])
        .limit(1);

      if (existingError) {
        logDatabaseError(
          'Citizen application duplicate lookup',
          existingError
        );

        return json({
          error: 'Could not verify existing applications.',
          diagnosticId: existingError.code ?? 'UNKNOWN',
        }, 500);
      }

      if (existingApplications?.length) {
        return json({
          error: 'You already have a staff application under review.',
        }, 409);
      }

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
        logDatabaseError(
          'Citizen application insertion',
          insertError
        );

        if (insertError.code === '23505') {
          return json({
            error: 'You already have a staff application under review.',
          }, 409);
        }

        return json({
          error: 'Could not submit your application.',
          diagnosticId: insertError.code ?? 'UNKNOWN',
        }, 500);
      }

      return json({
        ok: true,
        applicationId: inserted.id,
        status: inserted.status,
        message: 'Application submitted for administrator review.',
      });
    }

    // ==========================================
    // DIRECT MAINTENANCE STAFF REGISTRATION
    // ==========================================

    const email = cleanEmail(body.email);

    if (!isEmail(email)) {
      return json({ error: 'A valid email address is required.' }, 400);
    }
    const password = String(body.password ?? '');
    if (password.length < 8 || password.length > 72) {
      return json({ error: 'Password must be between 8 and 72 characters.' }, 400);
    }

    // Check for existing pending applications.
    // limit(1) avoids errors caused by multiple matching rows.

    const {
      data: existingDirectApplications,
      error: existingDirectError,
    } = await admin
      .from('staff_applications')
      .select('id, status')
      .eq('application_source', 'direct_registration')
      .eq('applicant_email', email)
      .in('status', [
        'pending',
        'approved_pending_account_creation',
        'account_creation_failed',
      ])
      .limit(1);

    if (existingDirectError) {
      logDatabaseError(
        'Direct application duplicate lookup',
        existingDirectError
      );

      return json({
        error: 'Could not verify existing applications.',
        diagnosticId: existingDirectError.code ?? 'UNKNOWN',
      }, 500);
    }

    if (existingDirectApplications?.length) {
      return json({
        error: 'An application for this email is already under review. Use the status check page if you need an update.',
      }, 409);
    }

    // Create a secure application status token.
    const statusToken = makeToken();
    const statusTokenHash = await sha256(statusToken);

    const tokenExpires = new Date(
      Date.now() + 1000 * 60 * 60 * 24 * 30
    ).toISOString();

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
      logDatabaseError(
        'Direct application insertion',
        insertError
      );

      if (insertError.code === '23505') {
        return json({
          error: 'An application for this email is already under review. Use the status check page if you need an update.',
        }, 409);
      }

      return json({
        error: 'Could not save your application.',
        diagnosticId: insertError.code ?? 'UNKNOWN',
      }, 500);
    }

    // Create a disabled, unconfirmed Auth identity now so the applicant's chosen
    // password is handled only by Supabase Auth. The database trigger deliberately
    // skips profile creation while this identity is pending staff approval.
    const { data: createdAuth, error: createAuthError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: false,
      user_metadata: { full_name: fullName, phone },
      app_metadata: { pending_staff_application: true, staff_application_id: inserted.id },
    });
    if (createAuthError || !createdAuth.user) {
      await admin.from('staff_applications').delete().eq('id', inserted.id).eq('status', 'pending');
      const message = createAuthError?.message || 'Supabase Auth did not create the pending identity.';
      return json({ error: /already|exists|registered/i.test(message) ? 'This email already has an account. Sign in as a Citizen and apply from Settings instead.' : message }, 400);
    }

    const { error: linkError } = await admin.from('staff_applications')
      .update({ provisioned_auth_user_id: createdAuth.user.id })
      .eq('id', inserted.id)
      .eq('status', 'pending');
    if (linkError) {
      await admin.auth.admin.deleteUser(createdAuth.user.id);
      await admin.from('staff_applications').delete().eq('id', inserted.id).eq('status', 'pending');
      return json({ error: 'Could not securely link the pending login to the application. Please try again.' }, 500);
    }

    return json({
      ok: true,
      applicationId: inserted.id,
      status: inserted.status,
      statusToken,
      message: 'Application submitted. Your password is securely held by Supabase Auth; sign-in becomes available only after administrator approval.',
    });
  } catch (error) {
    console.error(
      '[submit-staff-application] Unexpected error:',
      error
    );

    return json({
      error: 'An unexpected error occurred while processing your application.',
    }, 500);
  }
});
