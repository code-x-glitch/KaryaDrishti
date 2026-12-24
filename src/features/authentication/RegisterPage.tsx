import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Copy, Eye, EyeOff, Shield, UserPlus, Wrench } from 'lucide-react';
import { Card, Input, Button, Checkbox } from '@/components/ui';
import { useToast } from '@/components/feedback/Toast';
import { formatAuthError, roleHomePath, signUpCitizen } from '@/lib/api/auth';
import { submitDirectStaffApplication } from '@/lib/api/staffApplications';
import { supabase } from '@/lib/supabase';
import { StaffApplicationForm } from './components/StaffApplicationForm';
import type { StaffApplicationFormValues } from '@/lib/validation/staffApplication';

const citizenSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.').max(120),
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(72, 'Password is too long.'),
  confirmPassword: z.string().min(8, 'Please confirm your password.'),
  terms: z.boolean().refine((v) => v === true, { message: 'You must accept the terms to continue.' }),
}).refine((v) => v.password === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match.' });

type CitizenValues = z.infer<typeof citizenSchema>;
type AccountChoice = 'citizen' | 'staff';

export function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { notify } = useToast();
  const reduce = useReducedMotion();
  const [choice, setChoice] = useState<AccountChoice | null>(null);
  const [show, setShow] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [directResult, setDirectResult] = useState<{ applicationId: string; statusToken?: string; email: string } | null>(null);
  const [citizenResult, setCitizenResult] = useState<{ email: string; needsConfirmation: boolean } | null>(null);

  const citizenForm = useForm<CitizenValues>({
    resolver: zodResolver(citizenSchema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '', terms: false },
  });

  const item = (i: number) => reduce ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.28, delay: 0.03 + i * 0.035, ease: [0.22, 1, 0.36, 1] as const } };

  const onCitizenSubmit = async (values: CitizenValues) => {
    setSubmitting(true);
    try {
      const data = await signUpCitizen({ fullName: values.fullName, email: values.email, password: values.password });
      const needsConfirmation = !data.session;
      setCitizenResult({ email: values.email.trim().toLowerCase(), needsConfirmation });
      notify({
        type: 'success',
        title: needsConfirmation ? 'Registration submitted' : 'Account created',
        message: needsConfirmation ? 'Check your email to confirm your account before signing in.' : 'Your citizen account is ready.',
      });
      if (data.session && data.user) {
        // Profile row is created by DB trigger. Fetch role home after a short delay.
        const profile = supabase ? (await supabase.from('profiles').select('role').eq('id', data.user.id).maybeSingle()).data : null;
        navigate(roleHomePath((profile?.role as 'citizen' | 'staff' | 'admin') || 'citizen'), { replace: true });
      }
    } catch (e) {
      notify({ type: 'error', title: 'Registration failed', message: formatAuthError(e) });
    } finally {
      setSubmitting(false);
    }
  };

  const onDirectStaffSubmit = async (values: StaffApplicationFormValues) => {
    setSubmitting(true);
    try {
      const result = await submitDirectStaffApplication({
        applicationSource: 'direct_registration',
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        address: values.address,
        skills: values.skills,
        experienceYears: Number(values.experienceYears),
        qualifications: values.qualifications || undefined,
        preferredCategories: values.preferredCategories || [],
        message: values.message || undefined,
        password: values.password || '',
      });
      setDirectResult({ applicationId: result.applicationId, statusToken: result.statusToken, email: values.email.trim().toLowerCase() });
      notify({ type: 'success', title: 'Application submitted', message: 'Your maintenance staff application is pending administrator review.' });
    } catch (e) {
      notify({ type: 'error', title: 'Could not submit application', message: formatAuthError(e) });
    } finally {
      setSubmitting(false);
    }
  };

  const copyToken = async () => {
    if (!directResult?.statusToken) return;
    try {
      await navigator.clipboard.writeText(directResult.statusToken);
      notify({ type: 'success', title: 'Status token copied', message: 'Store it safely. It is shown only once.' });
    } catch {
      notify({ type: 'warning', title: 'Copy failed', message: 'Please copy the token manually.' });
    }
  };

  return (
    <Card padding="none" className="shadow-[var(--shadow-lg)] border-[var(--color-border)] overflow-hidden">
      <div className="p-7 sm:p-8">
        <motion.div {...item(0)} className="mb-7">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-action-soft)] text-[var(--color-action)] text-[11px] font-semibold mb-4 border border-[rgba(8,126,139,0.08)]">
            <Shield className="h-3.5 w-3.5" /> {t('auth.createAccountSecure', { defaultValue: 'Create a KaryaDrishti account' })}
          </div>
          <h1 className="text-[30px] font-bold text-[var(--color-text)] tracking-[-0.02em] leading-tight">{t('auth.registerTitle')}</h1>
          <p className="mt-2.5 text-[15px] text-[var(--color-text-muted)] leading-relaxed">{t('auth.registerSubtitle')}</p>
        </motion.div>

        {!choice && (
          <motion.div {...item(1)} className="space-y-4">
            <p className="text-[14px] font-medium text-[var(--color-text)]">{t('auth.chooseAccountType', { defaultValue: 'Choose account type' })}</p>
            <div className="grid gap-4">
              <button type="button" onClick={() => setChoice('citizen')} className="text-left rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 hover:border-[color-mix(in_srgb,var(--color-action)_35%,var(--color-border))] hover:shadow-[var(--shadow-sm)] transition-all">
                <div className="flex items-start gap-4">
                  <div className="h-11 w-11 rounded-[12px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center shrink-0"><UserPlus className="h-5 w-5" /></div>
                  <div>
                    <p className="text-[16px] font-semibold text-[var(--color-text)]">{t('auth.citizenAccount', { defaultValue: 'Citizen' })}</p>
                    <p className="mt-1 text-[14px] text-[var(--color-text-muted)] leading-relaxed">{t('auth.citizenAccountDesc', { defaultValue: 'Report infrastructure issues, track progress, and use the citizen dashboard. No administrator approval required.' })}</p>
                  </div>
                </div>
              </button>
              <button type="button" onClick={() => setChoice('staff')} className="text-left rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 hover:border-[color-mix(in_srgb,var(--color-action)_35%,var(--color-border))] hover:shadow-[var(--shadow-sm)] transition-all">
                <div className="flex items-start gap-4">
                  <div className="h-11 w-11 rounded-[12px] bg-[rgba(230,162,60,0.12)] text-[#C7851C] dark:text-[var(--color-amber)] flex items-center justify-center shrink-0"><Wrench className="h-5 w-5" /></div>
                  <div>
                    <p className="text-[16px] font-semibold text-[var(--color-text)]">{t('auth.staffAccount', { defaultValue: 'Maintenance Staff' })}</p>
                    <p className="mt-1 text-[14px] text-[var(--color-text-muted)] leading-relaxed">{t('auth.staffAccountDesc', { defaultValue: 'Apply to join the maintenance team. Your application is reviewed by an administrator before staff access is granted.' })}</p>
                  </div>
                </div>
              </button>
            </div>
            <p className="text-[12px] text-[var(--color-text-muted)] leading-relaxed">{t('auth.adminNotPublic', { defaultValue: 'Administrator accounts are not created through public registration.' })}</p>
          </motion.div>
        )}

        {choice && !citizenResult && !directResult && (
          <motion.div {...item(1)} className="space-y-5">
            <button type="button" onClick={() => setChoice(null)} className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--color-action)] hover:underline underline-offset-4">
              <ArrowLeft className="h-4 w-4" /> {t('common.back')}
            </button>

            {choice === 'citizen' && (
              <form className="space-y-5" onSubmit={citizenForm.handleSubmit(onCitizenSubmit)} noValidate>
                <Input label={t('auth.fullName')} autoComplete="name" placeholder="Your full name" required {...citizenForm.register('fullName')} error={citizenForm.formState.errors.fullName?.message} />
                <Input label={t('auth.email')} type="email" autoComplete="email" placeholder="you@example.com" required {...citizenForm.register('email')} error={citizenForm.formState.errors.email?.message} />
                <Input label={t('auth.password')} type={show ? 'text' : 'password'} autoComplete="new-password" placeholder="Create a password" required {...citizenForm.register('password')} error={citizenForm.formState.errors.password?.message}
                  rightSlot={<button type="button" onClick={() => setShow((v) => !v)} className="p-1.5 rounded-md text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>} />
                <Input label={t('auth.confirmPassword')} type={showConfirm ? 'text' : 'password'} autoComplete="new-password" placeholder="Confirm password" required {...citizenForm.register('confirmPassword')} error={citizenForm.formState.errors.confirmPassword?.message}
                  rightSlot={<button type="button" onClick={() => setShowConfirm((v) => !v)} className="p-1.5 rounded-md text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]" aria-label={showConfirm ? 'Hide password' : 'Show password'}>{showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>} />
                <div>
                  <Checkbox label={t('auth.termsLabel', { defaultValue: 'I agree to the Terms of Use and Privacy Policy.' })} {...citizenForm.register('terms')} />
                  {citizenForm.formState.errors.terms?.message && <p className="mt-1.5 text-[12px] text-[#C44545]">{citizenForm.formState.errors.terms.message}</p>}
                </div>
                <Button block size="lg" type="submit" loading={submitting} leftIcon={<UserPlus className="h-4 w-4" />}>{t('auth.createAccount')}</Button>
              </form>
            )}

            {choice === 'staff' && (
              <div>
                <div className="mb-5 rounded-[14px] border border-[rgba(230,162,60,0.25)] bg-[rgba(230,162,60,0.08)] p-4">
                  <p className="text-[14px] font-medium text-[var(--color-text)]">{t('auth.staffApplyTitle', { defaultValue: 'Maintenance staff application' })}</p>
                  <p className="mt-1 text-[13px] text-[var(--color-text-muted)] leading-relaxed">{t('auth.staffApplyDesc', { defaultValue: 'Submit your details for administrator review. You will not receive citizen or staff dashboard access until an administrator approves your application.' })}</p>
                </div>
                <StaffApplicationForm mode="direct" submitting={submitting} submitLabel={t('staffApp.submitApplication', { defaultValue: 'Submit application' })} onSubmit={onDirectStaffSubmit} />
              </div>
            )}
          </motion.div>
        )}

        {citizenResult && (
          <motion.div {...item(1)} className="rounded-[18px] border border-[rgba(22,132,91,0.2)] bg-[rgba(22,132,91,0.06)] p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-6 w-6 text-[#16845B] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-[18px] font-semibold text-[var(--color-text)]">{citizenResult.needsConfirmation ? t('auth.confirmEmailTitle', { defaultValue: 'Confirm your email' }) : t('auth.accountReadyTitle', { defaultValue: 'Account ready' })}</h2>
                <p className="mt-2 text-[14px] text-[var(--color-text-muted)] leading-relaxed">
                  {citizenResult.needsConfirmation
                    ? t('auth.confirmEmailBody', 'We sent a confirmation link to {{email}}. Confirm your email, then sign in to access your Citizen dashboard.', { email: citizenResult.email })
                    : t('auth.accountReadyBody', { defaultValue: 'Your citizen account has been created. You can continue to your dashboard.' })}
                </p>
                <div className="mt-4 flex gap-3 flex-wrap">
                  <Link to="/login"><Button>{t('auth.goToLogin', { defaultValue: 'Go to login' })}</Button></Link>
                  <Link to="/"><Button variant="secondary">{t('common.backToHome', { defaultValue: 'Back to home' })}</Button></Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {directResult && (
          <motion.div {...item(1)} className="space-y-4">
            <div className="rounded-[18px] border border-[rgba(22,132,91,0.2)] bg-[rgba(22,132,91,0.06)] p-6">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-[#16845B] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-[18px] font-semibold text-[var(--color-text)]">{t('staffApp.submittedTitle', { defaultValue: 'Application submitted' })}</h2>
                  <p className="mt-2 text-[14px] text-[var(--color-text-muted)] leading-relaxed">{t('staffApp.submittedBody', { defaultValue: 'Your maintenance staff application has been submitted and is waiting for administrator review. You cannot access citizen or staff dashboards until it is approved.' })}</p>
                  <div className="mt-4 space-y-2 text-[13px]">
                    <p><span className="text-[var(--color-text-muted)]">{t('staffApp.applicationId', { defaultValue: 'Application ID' })}:</span> <span className="font-medium text-[var(--color-text)] break-all">{directResult.applicationId}</span></p>
                    <p><span className="text-[var(--color-text-muted)]">{t('auth.email')}:</span> <span className="font-medium text-[var(--color-text)]">{directResult.email}</span></p>
                  </div>
                </div>
              </div>
            </div>

            {directResult.statusToken && (
              <div className="rounded-[18px] border border-[rgba(230,162,60,0.25)] bg-[rgba(230,162,60,0.08)] p-5">
                <p className="text-[14px] font-semibold text-[var(--color-text)]">{t('staffApp.saveTokenTitle', { defaultValue: 'Save your status token' })}</p>
                <p className="mt-1.5 text-[13px] text-[var(--color-text-muted)] leading-relaxed">{t('staffApp.saveTokenBody', { defaultValue: 'This token is shown only once. You will need it together with your application ID and email to check your application status.' })}</p>
                <div className="mt-3 flex items-center gap-2">
                  <code className="flex-1 min-w-0 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[12px] break-all text-[var(--color-text)]">{directResult.statusToken}</code>
                  <Button type="button" variant="secondary" onClick={copyToken} leftIcon={<Copy className="h-4 w-4" />}>{t('common.copy', { defaultValue: 'Copy' })}</Button>
                </div>
              </div>
            )}

            <div className="flex gap-3 flex-wrap">
              <Link to="/application-status"><Button>{t('staffApp.checkStatus', { defaultValue: 'Check application status' })}</Button></Link>
              <Link to="/"><Button variant="secondary">{t('common.backToHome', { defaultValue: 'Back to home' })}</Button></Link>
            </div>
          </motion.div>
        )}

        <motion.p {...item(8)} className="mt-6 text-[14px] text-[var(--color-text-muted)]">
          {t('auth.haveAccount')}{' '}
          <Link to="/login" className="font-semibold text-[var(--color-action)] hover:underline underline-offset-4">{t('nav.login')}</Link>
        </motion.p>
      </div>

      <motion.div {...item(9)} className="px-7 sm:px-8 py-4 bg-[var(--color-surface-alt)] border-t border-[var(--color-border)]">
        <p className="text-[12px] text-[var(--color-text-muted)] leading-relaxed">
          <span className="font-medium text-[var(--color-text)]">{t('common.note', { defaultValue: 'Note' })}:</span> {t('auth.registerNote', { defaultValue: 'Citizen accounts are active after registration/verification. Maintenance staff applications require administrator approval.' })}
        </p>
      </motion.div>
    </Card>
  );
}
