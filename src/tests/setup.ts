import '@testing-library/jest-dom/vitest';

// Framer Motion viewport features use IntersectionObserver; jsdom doesn't provide it.
class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
}
// @ts-expect-error test env mock
globalThis.IntersectionObserver = MockIntersectionObserver;

// matchMedia mock for theme provider
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});
