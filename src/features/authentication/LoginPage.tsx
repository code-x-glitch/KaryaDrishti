import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, Input, Button, Checkbox } from '@/components/ui';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export function LoginPage() {
  const { t } = useTranslation();
  const [show, setShow] = useState(false);
  return (
    <Card padding="lg" className="shadow-[var(--shadow-md)]">
      <div className="mb-6">
        <h1 className="text-[26px] font-bold text-[var(--color-text)] tracking-[-0.01em]">{t('auth.loginTitle')}</h1>
        <p className="mt-2 text-[14px] text-[var(--color-text-muted)]">{t('auth.loginSubtitle')}</p>
      </div>
      <div className="space-y-4">
        <Input label={t('auth.email')} type="email" name="email" autoComplete="email" placeholder="you@example.com" required />
        <Input
          label={t('auth.password')}
          type={show ? 'text' : 'password'}
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          required
          rightSlot={
            <button type="button" onClick={() => setShow((v) => !v)} className="p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-text)]" aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />
        <div className="flex items-center justify-between gap-4">
          <Checkbox label="Remember me" name="remember" />
          <Link to="/forgot-password" className="text-[13px] font-medium text-[var(--color-action)] hover:underline">{t('auth.forgotPassword')}</Link>
        </div>
        <Button block type="button" title="Phase 1 visual foundation - authentication not connected">{t('auth.signIn')}</Button>
      </div>
      <p className="mt-5 text-[13px] text-[var(--color-text-muted)]">
        {t('auth.noAccount')} <Link to="/register" className="font-medium text-[var(--color-action)] hover:underline">{t('nav.register')}</Link>
      </p>
      <div className="mt-5 p-3 rounded-[10px] bg-[var(--color-surface-alt)] border border-[var(--color-border)] text-[12px] text-[var(--color-text-muted)]">
        {t('auth.authNote')}
      </div>
    </Card>
  );
}
