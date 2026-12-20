import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, Input, Button, Checkbox } from '@/components/ui';
import { useState } from 'react';
import { Eye, EyeOff, LogIn, Shield } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

export function LoginPage() {
  const { t } = useTranslation();
  const [show, setShow] = useState(false);
  const reduce = useReducedMotion();
  const item = (i: number) => reduce ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.28, delay: 0.04 + i * 0.04, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <Card padding="none" className="shadow-[var(--shadow-lg)] border-[var(--color-border)] overflow-hidden">
      <div className="p-7 sm:p-8">
        <motion.div {...item(0)} className="mb-7">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-action-soft)] text-[var(--color-action)] text-[11px] font-semibold mb-4 border border-[rgba(8,126,139,0.08)]">
            <Shield className="h-3.5 w-3.5" /> Secure account access
          </div>
          <h1 className="text-[30px] font-bold text-[var(--color-text)] tracking-[-0.02em] leading-tight">{t('auth.loginTitle')}</h1>
          <p className="mt-2.5 text-[15px] text-[var(--color-text-muted)] leading-relaxed">{t('auth.loginSubtitle')}</p>
        </motion.div>

        <div className="space-y-5">
          <motion.div {...item(1)}>
            <Input label={t('auth.email')} type="email" name="email" autoComplete="email" placeholder="you@example.com" required />
          </motion.div>
          <motion.div {...item(2)}>
            <Input
              label={t('auth.password')}
              type={show ? 'text' : 'password'}
              name="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              required
              rightSlot={
                <button type="button" onClick={() => setShow((v) => !v)} className="p-1.5 rounded-md text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-alt)] transition-colors" aria-label={show ? 'Hide password' : 'Show password'}>
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
            />
          </motion.div>
          <motion.div {...item(3)} className="flex items-center justify-between gap-4 flex-wrap">
            <Checkbox label="Remember me" name="remember" />
            <Link to="/forgot-password" className="text-[13px] font-medium text-[var(--color-action)] hover:underline underline-offset-4">{t('auth.forgotPassword')}</Link>
          </motion.div>
          <motion.div {...item(4)}>
            <Button block size="lg" type="button" leftIcon={<LogIn className="h-4 w-4" />} title="Phase 1 visual foundation - authentication not connected">{t('auth.signIn')}</Button>
          </motion.div>
        </div>

        <motion.p {...item(5)} className="mt-6 text-[14px] text-[var(--color-text-muted)]">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="font-semibold text-[var(--color-action)] hover:underline underline-offset-4">{t('nav.register')}</Link>
        </motion.p>
      </div>

      <motion.div {...item(6)} className="px-7 sm:px-8 py-4 bg-[var(--color-surface-alt)] border-t border-[var(--color-border)]">
        <p className="text-[12px] text-[var(--color-text-muted)] leading-relaxed">
          <span className="font-medium text-[var(--color-text)]">Phase 1 note:</span> {t('auth.authNote')}
        </p>
      </motion.div>
    </Card>
  );
}
