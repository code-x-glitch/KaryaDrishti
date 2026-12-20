import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { X, CheckCircle2, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { cn } from '@/lib/cn';

type ToastType = 'success' | 'error' | 'warning' | 'info';
interface ToastItem { id: string; type: ToastType; title: string; message?: string; }
interface ToastContextValue { notify: (t: Omit<ToastItem, 'id'>) => void; }

const ToastContext = createContext<ToastContextValue | null>(null);
const icons = { success: CheckCircle2, error: AlertCircle, warning: AlertTriangle, info: Info };
const styles: Record<ToastType, string> = {
  success: 'border-l-[#16845B] text-[#16845B]',
  error: 'border-l-[#C44545] text-[#C44545]',
  warning: 'border-l-[#D97706] text-[#D97706]',
  info: 'border-l-[#2878C7] text-[#2878C7]',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const notify = useCallback((t: Omit<ToastItem, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setItems((prev) => [...prev, { ...t, id }]);
    setTimeout(() => setItems((prev) => prev.filter((i) => i.id !== id)), 4200);
  }, []);
  const remove = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));
  const value = useMemo(() => ({ notify }), [notify]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed top-4 right-4 z-[200] flex flex-col gap-3 w-[min(360px,calc(100vw-2rem))]" aria-live="polite" aria-label="Notifications">
        {items.map((t) => {
          const Icon = icons[t.type];
          return (
            <div key={t.id} className={cn('bg-[var(--color-surface)] border border-[var(--color-border)] border-l-4 rounded-[10px] shadow-[var(--shadow-lg)] p-4 flex gap-3', styles[t.type])} role="status">
              <Icon className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-[var(--color-text)]">{t.title}</p>
                {t.message && <p className="text-[13px] text-[var(--color-text-muted)] mt-0.5">{t.message}</p>}
              </div>
              <button onClick={() => remove(t.id)} className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] shrink-0" aria-label="Dismiss notification">
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
