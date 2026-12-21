import { corsHeaders, json } from '../_shared/cors.ts';
import { getAdminClient } from '../_shared/auth.ts';

async function sha256(input: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}
function constantTimeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    let body: Record<string, unknown>;
    try { body = await req.json(); }
    catch { return json({ error: 'Request body must be valid JSON.' }, 400); }

    const applicationId = String(body.applicationId ?? '').trim();
    const email = String(body.email ?? '').trim().toLowerCase();
    const token = String(body.statusToken ?? '').trim();
    if (!applicationId || !email || !token || token.length > 200) return json({ error: 'Application not found.' }, 404);

    const admin = getAdminClient();
    const { data: app, error } = await admin
      .from('staff_applications')
      .select('id, application_source, applicant_full_name, applicant_email, status, review_note, created_at, reviewed_at, status_token_hash, status_token_expires_at')
      .eq('id', applicationId)
      .eq('application_source', 'direct_registration')
      .maybeSingle();
    if (error || !app) return json({ error: 'Application not found.' }, 404);
    if ((app.applicant_email || '').toLowerCase() !== email || !app.status_token_hash) return json({ error: 'Application not found.' }, 404);
    if (!constantTimeEqual(app.status_token_hash, await sha256(token))) return json({ error: 'Application not found.' }, 404);
    if (!app.status_token_expires_at || new Date(app.status_token_expires_at).getTime() <= Date.now()) {
      return json({ error: 'Status token has expired. Please contact the administrator.' }, 403);
    }

    const messages: Record<string, string> = {
      pending: 'Your application is waiting for administrator review.',
      approved_pending_account_creation: 'Your application was approved and your account is being created.',
      approved: 'Your application was approved. Check your email for the invitation to set your password.',
      account_creation_failed: 'Your application was approved, but account setup needs administrator attention.',
      rejected: 'Your application was reviewed and rejected. See the review note for details.',
    };
    return json({
      ok: true,
      status: app.status,
      applicationSource: app.application_source,
      applicantFullName: app.applicant_full_name,
      submittedAt: app.created_at,
      reviewedAt: app.reviewed_at,
      reviewNote: app.review_note,
      message: messages[app.status] || 'Your application status is available.',
    });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : 'Unexpected server error' }, 500);
  }
});
