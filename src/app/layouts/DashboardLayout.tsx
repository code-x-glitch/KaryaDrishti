import { Suspense, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bell, ChevronLeft, ChevronRight, Menu, X, LogOut, Sparkles, LayoutDashboard, FileText, Map, History, MessageSquarePlus, User, Settings, ClipboardList, Building2, CalendarDays, UserCheck, Wrench, Users, BarChart3, Circle } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { BrandMark } from '@/components/shared/Brand';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { LanguageSelector } from '@/components/shared/LanguageSelector';
import { IconButton } from '@/components/ui';
import { PageTransition } from '@/components/motion/PageTransition';
import { isDevAuthBypass } from '@/lib/devAuth';
import { useAuth } from '@/app/providers/AuthProvider';
import { cn } from '@/lib/cn';
import type { NavItem } from '@/types';

const navIcons = { LayoutDashboard, FileText, Map, History, MessageSquarePlus, Bell, User, Settings, ClipboardList, Building2, CalendarDays, UserCheck, Wrench, Users, BarChart3 };

interface Props {
  navItems: NavItem[];
  roleLabel: string;
  roleColor?: string;
  userName?: string;
}

export function DashboardLayout({ navItems, roleLabel, roleColor = 'var(--color-action)', userName }: Props) {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const { profile, signOut } = useAuth();
  const resolvedName = isDevAuthBypass() ? (userName || roleLabel) : (profile?.full_name?.trim() || userName || roleLabel);
  const resolvedRoleLabel = roleLabel;

  // Close mobile drawer on route change.
  const [prevPath, setPrevPath] = useState(location.pathname);
  if (prevPath !== location.pathname) { setPrevPath(location.pathname); if (mobileOpen) setMobileOpen(false); }

  const NavIcon = ({ name }: { name: string }) => {
    const Icon = navIcons[name as keyof typeof navIcons] ?? Circle;
    return <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />;
  };

  const navId = `side-active-${roleLabel.replace(/\s+/g, '-').toLowerCase()}`;
  const activeLabel = navItems.find((n) => n.end ? location.pathname === n.to : location.pathname.startsWith(n.to));

  const sidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full">
      <div className={cn('flex items-center gap-3 px-4 h-[76px] border-b border-[var(--color-border)] shrink-0', collapsed && !isMobile && 'justify-center px-2')}>
                <Link to="/" className="flex min-w-0 items-center gap-3">
          <BrandMark size={36} />
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="text-[16px] font-bold text-[var(--color-text)] leading-tight truncate">{t('brand.name')}</p>
              <p className="text-[11px] font-medium truncate mt-0.5" style={{ color: roleColor }}>{roleLabel}</p>
            </div>
          )}
        </Link>
        {isMobile && (
          <button className="ml-auto p-2 rounded-[8px] text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X className="h-5 w-5" /></button>
        )}
      </div>

      <div className={cn('px-4 pt-5 pb-2', collapsed && !isMobile && 'px-2')}>
        {(!collapsed || isMobile) ? (
          <div className="rounded-[14px] bg-[linear-gradient(135deg,rgba(8,126,139,0.12),rgba(66,183,165,0.08))] border border-[rgba(8,126,139,0.12)] p-3">
            <div className="flex items-center gap-2 text-[12px] font-semibold text-[var(--color-action)]">
              <Sparkles className="h-3.5 w-3.5" /> Workspace
            </div>
            <p className="mt-1 text-[12px] text-[var(--color-text-muted)] leading-relaxed">Phase 1 visual dashboard foundation.</p>
          </div>
        ) : (
          <div className="flex justify-center"><div className="h-9 w-9 rounded-[10px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center"><Sparkles className="h-4 w-4" /></div></div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-3" aria-label={`${roleLabel} navigation`}>
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) => cn(
                  'relative flex min-h-[44px] items-center gap-3 rounded-[12px] px-3 py-2 text-[14px] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]',
                  isActive ? 'text-[var(--color-action)]' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]',
                  collapsed && !isMobile && 'justify-center px-0',
                )}
                title={t(item.labelKey)}
                aria-label={t(item.labelKey)}
              >
                {({ isActive }) => (
                  <>
                    {isActive && !reduce && <motion.span layoutId={navId} className="absolute inset-0 rounded-[12px] bg-[var(--color-action-soft)] ring-1 ring-[rgba(8,126,139,0.08)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                    {isActive && reduce && <span className="absolute inset-0 rounded-[12px] bg-[var(--color-action-soft)] ring-1 ring-[rgba(8,126,139,0.08)]" />}
                    <span className="relative z-10 flex items-center gap-3 min-w-0">
                      <NavIcon name={item.icon} />
                      {(!collapsed || isMobile) && <span className="truncate">{t(item.labelKey)}</span>}
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className={cn('p-3 border-t border-[var(--color-border)] shrink-0 space-y-1', collapsed && !isMobile && 'px-2')}>
        <button
          className={cn('flex min-h-[44px] items-center gap-3 w-full rounded-[12px] px-3 py-2 text-[14px] font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-alt)] transition-colors', collapsed && !isMobile && 'justify-center px-0')}
          title={t('nav.logout')} type="button" onClick={async () => { if (isDevAuthBypass()) { navigate('/login'); return; } await signOut(); navigate('/login', { replace: true }); }}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {(!collapsed || isMobile) && <span>{t('nav.logout')}</span>}
        </button>
        {!isMobile && (
          <button
            className={cn('flex min-h-[44px] items-center gap-3 w-full rounded-[12px] px-3 py-2 text-[13px] text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-alt)] transition-colors', collapsed && 'justify-center px-0')}
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? t('common.expandSidebar') : t('common.collapseSidebar')}
            aria-expanded={!collapsed}
            type="button"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            {!collapsed && <span>{t('common.collapseSidebar')}</span>}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <a className="skip-link" href="#dashboard-main">Skip to content</a>

      <aside
        className={cn('hidden lg:flex fixed inset-y-0 left-0 z-40 flex-col bg-[var(--color-surface)] border-r border-[var(--color-border)] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]')}
        style={{ width: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)' }}
      >
        {sidebarContent(false)}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            <motion.div className="absolute inset-0 bg-[rgba(16,28,41,0.42)] backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} aria-hidden="true" />
            <motion.aside className="absolute inset-y-0 left-0 w-[min(320px,86vw)] bg-[var(--color-surface)] border-r border-[var(--color-border)] shadow-[var(--shadow-lg)]" initial={reduce ? { opacity: 0 } : { x: -28, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={reduce ? { opacity: 0 } : { x: -28, opacity: 0 }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}>
              {sidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className={cn('lg:transition-[margin] lg:duration-300 lg:ease-[cubic-bezier(0.22,1,0.36,1)]', collapsed ? 'lg:ml-[var(--sidebar-collapsed)]' : 'lg:ml-[var(--sidebar-width)]')}>
        <header className="sticky top-0 z-30 min-h-[76px] bg-[var(--glass-bg-strong)] border-b border-[var(--color-border)] flex items-center gap-3 sm:gap-4 px-4 sm:px-6" style={{ backdropFilter: 'blur(var(--glass-blur)) saturate(140%)', WebkitBackdropFilter: 'blur(var(--glass-blur)) saturate(140%)' }}>
          <button className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-[10px] text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]" aria-label={t('common.openMenu')} onClick={() => setMobileOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0 hidden sm:block">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">{roleLabel}</p>
            <p className="text-[15px] font-semibold text-[var(--color-text)] truncate" title={activeLabel ? t(activeLabel.labelKey) : 'Dashboard'}>{activeLabel ? t(activeLabel.labelKey) : 'Dashboard'}</p>
          </div>

          {isDevAuthBypass() && (
            <span className="hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-action-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-action)]" title="Development-only authentication bypass is active">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-amber)]" aria-hidden="true" />
              Dev preview
            </span>
          )}

          {/* <div className="hidden md:flex items-center flex-1 max-w-[420px] relative ml-2">
            <Search className="absolute left-3 h-4 w-4 text-[var(--color-text-muted)] pointer-events-none" />
            <input
              type="search"
              placeholder={t('common.searchPlaceholder')}
              className="w-full h-10 pl-9 pr-3 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)]/80 text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--color-action-soft)] focus:border-[var(--color-action)] transition-shadow"
              aria-label={t('common.search')}
              readOnly
              title="Search placeholder (Phase 1)"
            />
          </div> */}

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:block"><LanguageSelector /></div>
            <ThemeToggle />
            <IconButton
  label={t('nav.notifications')}
  className="relative"
  onClick={() => navigate('/admin/notifications')}
>
  <Bell className="h-5 w-5" />
  <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[var(--color-amber)] ring-2 ring-[var(--color-surface)]" aria-hidden="true" />
</IconButton>
            <button
  className="inline-flex items-center gap-2.5 pl-1.5 sm:pl-2 pr-1.5 py-1.5 rounded-[12px] hover:bg-[var(--color-surface-alt)] transition-colors"
  aria-label="Open administrator profile"
  type="button"
  onClick={() => navigate('/admin/profile')}
>
              <div className="hidden md:block text-right">
                <p className="text-[13px] font-medium text-[var(--color-text)] leading-tight">{resolvedName}</p>
                <p className="text-[11px] text-[var(--color-text-muted)] leading-tight">{resolvedRoleLabel}</p>
              </div>
              <div className="h-9 w-9 rounded-full bg-[linear-gradient(135deg,rgba(8,126,139,0.18),rgba(66,183,165,0.18))] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-action)] font-semibold text-[13px]">
                {resolvedName.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase() || 'U'}
              </div>
            </button>
          </div>
        </header>

        <main id="dashboard-main" className="p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[var(--content-max)]">
            <AnimatePresence mode="wait" initial={false}>
              <PageTransition routeKey={location.pathname}>
                <Suspense fallback={null}><Outlet /></Suspense>
              </PageTransition>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
