import { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Button, Input, Textarea } from '@/components/ui';
import { STAFF_SKILL_OPTIONS, staffApplicationSchema, type StaffApplicationFormValues } from '@/lib/validation/staffApplication';

interface Props {
  mode: 'direct' | 'citizen';
  defaultValues?: Partial<StaffApplicationFormValues>;
  submitting?: boolean;
  submitLabel: string;
  onSubmit: (values: StaffApplicationFormValues) => Promise<void> | void;
  emailReadOnly?: boolean;
  showEmailField?: boolean;
}

export function StaffApplicationForm({ mode, defaultValues, submitting, submitLabel, onSubmit, emailReadOnly, showEmailField = true }: Props) {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const form = useForm<StaffApplicationFormValues>({
    resolver: zodResolver(staffApplicationSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      address: '',
      skills: [],
      experienceYears: 0,
      qualifications: '',
      preferredCategories: [],
      message: '',
      password: '',
      confirmPassword: '',
      ...defaultValues,
    },
  });

  useEffect(() => {
    if (defaultValues) {
      form.reset({
        fullName: '',
        email: '',
        phone: '',
        address: '',
        skills: [],
        experienceYears: 0,
        qualifications: '',
        preferredCategories: [],
        message: '',
        password: '',
        confirmPassword: '',
        ...defaultValues,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(defaultValues)]);

  const selectedSkills = form.watch('skills') || [];
  const values = form.watch();

  const toggleSkill = (skill: string) => {
    const current = form.getValues('skills') || [];
    const next = current.includes(skill) ? current.filter((s) => s !== skill) : [...current, skill];
    form.setValue('skills', next, { shouldDirty: true, shouldValidate: true });
  };

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(async (v) => { if (mode === 'direct' && (!v.password || v.password.length < 8)) { form.setError('password', { type: 'manual', message: 'Password must be at least 8 characters.' }); return; } if (mode === 'direct' && v.password !== v.confirmPassword) { form.setError('confirmPassword', { type: 'manual', message: 'Passwords do not match.' }); return; } await onSubmit(v); })} noValidate>
      <Input label={t('staffApp.fullName')} required {...form.register('fullName')} error={form.formState.errors.fullName?.message} placeholder="Your full name" />
      {showEmailField && (
        <Input label={t('staffApp.email')} type="email" required {...form.register('email')} error={form.formState.errors.email?.message} placeholder="you@example.com" readOnly={emailReadOnly} disabled={emailReadOnly} hint={mode === 'citizen' ? t('staffApp.emailLockedHint') : undefined} />
      )}
      <div className="grid sm:grid-cols-2 gap-5">
        <Input label={t('staffApp.phone')} required {...form.register('phone')} error={form.formState.errors.phone?.message} placeholder="Phone number" />
        <Input label={t('staffApp.experienceYears')} type="number" min={0} max={60} required {...form.register('experienceYears', { valueAsNumber: true })} error={form.formState.errors.experienceYears?.message} placeholder="0" />
      </div>
      <Input label={t('staffApp.address')} required {...form.register('address')} error={form.formState.errors.address?.message} placeholder="Your address" />

      {mode === 'direct' && (
        <div className="grid sm:grid-cols-2 gap-5">
          <Input label="Create password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required {...form.register('password')} error={form.formState.errors.password?.message} placeholder="At least 8 characters" rightSlot={<button type="button" onClick={() => setShowPassword((v) => !v)} className="p-1.5 rounded-md text-[var(--color-text-muted)] hover:text-[var(--color-text)]" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>} />
          <Input label="Confirm password" type={showConfirmPassword ? 'text' : 'password'} autoComplete="new-password" required {...form.register('confirmPassword')} error={form.formState.errors.confirmPassword?.message} placeholder="Re-enter password" rightSlot={<button type="button" onClick={() => setShowConfirmPassword((v) => !v)} className="p-1.5 rounded-md text-[var(--color-text-muted)] hover:text-[var(--color-text)]" aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}>{showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>} />
        </div>
      )}

      <div>
        <p className="block text-[13px] font-medium text-[var(--color-text)] mb-2">{t('staffApp.skills')} <span className="text-[#C44545]">*</span></p>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {STAFF_SKILL_OPTIONS.map((skill) => (
            <label key={skill} className="inline-flex items-start gap-3 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 cursor-pointer hover:bg-[var(--color-surface-alt)]">
              <input type="checkbox" checked={selectedSkills.includes(skill)} onChange={() => toggleSkill(skill)} className="mt-0.5 h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-action)]" />
              <span className="text-[13px] text-[var(--color-text)] leading-snug">{skill}</span>
            </label>
          ))}
        </div>
        {form.formState.errors.skills?.message && <p className="mt-1.5 text-[12px] text-[#C44545]">{String(form.formState.errors.skills.message)}</p>}
      </div>

      <Textarea label={t('staffApp.qualifications')} {...form.register('qualifications')} error={form.formState.errors.qualifications?.message} placeholder="Certifications, training, licenses, or relevant qualifications" rows={3} />
      <Textarea label={t('staffApp.message')} {...form.register('message')} error={form.formState.errors.message?.message} placeholder="Why do you want to join the maintenance team? (optional)" rows={4} />

      <div className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface-alt)] p-4 text-[13px] text-[var(--color-text-muted)] leading-relaxed">
        {mode === 'direct' ? t('staffApp.directNotice') : t('staffApp.conversionNotice')}
      </div>

      {/* hidden field keeps RHF aware of values in some cases */}
      <input type="hidden" value={values.email} readOnly />

      <Button type="submit" block size="lg" loading={submitting}>{submitLabel}</Button>
    </form>
  );
}
