
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Mail,
  Shield,
} from 'lucide-react';

import { Card, Input, Button } from '@/components/ui';
import { useToast } from '@/components/feedback/Toast';
import {
  formatAuthError,
  requestPasswordReset,
  updatePassword,
} from '@/lib/api/auth';
import { supabase } from '@/lib/supabase';

const requestSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
});

const resetSchema = z.object({
  password: z.string()
    .min(8, 'Password must be at least 8 characters.')
    .max(72, 'Password must not exceed 72 characters.'),
  confirmPassword: z.string()
    .min(8, 'Please confirm your password.'),
}).refine(
  (values) => values.password === values.confirmPassword,
  {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  },
);

type RequestValues = z.infer<typeof requestSchema>;
type ResetValues = z.infer<typeof resetSchema>;

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const { notify } = useToast();
  const reduce = useReducedMotion();

  const [sentTo, setSentTo] = useState<string | null>(null);
  const [recoveryEmail, setRecoveryEmail] = useState<string | null>(null);
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [checkingRecovery, setCheckingRecovery] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetComplete, setResetComplete] = useState(false);

  const requestForm = useForm<RequestValues>({
    resolver: zodResolver(requestSchema),
    defaultValues: { email: '' },
  });

  const resetForm = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  
useEffect(() => {
  if (!supabase) {
    setCheckingRecovery(false);
    return;
  }

  const client = supabase;
  let mounted = true;

  const activateRecovery = async () => {
    try {
      const { data: sessionData, error: sessionError } =
        await client.auth.getSession();

      if (sessionError) throw sessionError;

      if (!sessionData.session) return;

      const { data: userData, error: userError } =
        await client.auth.getUser();

      if (userError) throw userError;

      const email = userData.user?.email?.trim().toLowerCase();

      if (!email || !mounted) return;

      setRecoveryEmail(email);
      setRecoveryReady(true);
    } catch (error) {
      console.error('Recovery session verification failed:', error);
    } finally {
      if (mounted) setCheckingRecovery(false);
    }
  };

  const { data: authListener } = client.auth.onAuthStateChange(
    (event) => {
      if (event === 'PASSWORD_RECOVERY') {
        void activateRecovery();
      }
    },
  );

  const hashParams = new URLSearchParams(
    window.location.hash.replace(/^#/, ''),
  );

  const queryParams = new URLSearchParams(window.location.search);

  const isRecoveryLink =
    hashParams.get('type') === 'recovery' ||
    queryParams.get('type') === 'recovery' ||
    Boolean(window.location.search.includes('code='));

  if (isRecoveryLink) {
    void activateRecovery();
  } else {
    setCheckingRecovery(false);
  }

  return () => {
    mounted = false;
    authListener.subscription.unsubscribe();
  };
}, []);


  const item = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.28,
            delay: 0.04 + i * 0.04,
            ease: [0.22, 1, 0.36, 1] as const,
          },
        };

  const onRequest = async (values: RequestValues) => {
    setSaving(true);

    try {
      const email = values.email.trim().toLowerCase();

      await requestPasswordReset(email);

      setSentTo(email);

      notify({
        type: 'success',
        title: 'Reset email sent',
        message: 'Check your email for the secure password reset link.',
      });
    } catch (error) {
      notify({
        type: 'error',
        title: 'Could not send reset email',
        message: formatAuthError(error),
      });
    } finally {
      setSaving(false);
    }
  };

  const onReset = async (values: ResetValues) => {
    if (!recoveryEmail) {
      notify({
        type: 'error',
        title: 'Recovery session missing',
        message: 'Request a new password reset link.',
      });
      return;
    }

    setSaving(true);

    try {
      await updatePassword(values.password, recoveryEmail);

      // End the recovery session so the user can sign in normally.
      if (supabase) {
        const { error } = await supabase.auth.signOut({ scope: 'local' });
        if (error) {
          console.error('Could not clear recovery session:', error);
        }
      }

      setRecoveryReady(false);
      setRecoveryEmail(null);
      setResetComplete(true);
      resetForm.reset();

      notify({
        type: 'success',
        title: 'Password updated',
        message: 'Your password has been updated successfully. Sign in using your new password.',
      });
    } catch (error) {
      notify({
        type: 'error',
        title: 'Could not update password',
        message: formatAuthError(error),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      padding="none"
      className="shadow-[var(--shadow-lg)] border-[var(--color-border)] overflow-hidden"
    >
      <div className="p-7 sm:p-8">
        <motion.div {...item(0)} className="mb-7">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-action-soft)] text-[var(--color-action)] text-[11px] font-semibold mb-4 border border-[rgba(8,126,139,0.08)]">
            <Shield className="h-3.5 w-3.5" />
            {t('auth.accountRecovery', {
              defaultValue: 'Account recovery',
            })}
          </div>

          <h1 className="text-[30px] font-bold text-[var(--color-text)] tracking-[-0.02em] leading-tight">
            {recoveryReady
              ? t('auth.setNewPassword', {
                  defaultValue: 'Set a new password',
                })
              : resetComplete
                ? 'Password updated'
                : t('auth.forgotTitle')}
          </h1>

          <p className="mt-2.5 text-[15px] text-[var(--color-text-muted)] leading-relaxed">
            {recoveryReady
              ? 'Set a new password for the verified account below.'
              : resetComplete
                ? 'You can now sign in using your new password.'
                : t('auth.forgotSubtitleReal', {
                    defaultValue:
                      'Enter your email address and we will send a secure password reset link.',
                  })}
          </p>
        </motion.div>

        {!checkingRecovery && recoveryReady && recoveryEmail ? (
          <form
            className="space-y-5"
            onSubmit={resetForm.handleSubmit(onReset)}
            noValidate
          >
            <div className="rounded-lg border border-[var(--color-border)] p-3 text-sm">
              **Recovery account:** {recoveryEmail}
            </div>

            <motion.div {...item(1)}>
              <Input
                label={t('auth.newPassword', {
                  defaultValue: 'New password',
                })}
                type="password"
                autoComplete="new-password"
                required
                {...resetForm.register('password')}
                error={resetForm.formState.errors.password?.message}
              />
            </motion.div>

            <motion.div {...item(2)}>
              <Input
                label={t('auth.confirmPassword')}
                type="password"
                autoComplete="new-password"
                required
                {...resetForm.register('confirmPassword')}
                error={
                  resetForm.formState.errors.confirmPassword?.message
                }
              />
            </motion.div>

            <motion.div {...item(3)}>
              <Button
                block
                size="lg"
                type="submit"
                loading={saving}
                leftIcon={<KeyRound className="h-4 w-4" />}
              >
                Update password
              </Button>
            </motion.div>
          </form>
        ) : checkingRecovery ? (
          <p className="text-sm text-[var(--color-text-muted)]">
            Checking your recovery link...
          </p>
        ) : resetComplete ? (
          <div className="rounded-[18px] border border-[rgba(22,132,91,0.2)] bg-[rgba(22,132,91,0.06)] p-6">
            <CheckCircle2 className="h-6 w-6 text-[#16845B] mb-3" />
            Your password was updated. Please sign in with your new password.
          </div>
        ) : sentTo ? (
          <div className="rounded-[18px] border border-[rgba(22,132,91,0.2)] bg-[rgba(22,132,91,0.06)] p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-6 w-6 text-[#16845B] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-[18px] font-semibold text-[var(--color-text)]">
                  Check your email
                </h2>
                <p className="mt-2 text-[14px] text-[var(--color-text-muted)] leading-relaxed">
                  A password reset link has been requested for {sentTo}.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <form
            className="space-y-5"
            onSubmit={requestForm.handleSubmit(onRequest)}
            noValidate
          >
            <motion.div {...item(1)}>
              <Input
                label={t('auth.email')}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                {...requestForm.register('email')}
                error={requestForm.formState.errors.email?.message}
              />
            </motion.div>

            <motion.div {...item(2)}>
              <Button
                block
                size="lg"
                type="submit"
                loading={saving}
                leftIcon={<Mail className="h-4 w-4" />}
              >
                {t('auth.sendReset')}
              </Button>
            </motion.div>
          </form>
        )}

        <motion.p {...item(3)} className="mt-6">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-[14px] font-medium text-[var(--color-action)] hover:underline underline-offset-4"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('auth.backToLogin')}
          </Link>
        </motion.p>
      </div>

      <motion.div
        {...item(4)}
        className="px-7 sm:px-8 py-4 bg-[var(--color-surface-alt)] border-t border-[var(--color-border)]"
      >
        <p className="text-[12px] text-[var(--color-text-muted)] leading-relaxed">
          <span className="font-medium text-[var(--color-text)]">
            {t('common.note', { defaultValue: 'Note' })}:
          </span>{' '}
          Password recovery requires a valid recovery link for the account.
        </p>
      </motion.div>
    </Card>
  );
}
