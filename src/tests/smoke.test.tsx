import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { ToastProvider } from '@/components/feedback/Toast';
import { AppRouter } from '@/app/router/AppRouter';
import '@/i18n';

function renderApp(initialEntry = '/') {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <ThemeProvider>
      <QueryClientProvider client={qc}>
        <ToastProvider>
          <MemoryRouter initialEntries={[initialEntry]}>
            <AppRouter />
          </MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>
    </ThemeProvider>,
  );
}

describe('KaryaDrishti foundation', () => {
  it('renders home hero', () => {
    renderApp('/');
    expect(screen.getByRole('heading', { name: /a clearer vision for better public infrastructure/i })).toBeInTheDocument();
  });

  it('renders login page', () => {
    renderApp('/login');
    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });

  it('renders 404', () => {
    renderApp('/nope');
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();
  });
});
