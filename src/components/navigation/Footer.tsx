import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, MapPin, ArrowUpRight } from 'lucide-react';
import { BrandMark } from '@/components/shared/Brand';
import { publicLinks } from './publicNavConfig';

export function Footer() {
  const { t } = useTranslation();

  const platformLinks = publicLinks.filter((link) =>
    [
      '/about',
      '/how-it-works',
      '/search-reports',
      '/community-map',
      '/maintenance-calendar',
    ].includes(link.to),
  );

  const resourceLinks = [
    { to: '/contact', label: t('nav.contact') },
    { to: '/privacy-policy', label: t('nav.privacy') },
    { to: '/terms', label: t('nav.terms') },
    { to: '/login', label: t('nav.login') },
    { to: '/register', label: t('nav.register') },
  ];

  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="container-wide py-14 sm:py-16 lg:py-20">
        <div className="grid items-start gap-x-8 gap-y-12 md:grid-cols-2 xl:grid-cols-12 xl:gap-x-10">
          {/* Brand and project description */}
          <div className="md:col-span-2 xl:col-span-4">
            <div className="mb-5 flex items-center gap-3">
              <BrandMark size={38} />
              <div>
                <p className="text-[18px] font-bold tracking-[-0.01em] text-[var(--color-text)]">
                  {t('brand.name')}
                </p>
                <p className="mt-0.5 text-[12px] text-[var(--color-text-muted)]">
                  {t('brand.tagline')}
                </p>
              </div>
            </div>

            <p className="max-w-[340px] text-[14px] leading-[1.8] text-[var(--color-text-muted)]">
              A public infrastructure management platform connecting citizens,
              maintenance staff, and administrators for transparent civic action.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[rgba(8,126,139,0.1)] bg-[var(--color-action-soft)] px-3 py-1.5 text-[12px] font-medium text-[var(--color-action)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-action)]" />
              Built for public accountability
            </div>
          </div>

          {/* Platform links */}
          <div className="xl:col-span-2">
            <h3 className="mb-6 border-b border-[var(--color-border)] pb-4 text-[12px] font-semibold uppercase tracking-[0.1em] text-[var(--color-text)]">
              Platform
            </h3>
            <ul className="space-y-3.5 text-[14px] text-[var(--color-text-muted)]">
              {platformLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    className="inline-flex items-center transition-colors hover:text-[var(--color-action)]"
                    to={link.to}
                  >
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resource links */}
          <div className="xl:col-span-2">
            <h3 className="mb-6 border-b border-[var(--color-border)] pb-4 text-[12px] font-semibold uppercase tracking-[0.1em] text-[var(--color-text)]">
              Resources
            </h3>
            <ul className="space-y-3.5 text-[14px] text-[var(--color-text-muted)]">
              {resourceLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    className="transition-colors hover:text-[var(--color-action)]"
                    to={link.to}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact information */}
          <div className="xl:col-span-4">
            <h3 className="mb-6 border-b border-[var(--color-border)] pb-4 text-[12px] font-semibold uppercase tracking-[0.1em] text-[var(--color-text)]">
              {t('home.contactTitle')}
            </h3>

            <ul className="space-y-4 text-[14px] text-[var(--color-text-muted)]">
              <li className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface-alt)] text-[var(--color-action)]">
                  <MapPin className="h-4 w-4" />
                </span>
                <span className="pt-1.5 leading-relaxed">
                  Configured by deploying authority (placeholder)
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface-alt)] text-[var(--color-action)]">
                  <Mail className="h-4 w-4" />
                </span>
                <span className="pt-1.5 leading-relaxed">
                  Official email to be provided by project owner
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface-alt)] text-[var(--color-action)]">
                  <Phone className="h-4 w-4" />
                </span>
                <span className="pt-1.5 leading-relaxed">
                  Official phone to be provided by deploying authority
                </span>
              </li>
            </ul>

            <Link
              to="/contact"
              className="mt-6 inline-flex items-center gap-2 text-[13px] font-semibold text-[var(--color-action)] transition-all hover:gap-2.5"
            >
              Go to contact page
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Footer legal and copyright row */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[var(--color-border)] pt-6 text-[13px] text-[var(--color-text-muted)] md:mt-16 md:flex-row md:items-center">
          <p>© 2026 {t('brand.name')}. Academic project foundation.</p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link
              to="/privacy-policy"
              className="transition-colors hover:text-[var(--color-text)]"
            >
              Privacy
            </Link>
            <Link
              to="/terms"
              className="transition-colors hover:text-[var(--color-text)]"
            >
              Terms
            </Link>
            <span aria-hidden="true" className="text-[var(--color-border-strong)]">
              |
            </span>
            <p>Transparent public infrastructure management.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
