import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, MapPin, ArrowUpRight } from 'lucide-react';
import { BrandMark } from '@/components/shared/Brand';
import { publicLinks } from './publicNavConfig';

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="container-wide py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-12">
          <div className="xl:col-span-4">
            <div className="flex items-center gap-3 mb-5">
              <BrandMark size={38} />
              <div>
                <p className="text-[18px] font-bold text-[var(--color-text)] tracking-[-0.01em]">{t('brand.name')}</p>
                <p className="text-[12px] text-[var(--color-text-muted)] mt-0.5">{t('brand.tagline')}</p>
              </div>
            </div>
            <p className="text-[14px] text-[var(--color-text-muted)] leading-[1.8] max-w-[340px]">
              A public infrastructure management platform connecting citizens, maintenance staff, and administrators for transparent civic action.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-action-soft)] text-[var(--color-action)] text-[12px] font-medium border border-[rgba(8,126,139,0.1)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-action)]" />
              Built for public accountability
            </div>
          </div>

          <div className="xl:col-span-2">
            <h3 className="text-[12px] font-semibold text-[var(--color-text)] uppercase tracking-[0.1em] mb-5">Platform</h3>
            <ul className="space-y-3 text-[14px] text-[var(--color-text-muted)]">
              {publicLinks.filter((l) => ['/about', '/how-it-works', '/search-reports', '/community-map', '/maintenance-calendar'].includes(l.to)).map((l) => (
                <li key={l.to}><Link className="hover:text-[var(--color-action)] transition-colors inline-flex items-center gap-1.5 group" to={l.to}>{t(l.key)}</Link></li>
              ))}
            </ul>
          </div>

          <div className="xl:col-span-2">
            <h3 className="text-[12px] font-semibold text-[var(--color-text)] uppercase tracking-[0.1em] mb-5">Resources</h3>
            <ul className="space-y-3 text-[14px] text-[var(--color-text-muted)]">
              {[
                { to: '/contact', label: t('nav.contact') },
                { to: '/privacy-policy', label: t('nav.privacy') },
                { to: '/terms', label: t('nav.terms') },
                { to: '/login', label: t('nav.login') },
                { to: '/register', label: t('nav.register') },
              ].map((l) => (
                <li key={l.to}><Link className="hover:text-[var(--color-action)] transition-colors" to={l.to}>{l.label}</Link></li>
              ))}
            </ul>
          </div>

          <div className="xl:col-span-4">
            <h3 className="text-[12px] font-semibold text-[var(--color-text)] uppercase tracking-[0.1em] mb-5">{t('home.contactTitle')}</h3>
            <ul className="space-y-4 text-[14px] text-[var(--color-text-muted)]">
              <li className="flex gap-3">
                <div className="h-9 w-9 rounded-[10px] bg-[var(--color-surface-alt)] border border-[var(--color-border)] flex items-center justify-center shrink-0 text-[var(--color-action)]"><MapPin className="h-4 w-4" /></div>
                <span className="pt-1.5 leading-relaxed">Configured by deploying authority (placeholder)</span>
              </li>
              <li className="flex gap-3">
                <div className="h-9 w-9 rounded-[10px] bg-[var(--color-surface-alt)] border border-[var(--color-border)] flex items-center justify-center shrink-0 text-[var(--color-action)]"><Mail className="h-4 w-4" /></div>
                <span className="pt-1.5 leading-relaxed">Official email to be provided by project owner</span>
              </li>
              <li className="flex gap-3">
                <div className="h-9 w-9 rounded-[10px] bg-[var(--color-surface-alt)] border border-[var(--color-border)] flex items-center justify-center shrink-0 text-[var(--color-action)]"><Phone className="h-4 w-4" /></div>
                <span className="pt-1.5 leading-relaxed">Official phone to be provided by deploying authority</span>
              </li>
            </ul>
            <Link to="/contact" className="mt-6 inline-flex items-center gap-2 text-[13px] font-semibold text-[var(--color-action)] hover:gap-2.5 transition-all">
              Go to contact page <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[var(--color-border)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[13px] text-[var(--color-text-muted)]">
          <p>© 2026 {t('brand.name')}. Academic project foundation.</p>
          <div className="flex items-center gap-4 flex-wrap">
            <Link to="/privacy-policy" className="hover:text-[var(--color-text)] transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-[var(--color-text)] transition-colors">Terms</Link>
            <span className="text-[var(--color-border-strong)]">|</span>
            <p>Transparent public infrastructure management.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
