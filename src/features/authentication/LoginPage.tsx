import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, useReducedMotion } from 'framer-motion';
import { Eye, EyeOff, LogIn, Shield } from 'lucide-react';
import { Card, Input, Button, Checkbox } from '@/components/ui';
import { useToast } from '@/components/feedback/Toast';
import { useAuth } from '@/app/providers/AuthProvider';
import { formatAuthError, getProfile, roleHomePath, signInWithPassword } from '@/lib/api/auth';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

type Values = z.infer<typeof schema>;

export function LoginPage() {
  const { t } = useTranslation();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { refreshProfile } = useAuth();
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const reduce = useReducedMotion();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });
  const item = (i: number) => reduce ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.28, delay: 0.04 + i * 0.04, ease: [0.22, 1, 0.36, 1] as const } };

  const onSubmit = async (values: Values) => {
    setSubmitting(true);
    try {
      const { user } = await signInWithPassword(values.email, values.password);
      if (!user) throw new Error('Unable to sign in.');
      const profile = await getProfile(user.id);
      await refreshProfile();
      if (!profile) {
        notify({ type: 'warning', title: 'Profile not found', message: 'Your account signed in, but no application profile was found. Please contact support.' });
        return;
      }
      if (profile.account_status === 'suspended') {
        notify({ type: 'error', title: 'Account suspended', message: 'Your account is suspended. Please contact the administrator.' });
        return;
      }
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from || roleHomePath(profile.role), { replace: true });
    } catch (e) {
      notify({ type: 'error', title: 'Sign-in failed', message: formatAuthError(e) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card padding="none" className="shadow-[var(--shadow-lg)] border-[var(--color-border)] overflow-hidden">
      <div className="p-7 sm:p-8">
        <motion.div {...item(0)} className="mb-7">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-action-soft)] text-[var(--color-action)] text-[11px] font-semibold mb-4 border border-[rgba(8,126,139,0.08)]">
            <Shield className="h-3.5 w-3.5" /> {t('auth.secureAccess', { defaultValue: 'Secure account access' })}
          </div>
          <h1 className="text-[30px] font-bold text-[var(--color-text)] tracking-[-0.02em] leading-tight">{t('auth.loginTitle')}</h1>
          <p className="mt-2.5 text-[15px] text-[var(--color-text-muted)] leading-relaxed">{t('auth.loginSubtitle')}</p>
        </motion.div>

        <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <motion.div {...item(1)}>
            <Input label={t('auth.email')} type="email" autoComplete="email" placeholder="you@example.com" required {...form.register('email')} error={form.formState.errors.email?.message} />
          </motion.div>
          <motion.div {...item(2)}>
            <Input label={t('auth.password')} type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" required {...form.register('password')} error={form.formState.errors.password?.message}
              rightSlot={<button type="button" onClick={() => setShow((v) => !v)} className="p-1.5 rounded-md text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>} />
          </motion.div>
          <motion.div {...item(3)} className="flex items-center justify-between gap-4 flex-wrap">
            <Checkbox label={t('auth.rememberMe', { defaultValue: 'Remember me' })} name="remember" />
            <Link to="/forgot-password" className="text-[13px] font-medium text-[var(--color-action)] hover:underline underline-offset-4">{t('auth.forgotPassword')}</Link>
          </motion.div>
          <motion.div {...item(4)}>
            <Button block size="lg" type="submit" loading={submitting} leftIcon={<LogIn className="h-4 w-4" />}>{t('auth.signIn')}</Button>
          </motion.div>
        </form>

        <motion.p {...item(5)} className="mt-6 text-[14px] text-[var(--color-text-muted)]">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="font-semibold text-[var(--color-action)] hover:underline underline-offset-4">{t('nav.register')}</Link>
        </motion.p>
        <motion.p {...item(6)} className="mt-3 text-[13px] text-[var(--color-text-muted)]">
          {t('auth.directStaffStatusPrompt', { defaultValue: 'Applied as maintenance staff?' })}{' '}
          <Link to="/application-status" className="font-semibold text-[var(--color-action)] hover:underline underline-offset-4">{t('staffApp.checkStatus', { defaultValue: 'Check application status' })}</Link>
        </motion.p>
      </div>

      <motion.div {...item(7)} className="px-7 sm:px-8 py-4 bg-[var(--color-surface-alt)] border-t border-[var(--color-border)]">
        <p className="text-[12px] text-[var(--color-text-muted)] leading-relaxed">
          <span className="font-medium text-[var(--color-text)]">{t('common.note', { defaultValue: 'Note' })}:</span> {t('auth.loginNote', { defaultValue: 'Use your registered email and password. Access is granted based on your verified account role.' })}
        </p>
      </motion.div>
    </Card>
  );
}
