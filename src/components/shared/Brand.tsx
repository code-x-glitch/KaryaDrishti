import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

/**
 * Official logo placeholder. The real logo file was not found in the workspace.
 * DO NOT replace with a generated logo. Replace the SVG below with the supplied
 * official asset when it is provided, preserving original design/colors/proportions.
 */
export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id="kd-mark" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#087E8B" />
          <stop offset="1" stopColor="#123B5D" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="20" fill="url(#kd-mark)" />
      <circle cx="24" cy="24" r="20" stroke="rgba(255,255,255,0.25)" />
      <path d="M24 14v10l6.5 3.8" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="24" cy="24" r="2.2" fill="#42B7A5" />
      <path d="M15.5 31.5C17.5 34 20.5 35.5 24 35.5c3.5 0 6.5-1.5 8.5-4" stroke="rgba(255,255,255,0.7)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M34 16l2-2M14 16l-2-2M24 11V9" stroke="rgba(230,162,60,0.9)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Brand({ to = '/', showTagline = false }: { to?: string; showTagline?: boolean }) {
  const { t } = useTranslation();
  return (
    <Link to={to} className="inline-flex items-center gap-3 min-w-0" aria-label={`${t('brand.name')} home`}>
      <BrandMark />
      <span className="min-w-0">
        <span className="block text-[18px] font-bold tracking-[-0.01em] text-[var(--color-text)] leading-tight">{t('brand.name')}</span>
        {showTagline && <span className="block text-[11px] text-[var(--color-text-muted)] leading-tight mt-0.5 hidden sm:block">{t('brand.tagline')}</span>}
      </span>
    </Link>
  );
}
