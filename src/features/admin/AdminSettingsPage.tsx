import { useTheme } from '@/app/providers/ThemeProvider';
import { useState } from 'react';
import {
  Settings,
  Building2,
  Palette,
  Bell,
  Wrench,
  ShieldCheck,
  Save,
  RotateCcw,
  CheckCircle2,
  Info,
  Moon,
  Sun,
  Monitor,
} from 'lucide-react';

type SettingsTab =
  | 'General'
  | 'Appearance'
  | 'Notifications'
  | 'Maintenance'
  | 'Security';

interface SettingsData {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  contactPhone: string;
  language: string;
  dateFormat: string;
  compactMode: boolean;
  emailAlerts: boolean;
  reportAlerts: boolean;
  maintenanceAlerts: boolean;
  staffAlerts: boolean;
  criticalAlerts: boolean;
  defaultPriority: string;
  reminderDays: string;
  autoAssign: boolean;
  sessionTimeout: string;
  twoFactor: boolean;
}

const defaultSettings: SettingsData = {
  siteName: 'KaryaDrishti',
  siteDescription: 'Infrastructure reporting and maintenance management platform.',
  contactEmail: 'admin@karyadrishti.com',
  contactPhone: '',
  language: 'English',
  dateFormat: 'DD MMM YYYY',
  compactMode: false,
  emailAlerts: true,
  reportAlerts: true,
  maintenanceAlerts: true,
  staffAlerts: true,
  criticalAlerts: true,
  defaultPriority: 'Medium',
  reminderDays: '2',
  autoAssign: false,
  sessionTimeout: '30',
  twoFactor: false,
};

const tabs: {
  id: SettingsTab;
  description: string;
  icon: typeof Settings;
}[] = [
  { id: 'General', description: 'Platform details and regional preferences', icon: Building2 },
  { id: 'Appearance', description: 'Theme and interface preferences', icon: Palette },
  { id: 'Notifications', description: 'Choose which alerts you receive', icon: Bell },
  { id: 'Maintenance', description: 'Work-order defaults and reminders', icon: Wrench },
  { id: 'Security', description: 'Session and account protection options', icon: ShieldCheck },
];

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[var(--color-text)]">{label}</p>
        <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-[var(--color-action)]' : 'bg-slate-400/40'
        }`}
      >
        <span
          className={`absolute left-0 top-1 h-4 w-4 rounded-full bg-white shadow-md transition-transform duration-200 ease-in-out ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-[var(--color-text)]">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-action)]"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-[var(--color-text)]">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-action)]"
      >
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

export function AdminSettingsPage() {
    const { mode, setMode } = useTheme();
  const [settings, setSettings] = useState<SettingsData>(() => {
  try {
    const stored = localStorage.getItem('karyadrishti-admin-settings-demo');
    return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings;
  } catch {
    return defaultSettings;
  }
});
  const [activeTab, setActiveTab] = useState<SettingsTab>('General');
  const [saved, setSaved] = useState(false);

  function update<K extends keyof SettingsData>(key: K, value: SettingsData[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function saveSettings() {
    try {
      localStorage.setItem('karyadrishti-admin-settings-demo', JSON.stringify(settings));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }

  function resetSettings() {
    setSettings(defaultSettings);
    setMode('light');
    try {
      localStorage.removeItem('karyadrishti-admin-settings-demo');
    } catch {
      // Local storage may be unavailable in some browser configurations.
    }
    setSaved(false);
  }

  const activeTabInfo = tabs.find((tab) => tab.id === activeTab)!;
  const ActiveIcon = activeTabInfo.icon;

  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker mb-3">Administration / Configuration</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="page-title">Settings</h1>
            <p className="mt-3 max-w-[760px] text-[15px] leading-[1.8] text-[var(--color-text-muted)]">
              Manage platform preferences, notification options, maintenance defaults,
              and administrator security settings.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-medium text-[var(--color-text-muted)]">
            <Settings className="h-4 w-4 text-[var(--color-action)]" />
            Local configuration
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
          <p className="px-3 pb-3 pt-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Settings menu
          </p>
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition-colors ${
                    isActive
                      ? 'bg-[var(--color-action-soft)] text-[var(--color-action)]'
                      : 'text-[var(--color-text-muted)] hover:bg-[var(--color-bg)]'
                  }`}
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="min-w-0">
                    <span className={`block text-sm ${isActive ? 'font-semibold' : 'font-medium'}`}>
                      {tab.id}
                    </span>
                    <span className="mt-1 block text-[11px] leading-4 opacity-75">
                      {tab.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <div className="flex flex-wrap items-center gap-3 border-b border-[var(--color-border)] px-5 py-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-action-soft)] text-[var(--color-action)]">
              <ActiveIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[var(--color-text)]">
                {activeTab} settings
              </h2>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                {activeTabInfo.description}
              </p>
            </div>
          </div>

          <div className="space-y-7 p-5 sm:p-6">
            {activeTab === 'General' && (
              <>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--color-text)]">Platform information</h3>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">Basic information displayed across the platform.</p>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field label="Platform name" value={settings.siteName} onChange={(v) => update('siteName', v)} />
                  <Field label="Administrator contact email" type="email" value={settings.contactEmail} onChange={(v) => update('contactEmail', v)} />
                  <Field label="Contact phone" value={settings.contactPhone} placeholder="Enter contact number" onChange={(v) => update('contactPhone', v)} />
                  <SelectField label="Language" value={settings.language} options={['English', 'Hindi', 'Kannada', 'Nepali']} onChange={(v) => update('language', v)} />
                </div>
                <Field label="Platform description" value={settings.siteDescription} onChange={(v) => update('siteDescription', v)} />
                <div className="max-w-sm">
                  <SelectField label="Date format" value={settings.dateFormat} options={['DD MMM YYYY', 'DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD']} onChange={(v) => update('dateFormat', v)} />
                </div>
              </>
            )}

            {activeTab === 'Appearance' && (
              <>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--color-text)]">Display preferences</h3>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    Configure the preferred appearance of the administrator interface.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    { name: 'Light', icon: Sun, detail: 'Bright interface' },
                    { name: 'Dark', icon: Moon, detail: 'Low-light interface' },
                    { name: 'System', icon: Monitor, detail: 'Follow device setting' },
                  ].map((option) => {
                    const Icon = option.icon;
                    const selected = mode === option.name.toLowerCase();

                    return (
                      <button
                        key={option.name}
                        type="button"
                        onClick={() => setMode(option.name.toLowerCase() as 'light' | 'dark' | 'system')}
                        className={`rounded-xl border p-4 text-left transition-colors ${
                          selected
                            ? 'border-[var(--color-action)] bg-[var(--color-action-soft)]'
                            : 'border-[var(--color-border)] hover:bg-[var(--color-bg)]'
                        }`}
                      >
                        <Icon className={`h-5 w-5 ${selected ? 'text-[var(--color-action)]' : 'text-[var(--color-text-muted)]'}`} />
                        <p className="mt-3 text-sm font-semibold text-[var(--color-text)]">{option.name}</p>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">{option.detail}</p>
                        {selected && <span className="mt-3 block text-xs font-semibold text-[var(--color-action)]">Selected preference</span>}
                      </button>
                    );
                  })}
                </div>
                <div className="rounded-xl border border-[var(--color-border)] px-4">
                  <Toggle
                    label="Compact interface"
                    description="Use tighter spacing in supported dashboard sections."
                    checked={settings.compactMode}
                    onChange={(v) => update('compactMode', v)}
                  />
                </div>
                <p className="text-xs leading-5 text-[var(--color-text-muted)]">
                  The appearance selection is a saved preference in this demo. It does not change the application's global theme control yet.
                </p>
              </>
            )}

            {activeTab === 'Notifications' && (
              <>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--color-text)]">Notification preferences</h3>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">Choose which types of administrative alerts should be enabled.</p>
                </div>
                <div className="divide-y divide-[var(--color-border)]">
                  <Toggle label="Email notifications" description="Enable email alert preference for supported notifications." checked={settings.emailAlerts} onChange={(v) => update('emailAlerts', v)} />
                  <Toggle label="New citizen reports" description="Receive alerts when a new infrastructure report is submitted." checked={settings.reportAlerts} onChange={(v) => update('reportAlerts', v)} />
                  <Toggle label="Maintenance updates" description="Receive updates about work orders and maintenance progress." checked={settings.maintenanceAlerts} onChange={(v) => update('maintenanceAlerts', v)} />
                  <Toggle label="Staff applications" description="Receive alerts when staff applications require review." checked={settings.staffAlerts} onChange={(v) => update('staffAlerts', v)} />
                  <Toggle label="Critical priority alerts" description="Keep high-urgency notifications enabled." checked={settings.criticalAlerts} onChange={(v) => update('criticalAlerts', v)} />
                </div>
              </>
            )}

            {activeTab === 'Maintenance' && (
              <>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--color-text)]">Work-order preferences</h3>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">Set default values for new maintenance work orders.</p>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <SelectField label="Default work priority" value={settings.defaultPriority} options={['Low', 'Medium', 'High', 'Critical']} onChange={(v) => update('defaultPriority', v)} />
                  <SelectField label="Reminder before due date" value={settings.reminderDays} options={['1', '2', '3', '5', '7']} onChange={(v) => update('reminderDays', v)} />
                </div>
                <div className="rounded-xl border border-[var(--color-border)] px-4">
                  <Toggle label="Automatic staff assignment" description="Enable the preference for automatic assignment when a supported workflow is available." checked={settings.autoAssign} onChange={(v) => update('autoAssign', v)} />
                </div>
                <div className="flex items-start gap-2 rounded-xl bg-[var(--color-action-soft)] p-3 text-xs leading-5 text-[var(--color-text-muted)]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-action)]" />
                  These values are demonstration preferences. They do not change the Maintenance & Assignments workflow yet.
                </div>
              </>
            )}

            {activeTab === 'Security' && (
              <>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--color-text)]">Session and account security</h3>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">Review local security preferences for the administrator interface.</p>
                </div>
                <div className="max-w-sm">
                  <SelectField label="Session timeout preference" value={settings.sessionTimeout} options={['15', '30', '60', '120']} onChange={(v) => update('sessionTimeout', v)} />
                  <p className="mt-2 text-xs text-[var(--color-text-muted)]">Minutes of inactivity before a session should expire.</p>
                </div>
                <div className="rounded-xl border border-[var(--color-border)] px-4">
                  <Toggle label="Two-factor authentication preference" description="Record whether two-factor authentication is preferred for this account." checked={settings.twoFactor} onChange={(v) => update('twoFactor', v)} />
                </div>
                <div className="flex items-start gap-2 rounded-xl bg-[var(--color-action-soft)] p-3 text-xs leading-5 text-[var(--color-text-muted)]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-action)]" />
                  These controls do not change authentication or session security. Actual security enforcement requires backend integration.
                </div>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] bg-[var(--color-bg)]/50 px-5 py-4">
            <button
              type="button"
              onClick={resetSettings}
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[var(--color-text-muted)] hover:bg-[var(--color-action-soft)] hover:text-[var(--color-text)]"
            >
              <RotateCcw className="h-4 w-4" />
              Reset all settings
            </button>
            <div className="flex items-center gap-3">
              {saved && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Saved locally
                </span>
              )}
              <button
                type="button"
                onClick={saveSettings}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-action)] px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                <Save className="h-4 w-4" />
                Save settings
              </button>
            </div>
          </div>
        </section>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs leading-5 text-[var(--color-text-muted)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-action)]" />
        <p>
          Settings are stored in this browser only. They are not yet connected to administrator accounts, global theme controls, or Supabase.
        </p>
      </div>
    </div>
  );
}
