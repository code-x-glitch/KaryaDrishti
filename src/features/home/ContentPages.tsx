import { PlaceholderPage } from '@/app/layouts/PlaceholderPage';
import { Card, CardHeader, StatusBadge, Button } from '@/components/ui';
import { MapPin, CalendarDays, Search, Info, Shield, FileText, Mail, Phone, ArrowRight, Clock, Users, Building2, ShieldCheck, CheckCircle2 } from 'lucide-react';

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
  return (
    <div className="container-wide section-block">
      <PlaceholderPage title="Search Reports" description="Search and filter public infrastructure reports. Search and live data will be connected in a later phase.">
        <Card padding="lg">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
            <div className="relative flex-1 max-w-[520px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" />
              <input readOnly placeholder="Search by report ID, area, or keyword (placeholder)" className="w-full h-11 pl-10 pr-3 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[14px]" />
            </div>
            <span className="text-[12px] text-[var(--color-text-muted)] px-2.5 py-1.5 rounded-md bg-[var(--color-surface-alt)] border border-[var(--color-border)] w-fit">Demo layout</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[14px] min-w-[640px]">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-left text-[12px] uppercase tracking-[0.05em] text-[var(--color-text-muted)]">
                  <th className="py-3 pr-4 font-semibold">Report</th><th className="py-3 pr-4 font-semibold">Location</th><th className="py-3 pr-4 font-semibold">Status</th><th className="py-3 font-semibold">Updated</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { id: 'KD-001', title: 'Streetlight not working', loc: 'Ward 12', status: 'progress' as const, date: 'Sample' },
                  { id: 'KD-002', title: 'Pothole near school', loc: 'Ward 4', status: 'info' as const, date: 'Sample' },
                  { id: 'KD-003', title: 'Park bench damaged', loc: 'Ward 7', status: 'success' as const, date: 'Sample' },
                ].map((r) => (
                  <tr key={r.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface-alt)]/50 transition-colors">
                    <td className="py-4 pr-4"><span className="font-medium text-[var(--color-text)]">{r.title}</span><span className="block text-[12px] text-[var(--color-text-muted)] mt-0.5">{r.id} · demonstration</span></td>
                    <td className="py-4 pr-4 text-[var(--color-text-muted)]">{r.loc}</td>
                    <td className="py-4 pr-4"><StatusBadge tone={r.status} /></td>
                    <td className="py-4 text-[var(--color-text-muted)]">{r.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </PlaceholderPage>
    </div>
  );
}

export function TrackReportPage() {
  return (
    <div className="container-wide section-block">
      <PlaceholderPage title="Track Report" description="Track the status of a reported issue. Tracking lookup will be connected in a later phase.">
        <Card padding="lg" className="max-w-[680px]">
          <div className="flex items-center gap-3 mb-5">
            <div className="h-11 w-11 rounded-[12px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center"><Search className="h-5 w-5" /></div>
            <div>
              <p className="text-[15px] font-semibold text-[var(--color-text)]">Find your report</p>
              <p className="text-[13px] text-[var(--color-text-muted)]">Enter a report ID to see its status.</p>
            </div>
          </div>
          <label className="block text-[13px] font-medium text-[var(--color-text)] mb-1.5">Report ID</label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input readOnly placeholder="e.g. KD-001 (placeholder)" className="flex-1 h-11 px-3.5 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[14px]" />
            <Button type="button" className="sm:w-auto">Track report</Button>
          </div>
          <p className="mt-3 text-[12px] text-[var(--color-text-muted)]">Lookup is a visual placeholder in Phase 1.</p>
        </Card>
      </PlaceholderPage>
    </div>
  );
}

export function CommunityMapPage() {
  return (
    <div className="container-wide section-block">
      <PlaceholderPage title="Community Map" description="Public map view of infrastructure issues and assets. Interactive data will be connected in a later phase.">
        <Card padding="none" className="overflow-hidden">
          <div className="min-h-[320px] sm:min-h-[420px] bg-[linear-gradient(180deg,#D9EBF2_0%,#D7E8D8_100%)] dark:bg-[linear-gradient(180deg,#1D3444_0%,#1B332D_100%)] flex items-center justify-center relative">
            <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'linear-gradient(to right, rgba(18,59,93,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(18,59,93,0.07) 1px, transparent 1px)', backgroundSize: '56px 56px' }} />
            <div className="text-center px-6 relative">
              <div className="h-16 w-16 rounded-[20px] bg-[var(--color-surface)]/80 border border-[var(--color-border)] shadow-[var(--shadow-sm)] flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-8 w-8 text-[var(--color-action)]" />
              </div>
              <p className="text-[18px] font-semibold text-[var(--color-text)]">Community infrastructure map</p>
              <p className="text-[14px] text-[var(--color-text-muted)] mt-2 max-w-[360px] leading-relaxed">Leaflet map integration prepared; data connected in a later phase.</p>
            </div>
            <span className="absolute top-[25%] left-[20%] h-3.5 w-3.5 rounded-full bg-[#D97706] ring-4 ring-[#D97706]/15" />
            <span className="absolute top-[55%] left-[55%] h-3.5 w-3.5 rounded-full bg-[#16845B] ring-4 ring-[#16845B]/15" />
            <span className="absolute top-[35%] left-[70%] h-3.5 w-3.5 rounded-full bg-[#2878C7] ring-4 ring-[#2878C7]/15" />
          </div>
        </Card>
      </PlaceholderPage>
    </div>
  );
}

export function MaintenanceCalendarPage() {
  return (
    <div className="container-wide section-block">
      <PlaceholderPage title="Public Maintenance Calendar" description="Planned public maintenance schedules. Calendar data will be connected in a later phase.">
        <Card padding="lg">
          <CardHeader icon={<CalendarDays className="h-5 w-5" />} title="Schedule preview" subtitle="Demonstration layout only." />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {['Road resurfacing - Ward 4', 'Streetlight inspection - Ward 12', 'Park maintenance - Central Park'].map((item) => (
              <div key={item} className="p-5 rounded-[14px] border border-[var(--color-border)] bg-[var(--color-bg)] hover:shadow-[var(--shadow-sm)] transition-shadow">
                <div className="flex items-center gap-2 text-[12px] text-[var(--color-action)] font-medium mb-3"><Clock className="h-3.5 w-3.5" /> Planned schedule</div>
                <p className="text-[15px] font-medium text-[var(--color-text)]">{item}</p>
                <p className="text-[12px] text-[var(--color-text-muted)] mt-2">Scheduled date: to be connected</p>
              </div>
            ))}
          </div>
        </Card>
      </PlaceholderPage>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="container-wide section-block">
      <PlaceholderPage title="Contact Us" description="Official contact details will be configured by the deploying authority.">
        <div className="grid md:grid-cols-2 gap-6">
          <Card padding="lg">
            <h2 className="text-[20px] font-semibold text-[var(--color-text)] mb-5 tracking-[-0.01em]">Contact information</h2>
            <div className="space-y-5">
              <div className="flex gap-3">
                <div className="h-10 w-10 rounded-[10px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center shrink-0"><MapPin className="h-4 w-4" /></div>
                <div><p className="text-[13px] font-medium text-[var(--color-text)]">Address</p><p className="text-[14px] text-[var(--color-text-muted)] mt-0.5">Configured by deploying authority (placeholder)</p></div>
              </div>
              <div className="flex gap-3">
                <div className="h-10 w-10 rounded-[10px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center shrink-0"><Mail className="h-4 w-4" /></div>
                <div><p className="text-[13px] font-medium text-[var(--color-text)]">Email</p><p className="text-[14px] text-[var(--color-text-muted)] mt-0.5">Official email to be provided by the project owner</p></div>
              </div>
              <div className="flex gap-3">
                <div className="h-10 w-10 rounded-[10px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center shrink-0"><Phone className="h-4 w-4" /></div>
                <div><p className="text-[13px] font-medium text-[var(--color-text)]">Phone</p><p className="text-[14px] text-[var(--color-text-muted)] mt-0.5">Official phone to be provided by the deploying authority</p></div>
              </div>
            </div>
          </Card>
          <Card padding="lg">
            <h2 className="text-[20px] font-semibold text-[var(--color-text)] mb-2 tracking-[-0.01em]">Send a message</h2>
            <p className="text-[14px] text-[var(--color-text-muted)] leading-relaxed mb-6">Contact form submission will be connected in a later phase.</p>
            <div className="space-y-4">
              <input readOnly placeholder="Your name (placeholder)" className="w-full h-11 px-3.5 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[14px]" />
              <input readOnly placeholder="Email address (placeholder)" className="w-full h-11 px-3.5 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[14px]" />
              <textarea readOnly placeholder="Message (placeholder)" rows={4} className="w-full px-3.5 py-3 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[14px] resize-none" />
              <Button type="button" disabled title="Contact form will be connected in a later phase">Send message <ArrowRight className="h-4 w-4" /></Button>
            </div>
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
