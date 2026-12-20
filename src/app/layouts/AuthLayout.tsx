import { Outlet, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BrandMark } from '@/components/shared/Brand';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { LanguageSelector } from '@/components/shared/LanguageSelector';

export function AuthLayout() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] flex flex-col">
      <header className="flex items-center justify-between gap-4 px-6 py-4">
        <Link to="/" className="inline-flex items-center gap-3">
          <BrandMark size={34} />
          <span className="text-[17px] font-bold text-[var(--color-text)]">{t('brand.name')}</span>
        </Link>
        <div className="flex items-center gap-3">
          <LanguageSelector />
          <ThemeToggle />
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-[1080px] grid lg:grid-cols-2 gap-8 items-stretch">
          <div className="hidden lg:flex flex-col justify-center rounded-[20px] p-10 bg-[linear-gradient(160deg,#123B5D_0%,#0C5E6E_55%,#087E8B_100%)] text-white relative overflow-hidden min-h-[520px]">
            <div className="absolute -top-20 -right-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute bottom-0 left-0 right-0 h-48 bg-[radial-gradient(ellipse_at_bottom,rgba(66,183,165,0.35),transparent_70%)]" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-[12px] font-medium mb-8">
                <span className="h-1.5 w-1.5 rounded-full bg-[#42B7A5]" />
                Public infrastructure management
              </div>
              <h1 className="text-[34px] font-bold leading-tight tracking-[-0.01em] max-w-[420px]">
                {t('brand.tagline')}
              </h1>
              <p className="mt-5 text-[15px] text-white/80 leading-relaxed max-w-[420px]">
                Report issues, coordinate maintenance, and keep public infrastructure transparent and accountable.
              </p>
              <div className="mt-10 grid grid-cols-3 gap-4 max-w-[420px]">
                {[
                  { label: 'Report', sub: 'Capture issues clearly' },
                  { label: 'Track', sub: 'Follow progress openly' },
                  { label: 'Resolve', sub: 'Close the loop' },
                ].map((item) => (
                  <div key={item.label} className="rounded-[12px] bg-white/8 border border-white/10 p-4">
                    <p className="text-[14px] font-semibold">{item.label}</p>
                    <p className="text-[12px] text-white/70 mt-1 leading-snug">{item.sub}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center">
            <div className="w-full max-w-[460px]">
              <Outlet />
            </div>
          </div>
        </div>
      </main>
      <footer className="px-6 py-5 text-center text-[13px] text-[var(--color-text-muted)]">
        © {new Date().getFullYear()} {t('brand.name')}. Academic project foundation.
      </footer>
    </div>
  );
}
