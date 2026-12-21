import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, KeyRound, Mail, Shield } from 'lucide-react';
import { Card, Input, Button } from '@/components/ui';
import { useToast } from '@/components/feedback/Toast';
import { formatAuthError, requestPasswordReset, updatePassword } from '@/lib/api/auth';
import { supabase } from '@/lib/supabase';

const requestSchema = z.object({ email: z.string().trim().email('Enter a valid email address.') });
const resetSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters.').max(72),
  confirmPassword: z.string().min(8, 'Please confirm your password.'),
}).refine((v) => v.password === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match.' });

type RequestValues = z.infer<typeof requestSchema>;
type ResetValues = z.infer<typeof resetSchema>;

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const { notify } = useToast();
  const reduce = useReducedMotion();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [checkingRecovery, setCheckingRecovery] = useState(true);
  const [saving, setSaving] = useState(false);

  const requestForm = useForm<RequestValues>({ resolver: zodResolver(requestSchema), defaultValues: { email: '' } });
  const resetForm = useForm<ResetValues>({ resolver: zodResolver(resetSchema), defaultValues: { password: '', confirmPassword: '' } });

  useEffect(() => {
    let mounted = true;
    const detect = async () => {
      if (!supabase) { if (mounted) setCheckingRecovery(false); return; }
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      // Recovery/invite links create a session in browser after redirect.
      const hash = window.location.hash;
      const isRecovery = hash.includes('type=recovery') || hash.includes('type=invite') || hash.includes('type=magiclink');
      setRecoveryReady(Boolean(data.session) && (isRecovery || window.location.pathname === '/forgot-password'));
      setCheckingRecovery(false);
    };
    void detect();
    const { data: sub } = supabase?.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setRecoveryReady(true);
    }) ?? { data: { subscription: { unsubscribe: () => {} } } };
    return () => { mounted = false; sub.subscription.unsubscribe(); };
  }, []);

  const item = (i: number) => reduce ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.28, delay: 0.04 + i * 0.04, ease: [0.22, 1, 0.36, 1] as const } };

  const onRequest = async (values: RequestValues) => {
    setSaving(true);
    try {
      await requestPasswordReset(values.email);
      setSentTo(values.email.trim().toLowerCase());
      notify({ type: 'success', title: 'Reset email sent', message: 'If an account exists for this email, a password reset link has been sent.' });
    } catch (e) {
      notify({ type: 'error', title: 'Could not send reset email', message: formatAuthError(e) });
    } finally {
      setSaving(false);
    }
  };

  const onReset = async (values: ResetValues) => {
    setSaving(true);
    try {
      await updatePassword(values.password);
      notify({ type: 'success', title: 'Password updated', message: 'Your password has been updated. You can now sign in.' });
      resetForm.reset();
      setRecoveryReady(false);
    } catch (e) {
      notify({ type: 'error', title: 'Could not update password', message: formatAuthError(e) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card padding="none" className="shadow-[var(--shadow-lg)] border-[var(--color-border)] overflow-hidden">
      <div className="p-7 sm:p-8">
        <motion.div {...item(0)} className="mb-7">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-action-soft)] text-[var(--color-action)] text-[11px] font-semibold mb-4 border border-[rgba(8,126,139,0.08)]">
            <Shield className="h-3.5 w-3.5" /> {t('auth.accountRecovery', { defaultValue: 'Account recovery' })}
          </div>
          <h1 className="text-[30px] font-bold text-[var(--color-text)] tracking-[-0.02em] leading-tight">{recoveryReady ? t('auth.setNewPassword', { defaultValue: 'Set a new password' }) : t('auth.forgotTitle')}</h1>
          <p className="mt-2.5 text-[15px] text-[var(--color-text-muted)] leading-relaxed">
            {recoveryReady ? t('auth.setNewPasswordBody', { defaultValue: 'Choose a new password for your account.' }) : t('auth.forgotSubtitleReal', { defaultValue: 'Enter your email address and we will send a secure password reset link.' })}
          </p>
        </motion.div>

        {!checkingRecovery && recoveryReady ? (
          <form className="space-y-5" onSubmit={resetForm.handleSubmit(onReset)} noValidate>
            <motion.div {...item(1)}><Input label={t('auth.newPassword', { defaultValue: 'New password' })} type="password" autoComplete="new-password" required {...resetForm.register('password')} error={resetForm.formState.errors.password?.message} /></motion.div>
            <motion.div {...item(2)}><Input label={t('auth.confirmPassword')} type="password" autoComplete="new-password" required {...resetForm.register('confirmPassword')} error={resetForm.formState.errors.confirmPassword?.message} /></motion.div>
            <motion.div {...item(3)}><Button block size="lg" type="submit" loading={saving} leftIcon={<KeyRound className="h-4 w-4" />}>{t('auth.updatePassword', { defaultValue: 'Update password' })}</Button></motion.div>
          </form>
        ) : sentTo ? (
          <motion.div {...item(1)} className="rounded-[18px] border border-[rgba(22,132,91,0.2)] bg-[rgba(22,132,91,0.06)] p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-6 w-6 text-[#16845B] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-[18px] font-semibold text-[var(--color-text)]">{t('auth.resetEmailSent', { defaultValue: 'Check your email' })}</h2>
                <p className="mt-2 text-[14px] text-[var(--color-text-muted)] leading-relaxed">{t('auth.resetEmailSentBody', 'If an account exists for {{email}}, a password reset link has been sent.', { email: sentTo })}</p>
              </div>
            </div>
          </motion.div>
        ) : (
          <form className="space-y-5" onSubmit={requestForm.handleSubmit(onRequest)} noValidate>
            <motion.div {...item(1)}>
              <Input label={t('auth.email')} type="email" autoComplete="email" placeholder="you@example.com" required {...requestForm.register('email')} error={requestForm.formState.errors.email?.message} />
            </motion.div>
            <motion.div {...item(2)}>
              <Button block size="lg" type="submit" loading={saving} leftIcon={<Mail className="h-4 w-4" />}>{t('auth.sendReset')}</Button>
            </motion.div>
          </form>
        )}

        <motion.p {...item(3)} className="mt-6">
          <Link to="/login" className="inline-flex items-center gap-2 text-[14px] font-medium text-[var(--color-action)] hover:underline underline-offset-4">
            <ArrowLeft className="h-4 w-4" /> {t('auth.backToLogin')}
          </Link>
        </motion.p>
      </div>

      <motion.div {...item(4)} className="px-7 sm:px-8 py-4 bg-[var(--color-surface-alt)] border-t border-[var(--color-border)]">
        <p className="text-[12px] text-[var(--color-text-muted)] leading-relaxed">
          <span className="font-medium text-[var(--color-text)]">{t('common.note', { defaultValue: 'Note' })}:</span> {t('auth.resetNote', { defaultValue: 'For security, we do not confirm whether an email address is registered.' })}
        </p>
      </motion.div>
    </Card>
  );
}
