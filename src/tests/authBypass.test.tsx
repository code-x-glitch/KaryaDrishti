import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { ToastProvider } from '@/components/feedback/Toast';
import { AuthProvider } from '@/app/providers/AuthProvider';
import { AppRouter } from '@/app/router/AppRouter';
import { isDevAuthBypass } from '@/lib/devAuth';
import '@/i18n';

vi.mock('@/lib/supabase', () => ({
  supabase: null,
  supabaseConfigured: false,
  requireSupabase: () => { throw new Error('Supabase is not configured.'); },
}));

function renderRoute(path: string) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <ThemeProvider>
      <QueryClientProvider client={qc}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={[path]}>
              <AppRouter />
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>
    </ThemeProvider>,
  );
}

describe('development dashboard preview guard', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('previews a dashboard when the explicit dev flag is on', async () => {
    vi.stubEnv('VITE_DEV_BYPASS_AUTH', 'true');
    expect(isDevAuthBypass()).toBe(true);
    renderRoute('/citizen/dashboard');
    // Unique to the citizen dashboard; the login page also shows a "Welcome back" heading.
    expect(await screen.findByText('Citizen dashboard')).toBeInTheDocument();
  });

  it('redirects to login when the dev flag is off', async () => {
    vi.stubEnv('VITE_DEV_BYPASS_AUTH', 'false');
    expect(isDevAuthBypass()).toBe(false);
    renderRoute('/citizen/dashboard');
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });

  it('does not enable the bypass for an unset or partial flag', () => {
    vi.stubEnv('VITE_DEV_BYPASS_AUTH', '');
    expect(isDevAuthBypass()).toBe(false);
  });
});
