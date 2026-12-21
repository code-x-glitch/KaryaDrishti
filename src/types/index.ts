export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type Language = 'en' | 'kn' | 'hi';

export type StatusTone =
  | 'success' | 'info' | 'awaiting' | 'progress' | 'verification'
  | 'rework' | 'rejected' | 'cancelled' | 'overdue'
  | 'excellent' | 'good' | 'fair' | 'poor' | 'critical' | 'neutral';

export interface NavItem {
  labelKey: string;
  to: string;
  icon: string; // lucide icon name resolved in component
  end?: boolean;
}

export type AppRole = 'citizen' | 'staff' | 'admin';
export type AccountStatus = 'active' | 'suspended';

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  role: AppRole;
  account_status: AccountStatus;
  staff_skills: string[];
  created_at: string;
  updated_at: string;
}

export type StaffApplicationStatus =
  | 'pending'
  | 'approved_pending_account_creation'
  | 'approved'
  | 'rejected'
  | 'account_creation_failed';

export type StaffApplicationSource = 'direct_registration' | 'citizen_conversion';

export interface StaffApplication {
  id: string;
  user_id: string | null;
  application_source: StaffApplicationSource;
  applicant_full_name: string;
  applicant_email: string | null;
  applicant_phone: string | null;
  applicant_address: string | null;
  skills: string[];
  experience_years: number;
  qualifications: string | null;
  preferred_categories: string[];
  message: string | null;
  status: StaffApplicationStatus;
  review_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  submitted_from_profile_id: string | null;
  provisioned_auth_user_id: string | null;
  provisioning_error: string | null;
  created_at: string;
  updated_at: string;
  last_status_change_at: string;
}

export interface StaffApplicationEvent {
  id: string;
  application_id: string;
  old_status: StaffApplicationStatus | null;
  new_status: StaffApplicationStatus;
  actor_id: string | null;
  note: string | null;
  created_at: string;
}
