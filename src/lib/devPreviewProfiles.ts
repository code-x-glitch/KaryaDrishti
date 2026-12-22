
import type { AppRole, Profile } from '@/types';
import { isDevAuthBypass } from '@/lib/devAuth';

const previewProfiles: Record<AppRole, { profile: Profile; email: string }> = {
  citizen: {
    profile: {
      id: 'dev-preview-citizen',
      full_name: 'Jordan Citizen',
      phone: '+91 90000 00001',
      role: 'citizen',
      account_status: 'active',
      staff_skills: [],
      created_at: '2026-01-10T00:00:00.000Z',
      updated_at: '2026-01-10T00:00:00.000Z',
    },
    email: 'citizen.preview@example.test',
  },
  staff: {
    profile: {
      id: 'dev-preview-staff',
      full_name: 'Taylor Staff',
      phone: '+91 90000 00002',
      role: 'staff',
      account_status: 'active',
      staff_skills: ['Electrical Repairs', 'Streetlight Maintenance', 'Public Infrastructure'],
      created_at: '2026-01-12T00:00:00.000Z',
      updated_at: '2026-01-12T00:00:00.000Z',
    },
    email: 'staff.preview@example.test',
  },
  admin: {
    profile: {
      id: 'dev-preview-admin',
      full_name: 'Administrator Preview',
      phone: null,
      role: 'admin',
      account_status: 'active',
      staff_skills: [],
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:00.000Z',
    },
    email: 'admin.preview@example.test',
  },
};

export function getDevPreviewProfile(role: AppRole) {
  if (!isDevAuthBypass()) return null;
  return previewProfiles[role];
}
