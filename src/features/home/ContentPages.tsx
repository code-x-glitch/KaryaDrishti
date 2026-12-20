import { PlaceholderPage } from '@/app/layouts/PlaceholderPage';
import { Card, CardHeader, StatusBadge } from '@/components/ui';
import { MapPin, CalendarDays, Search, Info, Shield, FileText } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="container-shell py-12 sm:py-16">
      <PlaceholderPage title="About KaryaDrishti" description="KaryaDrishti is a public infrastructure management platform that connects citizens, maintenance staff, and administrators around transparent reporting, maintenance, and accountability.">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: <Info className="h-5 w-5" />, title: 'Purpose', body: 'Make public infrastructure issues visible, trackable, and resolvable through a single shared platform.' },
            { icon: <Shield className="h-5 w-5" />, title: 'Trust', body: 'Clear statuses, accountable workflows, and transparent history help communities trust the process.' },
            { icon: <FileText className="h-5 w-5" />, title: 'Scope', body: 'Covers reporting, assignment, maintenance, assets, notifications, analytics, and public visibility.' },
          ].map((c) => (
            <Card key={c.title} padding="lg">
              <div className="h-10 w-10 rounded-[10px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center mb-4">{c.icon}</div>
              <h2 className="text-[17px] font-semibold text-[var(--color-text)]">{c.title}</h2>
              <p className="mt-2 text-[14px] text-[var(--color-text-muted)] leading-relaxed">{c.body}</p>
            </Card>
          ))}
        </div>
      </PlaceholderPage>
    </div>
  );
}

export function HowItWorksPage() {
  const steps = [
    'Report an Issue — citizen submits location and details.',
    'Receive Report ID — a trackable ID is issued.',
    'Review and Assignment — administrator reviews and assigns work.',
    'Maintenance Work — staff completes the task and posts updates.',
    'Verification — completion is checked for quality.',
    'Resolution — the issue is closed with a transparent record.',
  ];
  return (
    <div className="container-shell py-12 sm:py-16">
      <PlaceholderPage title="How It Works" description="A clear, transparent flow from issue report to verified resolution.">
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {steps.map((step, i) => (
            <Card key={i} padding="lg">
              <p className="text-[12px] font-semibold text-[var(--color-action)] mb-2">Step {i + 1}</p>
              <p className="text-[15px] text-[var(--color-text)] leading-relaxed">{step}</p>
            </Card>
          ))}
        </div>
      </PlaceholderPage>
    </div>
  );
}

export function SearchReportsPage() {
  return (
    <div className="container-shell py-12 sm:py-16">
      <PlaceholderPage title="Search Reports" description="Search and filter public infrastructure reports. Search and live data will be connected in a later phase.">
        <Card padding="lg">
          <div className="flex items-center gap-3 mb-6">
            <div className="relative flex-1 max-w-[480px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" />
              <input readOnly placeholder="Search by report ID, area, or keyword (placeholder)" className="w-full h-10 pl-9 pr-3 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[14px]" />
            </div>
            <span className="text-[12px] text-[var(--color-text-muted)]">Demo layout</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[14px]">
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
                  <tr key={r.id} className="border-b border-[var(--color-border)] last:border-0">
                    <td className="py-3 pr-4"><span className="font-medium text-[var(--color-text)]">{r.title}</span><span className="block text-[12px] text-[var(--color-text-muted)]">{r.id} · demonstration</span></td>
                    <td className="py-3 pr-4 text-[var(--color-text-muted)]">{r.loc}</td>
                    <td className="py-3 pr-4"><StatusBadge tone={r.status} /></td>
                    <td className="py-3 text-[var(--color-text-muted)]">{r.date}</td>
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
    <div className="container-shell py-12 sm:py-16">
      <PlaceholderPage title="Track Report" description="Track the status of a reported issue. Tracking lookup will be connected in a later phase.">
        <Card padding="lg" className="max-w-[640px]">
          <label className="block text-[13px] font-medium text-[var(--color-text)] mb-1.5">Report ID</label>
          <div className="flex gap-3">
            <input readOnly placeholder="e.g. KD-001 (placeholder)" className="flex-1 h-10 px-3.5 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[14px]" />
            <button type="button" className="h-10 px-4 rounded-[10px] bg-[var(--color-action)] text-white text-[14px] font-medium">Track</button>
          </div>
          <p className="mt-3 text-[12px] text-[var(--color-text-muted)]">Lookup is a visual placeholder in Phase 1.</p>
        </Card>
      </PlaceholderPage>
    </div>
  );
}

export function CommunityMapPage() {
  return (
    <div className="container-shell py-12 sm:py-16">
      <PlaceholderPage title="Community Map" description="Public map view of infrastructure issues and assets. Interactive data will be connected in a later phase.">
        <Card padding="none" className="overflow-hidden">
          <div className="h-[420px] bg-[linear-gradient(180deg,#D9EBF2_0%,#D7E8D8_100%)] dark:bg-[linear-gradient(180deg,#1D3444_0%,#1B332D_100%)] flex items-center justify-center relative">
            <div className="text-center px-6">
              <MapPin className="h-10 w-10 text-[var(--color-action)] mx-auto mb-3 opacity-70" />
              <p className="text-[16px] font-medium text-[var(--color-text)]">Community infrastructure map</p>
              <p className="text-[14px] text-[var(--color-text-muted)] mt-1">Leaflet map integration prepared; data connected in a later phase.</p>
            </div>
            <span className="absolute top-[25%] left-[20%] h-3 w-3 rounded-full bg-[#D97706] ring-4 ring-[#D97706]/20" />
            <span className="absolute top-[55%] left-[55%] h-3 w-3 rounded-full bg-[#16845B] ring-4 ring-[#16845B]/20" />
            <span className="absolute top-[35%] left-[70%] h-3 w-3 rounded-full bg-[#2878C7] ring-4 ring-[#2878C7]/20" />
          </div>
        </Card>
      </PlaceholderPage>
    </div>
  );
}

export function MaintenanceCalendarPage() {
  return (
    <div className="container-shell py-12 sm:py-16">
      <PlaceholderPage title="Public Maintenance Calendar" description="Planned public maintenance schedules. Calendar data will be connected in a later phase.">
        <Card padding="lg">
          <CardHeader icon={<CalendarDays className="h-5 w-5" />} title="Schedule preview" subtitle="Demonstration layout only." />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {['Road resurfacing - Ward 4', 'Streetlight inspection - Ward 12', 'Park maintenance - Central Park'].map((item) => (
              <div key={item} className="p-4 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-bg)]">
                <p className="text-[14px] font-medium text-[var(--color-text)]">{item}</p>
                <p className="text-[12px] text-[var(--color-text-muted)] mt-1">Scheduled date: to be connected</p>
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
    <div className="container-shell py-12 sm:py-16">
      <PlaceholderPage title="Contact Us" description="Official contact details will be configured by the deploying authority.">
        <div className="grid md:grid-cols-2 gap-6">
          <Card padding="lg">
            <h2 className="text-[17px] font-semibold text-[var(--color-text)] mb-4">Contact information</h2>
            <div className="space-y-3 text-[14px] text-[var(--color-text-muted)]">
              <p><span className="font-medium text-[var(--color-text)]">Address:</span> Configured by deploying authority (placeholder)</p>
              <p><span className="font-medium text-[var(--color-text)]">Email:</span> Official email to be provided by the project owner</p>
              <p><span className="font-medium text-[var(--color-text)]">Phone:</span> Official phone to be provided by the deploying authority</p>
            </div>
          </Card>
          <Card padding="lg">
            <h2 className="text-[17px] font-semibold text-[var(--color-text)] mb-4">Send a message</h2>
            <p className="text-[14px] text-[var(--color-text-muted)]">Contact form submission will be connected in a later phase.</p>
          </Card>
        </div>
      </PlaceholderPage>
    </div>
  );
}

export function PrivacyPolicyPage() {
  return <div className="container-shell py-12 sm:py-16"><PlaceholderPage title="Privacy Policy" description="Privacy policy content will be provided by the deploying authority. This page is a Phase 1 placeholder." /></div>;
}
export function TermsPage() {
  return <div className="container-shell py-12 sm:py-16"><PlaceholderPage title="Terms of Use" description="Terms of use content will be provided by the deploying authority. This page is a Phase 1 placeholder." /></div>;
}
