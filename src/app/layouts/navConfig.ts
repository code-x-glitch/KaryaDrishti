import type { NavItem } from '@/types';

export const citizenNav: NavItem[] = [
  { labelKey: 'nav.overview', to: '/citizen/dashboard', icon: 'LayoutDashboard', end: true },
  { labelKey: 'nav.myReports', to: '/citizen/reports', icon: 'FileText' },
  { labelKey: 'nav.communityMap', to: '/citizen/map', icon: 'Map' },
  { labelKey: 'nav.history', to: '/citizen/history', icon: 'History' },
  { labelKey: 'nav.feedback', to: '/citizen/feedback', icon: 'MessageSquarePlus' },
  { labelKey: 'nav.notifications', to: '/citizen/notifications', icon: 'Bell' },
  { labelKey: 'nav.myProfile', to: '/citizen/profile', icon: 'User' },
  { labelKey: 'nav.settings', to: '/citizen/settings', icon: 'Settings' },
];

export const staffNav: NavItem[] = [
  { labelKey: 'nav.overview', to: '/staff/dashboard', icon: 'LayoutDashboard', end: true },
  { labelKey: 'nav.communityMap', to: '/staff/map', icon: 'Map' },
  { labelKey: 'nav.myTasks', to: '/staff/tasks', icon: 'ClipboardList' },
  { labelKey: 'nav.myResponsibilities', to: '/staff/responsibilities', icon: 'Building2' },
  { labelKey: 'nav.myWorkHistory', to: '/staff/work-history', icon: 'History' },
  { labelKey: 'nav.personalCalendar', to: '/staff/calendar', icon: 'CalendarDays' },
  { labelKey: 'nav.notifications', to: '/staff/notifications', icon: 'Bell' },
  { labelKey: 'nav.myProfile', to: '/staff/profile', icon: 'User' },
  { labelKey: 'nav.settings', to: '/staff/settings', icon: 'Settings' },
];

export const adminNav: NavItem[] = [
  { labelKey: 'nav.overview', to: '/admin/dashboard', icon: 'LayoutDashboard', end: true },
  { labelKey: 'nav.reports', to: '/admin/reports', icon: 'FileText' },
  { labelKey: 'nav.assetRegistry', to: '/admin/assets', icon: 'Building2' },
  { labelKey: 'nav.maintenanceAssignments', to: '/admin/maintenance', icon: 'Wrench' },
  { labelKey: 'nav.maintenanceCalendarAdmin', to: '/admin/calendar', icon: 'CalendarDays' },
  { labelKey: 'nav.users', to: '/admin/users', icon: 'Users' },
  { labelKey: 'nav.staffApplications', to: '/admin/staff-applications', icon: 'UserCheck' },
  { labelKey: 'nav.analytics', to: '/admin/analytics', icon: 'BarChart3' },
  { labelKey: 'nav.communityMap', to: '/admin/map', icon: 'Map' },
  { labelKey: 'nav.feedback', to: '/admin/feedback', icon: 'MessageSquarePlus' },
  { labelKey: 'nav.history', to: '/admin/history', icon: 'History' },
  { labelKey: 'nav.notifications', to: '/admin/notifications', icon: 'Bell' },
  { labelKey: 'nav.myProfile', to: '/admin/profile', icon: 'User' },
  { labelKey: 'nav.settings', to: '/admin/settings', icon: 'Settings' },
];
