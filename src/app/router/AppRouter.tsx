import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { PublicLayout } from '@/app/layouts/PublicLayout';
import { citizenNav, staffNav, adminNav } from '@/app/layouts/navConfig';
import { ProtectedRoute } from './ProtectedRoute';

const AuthLayout = lazy(() => import('@/app/layouts/AuthLayout').then((m) => ({ default: m.AuthLayout })));
const DashboardLayout = lazy(() => import('@/app/layouts/DashboardLayout').then((m) => ({ default: m.DashboardLayout })));

// Route-level lazy loading keeps pages and their dependencies out of the
// initial bundle until the visitor navigates to the relevant route.
const HomePage = lazy(() => import('@/features/home/HomePage').then((m) => ({ default: m.HomePage })));
const AboutPage = lazy(() => import('@/features/home/ContentPages').then((m) => ({ default: m.AboutPage })));
const HowItWorksPage = lazy(() => import('@/features/home/ContentPages').then((m) => ({ default: m.HowItWorksPage })));
const SearchReportsPage = lazy(() => import('@/features/home/ContentPages').then((m) => ({ default: m.SearchReportsPage })));
const TrackReportPage = lazy(() => import('@/features/home/ContentPages').then((m) => ({ default: m.TrackReportPage })));
const CommunityMapPage = lazy(() => import('@/features/home/ContentPages').then((m) => ({ default: m.CommunityMapPage })));
const MaintenanceCalendarPage = lazy(() => import('@/features/home/ContentPages').then((m) => ({ default: m.MaintenanceCalendarPage })));
const ContactPage = lazy(() => import('@/features/home/ContentPages').then((m) => ({ default: m.ContactPage })));
const PrivacyPolicyPage = lazy(() => import('@/features/home/ContentPages').then((m) => ({ default: m.PrivacyPolicyPage })));
const TermsPage = lazy(() => import('@/features/home/ContentPages').then((m) => ({ default: m.TermsPage })));
const LoginPage = lazy(() => import('@/features/authentication/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('@/features/authentication/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('@/features/authentication/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const ApplicationStatusPage = lazy(() => import('@/features/authentication/ApplicationStatusPage').then((m) => ({ default: m.ApplicationStatusPage })));
const CitizenDashboard = lazy(() => import('@/features/citizen/CitizenDashboard').then((m) => ({ default: m.CitizenDashboard })));
const CitizenReportsPage = lazy(() => import('@/features/citizen/CitizenPages').then((m) => ({ default: m.CitizenReportsPage })));
const CitizenMapPage = lazy(() => import('@/features/citizen/CitizenPages').then((m) => ({ default: m.CitizenMapPage })));
const CitizenHistoryPage = lazy(() => import('@/features/citizen/CitizenPages').then((m) => ({ default: m.CitizenHistoryPage })));
const CitizenFeedbackPage = lazy(() => import('@/features/citizen/CitizenPages').then((m) => ({ default: m.CitizenFeedbackPage })));
const CitizenNotificationsPage = lazy(() => import('@/features/citizen/CitizenPages').then((m) => ({ default: m.CitizenNotificationsPage })));
const CitizenProfilePage = lazy(() => import('@/features/citizen/CitizenPages').then((m) => ({ default: m.CitizenProfilePage })));
const CitizenSettingsPage = lazy(() => import('@/features/citizen/CitizenPages').then((m) => ({ default: m.CitizenSettingsPage })));
const StaffDashboard = lazy(() => import('@/features/staff/StaffDashboard').then((m) => ({ default: m.StaffDashboard })));
const StaffMapPage = lazy(() => import('@/features/staff/StaffPages').then((m) => ({ default: m.StaffMapPage })));
const StaffTasksPage = lazy(() => import('@/features/staff/StaffPages').then((m) => ({ default: m.StaffTasksPage })));
const StaffResponsibilitiesPage = lazy(() => import('@/features/staff/StaffPages').then((m) => ({ default: m.StaffResponsibilitiesPage })));
const StaffWorkHistoryPage = lazy(() => import('@/features/staff/StaffPages').then((m) => ({ default: m.StaffWorkHistoryPage })));
const StaffCalendarPage = lazy(() => import('@/features/staff/StaffPages').then((m) => ({ default: m.StaffCalendarPage })));
const StaffNotificationsPage = lazy(() => import('@/features/staff/StaffPages').then((m) => ({ default: m.StaffNotificationsPage })));
const StaffProfilePage = lazy(() => import('@/features/staff/StaffPages').then((m) => ({ default: m.StaffProfilePage })));
const StaffSettingsPage = lazy(() => import('@/features/staff/StaffPages').then((m) => ({ default: m.StaffSettingsPage })));
const AdminDashboard = lazy(() => import('@/features/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const AdminStaffApplicationsPage = lazy(() => import('@/features/admin/StaffApplicationsPage').then((m) => ({ default: m.AdminStaffApplicationsPage })));
const AdminReportsPage = lazy(() => import('@/features/admin/AdminPages').then((m) => ({ default: m.AdminReportsPage })));
const AdminAssetsPage = lazy(() => import('@/features/admin/AdminPages').then((m) => ({ default: m.AdminAssetsPage })));
const AdminMaintenancePage = lazy(() => import('@/features/admin/AdminPages').then((m) => ({ default: m.AdminMaintenancePage })));
const AdminCalendarPage = lazy(() => import('@/features/admin/AdminPages').then((m) => ({ default: m.AdminCalendarPage })));
const AdminUsersPage = lazy(() => import('@/features/admin/AdminPages').then((m) => ({ default: m.AdminUsersPage })));
const AdminAnalyticsPage = lazy(() => import('@/features/admin/AdminPages').then((m) => ({ default: m.AdminAnalyticsPage })));
const AdminMapPage = lazy(() => import('@/features/admin/AdminPages').then((m) => ({ default: m.AdminMapPage })));
const AdminFeedbackPage = lazy(() => import('@/features/admin/AdminPages').then((m) => ({ default: m.AdminFeedbackPage })));
const AdminHistoryPage = lazy(() => import('@/features/admin/AdminPages').then((m) => ({ default: m.AdminHistoryPage })));
const AdminNotificationsPage = lazy(() => import('@/features/admin/AdminPages').then((m) => ({ default: m.AdminNotificationsPage })));
const AdminSettingsPage = lazy(() => import('@/features/admin/AdminPages').then((m) => ({ default: m.AdminSettingsPage })));
const AdminProfilePage = lazy(() => import('@/features/admin/AdminPages').then((m) => ({ default: m.AdminProfilePage })));
const NotFoundPage = lazy(() => import('@/features/home/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

export function AppRouter() {
  return (
    <Suspense fallback={null}>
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
    </Suspense>
  );
}
