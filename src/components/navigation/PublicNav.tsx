import { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Brand } from '@/components/shared/Brand';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { LanguageSelector } from '@/components/shared/LanguageSelector';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';

const links = [
  { key: 'nav.home', to: '/' },
  { key: 'nav.about', to: '/about' },
  { key: 'nav.howItWorks', to: '/how-it-works' },
  { key: 'nav.searchReports', to: '/search-reports' },
  { key: 'nav.trackReport', to: '/track-report' },
  { key: 'nav.communityMap', to: '/community-map' },
  { key: 'nav.maintenanceCalendar', to: '/maintenance-calendar' },
  { key: 'nav.contact', to: '/contact' },
];

export function PublicNav() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const reduce = useReducedMotion();
  const [prevPath, setPrevPath] = useState(location.pathname);
  if (prevPath !== location.pathname) { setPrevPath(location.pathname); if (open) setOpen(false); }

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--glass-border)]" style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(var(--glass-blur)) saturate(140%)', WebkitBackdropFilter: 'blur(var(--glass-blur)) saturate(140%)' }}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="container-shell">
        <div className="flex items-center justify-between gap-4 min-h-[72px] py-2">
          <Brand />
          <nav className="hidden xl:flex items-center gap-1" aria-label="Primary">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => cn('relative px-3 py-2 rounded-[8px] text-[13px] font-medium transition-colors', isActive ? 'text-[var(--color-action)]' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]')}>
                {({ isActive }) => (
                  <>
                    {isActive && !reduce && (
                      <motion.span layoutId="public-nav-active" className="absolute inset-0 rounded-[8px] bg-[var(--color-action-soft)]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                    )}
                    {isActive && reduce && <span className="absolute inset-0 rounded-[8px] bg-[var(--color-action-soft)]" />}
                    <span className="relative z-10">{t(l.key)}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="hidden xl:flex items-center gap-3">
            <LanguageSelector />
            <ThemeToggle />
            <Link to="/login" className="text-[14px] font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text)] px-2">{t('nav.login')}</Link>
            <Link to="/register"><Button size="sm" magnetic>{t('nav.register')}</Button></Link>
          </div>
          <button className="xl:hidden inline-flex items-center justify-center h-10 w-10 rounded-[10px] text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]" aria-label={open ? 'Close menu' : t('common.openMenu')} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((v) => !v)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id="mobile-nav" className="xl:hidden border-t border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
            <div className="container-shell py-4 flex flex-col gap-1">
              {links.map((l) => (
                <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => cn('px-3 py-2.5 rounded-[8px] text-[14px] font-medium', isActive ? 'text-[var(--color-action)] bg-[var(--color-action-soft)]' : 'text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]')}>
                  {t(l.key)}
                </NavLink>
              ))}
              <div className="flex items-center gap-3 pt-3 mt-2 border-t border-[var(--color-border)] flex-wrap">
                <LanguageSelector />
                <ThemeToggle />
              </div>
              <div className="flex gap-3 pt-3">
                <Link to="/login" className="flex-1"><Button variant="secondary" block>{t('nav.login')}</Button></Link>
                <Link to="/register" className="flex-1"><Button block>{t('nav.register')}</Button></Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
