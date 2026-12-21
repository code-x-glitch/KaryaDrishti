import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, Input, Button, StatusBadge } from '@/components/ui';
import { checkDirectApplicationStatus } from '@/lib/api/staffApplications';
import { useToast } from '@/components/feedback/Toast';

const schema = z.object({
  applicationId: z.string().trim().min(10, 'Application ID is required.'),
  email: z.string().trim().email('Enter a valid email address.'),
  statusToken: z.string().trim().min(10, 'Status token is required.'),
});
type Values = z.infer<typeof schema>;

export function ApplicationStatusPage() {
  const { notify } = useToast();
  const [result, setResult] = useState<null | Awaited<ReturnType<typeof checkDirectApplicationStatus>>>(null);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { applicationId: '', email: '', statusToken: '' } });
  const [loading, setLoading] = useState(false);

  const onSubmit = async (values: Values) => {
    setLoading(true);
    try {
      const data = await checkDirectApplicationStatus(values);
      setResult(data);
    } catch (e) {
      setResult(null);
      notify({ type: 'error', title: 'Could not check status', message: e instanceof Error ? e.message : 'Please check the details and try again.' });
    } finally {
      setLoading(false);
    }
  };

  const tone = result?.status === 'approved' ? 'success' : result?.status === 'rejected' ? 'rejected' : result?.status === 'pending' ? 'awaiting' : result?.status === 'account_creation_failed' ? 'rework' : 'info';

  return (
    <div className="container-shell py-10 sm:py-14">
      <div className="max-w-[720px] mx-auto space-y-6">
        <div>
          <p className="section-kicker mb-3">Application</p>
          <h1 className="page-title">Check staff application status</h1>
          <p className="mt-3 text-[15px] text-[var(--color-text-muted)] leading-relaxed">Direct maintenance staff applicants can check their application status using the application ID, email address, and status token provided at submission.</p>
        </div>

        <Card padding="lg">
          <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <Input label="Application ID" required {...form.register('applicationId')} error={form.formState.errors.applicationId?.message} placeholder="Application ID" />
            <Input label="Email address" type="email" required {...form.register('email')} error={form.formState.errors.email?.message} placeholder="you@example.com" />
            <Input label="Status token" required {...form.register('statusToken')} error={form.formState.errors.statusToken?.message} placeholder="Token shown after submission" />
            <Button type="submit" loading={loading}>Check status</Button>
          </form>
        </Card>

        {result && (
          <Card padding="lg">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <p className="text-[13px] text-[var(--color-text-muted)]">Application status</p>
                <h2 className="mt-1 text-[20px] font-semibold text-[var(--color-text)]">{result.applicantFullName}</h2>
              </div>
              <StatusBadge tone={tone} label={result.status.replaceAll('_', ' ')} />
            </div>
            <div className="mt-5 grid sm:grid-cols-2 gap-4 text-[14px]">
              <div><p className="text-[var(--color-text-muted)] text-[12px]">Submitted</p><p className="text-[var(--color-text)] mt-1">{new Date(result.submittedAt).toLocaleString()}</p></div>
              <div><p className="text-[var(--color-text-muted)] text-[12px]">Reviewed</p><p className="text-[var(--color-text)] mt-1">{result.reviewedAt ? new Date(result.reviewedAt).toLocaleString() : 'Not yet reviewed'}</p></div>
            </div>
            <div className="mt-4 rounded-[12px] bg-[var(--color-surface-alt)] border border-[var(--color-border)] p-4 text-[14px] text-[var(--color-text-muted)] leading-relaxed">
              {result.message}
              {result.reviewNote ? <><br /><span className="text-[var(--color-text)]">Review note:</span> {result.reviewNote}</> : null}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
