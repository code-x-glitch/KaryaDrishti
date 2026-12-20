import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, Input, Button } from '@/components/ui';

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  return (
    <Card padding="lg" className="shadow-[var(--shadow-md)]">
      <div className="mb-6">
        <h1 className="text-[26px] font-bold text-[var(--color-text)] tracking-[-0.01em]">{t('auth.forgotTitle')}</h1>
        <p className="mt-2 text-[14px] text-[var(--color-text-muted)]">{t('auth.forgotSubtitle')}</p>
      </div>
      <div className="space-y-4">
        <Input label={t('auth.email')} type="email" name="email" autoComplete="email" placeholder="you@example.com" required />
        <Button block type="button" title="Phase 1 visual foundation - not connected">{t('auth.sendReset')}</Button>
      </div>
      <p className="mt-5 text-[13px] text-[var(--color-text-muted)]">
        <Link to="/login" className="font-medium text-[var(--color-action)] hover:underline">{t('auth.backToLogin')}</Link>
      </p>
      <div className="mt-5 p-3 rounded-[10px] bg-[var(--color-surface-alt)] border border-[var(--color-border)] text-[12px] text-[var(--color-text-muted)]">
        {t('auth.authNote')}
      </div>
    </Card>
  );
}
