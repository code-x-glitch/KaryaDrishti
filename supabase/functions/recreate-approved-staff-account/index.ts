
import { corsHeaders, json } from '../_shared/cors.ts';
import { requireAdmin } from '../_shared/auth.ts';

const APPLICATION_ID = '79eda71d-fc6f-4065-b0bf-3d9c6ef59d5d';
const EXPECTED_EMAIL = 'aayyuusshh82@gmail.com';
const OLD_USER_ID = '63cb2564-7a4a-4d1c-a229-a2099d9349f8';

const randomPassword = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('') + 'aA1!';
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  try {
    const auth = await requireAdmin(req);
    if ('error' in auth) return json({ error: auth.error }, auth.status);

    const body = await req.json().catch(() => ({}));
    if (body.confirm !== 'RECREATE_RABINDRA_ACCOUNT') {
      return json({ error: 'Explicit recreation confirmation required.' }, 400);
    }

    const admin = auth.admin;

    const { data: app, error: appError } = await admin
      .from('staff_applications')
      .select('*')
      .eq('id', APPLICATION_ID)
      .maybeSingle();

    if (appError || !app) {
      return json({ error: 'Approved staff application not found.' }, 404);
    }

    if (
      app.application_source !== 'direct_registration' ||
      app.status !== 'approved' ||
      app.applicant_email?.toLowerCase() !== EXPECTED_EMAIL
    ) {
      return json({ error: 'Application verification failed. No changes made.' }, 409);
    }

    let existingId: string | null = app.provisioned_auth_user_id ?? null;

    if (existingId) {
      const { data: existing, error: readError } =
        await admin.auth.admin.getUserById(existingId);

      if (readError || !existing.user) {
        return json({ error: 'Could not verify the existing Auth account.' }, 409);
      }

      if (existing.user.email?.toLowerCase() !== EXPECTED_EMAIL) {
        return json({ error: 'Existing account email mismatch.' }, 409);
      }

      const metadata = existing.user.app_metadata ?? {};
      const isReplacement =
        metadata.provisioned_by === 'karyadrishti_staff_recreation' &&
        metadata.staff_application_id === APPLICATION_ID;

      if (!isReplacement) {
        if (existingId !== OLD_USER_ID) {
          return json({ error: 'Unexpected existing account. Manual review required.' }, 409);
        }

        const checks = [
          ['assignment_offers', 'staff_id'],
          ['report_comments', 'author_id'],
          ['report_media', 'uploaded_by'],
          ['reports', 'citizen_id'],
          ['task_assignments', 'staff_id'],
          ['verification_reviews', 'reviewed_by'],
          ['verification_submissions', 'submitted_by'],
        ] as const;

        for (const [table, column] of checks) {
          const { count, error } = await admin
            .from(table)
            .select('*', { count: 'exact', head: true })
            .eq(column, existingId);

          if (error || (count ?? 0) > 0) {
            return json({
              error: `Deletion blocked by dependency check: ${table}. No account deleted.`,
            }, 409);
          }
        }

        const { error: profileDeleteError } = await admin
          .from('profiles')
          .delete()
          .eq('id', existingId);

        if (profileDeleteError) {
          return json({
            error: `Could not safely remove old profile: ${profileDeleteError.message}`,
          }, 409);
        }

        const { error: authDeleteError } =
          await admin.auth.admin.deleteUser(existingId);

        if (authDeleteError) {
          return json({
            error: `Old Auth account could not be deleted: ${authDeleteError.message}. Application preserved.`,
          }, 409);
        }

        existingId = null;
      }
    }

    const password = randomPassword();
    let newUserId = existingId;

    if (!newUserId) {
      const { data: created, error: createError } =
        await admin.auth.admin.createUser({
          email: EXPECTED_EMAIL,
          password,
          email_confirm: true,
          user_metadata: {
            full_name: app.applicant_full_name,
            phone: app.applicant_phone,
          },
          app_metadata: {
            role: 'staff',
            provisioned_by: 'karyadrishti_staff_recreation',
            staff_application_id: APPLICATION_ID,
          },
        });

      if (createError || !created.user) {
        return json({
          error: `New Auth account creation failed: ${createError?.message ?? 'Unknown error'}`,
        }, 500);
      }

      newUserId = created.user.id;

      const { data: saved, error: saveError } = await admin
        .from('staff_applications')
        .update({ provisioned_auth_user_id: newUserId })
        .eq('id', APPLICATION_ID)
        .eq('status', 'approved')
        .is('provisioned_auth_user_id', null)
        .select('id')
        .maybeSingle();

      if (saveError || !saved) {
        await admin.from('profiles').delete().eq('id', newUserId);
        await admin.auth.admin.deleteUser(newUserId);

        return json({
          error: 'Could not safely reconnect the new account. Cleanup attempted.',
        }, 500);
      }
    } else {
      const { error } = await admin.auth.admin.updateUserById(newUserId, {
        password,
      });

      if (error) {
        return json({ error: `Password setup failed: ${error.message}` }, 500);
      }
    }

    const { error: profileError } = await admin
      .from('profiles')
      .update({
        full_name: app.applicant_full_name,
        phone: app.applicant_phone,
        role: 'staff',
        account_status: 'active',
        staff_skills: app.skills ?? [],
      })
      .eq('id', newUserId);

    if (profileError) {
      return json({
        error: `Auth account exists, but Staff profile setup failed: ${profileError.message}`,
        authUserId: newUserId,
      }, 500);
    }

    return json({
      ok: true,
      message: 'Rabindra staff account recreated successfully.',
      email: EXPECTED_EMAIL,
      authUserId: newUserId,
      temporaryPassword: password,
      applicationPreserved: true,
    });
  } catch (error) {
    return json({
      error: error instanceof Error ? error.message : 'Unexpected error',
    }, 500);
  }
});

