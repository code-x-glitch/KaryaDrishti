import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { Bell, ChevronLeft, ChevronRight, Menu, Search, X, LogOut } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { BrandMark } from '@/components/shared/Brand';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { LanguageSelector } from '@/components/shared/LanguageSelector';
import { IconButton } from '@/components/ui';
import { PageTransition } from '@/components/motion/PageTransition';
import { cn } from '@/lib/cn';
import type { NavItem } from '@/types';

interface Props {
  navItems: NavItem[];
  roleLabel: string;
  roleColor?: string;
  userName: string;
}

export function DashboardLayout({ navItems, roleLabel, roleColor = 'var(--color-action)', userName }: Props) {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const reduce = useReducedMotion();
  const [prevPath, setPrevPath] = useState(location.pathname);
  if (prevPath !== location.pathname) { setPrevPath(location.pathname); if (mobileOpen) setMobileOpen(false); }

  const NavIcon = ({ name }: { name: string }) => {
    const Icon = (Icons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[name] || Icons.Circle;
    return <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />;
  };

  const navId = `side-active-${roleLabel.replace(/\s+/g, '-').toLowerCase()}`;

  const sidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full">
      <div className={cn('flex items-center gap-3 px-4 h-[72px] border-b border-[var(--color-border)] shrink-0', collapsed && !isMobile && 'justify-center px-2')}>
        <BrandMark size={34} />
        {(!collapsed || isMobile) && (
          <div className="min-w-0">
            <p className="text-[16px] font-bold text-[var(--color-text)] leading-tight truncate">{t('brand.name')}</p>
            <p className="text-[11px] font-medium truncate" style={{ color: roleColor }}>{roleLabel}</p>
          </div>
        )}
        {isMobile && (
          <button className="ml-auto p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)]" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X className="h-5 w-5" /></button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3" aria-label={`${roleLabel} navigation`}>
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) => cn(
                  'relative flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] font-medium transition-colors',
                  isActive ? 'text-[var(--color-action)]' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]',
                  collapsed && !isMobile && 'justify-center px-0',
                )}
                title={collapsed && !isMobile ? t(item.labelKey) : undefined}
              >
                {({ isActive }) => (
                  <>
                    {isActive && !reduce && <motion.span layoutId={navId} className="absolute inset-0 rounded-[10px] bg-[var(--color-action-soft)]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                    {isActive && reduce && <span className="absolute inset-0 rounded-[10px] bg-[var(--color-action-soft)]" />}
                    <span className="relative z-10 flex items-center gap-3">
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

      <div className={cn('p-3 border-t border-[var(--color-border)] shrink-0', collapsed && !isMobile && 'px-2')}>
        <button
          className={cn('flex items-center gap-3 w-full rounded-[10px] px-3 py-2.5 text-[14px] font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-alt)] transition-colors', collapsed && !isMobile && 'justify-center px-0')}
          title={t('nav.logout')} type="button" onClick={() => { /* Phase 1: visual placeholder only */ }}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {(!collapsed || isMobile) && <span>{t('nav.logout')}</span>}
        </button>
        {!isMobile && (
          <button
            className={cn('mt-1 flex items-center gap-3 w-full rounded-[10px] px-3 py-2.5 text-[13px] text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-alt)] transition-colors', collapsed && 'justify-center px-0')}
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
        className={cn('hidden lg:flex fixed inset-y-0 left-0 z-40 flex-col bg-[var(--color-surface)] border-r border-[var(--color-border)] transition-[width] duration-200')}
        style={{ width: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)' }}
      >
        {sidebarContent(false)}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            <motion.div className="absolute inset-0 bg-[rgba(16,28,41,0.4)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} aria-hidden="true" />
            <motion.aside className="absolute inset-y-0 left-0 w-[min(300px,85vw)] bg-[var(--color-surface)] border-r border-[var(--color-border)] shadow-[var(--shadow-lg)]" initial={reduce ? { opacity: 0 } : { x: -24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={reduce ? { opacity: 0 } : { x: -24, opacity: 0 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
              {sidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className={cn('lg:transition-[margin] lg:duration-200', collapsed ? 'lg:ml-[var(--sidebar-collapsed)]' : 'lg:ml-[var(--sidebar-width)]')}>
        <header className="sticky top-0 z-30 h-[72px] bg-[var(--glass-bg)] border-b border-[var(--color-border)] flex items-center gap-4 px-4 sm:px-6" style={{ backdropFilter: 'blur(var(--glass-blur)) saturate(140%)', WebkitBackdropFilter: 'blur(var(--glass-blur)) saturate(140%)' }}>
          <button className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-[10px] text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]" aria-label={t('common.openMenu')} onClick={() => setMobileOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden md:flex items-center flex-1 max-w-[420px] relative">
            <Search className="absolute left-3 h-4 w-4 text-[var(--color-text-muted)] pointer-events-none" />
            <input
              type="search"
              placeholder={t('common.searchPlaceholder')}
              className="w-full h-10 pl-9 pr-3 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[14px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--color-action-soft)] focus:border-[var(--color-action)]"
              aria-label={t('common.search')}
              readOnly
              title="Search placeholder (Phase 1)"
            />
          </div>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:block"><LanguageSelector /></div>
            <ThemeToggle />
            <IconButton label={t('nav.notifications')} className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#E6A23C]" aria-hidden="true" />
            </IconButton>
            <button className="inline-flex items-center gap-2.5 pl-2 pr-1 py-1 rounded-[10px] hover:bg-[var(--color-surface-alt)] transition-colors" aria-label="User profile menu (placeholder)" type="button">
              <div className="hidden sm:block text-right">
                <p className="text-[13px] font-medium text-[var(--color-text)] leading-tight">{userName}</p>
                <p className="text-[11px] text-[var(--color-text-muted)] leading-tight">{roleLabel}</p>
              </div>
              <div className="h-9 w-9 rounded-full bg-[var(--color-action-soft)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-action)] font-semibold text-[13px]">
                {userName.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase()}
              </div>
            </button>
          </div>
        </header>

        <main id="dashboard-main" className="p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[var(--content-max)]">
            <AnimatePresence mode="wait" initial={false}>
              <PageTransition routeKey={location.pathname}>
                <Outlet />
              </PageTransition>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
