import { requireSupabase } from '@/lib/supabase';

const db = () => requireSupabase();

export type CitizenReport = {
  id: string; report_number: number; title: string; description: string;
  location_label: string; latitude: number | null; longitude: number | null;
  status: string; created_at: string; updated_at: string; resolved_at: string | null;
  category_id: string | null; category?: { name: string } | null;
};
export type CitizenNotification = {
  id: string; title: string; body: string; notification_type: string;
  action_url: string | null; is_read: boolean; created_at: string;
};

export async function getCitizenId() {
  const { data, error } = await db().auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('Your session has expired. Please sign in again.');
  return data.user.id;
}

export async function loadCitizenDashboard() {
  const citizenId = await getCitizenId();
  const [reports, notifications] = await Promise.all([
    db().from('reports').select('id,status,report_number,title,created_at,location_label')
      .eq('citizen_id', citizenId).order('created_at', { ascending: false }),
    db().from('notifications').select('id,is_read').order('created_at', { ascending: false }),
  ]);
  if (reports.error) throw reports.error;
  if (notifications.error) throw notifications.error;
  const rows = reports.data ?? [];
  return {
    total: rows.length,
    inProgress: rows.filter((r) => ['under_review','approved','assigned','in_progress','awaiting_verification'].includes(r.status)).length,
    resolved: rows.filter((r) => ['resolved','closed'].includes(r.status)).length,
    unread: (notifications.data ?? []).filter((n) => !n.is_read).length,
    recent: rows.slice(0, 5),
  };
}

export async function loadCitizenReports(): Promise<CitizenReport[]> {
  // Require a real Supabase Auth identity before reading private citizen reports.
  const citizenId = await getCitizenId();
  const { data, error } = await db().from('reports')
    .select('id,report_number,title,description,location_label,latitude,longitude,status,created_at,updated_at,resolved_at,category_id,infrastructure_categories(name)')
    .eq('citizen_id', citizenId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row: any) => ({ ...row, category: row.infrastructure_categories ?? null }));
}

export async function loadInfrastructureCategories() {
  const { data, error } = await db().from('infrastructure_categories')
    .select('id,name').eq('is_active', true).order('display_order');
  if (error) throw error;
  return data ?? [];
}

export async function submitCitizenReport(input: {
  categoryId: string; title: string; description: string; location: string;
  latitude: number | null; longitude: number | null;
}) {
  const citizenId = await getCitizenId();
  const { data, error } = await db().from('reports').insert({
    citizen_id: citizenId,
    category_id: input.categoryId,
    title: input.title.trim(),
    description: input.description.trim(),
    location_label: input.location.trim(),
    address: input.location.trim(),
    latitude: input.latitude,
    longitude: input.longitude,
    status: 'submitted',
    visibility: 'private',
  }).select('id,report_number,title,status,created_at').single();
  if (error) throw error;
  return data;
}

export async function loadCitizenNotifications(): Promise<CitizenNotification[]> {
  const { data, error } = await db().from('notifications')
    .select('id,title,body,notification_type,action_url,is_read,created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as CitizenNotification[];
}
export async function markCitizenNotificationRead(id: string) {
  const { error } = await db().rpc('mark_notification_read', { p_notification_id: id });
  if (error) throw error;
}
export async function markAllCitizenNotificationsRead() {
  const { error } = await db().rpc('mark_all_notifications_read');
  if (error) throw error;
}

export async function loadCitizenHistory() {
  const [statusHistory, archived] = await Promise.all([
    db().from('report_status_history').select('id,report_id,old_status,new_status,note,created_at,reports(report_number,title)').order('created_at', { ascending: false }),
    db().from('report_history').select('id,report_id,report_number,title,category_name,final_status,archived_at').order('archived_at', { ascending: false }),
  ]);
  if (statusHistory.error) throw statusHistory.error;
  if (archived.error) throw archived.error;
  return { statusHistory: statusHistory.data ?? [], archived: archived.data ?? [] };
}

export async function loadCitizenFeedback() {
  const { data, error } = await db().from('feedback')
    .select('id,rating,subject,message,created_at,feedback_responses(id,response,created_at)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}
export async function submitCitizenFeedback(input: { rating: number; subject: string; message: string }) {
  const userId = await getCitizenId();
  const { data, error } = await db().from('feedback')
    .insert({ user_id: userId, rating: input.rating, subject: input.subject.trim(), message: input.message.trim() })
    .select('id,rating,subject,message,created_at').single();
  if (error) throw error;
  return data;
}

export async function updateCitizenProfile(input: { full_name: string; phone: string }) {
  const id = await getCitizenId();
  const { data, error } = await db().from('profiles').update({ full_name: input.full_name.trim(), phone: input.phone.trim() || null })
    .eq('id', id).select('id,full_name,phone,role,account_status,preferred_language').single();
  if (error) throw error;
  return data;
}

export type CitizenReportDetails = {
  comments: Array<{ id: string; body: string; created_at: string; author_id: string }>;
  statusHistory: Array<{ id: string; old_status: string | null; new_status: string; note: string | null; created_at: string }>;
  media: Array<{ id: string; caption: string | null; url: string | null; created_at: string }>;
};

export async function loadCitizenReportDetails(reportId: string): Promise<CitizenReportDetails> {
  const client = db();
  const [comments, history, media] = await Promise.all([
    client.from('report_comments').select('id,body,created_at,author_id').eq('report_id', reportId).eq('is_internal', false).order('created_at', { ascending: true }),
    client.from('report_status_history').select('id,old_status,new_status,note,created_at').eq('report_id', reportId).order('created_at', { ascending: true }),
    client.from('report_media').select('id,storage_path,caption,created_at').eq('report_id', reportId).order('created_at', { ascending: true }),
  ]);
  for (const result of [comments, history, media]) if (result.error) throw result.error;
  const files = await Promise.all((media.data ?? []).map(async (file) => {
    const { data, error } = await client.storage.from('report-media').createSignedUrl(file.storage_path, 60 * 30);
    if (error) return { id: file.id, caption: file.caption, url: null, created_at: file.created_at };
    return { id: file.id, caption: file.caption, url: data.signedUrl, created_at: file.created_at };
  }));
  return { comments: comments.data ?? [], statusHistory: history.data ?? [], media: files };
}
