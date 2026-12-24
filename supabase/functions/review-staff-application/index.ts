import { corsHeaders, json } from '../_shared/cors.ts';
import { requireAdmin } from '../_shared/auth.ts';

type Payload = {
  applicationId?: unknown;
  decision?: unknown;
  reviewNote?: unknown;
};

const clean = (value: unknown, max = 1000) => String(value ?? '').trim().slice(0, max);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  try {
    const auth = await requireAdmin(req);
    if ('error' in auth) return json({ error: auth.error }, auth.status);

    let body: Payload;
    try { body = await req.json() as Payload; }
    catch { return json({ error: 'Request body must be valid JSON.' }, 400); }

    const applicationId = clean(body.applicationId, 100);
    const decision = body.decision;
    const reviewNote = clean(body.reviewNote, 1000) || null;
    if (!applicationId) return json({ error: 'Application ID is required.' }, 400);
    if (decision !== 'approve' && decision !== 'reject') return json({ error: 'Invalid decision.' }, 400);
    if (decision === 'reject' && !reviewNote) return json({ error: 'A rejection reason is required.' }, 400);

    const admin = auth.admin;
    const { data: app, error: readError } = await admin
      .from('staff_applications')
      .select('id, application_source, applicant_email, applicant_full_name, applicant_phone, skills, status, provisioned_auth_user_id')
      .eq('id', applicationId)
      .maybeSingle();
    if (readError) return json({ error: 'Could not load the application.' }, 500);
    if (!app) return json({ error: 'Application not found.' }, 404);

    if (decision === 'reject') {
      if (!['pending', 'account_creation_failed'].includes(app.status)) {
        return json({ error: 'Only pending or failed applications can be rejected.' }, 409);
      }
      const { data: updated, error } = await admin
        .from('staff_applications')
        .update({ status: 'rejected', review_note: reviewNote, reviewed_by: auth.user.id, reviewed_at: new Date().toISOString() })
        .eq('id', app.id)
        .eq('status', app.status)
        .select('id')
        .maybeSingle();
      if (error) return json({ error: error.message }, 400);
      if (!updated) return json({ error: 'The application changed while you were reviewing it. Refresh and try again.' }, 409);
      if (app.application_source === 'direct_registration' && app.provisioned_auth_user_id) {
        const { data: pendingUser } = await admin.auth.admin.getUserById(app.provisioned_auth_user_id);
        const metadata = pendingUser.user?.app_metadata || {};
        if (metadata.pending_staff_application === true && metadata.staff_application_id === app.id) {
          const { error: deleteError } = await admin.auth.admin.deleteUser(app.provisioned_auth_user_id);
          if (deleteError) console.error('[review-staff-application] Could not remove rejected pending Auth identity:', deleteError.message);
        }
      }
      return json({ ok: true, status: 'rejected', message: 'Application rejected.', applicantEmail: app.applicant_email, applicationSource: app.application_source });
    }

    if (app.application_source === 'citizen_conversion') {
      if (app.status !== 'pending') return json({ error: 'This citizen application is no longer pending.' }, 409);

      // Perform the profile-role change and application approval in one database
      // transaction. The RPC verifies the active administrator and active Citizen,
      // preserves the existing auth user ID, updates staff_skills, and records the
      // status transition in staff_application_events.
      const { data: result, error } = await admin.rpc('approve_citizen_staff_application', {
        p_application_id: app.id,
        p_admin_id: auth.user.id,
        p_review_note: reviewNote,
      });
      if (error) return json({ error: error.message }, 400);
      if (!result || result.ok !== true) {
        const status = result?.conflict ? 409 : 400;
        return json({ error: result?.message || 'Could not approve this application.' }, status);
      }
      return json({ ok: true, status: 'approved', message: 'Citizen account converted to maintenance staff. The same account and user ID were preserved.', applicantEmail: app.applicant_email, applicationSource: app.application_source });
    }

    if (app.application_source !== 'direct_registration') return json({ error: 'Unsupported application source.' }, 400);
    if (!['pending', 'account_creation_failed', 'approved_pending_account_creation'].includes(app.status)) {
      return json({ error: 'This application cannot be approved in its current state.' }, 409);
    }

    // Move to provisioning using service-role credentials. The DB trigger allows only
    // the narrowly-defined provisioning transitions for this trusted server role.
    if (app.status !== 'approved_pending_account_creation') {
      const { data: marked, error: markError } = await admin
        .from('staff_applications')
        .update({
          status: 'approved_pending_account_creation',
          review_note: reviewNote,
          reviewed_by: auth.user.id,
          reviewed_at: new Date().toISOString(),
          provisioning_error: null,
        })
        .eq('id', app.id)
        .eq('status', app.status)
        .select('id')
        .maybeSingle();
      if (markError) return json({ error: markError.message }, 400);
      if (!marked) return json({ error: 'The application changed while you were reviewing it. Refresh and retry.' }, 409);
    }

    const email = clean(app.applicant_email, 254).toLowerCase();
    if (!email) return await failProvisioning(admin, app.id, 'Missing applicant email.');

    try {
      let authUserId: string | null = app.provisioned_auth_user_id ?? null;
      const siteUrl = Deno.env.get('APP_SITE_URL') || Deno.env.get('SITE_URL');
      const redirectTo = siteUrl ? `${siteUrl.replace(/\/$/, '')}/forgot-password` : undefined;

      if (!authUserId) {
        // Legacy applications created before password-at-application support use an invite.
        const siteUrl = Deno.env.get('APP_SITE_URL') || Deno.env.get('SITE_URL');
        const redirectTo = siteUrl ? `${siteUrl.replace(/\/$/, '')}/forgot-password` : undefined;
        const invited = await admin.auth.admin.inviteUserByEmail(email, {
          redirectTo,
          data: { full_name: app.applicant_full_name, phone: app.applicant_phone || undefined },
        });
        if (invited.error || !invited.data.user) {
          const msg = invited.error?.message || 'Supabase did not return the invited user.';
          if (/already|exists|registered/i.test(msg)) throw new Error('This email already has a Supabase account. Existing accounts must apply from their signed-in Citizen account.');
          throw new Error(msg);
        }
        authUserId = invited.data.user.id;
        const { data: saved, error: saveError } = await admin
          .from('staff_applications').update({ provisioned_auth_user_id: authUserId })
          .eq('id', app.id).eq('status', 'approved_pending_account_creation')
          .is('provisioned_auth_user_id', null).select('id').maybeSingle();
        if (saveError || !saved) throw new Error(saveError?.message || 'Could not safely save the invited account ID.');
      }

      const { data: authRecord, error: authReadError } = await admin.auth.admin.getUserById(authUserId);
      if (authReadError || !authRecord.user) throw new Error(authReadError?.message || 'Could not verify the invited account.');
      if ((authRecord.user.email || '').toLowerCase() !== email) throw new Error('The saved Auth account email does not match this application. Manual review is required.');

      const metadata = authRecord.user.app_metadata || {};
      const belongsToThisApplication = (metadata.provisioned_by === 'karyadrishti_staff_approval'
        && metadata.staff_application_id === app.id)
        || (metadata.pending_staff_application === true && metadata.staff_application_id === app.id);
      if (metadata.provisioned_by !== 'karyadrishti_staff_approval' || metadata.staff_application_id !== app.id) {
        const { data: updatedAuth, error: metadataError } = await admin.auth.admin.updateUserById(authUserId, {
          email_confirm: true,
          app_metadata: {
            ...metadata,
            role: 'staff',
            pending_staff_application: false,
            provisioned_by: 'karyadrishti_staff_approval',
            staff_application_id: app.id,
          },
        });
        if (metadataError || !updatedAuth.user) throw new Error(metadataError?.message || 'Could not mark the invited account as application-provisioned.');
      }

      const { data: profile, error: profileReadError } = await admin
        .from('profiles')
        .select('id, role, account_status')
        .eq('id', authUserId)
        .maybeSingle();
      if (profileReadError) throw new Error(profileReadError.message);

      if (profile) {
        if (profile.account_status !== 'active') throw new Error('The invited account profile is not active. It was not reactivated automatically.');
        if (profile.role === 'admin') throw new Error('The invited account unexpectedly has the Admin role. Manual review is required.');
        if (profile.role === 'staff') {
          // Idempotent retry: only accept staff if this app already provisioned its Auth identity.
          if (!belongsToThisApplication && metadata.staff_application_id !== app.id) {
            throw new Error('This account is already Staff but is not marked as belonging to this application.');
          }
        } else if (profile.role === 'citizen') {
          const { data: changed, error: promoteError } = await admin
            .from('profiles')
            .update({ role: 'staff', full_name: app.applicant_full_name, phone: app.applicant_phone || null, staff_skills: app.skills || [], updated_at: new Date().toISOString() })
            .eq('id', authUserId)
            .eq('role', 'citizen')
            .eq('account_status', 'active')
            .select('id')
            .maybeSingle();
          if (promoteError || !changed) throw new Error(promoteError?.message || 'Could not safely activate the invited Staff profile.');
        } else {
          throw new Error('The invited account has an unsupported profile role.');
        }
      } else {
        const { error: insertProfileError } = await admin.from('profiles').insert({
          id: authUserId,
          full_name: app.applicant_full_name,
          phone: app.applicant_phone || null,
          role: 'staff',
          account_status: 'active',
          staff_skills: app.skills || [],
        });
        if (insertProfileError) throw new Error(insertProfileError.message);
      }

      const { data: finalized, error: finalError } = await admin
        .from('staff_applications')
        .update({ status: 'approved', provisioning_error: null })
        .eq('id', app.id)
        .eq('status', 'approved_pending_account_creation')
        .select('id')
        .maybeSingle();
      if (finalError || !finalized) throw new Error(finalError?.message || 'Account was provisioned, but the application could not be finalized. Retry the approval to finish safely.');

      // Keep the status token until its expiry so the applicant can see the final result.
      return json({ ok: true, status: 'approved', message: 'Staff account activated. The applicant can now sign in using the password chosen during registration.', applicantEmail: email, applicationSource: app.application_source });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown provisioning error';
      await failProvisioning(admin, app.id, message);
      return json({ error: `Account provisioning needs attention: ${message}` }, 500);
    }
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : 'Unexpected server error' }, 500);
  }
});

async function failProvisioning(admin: any, applicationId: string, message: string) {
  const { error } = await admin
    .from('staff_applications')
    .update({ status: 'account_creation_failed', provisioning_error: message.slice(0, 1000) })
    .eq('id', applicationId)
    .eq('status', 'approved_pending_account_creation');
  if (error) return json({ error: `${message} Additionally, the failure state could not be saved: ${error.message}` }, 500);
  return json({ error: message }, 500);
}
