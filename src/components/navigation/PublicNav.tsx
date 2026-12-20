import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Brand } from '@/components/shared/Brand';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { LanguageSelector } from '@/components/shared/LanguageSelector';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import { publicLinks, type PublicLink } from './publicNavConfig';

interface NavItemProps {
  item: PublicLink;
  indicatorId: string;
  mobile?: boolean;
  wide?: boolean;
  onNavigate?: () => void;
}

/** One sizing system for every navigation option in every menu. */
function NavItem({ item, indicatorId, mobile, wide, onNavigate }: NavItemProps) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      onClick={onNavigate}
      className={({ isActive }) => cn(
        'relative inline-flex h-10 items-center rounded-[10px] px-3 text-[13px] font-medium leading-none transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]',
        mobile ? 'h-11 w-full justify-between px-3 text-[14px]' : wide ? 'w-full justify-start whitespace-nowrap' : 'justify-center whitespace-nowrap',
        isActive ? 'text-[var(--color-action)]' : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-alt)] hover:text-[var(--color-text)]',
      )}
    >
      {({ isActive }) => (
        <>
          {isActive && (
            reduce
              ? <span className="absolute inset-0 rounded-[10px] bg-[var(--color-action-soft)] ring-1 ring-[var(--color-action-soft-2)]" />
              : <motion.span
                  layoutId={indicatorId}
                  className="absolute inset-0 rounded-[10px] bg-[var(--color-action-soft)] ring-1 ring-[var(--color-action-soft-2)]"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
          )}
          <span className={cn('relative z-10 min-w-0', mobile && 'truncate')}>{t(item.key)}</span>
          {mobile && <ArrowRight className="relative z-10 h-4 w-4 shrink-0 opacity-35" aria-hidden="true" />}
        </>
      )}
    </NavLink>
  );
}

export function PublicNav() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const reduce = useReducedMotion();
  const moreRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close both menus on route change (render-time sync avoids effect setState).
  const [prevPath, setPrevPath] = useState(location.pathname);
  if (prevPath !== location.pathname) {
    setPrevPath(location.pathname);
    if (open) setOpen(false);
    if (moreOpen) setMoreOpen(false);
  }

  // Lock body scroll only for the mobile drawer.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  // Dismiss the compact More menu on outside click or Escape.
  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMoreOpen(false); moreButtonRef.current?.focus(); }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [moreOpen]);

  const moreItems = publicLinks.filter((l) => l.tier !== 'always');

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b transition-[background-color,box-shadow,border-color] duration-300',
        scrolled ? 'border-[var(--color-border)] shadow-[var(--shadow-sm)]' : 'border-transparent',
      )}
      style={{ background: scrolled ? 'var(--glass-bg-strong)' : 'var(--glass-bg)', backdropFilter: 'blur(var(--glass-blur)) saturate(140%)', WebkitBackdropFilter: 'blur(var(--glass-blur)) saturate(140%)' }}
    >
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="container-wide">
        {/* Group A + C: brand and account utilities share the primary row. */}
        <div className="flex items-center min-h-[76px] gap-3">
          <div className="flex items-center shrink-0 min-w-0">
            <motion.div whileHover={reduce ? undefined : { y: -1 }} transition={{ duration: 0.2 }}>
              <Brand />
            </motion.div>
          </div>

          <span className="hidden min-[1440px]:block text-[12px] text-[var(--color-text-muted)] truncate ml-2">
            {t('brand.tagline')}
          </span>

          {/* Group B, medium widths: controlled compact navigation. */}
          <nav className="hidden lg:flex min-[1440px]:hidden items-center gap-1 ml-auto" aria-label="Compact">
            {publicLinks.map((item, i) => (
              <div key={item.to} className={i < 3 ? undefined : i < 5 ? 'hidden xl:block' : 'hidden'}>
                <NavItem item={item} indicatorId="public-nav-compact" />
              </div>
            ))}
            <div className="relative" ref={moreRef}>
              <button
                ref={moreButtonRef}
                type="button"
                aria-label={t('common.moreNav')}
                aria-expanded={moreOpen}
                aria-controls="public-more-menu"
                onClick={() => setMoreOpen((v) => !v)}
                className={cn(
                  'inline-flex h-10 items-center justify-center gap-1 rounded-[10px] px-3 text-[13px] font-medium leading-none transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]',
                  moreOpen ? 'bg-[var(--color-action-soft)] text-[var(--color-action)]' : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-alt)] hover:text-[var(--color-text)]',
                )}
              >
                {t('common.more')}
                <motion.span animate={{ rotate: moreOpen ? 180 : 0 }} transition={{ duration: 0.18 }} className="inline-flex">
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </motion.span>
              </button>
              <AnimatePresence>
                {moreOpen && (
                  <motion.div
                    id="public-more-menu"
                    className="absolute right-0 top-[calc(100%+8px)] z-50 w-[280px] rounded-[14px] border border-[var(--color-border)] bg-[var(--color-surface)] p-2 shadow-[var(--shadow-lg)]"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {moreItems.map((item, i) => (
                      <div key={item.to} className={i < 2 ? 'xl:hidden' : undefined}>
                        <NavItem
                          item={item}
                          indicatorId="public-nav-more"
                          wide
                          onNavigate={() => setMoreOpen(false)}
                        />
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          <div className="hidden lg:flex items-center justify-end gap-2 ml-auto">
            <LanguageSelector />
            <ThemeToggle />
            <div className="w-px h-6 bg-[var(--color-border)] mx-1 hidden min-[1440px]:block" aria-hidden="true" />
            <Link to="/login" className="inline-flex h-10 items-center rounded-[10px] px-2 text-[13px] font-medium text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)] whitespace-nowrap">
              {t('nav.login')}
            </Link>
            <Link to="/register" className="shrink-0">
              <Button size="sm" magnetic rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>{t('nav.register')}</Button>
            </Link>
          </div>

          {/* Small-screen controls. */}
          <div className="flex lg:hidden items-center gap-2 ml-auto">
            <div className="hidden sm:block"><ThemeToggle /></div>
            <button
              className="inline-flex items-center justify-center h-10 w-10 rounded-[10px] text-[var(--color-text)] hover:bg-[var(--color-surface-alt)] transition-colors"
              aria-label={open ? t('common.closeMenu') : t('common.openMenu')}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)}
            >
              <motion.span animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.18 }} className="inline-flex">
                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </motion.span>
            </button>
          </div>
        </div>

        {/* Group B, wide desktop: the complete navigation on its own balanced row. */}
        <nav className="hidden min-[1440px]:flex flex-wrap items-center justify-center gap-x-1 gap-y-1 border-t border-[var(--color-border)] py-2" aria-label="Primary">
          {publicLinks.map((item) => (
            <NavItem key={item.to} item={item} indicatorId="public-nav-full" />
          ))}
        </nav>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="mobile-nav"
            className="lg:hidden border-t border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden"
            initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="container-wide py-4 flex flex-col gap-1 max-h-[calc(100dvh-76px)] overflow-y-auto" aria-label="Mobile">
              {publicLinks.map((item, i) => (
                <motion.div
                  key={item.to}
                  initial={reduce ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: reduce ? 0 : i * 0.025 }}
                >
                  <NavItem item={item} indicatorId="public-nav-mobile" mobile onNavigate={() => setOpen(false)} />
                </motion.div>
              ))}
              <div className="flex items-center gap-3 pt-4 mt-3 border-t border-[var(--color-border)] flex-wrap">
                <LanguageSelector />
                <div className="sm:hidden"><ThemeToggle /></div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-4">
                <Link to="/login" className="block"><Button variant="secondary" block>{t('nav.login')}</Button></Link>
                <Link to="/register" className="block"><Button block>{t('nav.register')}</Button></Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
