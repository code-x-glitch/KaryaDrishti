/**
 * Development-only dashboard preview flag.
 *
 * `import.meta.env.DEV` is replaced with `false` in production builds, so the
 * bypass cannot be compiled into a release bundle even when the env file
 * contains VITE_DEV_BYPASS_AUTH=true. Vite loads env files once at server
 * start: restart `npm run dev` after changing the flag.
 */
export function isDevAuthBypass(): boolean {
  return import.meta.env.DEV && import.meta.env.VITE_DEV_BYPASS_AUTH === 'true';
}
  