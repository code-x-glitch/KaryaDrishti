import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, MapPin } from 'lucide-react';
import { BrandMark } from '@/components/shared/Brand';

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="container-shell py-12">
        <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <BrandMark size={34} />
              <div>
                <p className="text-[17px] font-bold text-[var(--color-text)]">{t('brand.name')}</p>
                <p className="text-[12px] text-[var(--color-text-muted)]">{t('brand.tagline')}</p>
              </div>
            </div>
            <p className="text-[14px] text-[var(--color-text-muted)] leading-relaxed max-w-[320px]">
              A public infrastructure management platform connecting citizens, maintenance staff, and administrators.
            </p>
          </div>
          <div>
            <h3 className="text-[13px] font-semibold text-[var(--color-text)] uppercase tracking-[0.06em] mb-4">Platform</h3>
            <ul className="space-y-2.5 text-[14px] text-[var(--color-text-muted)]">
              <li><Link className="hover:text-[var(--color-action)]" to="/about">{t('nav.about')}</Link></li>
              <li><Link className="hover:text-[var(--color-action)]" to="/how-it-works">{t('nav.howItWorks')}</Link></li>
              <li><Link className="hover:text-[var(--color-action)]" to="/search-reports">{t('nav.searchReports')}</Link></li>
              <li><Link className="hover:text-[var(--color-action)]" to="/community-map">{t('nav.communityMap')}</Link></li>
              <li><Link className="hover:text-[var(--color-action)]" to="/maintenance-calendar">{t('nav.maintenanceCalendar')}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-[13px] font-semibold text-[var(--color-text)] uppercase tracking-[0.06em] mb-4">Resources</h3>
            <ul className="space-y-2.5 text-[14px] text-[var(--color-text-muted)]">
              <li><Link className="hover:text-[var(--color-action)]" to="/contact">{t('nav.contact')}</Link></li>
              <li><Link className="hover:text-[var(--color-action)]" to="/privacy-policy">{t('nav.privacy')}</Link></li>
              <li><Link className="hover:text-[var(--color-action)]" to="/terms">{t('nav.terms')}</Link></li>
              <li><Link className="hover:text-[var(--color-action)]" to="/login">{t('nav.login')}</Link></li>
              <li><Link className="hover:text-[var(--color-action)]" to="/register">{t('nav.register')}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-[13px] font-semibold text-[var(--color-text)] uppercase tracking-[0.06em] mb-4">{t('home.contactTitle')}</h3>
            <ul className="space-y-3 text-[14px] text-[var(--color-text-muted)]">
              <li className="flex gap-3"><MapPin className="h-4 w-4 mt-0.5 text-[var(--color-action)] shrink-0" /><span>Configured by deploying authority (placeholder)</span></li>
              <li className="flex gap-3"><Mail className="h-4 w-4 mt-0.5 text-[var(--color-action)] shrink-0" /><span>Official email: to be provided by project owner</span></li>
              <li className="flex gap-3"><Phone className="h-4 w-4 mt-0.5 text-[var(--color-action)] shrink-0" /><span>Official phone: to be provided by deploying authority</span></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-[var(--color-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-[var(--color-text-muted)]">
          <p>© {new Date().getFullYear()} {t('brand.name')}. Academic project foundation.</p>
          <p>Built for transparent public infrastructure management.</p>
        </div>
      </div>
    </footer>
  );
}
