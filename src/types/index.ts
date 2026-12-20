export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type Language = 'en' | 'kn' | 'hi';

export type StatusTone =
  | 'success' | 'info' | 'awaiting' | 'progress' | 'verification'
  | 'rework' | 'rejected' | 'cancelled' | 'overdue'
  | 'excellent' | 'good' | 'fair' | 'poor' | 'critical' | 'neutral';

export interface NavItem {
  labelKey: string;
  to: string;
  icon: string; // lucide icon name resolved in component
  end?: boolean;
}
