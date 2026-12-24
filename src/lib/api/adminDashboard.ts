import { requireSupabase } from '@/lib/supabase';

/** Shared, browser-safe Admin data access. Authorization is enforced by PostgreSQL RLS. */
const db = () => requireSupabase();

export type DbRow = Record<string, unknown>;

export async function loadAdminAssets() {
  const { data, error } = await db()
    .from('assets')
    .select('*, infrastructure_categories(name)')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as DbRow[];
}

export async function saveAdminAsset(id: string | null, values: DbRow) {
  const payload = { ...values };
  if (id) {
    const { data, error } = await db().from('assets').update(payload).eq('id', id).select().single();
    if (error) throw error;
    return data as DbRow;
  }
  const { data, error } = await db().from('assets').insert(payload).select().single();
  if (error) throw error;
  return data as DbRow;
}

export async function softDeleteAdminAsset(id: string, reason = 'Removed by administrator') {
  const { error } = await db().from('assets').update({ deleted_at: new Date().toISOString() }).eq('id', id);
  if (error) throw error;
  // Preserve a separate immutable deletion record for the Admin asset audit trail.
  const { data: asset } = await db().from('assets').select('asset_code,name').eq('id', id).maybeSingle();
  if (asset) {
    const { error: historyError } = await db().from('asset_deletion_history').insert({
      asset_id: id, asset_code: asset.asset_code, asset_name: asset.name, deletion_reason: reason,
    });
    if (historyError) throw historyError;
  }
}

export async function loadAdminMaintenance() {
  const { data, error } = await db()
    .from('maintenance_tasks')
    .select('*, assets(name,asset_code), infrastructure_categories(name), task_assignments(staff_id,status,profiles:profiles!task_assignments_staff_id_fkey(full_name))')
    .is('archived_at', null)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as DbRow[];
}

export async function saveAdminMaintenance(id: string | null, values: DbRow) {
  if (id) {
    const { data, error } = await db().from('maintenance_tasks').update(values).eq('id', id).select().single();
    if (error) throw error;
    return data as DbRow;
  }
  const { data, error } = await db().from('maintenance_tasks').insert(values).select().single();
  if (error) throw error;
  return data as DbRow;
}

export async function loadAdminFeedback() {
  const { data, error } = await db()
    .from('feedback')
    .select('*, profiles:user_id(full_name), feedback_responses(id,response,responder_id,created_at)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as DbRow[];
}

export async function updateAdminFeedback(id: string, values: DbRow) {
  const { data, error } = await db().from('feedback').update({ ...values, updated_at: new Date().toISOString() }).eq('id', id).select().single();
  if (error) throw error;
  return data as DbRow;
}

export async function addAdminFeedbackResponse(feedbackId: string, response: string) {
  const { data: userResult, error: userError } = await db().auth.getUser();
  if (userError) throw userError;
  const { error } = await db().from('feedback_responses').insert({
    feedback_id: feedbackId, responder_id: userResult.user.id, response,
  });
  if (error) throw error;
}

export async function loadAdminNotifications() {
  const { data, error } = await db()
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as DbRow[];
}

export async function markAdminNotificationRead(id: string) {
  const { error } = await db().rpc('mark_notification_read', { p_notification_id: id });
  if (error) throw error;
}

export async function markAllAdminNotificationsRead() {
  const { error } = await db().rpc('mark_all_notifications_read');
  if (error) throw error;
}

export async function loadAdminHistory() {
  const [reports, tasks, assignments, activities, assets] = await Promise.all([
    db().from('report_history').select('*').order('archived_at', { ascending: false }),
    db().from('task_history').select('*').order('archived_at', { ascending: false }),
    db().from('assignment_history').select('*').order('archived_at', { ascending: false }),
    db().from('activity_logs').select('*').order('created_at', { ascending: false }),
    db().from('asset_status_history').select('*').order('created_at', { ascending: false }),
  ]);
  for (const result of [reports, tasks, assignments, activities, assets]) if (result.error) throw result.error;
  return {
    reports: reports.data ?? [], tasks: tasks.data ?? [], assignments: assignments.data ?? [],
    activities: activities.data ?? [], assets: assets.data ?? [],
  };
}

export async function loadAdminAnalytics() {
  const [reports, assets, tasks, profiles, feedback] = await Promise.all([
    db().from('reports').select('id,status,created_at,category_id'),
    db().from('assets').select('id,status,condition,created_at').is('deleted_at', null),
    db().from('maintenance_tasks').select('id,status,priority,created_at,completed_at').is('archived_at', null),
    db().from('profiles').select('id,role,account_status,created_at'),
    db().from('feedback').select('id,status,created_at,rating'),
  ]);
  for (const result of [reports, assets, tasks, profiles, feedback]) if (result.error) throw result.error;
  return { reports: reports.data ?? [], assets: assets.data ?? [], tasks: tasks.data ?? [], profiles: profiles.data ?? [], feedback: feedback.data ?? [] };
}

export async function loadAdminOverview() {
  const client = db();
  const [
    openReports,
    assets,
    activeStaff,
    overdueTasks,
    recentReports,
    pendingApplications,
  ] = await Promise.all([
    client.from('reports').select('id', { count: 'exact', head: true })
      .in('status', ['submitted', 'under_review', 'approved', 'assigned', 'in_progress', 'awaiting_verification']),
    client.from('assets').select('id', { count: 'exact', head: true }).is('deleted_at', null),
    client.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'staff').eq('account_status', 'active'),
    client.from('maintenance_tasks').select('id', { count: 'exact', head: true })
      .lt('due_at', new Date().toISOString()).not('status', 'in', '(completed,cancelled)').is('archived_at', null),
    client.from('reports').select('id,report_number,title,status,created_at,location_label')
      .order('created_at', { ascending: false }).limit(5),
    client.from('staff_applications').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
  ]);
  for (const result of [openReports, assets, activeStaff, overdueTasks, recentReports, pendingApplications]) {
    if (result.error) throw result.error;
  }
  return {
    stats: {
      openReports: openReports.count ?? 0,
      assets: assets.count ?? 0,
      activeStaff: activeStaff.count ?? 0,
      overdueTasks: overdueTasks.count ?? 0,
      pendingApplications: pendingApplications.count ?? 0,
    },
    recentReports: recentReports.data ?? [],
  };
}
