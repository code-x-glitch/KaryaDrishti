import { requireSupabase } from '@/lib/supabase';

const db = () => requireSupabase();

export type StaffTask = {
  id: string;
  task_number: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  scheduled_at: string | null;
  due_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  report_id: string | null;
  asset_id: string | null;
  category_id: string | null;
  created_at: string;
  assignment_id: string;
  assigned_at: string;
  assignment_status: string;
  report: { report_number: number; title: string; description: string; location_label: string; latitude: number | null; longitude: number | null } | null;
  asset: { asset_code: string; name: string; address: string | null; latitude: number | null; longitude: number | null } | null;
  category: { name: string } | null;
  instructions: Array<{ version_number: number; instructions: string; created_at: string }> ;
  activity: Array<{ id: string; activity_type: string; details: Record<string, unknown>; created_at: string }> ;
  responsibilities: Array<{ id: string; responsibility: string }> ;
};

export async function getStaffUserId() {
  const { data, error } = await db().auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('Your session has expired. Please sign in again.');
  return data.user.id;
}

export async function getStaffDashboardData() {
  const [tasks, offers, notifications] = await Promise.all([
    db().from('task_assignments').select('id,status,assigned_at,maintenance_tasks!inner(id,status,priority,due_at,title,task_number)').in('status', ['active','completed']).order('assigned_at', { ascending: false }),
    db().from('assignment_offers').select('id,status,offered_at,assignment_rounds!inner(id,offer_deadline,maintenance_tasks!inner(id,title,task_number,priority,due_at))').eq('status', 'offered').order('offered_at', { ascending: false }),
    db().from('notifications').select('id,is_read').order('created_at', { ascending: false }),
  ]);
  for (const result of [tasks, offers, notifications]) if (result.error) throw result.error;
  const rows = tasks.data ?? [];
  const taskRows = rows.map((r: any) => r.maintenance_tasks).filter(Boolean);
  const now = Date.now();
  return {
    active: rows.filter((r: any) => r.status === 'active').length,
    awaiting: (offers.data ?? []).filter((o: any) => o.assignment_rounds?.offer_deadline && new Date(o.assignment_rounds.offer_deadline).getTime() > now).length,
    completed: rows.filter((r: any) => r.status === 'completed' || r.maintenance_tasks?.status === 'completed').length,
    overdue: taskRows.filter((t: any) => t.due_at && new Date(t.due_at).getTime() < now && !['completed', 'cancelled'].includes(t.status)).length,
    unread: (notifications.data ?? []).filter((n: any) => !n.is_read).length,
    upcoming: taskRows.filter((t: any) => t.due_at && new Date(t.due_at).getTime() >= now).sort((a: any,b: any) => new Date(a.due_at).getTime()-new Date(b.due_at).getTime()).slice(0,5),
  };
}

export async function loadStaffTasks(): Promise<StaffTask[]> {
  const userId = await getStaffUserId();
  const { data, error } = await db().from('task_assignments')
    .select('id,status,assigned_at,maintenance_tasks!inner(id,task_number,title,description,status,priority,scheduled_at,due_at,started_at,completed_at,report_id,asset_id,category_id,created_at,reports(report_number,title,description,location_label,latitude,longitude),assets(asset_code,name,address,latitude,longitude),infrastructure_categories(name),task_instruction_versions(version_number,instructions,created_at),task_activity(id,activity_type,details,created_at)),task_responsibilities(id,responsibility)')
    .eq('staff_id', userId).eq('status', 'active').order('assigned_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row: any) => ({ ...row.maintenance_tasks, assignment_id: row.id, assigned_at: row.assigned_at, assignment_status: row.status, report: row.maintenance_tasks.reports ?? null, asset: row.maintenance_tasks.assets ?? null, category: row.maintenance_tasks.infrastructure_categories ?? null, instructions: row.maintenance_tasks.task_instruction_versions ?? [], activity: row.maintenance_tasks.task_activity ?? [], responsibilities: row.task_responsibilities ?? [] }));
}

export async function loadStaffOffers() {
  const userId = await getStaffUserId();
  const { data, error } = await db().from('assignment_offers')
    .select('id,status,offered_at,response_note,assignment_rounds!inner(id,round_number,offer_deadline,notes,maintenance_tasks!inner(id,task_number,title,description,priority,due_at,scheduled_at,reports(report_number,title,location_label),assets(asset_code,name,address)))')
    .eq('staff_id', userId).eq('status', 'offered').gt('assignment_rounds.offer_deadline', new Date().toISOString()).order('offered_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function respondToStaffOffer(offerId: string, decision: 'accepted' | 'declined', note = '') {
  const { error } = await db().rpc('staff_respond_to_assignment_offer', { p_offer_id: offerId, p_decision: decision, p_note: note.trim() || null });
  if (error) throw error;
}

export async function startStaffTask(taskId: string) {
  const { error } = await db().rpc('staff_start_maintenance_task', { p_task_id: taskId });
  if (error) throw error;
}

export async function submitStaffTaskForVerification(taskId: string, summary: string, files: File[]) {
  const client = db();
  if (!summary.trim()) throw new Error('Add a work summary before submitting for verification.');
  for (const file of files) {
    if (!['image/jpeg','image/png','image/webp','application/pdf'].includes(file.type)) throw new Error(`Unsupported evidence type: ${file.name}`);
    if (file.size > 15 * 1024 * 1024) throw new Error(`${file.name} exceeds the 15 MB limit.`);
  }
  const { data, error } = await client.rpc('staff_create_verification_submission', { p_task_id: taskId, p_work_summary: summary.trim() });
  if (error) throw error;
  const submissionId = data as string;
  for (const file of files) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${submissionId}/${crypto.randomUUID()}-${safeName}`;
    const { error: uploadError } = await client.storage.from('maintenance-evidence').upload(path, file, { contentType: file.type, upsert: false });
    if (uploadError) throw uploadError;
    const { error: rowError } = await client.from('verification_evidence').insert({ submission_id: submissionId, storage_path: path, caption: file.name });
    if (rowError) throw rowError;
  }
  return submissionId;
}

export async function loadStaffHistory() {
  const userId = await getStaffUserId();
  const [assignments, tasks] = await Promise.all([
    db().from('assignment_history').select('id,task_id,staff_id,assignment_status,summary,archived_at').eq('staff_id', userId).order('archived_at', { ascending: false }),
    db().from('task_history').select('id,task_id,task_number,title,report_id,asset_id,final_status,summary,archived_at').order('archived_at', { ascending: false }),
  ]);
  if (assignments.error) throw assignments.error;
  if (tasks.error) throw tasks.error;
  const allowed = new Set((assignments.data ?? []).map((a: any) => a.task_id));
  return { assignments: assignments.data ?? [], tasks: (tasks.data ?? []).filter((t: any) => allowed.has(t.task_id)) };
}

export async function loadStaffResponsibilities() {
  const userId = await getStaffUserId();
  const { data, error } = await db().from('task_assignments').select('id,status,assigned_at,task_responsibilities(id,responsibility,created_at),maintenance_tasks!inner(id,task_number,title,status,asset_id,assets(asset_code,name,address),infrastructure_categories(name))').eq('staff_id', userId).eq('status', 'active').order('assigned_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function loadStaffCalendar() {
  const tasks = await loadStaffTasks();
  return tasks.filter(t => t.scheduled_at || t.due_at).sort((a,b) => new Date(a.scheduled_at ?? a.due_at ?? 0).getTime() - new Date(b.scheduled_at ?? b.due_at ?? 0).getTime());
}

export async function loadStaffNotifications() {
  const { data, error } = await db().from('notifications').select('id,title,body,notification_type,related_entity_type,related_entity_id,action_url,is_read,read_at,created_at').order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}
export async function markStaffNotificationRead(id: string) {
  const { error } = await db().rpc('mark_notification_read', { p_notification_id: id });
  if (error) throw error;
}
export async function markAllStaffNotificationsRead() {
  const { error } = await db().rpc('mark_all_notifications_read');
  if (error) throw error;
}

export async function updateStaffProfile(input: { full_name: string; phone: string }) {
  const id = await getStaffUserId();
  const { data, error } = await db().from('profiles').update({ full_name: input.full_name.trim(), phone: input.phone.trim() || null }).eq('id', id).select('id,full_name,phone,role,account_status,created_at,updated_at').single();
  if (error) throw error;
  return data;
}

export async function getStaffSkills() {
  const userId = await getStaffUserId();
  const { data, error } = await db().from('profile_skills').select('proficiency,years_experience,skill_categories(name)').eq('profile_id', userId);
  if (error) throw error;
  return (data ?? []).map((r: any) => ({ name: r.skill_categories?.name ?? 'Unknown skill', proficiency: r.proficiency, years_experience: r.years_experience }));
}
