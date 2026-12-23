import { Outlet, useLocation } from 'react-router-dom';
import { Suspense } from 'react';
import { AnimatePresence } from 'framer-motion';
import { PublicNav } from '@/components/navigation/PublicNav';
import { Footer } from '@/components/navigation/Footer';
import { PageTransition } from '@/components/motion/PageTransition';

export function PublicLayout() {
  const location = useLocation();
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
      <PublicNav />
      <main id="main-content" className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <PageTransition routeKey={location.pathname}>
            <Suspense fallback={null}><Outlet /></Suspense>
          </PageTransition>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}
