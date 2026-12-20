import type { StatusTone } from '@/types';

export const statusMeta: Record<StatusTone, { label: string; color: string; bg: string; icon: string }> = {
  success:      { label: 'Resolved',             color: 'var(--status-success)',      bg: 'rgba(22,132,91,0.12)',   icon: 'CheckCircle2' },
  info:         { label: 'Under Review',         color: 'var(--status-info)',         bg: 'rgba(40,120,199,0.12)',  icon: 'Info' },
  awaiting:     { label: 'Awaiting Assignment',  color: 'var(--status-awaiting)',     bg: 'rgba(114,86,193,0.12)',  icon: 'Clock' },
  progress:     { label: 'In Progress',          color: 'var(--status-progress)',     bg: 'rgba(217,119,6,0.12)',   icon: 'LoaderCircle' },
  verification: { label: 'Awaiting Verification',color: 'var(--status-verification)', bg: 'rgba(193,138,22,0.12)',  icon: 'ShieldCheck' },
  rework:       { label: 'Rework Required',      color: 'var(--status-rework)',       bg: 'rgba(196,69,69,0.12)',   icon: 'RotateCcw' },
  rejected:     { label: 'Rejected',             color: 'var(--status-rejected)',     bg: 'rgba(100,116,139,0.14)', icon: 'XCircle' },
  cancelled:    { label: 'Cancelled',            color: 'var(--status-cancelled)',    bg: 'rgba(123,132,144,0.14)', icon: 'Ban' },
  overdue:      { label: 'Overdue',              color: 'var(--status-overdue)',      bg: 'rgba(180,35,24,0.12)',   icon: 'AlertTriangle' },
  excellent:    { label: 'Excellent',            color: 'var(--status-excellent)',    bg: 'rgba(22,132,91,0.12)',   icon: 'CheckCircle2' },
  good:         { label: 'Good',                 color: 'var(--status-good)',         bg: 'rgba(66,166,108,0.12)',  icon: 'ThumbsUp' },
  fair:         { label: 'Fair',                 color: 'var(--status-fair)',         bg: 'rgba(214,161,43,0.12)',  icon: 'MinusCircle' },
  poor:         { label: 'Poor',                 color: 'var(--status-poor)',         bg: 'rgba(217,119,6,0.12)',   icon: 'AlertCircle' },
  critical:     { label: 'Critical',             color: 'var(--status-critical)',     bg: 'rgba(196,69,69,0.12)',   icon: 'OctagonAlert' },
  neutral:      { label: 'Neutral',              color: 'var(--color-text-muted)',    bg: 'rgba(100,116,139,0.10)', icon: 'Circle' },
};
