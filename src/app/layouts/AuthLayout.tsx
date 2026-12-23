import { Outlet, Link, useLocation } from 'react-router-dom';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ShieldCheck, MapPinned, ClipboardList, ArrowLeft } from 'lucide-react';
import { BrandMark } from '@/components/shared/Brand';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { LanguageSelector } from '@/components/shared/LanguageSelector';

export function AuthLayout() {
  const { t } = useTranslation();
  const location = useLocation();
  const reduce = useReducedMotion();

  return (
    <div className="min-h-dvh bg-[var(--color-bg)] text-[var(--color-text)] flex flex-col relative overflow-x-clip">
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute inset-0 bg-grid-pattern opacity-60" />
        <div className="absolute -top-24 right-[-6%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(66,183,165,0.16),transparent_70%)]" />
        <div className="absolute bottom-[-8%] left-[-4%] h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(8,126,139,0.12),transparent_72%)]" />
      </div>

      <header className="relative z-10 flex items-center justify-between gap-4 px-5 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center gap-4 min-w-0">
          <Link to="/" className="inline-flex items-center gap-3 min-w-0 group">
            <BrandMark size={36} />
            <span className="min-w-0">
              <span className="block text-[18px] font-bold text-[var(--color-text)] tracking-[-0.01em] leading-tight">{t('brand.name')}</span>
              <span className="hidden sm:block text-[11px] text-[var(--color-text-muted)] leading-tight mt-0.5">Public infrastructure platform</span>
            </span>
          </Link>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link to="/" className="hidden md:inline-flex items-center gap-2 text-[13px] font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text)] px-3 py-2 rounded-[10px] hover:bg-[var(--color-surface)] transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
          <LanguageSelector />
          <ThemeToggle />
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-start lg:items-center justify-center px-4 sm:px-6 py-6 sm:py-8">
        <div className="w-full max-w-[1160px] grid lg:grid-cols-2 gap-6 lg:gap-8 items-start lg:items-stretch">
          {/* Brand panel */}
          <motion.div
            initial={reduce ? false : { opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:flex flex-col justify-between rounded-[28px] p-10 xl:p-12 bg-[linear-gradient(160deg,#123B5D_0%,#0F5D72_48%,#087E8B_100%)] text-white relative overflow-hidden min-h-[620px] shadow-[var(--shadow-lg)]"
          >
            <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
              <div className="absolute -top-24 -right-16 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
              <div className="absolute bottom-0 left-0 right-0 h-56 bg-[radial-gradient(ellipse_at_bottom,rgba(66,183,165,0.35),transparent_70%)]" />
              <svg className="absolute inset-0 w-full h-full opacity-[0.16]" viewBox="0 0 600 700" fill="none">
                <path d="M-20 520 C 120 470 180 540 320 470 S 500 360 640 420" stroke="white" strokeWidth="1.2" />
                <path d="M-20 560 C 120 510 180 580 320 510 S 500 400 640 460" stroke="white" strokeWidth="1" />
                <circle cx="430" cy="210" r="90" stroke="white" strokeWidth="1" />
                <circle cx="430" cy="210" r="130" stroke="white" strokeWidth="0.8" />
                <circle cx="430" cy="210" r="5" fill="#42B7A5" />
                <path d="M430 120 L430 90 M520 210 L550 210 M430 300 L430 330 M340 210 L310 210" stroke="#E6A23C" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              <motion.div className="absolute right-10 top-20 rounded-[16px] bg-white/10 border border-white/15 backdrop-blur-sm px-4 py-3"
                animate={reduce ? undefined : { y: [0, -8, 0] }} transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}>
                <p className="text-[11px] text-white/65">Status</p>
                <p className="text-[13px] font-semibold mt-0.5 flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#42B7A5]" />Report tracked</p>
              </motion.div>
              <motion.div className="absolute right-14 bottom-28 rounded-[16px] bg-white/10 border border-white/15 backdrop-blur-sm px-4 py-3"
                animate={reduce ? undefined : { y: [0, 8, 0] }} transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}>
                <p className="text-[11px] text-white/65">Community</p>
                <p className="text-[13px] font-semibold mt-0.5">Transparent resolution</p>
              </motion.div>
            </div>

            <div className="relative">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-[12px] font-medium mb-8">
                <span className="h-1.5 w-1.5 rounded-full bg-[#42B7A5]" />
                Public infrastructure management
              </div>
              <h1 className="text-[38px] xl:text-[42px] font-bold leading-[1.12] tracking-[-0.02em] max-w-[440px]">
                {t('brand.tagline')}
              </h1>
              <p className="mt-5 text-[16px] text-white/80 leading-[1.8] max-w-[430px]">
                Report issues, coordinate maintenance, and keep public infrastructure transparent and accountable.
              </p>
            </div>

            <div className="relative mt-10 grid grid-cols-3 gap-4 max-w-[460px]">
              {[
                { icon: <ClipboardList className="h-4 w-4" />, label: 'Report', sub: 'Capture issues clearly' },
                { icon: <MapPinned className="h-4 w-4" />, label: 'Track', sub: 'Follow progress openly' },
                { icon: <ShieldCheck className="h-4 w-4" />, label: 'Resolve', sub: 'Close the loop' },
              ].map((item) => (
                <div key={item.label} className="rounded-[16px] bg-white/8 border border-white/12 p-4 backdrop-blur-[2px]">
                  <div className="h-9 w-9 rounded-[10px] bg-white/10 flex items-center justify-center text-[#9FE3D8] mb-3">{item.icon}</div>
                  <p className="text-[14px] font-semibold">{item.label}</p>
                  <p className="text-[12px] text-white/72 mt-1 leading-snug">{item.sub}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Form side */}
          <div className="flex items-center justify-center min-w-0">
            <div className="w-full max-w-[500px]">
              <div className="lg:hidden mb-6 rounded-[20px] p-6 bg-[linear-gradient(135deg,#123B5D_0%,#0C6472_100%)] text-white relative overflow-hidden">
                <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-white/10 blur-xl" aria-hidden="true" />
                <p className="text-[12px] font-medium text-white/70 mb-2">KaryaDrishti</p>
                <h2 className="text-[24px] font-bold leading-tight tracking-[-0.01em]">{t('brand.tagline')}</h2>
                <p className="mt-2 text-[13px] text-white/78 leading-relaxed">Transparent civic infrastructure reporting and maintenance.</p>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={location.pathname}
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Suspense fallback={null}><Outlet /></Suspense>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 px-6 py-5 text-center text-[13px] text-[var(--color-text-muted)]">
        © 2026 {t('brand.name')}. Academic project foundation.
      </footer>
    </div>
  );
}
