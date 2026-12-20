import { Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from '@/app/providers/ThemeProvider';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/cn';
import type { ThemeMode } from '@/types';

const options: { value: ThemeMode; icon: typeof Sun; key: string }[] = [
  { value: 'light', icon: Sun, key: 'common.light' },
  { value: 'dark', icon: Moon, key: 'common.dark' },
  { value: 'system', icon: Monitor, key: 'common.system' },
];

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { mode, setMode } = useTheme();
  const { t } = useTranslation();
  return (
    <div className={cn('inline-flex items-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-0.5', compact && 'p-0.5')} role="radiogroup" aria-label={t('common.theme')}>
      {options.map(({ value, icon: Icon, key }) => {
        const active = mode === value;
        return (
          <button
            key={value}
            role="radio"
            aria-checked={active}
            aria-label={t(key)}
            title={t(key)}
            onClick={() => setMode(value)}
            className={cn(
              'inline-flex items-center justify-center h-8 w-8 rounded-[8px] transition-colors',
              active ? 'bg-[var(--color-action-soft)] text-[var(--color-action)]' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-alt)]',
            )}
          >
            <Icon className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}
