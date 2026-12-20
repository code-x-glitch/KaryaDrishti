import { Link } from 'react-router-dom';
import { Button } from '@/components/ui';
import { MapPinOff } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-6 py-16">
      <div className="text-center max-w-[480px]">
        <div className="mx-auto h-14 w-14 rounded-[14px] bg-[var(--color-action-soft)] text-[var(--color-action)] flex items-center justify-center mb-5">
          <MapPinOff className="h-7 w-7" />
        </div>
        <p className="text-[13px] font-semibold text-[var(--color-action)] uppercase tracking-[0.08em] mb-2">404</p>
        <h1 className="text-[30px] font-bold text-[var(--color-text)] tracking-[-0.01em]">Page not found</h1>
        <p className="mt-3 text-[15px] text-[var(--color-text-muted)] leading-relaxed">The page you are looking for does not exist or has been moved.</p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link to="/"><Button>Go to home</Button></Link>
          <Link to="/search-reports"><Button variant="secondary">Search reports</Button></Link>
        </div>
      </div>
    </div>
  );
}
