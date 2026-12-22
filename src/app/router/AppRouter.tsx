import { Routes, Route } from 'react-router-dom';
import { PublicLayout } from '@/app/layouts/PublicLayout';
import { AuthLayout } from '@/app/layouts/AuthLayout';
import { DashboardLayout } from '@/app/layouts/DashboardLayout';
import { citizenNav, staffNav, adminNav } from '@/app/layouts/navConfig';
import { ProtectedRoute } from './ProtectedRoute';

import { HomePage } from '@/features/home/HomePage';
import { AboutPage, HowItWorksPage, SearchReportsPage, TrackReportPage, CommunityMapPage, MaintenanceCalendarPage, ContactPage, PrivacyPolicyPage, TermsPage } from '@/features/home/ContentPages';
import { LoginPage } from '@/features/authentication/LoginPage';
import { RegisterPage } from '@/features/authentication/RegisterPage';
import { ForgotPasswordPage } from '@/features/authentication/ForgotPasswordPage';
import { ApplicationStatusPage } from '@/features/authentication/ApplicationStatusPage';

import { CitizenDashboard } from '@/features/citizen/CitizenDashboard';
import { CitizenReportsPage, CitizenMapPage, CitizenHistoryPage, CitizenFeedbackPage, CitizenNotificationsPage, CitizenProfilePage, CitizenSettingsPage } from '@/features/citizen/CitizenPages';
import { StaffDashboard } from '@/features/staff/StaffDashboard';
import { StaffTasksPage, StaffResponsibilitiesPage, StaffWorkHistoryPage, StaffCalendarPage, StaffNotificationsPage, StaffProfilePage, StaffSettingsPage, StaffMapPage } from '@/features/staff/StaffPages';
import { AdminDashboard } from '@/features/admin/AdminDashboard';
import { AdminStaffApplicationsPage } from '@/features/admin/StaffApplicationsPage';
import { AdminReportsPage, AdminAssetsPage, AdminMaintenancePage, AdminCalendarPage, AdminUsersPage, AdminAnalyticsPage, AdminMapPage, AdminFeedbackPage, AdminHistoryPage, AdminNotificationsPage, AdminSettingsPage, AdminProfilePage } from '@/features/admin/AdminPages';
import { NotFoundPage } from '@/features/home/NotFoundPage';

export function AppRouter() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/application-status" element={<ApplicationStatusPage />} />
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/search-reports" element={<SearchReportsPage />} />
        <Route path="/track-report" element={<TrackReportPage />} />
        <Route path="/community-map" element={<CommunityMapPage />} />
        <Route path="/maintenance-calendar" element={<MaintenanceCalendarPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      <Route element={<ProtectedRoute role="citizen" />}>
        <Route element={<DashboardLayout navItems={citizenNav} roleLabel="Citizen" />}>
          <Route path="/citizen/dashboard" element={<CitizenDashboard />} />
          <Route path="/citizen/reports" element={<CitizenReportsPage />} />
          <Route path="/citizen/map" element={<CitizenMapPage />} />
          <Route path="/citizen/history" element={<CitizenHistoryPage />} />
          <Route path="/citizen/feedback" element={<CitizenFeedbackPage />} />
          <Route path="/citizen/notifications" element={<CitizenNotificationsPage />} />
          <Route path="/citizen/profile" element={<CitizenProfilePage />} />
          <Route path="/citizen/settings" element={<CitizenSettingsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="staff" />}>
        <Route element={<DashboardLayout navItems={staffNav} roleLabel="Maintenance Staff" roleColor="#42B7A5" />}>
          <Route path="/staff/dashboard" element={<StaffDashboard />} />
          <Route path="/staff/map" element={<StaffMapPage />} />
          <Route path="/staff/tasks" element={<StaffTasksPage />} />
          <Route path="/staff/responsibilities" element={<StaffResponsibilitiesPage />} />
          <Route path="/staff/work-history" element={<StaffWorkHistoryPage />} />
          <Route path="/staff/calendar" element={<StaffCalendarPage />} />
          <Route path="/staff/notifications" element={<StaffNotificationsPage />} />
          <Route path="/staff/profile" element={<StaffProfilePage />} />
          <Route path="/staff/settings" element={<StaffSettingsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="admin" />}>
        <Route element={<DashboardLayout navItems={adminNav} roleLabel="Administrator" roleColor="#E6A23C" />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/reports" element={<AdminReportsPage />} />
          <Route path="/admin/assets" element={<AdminAssetsPage />} />
          <Route path="/admin/maintenance" element={<AdminMaintenancePage />} />
          <Route path="/admin/calendar" element={<AdminCalendarPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/staff-applications" element={<AdminStaffApplicationsPage />} />
          <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
          <Route path="/admin/map" element={<AdminMapPage />} />
          <Route path="/admin/feedback" element={<AdminFeedbackPage />} />
          <Route path="/admin/history" element={<AdminHistoryPage />} />
          <Route path="/admin/notifications" element={<AdminNotificationsPage />} />
          <Route path="/admin/settings" element={<AdminSettingsPage />} />
          <Route path="/admin/profile" element={<AdminProfilePage />} />
        </Route>
      </Route>

      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
