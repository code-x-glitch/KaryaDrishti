import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  width?: 'sm' | 'md' | 'lg';
}

const widths = { sm: 'max-w-[420px]', md: 'max-w-[560px]', lg: 'max-w-[720px]' };

export function Dialog({ open, onClose, title, description, children, footer, width = 'md' }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className={cn(
        'backdrop:bg-[rgba(16,28,41,0.45)] backdrop:backdrop-blur-[2px] bg-transparent p-4 m-auto w-full',
        widths[width],
      )}
    >
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[16px] shadow-[var(--shadow-lg)] w-full" role="document">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[var(--color-border)]">
          <div>
            <h2 className="text-[18px] font-semibold text-[var(--color-text)]">{title}</h2>
            {description && <p className="text-[14px] text-[var(--color-text-muted)] mt-1">{description}</p>}
          </div>
          <button onClick={onClose} aria-label="Close dialog" className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] p-1 -mr-1 rounded-md">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children && <div className="px-6 py-5">{children}</div>}
        {footer && <div className="px-6 py-4 border-t border-[var(--color-border)] flex items-center justify-end gap-3">{footer}</div>}
      </div>
    </dialog>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel = 'Confirm', tone = 'danger' }: {
  open: boolean; onClose: () => void; onConfirm: () => void; title: string; description: string; confirmLabel?: string; tone?: 'danger' | 'primary';
}) {
  return (
    <Dialog open={open} onClose={onClose} title={title} description={description} width="sm"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</Button></>}>
      <p className="text-[14px] text-[var(--color-text-muted)]">This action is a visual placeholder in Phase 1.</p>
    </Dialog>
  );
}
