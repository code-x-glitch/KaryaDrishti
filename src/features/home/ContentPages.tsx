import { useState } from 'react';
import { PlaceholderPage } from '@/app/layouts/PlaceholderPage';
import { Card, CardHeader, Button } from '@/components/ui';
import { MapPin, CalendarDays, Search, Info, Shield, FileText, Mail, Phone, ArrowRight, Users, Building2, ShieldCheck, CheckCircle2 } from 'lucide-react';
import InteractiveMap from '@/components/shared/InteractiveMap';

export function AboutPage() {
  return (
    <div className="container-wide section-block">
      <PlaceholderPage title="About KaryaDrishti" description="KaryaDrishti is a public infrastructure management platform that connects citizens, maintenance staff, and administrators around transparent reporting, maintenance, and accountability.">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: <Info className="h-5 w-5" />, title: 'Purpose', body: 'Make public infrastructure issues visible, trackable, and resolvable through a single shared platform.' },
            { icon: <Shield className="h-5 w-5" />, title: 'Trust', body: 'Clear statuses, accountable workflows, and transparent history help communities trust the process.' },
            { icon: <FileText className="h-5 w-5" />, title: 'Scope', body: 'Covers reporting, assignment, maintenance, assets, notifications, analytics, and public visibility.' },
          ].map((c) => (
            <Card key={c.title} padding="lg" hover>
              <div className="h-11 w-11 rounded-[12px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center mb-5">{c.icon}</div>
              <h2 className="text-[19px] font-semibold text-[var(--color-text)] tracking-[-0.01em]">{c.title}</h2>
              <p className="mt-2.5 text-[14px] text-[var(--color-text-muted)] leading-[1.75]">{c.body}</p>
            </Card>
          ))}
        </div>
      </PlaceholderPage>
    </div>
  );
}

export function HowItWorksPage() {
  const steps = [
    { icon: <FileText className="h-5 w-5" />, title: 'Report an Issue', body: 'Citizen submits location, category, and details.' },
    { icon: <Search className="h-5 w-5" />, title: 'Receive Report ID', body: 'A trackable ID is issued for visibility from the start.' },
    { icon: <Users className="h-5 w-5" />, title: 'Review and Assignment', body: 'Administrator reviews and assigns the right team.' },
    { icon: <Building2 className="h-5 w-5" />, title: 'Maintenance Work', body: 'Staff completes work and posts progress updates.' },
    { icon: <ShieldCheck className="h-5 w-5" />, title: 'Verification', body: 'Completion is checked for quality and correctness.' },
    { icon: <CheckCircle2 className="h-5 w-5" />, title: 'Resolution', body: 'Issue is closed with a transparent public record.' },
  ];
  return (
    <div className="container-wide section-block">
      <PlaceholderPage title="How It Works" description="A clear, transparent flow from issue report to verified resolution.">
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {steps.map((step, i) => (
            <Card key={step.title} padding="lg" hover className="h-full">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div className="h-11 w-11 rounded-[12px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center">{step.icon}</div>
                <span className="text-[13px] font-bold text-[var(--color-text-muted)]/45 tabular-nums">0{i + 1}</span>
              </div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--color-action)] mb-2">Step {i + 1}</p>
              <h2 className="text-[18px] font-semibold text-[var(--color-text)] tracking-[-0.01em]">{step.title}</h2>
              <p className="mt-2 text-[14px] text-[var(--color-text-muted)] leading-[1.75]">{step.body}</p>
            </Card>
          ))}
        </div>
      </PlaceholderPage>
    </div>
  );
}

export function SearchReportsPage() {
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmittedQuery(query.trim());
  };
  return (
    <div className="container-wide section-block">
      <PlaceholderPage title="Search Reports" description="Search publicly available infrastructure reports by reference, location or keyword.">
        <Card padding="lg">
          <form onSubmit={handleSearch} className="mb-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by report ID, area or keyword" className="h-11 w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] pl-10 pr-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-action)]" /></div>
            <Button type="submit" className="sm:w-auto">Search reports</Button>
          </form>
          <div className="rounded-xl border border-[var(--color-border)] px-4 py-12 text-center">
            <p className="font-medium text-[var(--color-text)]">No public reports available</p>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">{submittedQuery ? `No report matches “${submittedQuery}”.` : 'Public reports will appear here when they are available.'}</p>
          </div>
        </Card>
      </PlaceholderPage>
    </div>
  );
}

export function TrackReportPage() {
  const [reportId, setReportId] = useState('');
  const [searched, setSearched] = useState(false);
  const handleTrack = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearched(true);
  };
  return (
    <div className="container-wide section-block">
      <PlaceholderPage title="Track Report" description="Enter a report reference to check its latest recorded status.">
        <Card padding="lg" className="max-w-[680px]">
          <div className="mb-5 flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-[var(--color-action-soft)] text-[var(--color-action)]"><Search className="h-5 w-5" /></div><div><p className="text-[15px] font-semibold text-[var(--color-text)]">Find your report</p><p className="text-[13px] text-[var(--color-text-muted)]">Enter the report reference you received after submission.</p></div></div>
          <form onSubmit={handleTrack} className="flex flex-col gap-3 sm:flex-row"><input required value={reportId} onChange={(event) => { setReportId(event.target.value); setSearched(false); }} placeholder="Enter report reference" className="h-11 min-w-0 flex-1 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-action)]" /><Button type="submit" className="sm:w-auto">Track report</Button></form>
          {searched && <div role="status" className="mt-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4"><p className="text-sm font-medium text-[var(--color-text)]">Report not found</p><p className="mt-1 text-sm text-[var(--color-text-muted)]">No report with reference “{reportId.trim()}” is available.</p></div>}
        </Card>
      </PlaceholderPage>
    </div>
  );
}

export function CommunityMapPage() {
  return (
    <div className="container-wide section-block">
      <PlaceholderPage
        title="Community Map"
        description="Explore nearby locations and select a location on the interactive map."
      >
        <Card padding="none" className="overflow-hidden">
          <InteractiveMap className="h-[420px] sm:h-[500px] w-full" />
        </Card>
      </PlaceholderPage>
    </div>
  );
}

export function MaintenanceCalendarPage() {
  return (
    <div className="container-wide section-block">
      <PlaceholderPage title="Public Maintenance Calendar" description="View scheduled public infrastructure maintenance activities and service interruptions.">
        <Card padding="lg"><CardHeader icon={<CalendarDays className="h-5 w-5" />} title="Upcoming maintenance" subtitle="Published maintenance schedules available to the public." /><div className="rounded-xl border border-[var(--color-border)] px-4 py-12 text-center text-sm text-[var(--color-text-muted)]">There are no public maintenance activities scheduled.</div></Card>
      </PlaceholderPage>
    </div>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [prepared, setPrepared] = useState(false);
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPrepared(true);
  };
  return (
    <div className="container-wide section-block">
      <PlaceholderPage title="Contact Us" description="Use this form to prepare a message for the KaryaDrishti service team.">
        <div className="grid gap-6 md:grid-cols-2">
          <Card padding="lg">
            <h2 className="mb-5 text-[20px] font-semibold tracking-[-0.01em] text-[var(--color-text)]">Contact information</h2>
            <div className="space-y-5">
              <div className="flex gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--color-action-soft)] text-[var(--color-action)]"><MapPin className="h-4 w-4" /></div><div><p className="text-[13px] font-medium text-[var(--color-text)]">Office address</p><p className="mt-0.5 text-sm text-[var(--color-text-muted)]">Not published</p></div></div>
              <div className="flex gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--color-action-soft)] text-[var(--color-action)]"><Mail className="h-4 w-4" /></div><div><p className="text-[13px] font-medium text-[var(--color-text)]">Email</p><p className="mt-0.5 text-sm text-[var(--color-text-muted)]">Not published</p></div></div>
              <div className="flex gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--color-action-soft)] text-[var(--color-action)]"><Phone className="h-4 w-4" /></div><div><p className="text-[13px] font-medium text-[var(--color-text)]">Phone</p><p className="mt-0.5 text-sm text-[var(--color-text-muted)]">Not published</p></div></div>
            </div>
          </Card>
          <Card padding="lg">
            <h2 className="mb-2 text-[20px] font-semibold tracking-[-0.01em] text-[var(--color-text)]">Prepare a message</h2>
            <p className="mb-6 text-sm leading-relaxed text-[var(--color-text-muted)]">Complete the form to validate your message. Message delivery is not enabled in this frontend-only phase.</p>
            {prepared ? <div role="status" className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] p-4"><p className="font-semibold text-[var(--color-text)]">Message details validated</p><p className="mt-1 text-sm text-[var(--color-text-muted)]">Your message has not been sent. Delivery will be connected during backend integration.</p><Button className="mt-4" variant="outline" onClick={() => setPrepared(false)}>Edit message</Button></div> : <form onSubmit={handleSubmit} className="flex flex-col gap-4"><input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" className="h-11 w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-text)]" /><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" className="h-11 w-full rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm text-[var(--color-text)]" /><textarea required value={message} onChange={(event) => setMessage(event.target.value)} placeholder="How can we help?" rows={4} className="w-full resize-y rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-3 text-sm text-[var(--color-text)]" /><Button type="submit" rightIcon={<ArrowRight className="h-4 w-4" />}>Validate message</Button></form>}
          </Card>
        </div>
      </PlaceholderPage>
    </div>
  );
}

export function PrivacyPolicyPage() {
  return <div className="container-wide section-block"><PlaceholderPage title="Privacy Policy" description="Privacy policy content will be provided by the deploying authority. This page is a Phase 1 placeholder." /></div>;
}
export function TermsPage() {
  return <div className="container-wide section-block"><PlaceholderPage title="Terms of Use" description="Terms of use content will be provided by the deploying authority. This page is a Phase 1 placeholder." /></div>;
}
