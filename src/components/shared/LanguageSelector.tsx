import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { setLanguage } from '@/i18n';
import type { Language } from '@/types';

const langs: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'kn', label: 'ಕನ್ನಡ' },
  { value: 'hi', label: 'हिन्दी' },
];

export function LanguageSelector() {
  const { i18n, t } = useTranslation();
  return (
    <label className="inline-flex items-center gap-2 text-[var(--color-text-muted)]">
      <Languages className="h-4 w-4" aria-hidden="true" />
      <span className="sr-only">{t('common.language')}</span>
      <select
        value={i18n.language}
        onChange={(e) => setLanguage(e.target.value as Language)}
        className="h-9 pl-2 pr-7 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[13px] text-[var(--color-text)] appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--color-action-soft)] focus:border-[var(--color-action)]"
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23647789' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center' }}
        aria-label={t('common.language')}
      >
        {langs.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
      </select>
    </label>
  );
}
