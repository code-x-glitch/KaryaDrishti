import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, Input, Button, Select, Checkbox } from '@/components/ui';
import { useState } from 'react';
import { Eye, EyeOff, UserPlus, Shield } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

export function RegisterPage() {
  const { t } = useTranslation();
  const [show, setShow] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const reduce = useReducedMotion();
  const item = (i: number) => reduce ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.28, delay: 0.03 + i * 0.035, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <Card padding="none" className="shadow-[var(--shadow-lg)] border-[var(--color-border)] overflow-hidden">
      <div className="p-7 sm:p-8">
        <motion.div {...item(0)} className="mb-7">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-action-soft)] text-[var(--color-action)] text-[11px] font-semibold mb-4 border border-[rgba(8,126,139,0.08)]">
            <Shield className="h-3.5 w-3.5" /> Create your KaryaDrishti account
          </div>
          <h1 className="text-[30px] font-bold text-[var(--color-text)] tracking-[-0.02em] leading-tight">{t('auth.registerTitle')}</h1>
          <p className="mt-2.5 text-[15px] text-[var(--color-text-muted)] leading-relaxed">{t('auth.registerSubtitle')}</p>
        </motion.div>

        <div className="space-y-5">
          <motion.div {...item(1)}>
            <Input label={t('auth.fullName')} name="fullName" autoComplete="name" placeholder="Your full name" required />
          </motion.div>
          <motion.div {...item(2)}>
            <Input label={t('auth.email')} type="email" name="email" autoComplete="email" placeholder="you@example.com" required />
          </motion.div>
          <motion.div {...item(3)}>
            <Select label="Account type" name="role" required options={[
              { value: 'citizen', label: 'Citizen' },
              { value: 'staff', label: 'Maintenance Staff (application)' },
            ]} placeholder="Select account type" hint="Administrator accounts are created by authorized process (later phase)." />
          </motion.div>
          <motion.div {...item(4)}>
            <Input
              label={t('auth.password')}
              type={show ? 'text' : 'password'}
              name="password"
              autoComplete="new-password"
              placeholder="Create a password"
              required
              rightSlot={
                <button type="button" onClick={() => setShow((v) => !v)} className="p-1.5 rounded-md text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-alt)] transition-colors" aria-label={show ? 'Hide password' : 'Show password'}>
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
            />
          </motion.div>
          <motion.div {...item(5)}>
            <Input
              label={t('auth.confirmPassword')}
              type={showConfirm ? 'text' : 'password'}
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Confirm password"
              required
              rightSlot={
                <button type="button" onClick={() => setShowConfirm((v) => !v)} className="p-1.5 rounded-md text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-alt)] transition-colors" aria-label={showConfirm ? 'Hide password' : 'Show password'}>
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
            />
          </motion.div>
          <motion.div {...item(6)} className="pt-1">
            <Checkbox label="I agree to the Terms of Use and Privacy Policy." name="terms" required />
          </motion.div>
          <motion.div {...item(7)}>
            <Button block size="lg" type="button" leftIcon={<UserPlus className="h-4 w-4" />} title="Phase 1 visual foundation - registration not connected">{t('auth.createAccount')}</Button>
          </motion.div>
        </div>

        <motion.p {...item(8)} className="mt-6 text-[14px] text-[var(--color-text-muted)]">
          {t('auth.haveAccount')}{' '}
          <Link to="/login" className="font-semibold text-[var(--color-action)] hover:underline underline-offset-4">{t('nav.login')}</Link>
        </motion.p>
      </div>

      <motion.div {...item(9)} className="px-7 sm:px-8 py-4 bg-[var(--color-surface-alt)] border-t border-[var(--color-border)]">
        <p className="text-[12px] text-[var(--color-text-muted)] leading-relaxed">
          <span className="font-medium text-[var(--color-text)]">Phase 1 note:</span> {t('auth.authNote')}
        </p>
      </motion.div>
    </Card>
  );
}
