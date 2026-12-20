import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, Input, Button } from '@/components/ui';
import { ArrowLeft, Mail, Shield } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const item = (i: number) => reduce ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.28, delay: 0.04 + i * 0.04, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <Card padding="none" className="shadow-[var(--shadow-lg)] border-[var(--color-border)] overflow-hidden">
      <div className="p-7 sm:p-8">
        <motion.div {...item(0)} className="mb-7">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-action-soft)] text-[var(--color-action)] text-[11px] font-semibold mb-4 border border-[rgba(8,126,139,0.08)]">
            <Shield className="h-3.5 w-3.5" /> Account recovery
          </div>
          <h1 className="text-[30px] font-bold text-[var(--color-text)] tracking-[-0.02em] leading-tight">{t('auth.forgotTitle')}</h1>
          <p className="mt-2.5 text-[15px] text-[var(--color-text-muted)] leading-relaxed">{t('auth.forgotSubtitle')}</p>
        </motion.div>

        <div className="space-y-5">
          <motion.div {...item(1)}>
            <Input label={t('auth.email')} type="email" name="email" autoComplete="email" placeholder="you@example.com" required />
          </motion.div>
          <motion.div {...item(2)}>
            <Button block size="lg" type="button" leftIcon={<Mail className="h-4 w-4" />} title="Phase 1 visual foundation - not connected">{t('auth.sendReset')}</Button>
          </motion.div>
        </div>

        <motion.p {...item(3)} className="mt-6">
          <Link to="/login" className="inline-flex items-center gap-2 text-[14px] font-medium text-[var(--color-action)] hover:underline underline-offset-4">
            <ArrowLeft className="h-4 w-4" /> {t('auth.backToLogin')}
          </Link>
        </motion.p>
      </div>

      <motion.div {...item(4)} className="px-7 sm:px-8 py-4 bg-[var(--color-surface-alt)] border-t border-[var(--color-border)]">
        <p className="text-[12px] text-[var(--color-text-muted)] leading-relaxed">
          <span className="font-medium text-[var(--color-text)]">Phase 1 note:</span> {t('auth.authNote')}
        </p>
      </motion.div>
    </Card>
  );
}
