import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, Input, Button, Select, Checkbox } from '@/components/ui';

export function RegisterPage() {
  const { t } = useTranslation();
  return (
    <Card padding="lg" className="shadow-[var(--shadow-md)]">
      <div className="mb-6">
        <h1 className="text-[26px] font-bold text-[var(--color-text)] tracking-[-0.01em]">{t('auth.registerTitle')}</h1>
        <p className="mt-2 text-[14px] text-[var(--color-text-muted)]">{t('auth.registerSubtitle')}</p>
      </div>
      <div className="space-y-4">
        <Input label={t('auth.fullName')} name="fullName" autoComplete="name" placeholder="Your full name" required />
        <Input label={t('auth.email')} type="email" name="email" autoComplete="email" placeholder="you@example.com" required />
        <Select label="Account type" name="role" required options={[
          { value: 'citizen', label: 'Citizen' },
          { value: 'staff', label: 'Maintenance Staff (application)' },
        ]} placeholder="Select account type" hint="Administrator accounts are created by authorized process (later phase)." />
        <Input label={t('auth.password')} type="password" name="password" autoComplete="new-password" placeholder="Create a password" required />
        <Input label={t('auth.confirmPassword')} type="password" name="confirmPassword" autoComplete="new-password" placeholder="Confirm password" required />
        <Checkbox label="I agree to the Terms of Use and Privacy Policy." name="terms" required />
        <Button block type="button" title="Phase 1 visual foundation - registration not connected">{t('auth.createAccount')}</Button>
      </div>
      <p className="mt-5 text-[13px] text-[var(--color-text-muted)]">
        {t('auth.haveAccount')} <Link to="/login" className="font-medium text-[var(--color-action)] hover:underline">{t('nav.login')}</Link>
      </p>
      <div className="mt-5 p-3 rounded-[10px] bg-[var(--color-surface-alt)] border border-[var(--color-border)] text-[12px] text-[var(--color-text-muted)]">
        {t('auth.authNote')}
      </div>
    </Card>
  );
}
