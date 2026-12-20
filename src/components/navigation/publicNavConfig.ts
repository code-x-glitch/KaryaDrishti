/**
 * Single source of truth for public navigation destinations.
 * `tier` controls where a link appears at medium widths; every link stays
 * reachable in the wide-desktop row, the More menu, and the mobile drawer.
 */
export const publicLinks = [
  { key: 'nav.home', to: '/', tier: 'always' },
  { key: 'nav.about', to: '/about', tier: 'always' },
  { key: 'nav.howItWorks', to: '/how-it-works', tier: 'always' },
  { key: 'nav.searchReports', to: '/search-reports', tier: 'xl' },
  { key: 'nav.trackReport', to: '/track-report', tier: 'xl' },
  { key: 'nav.communityMap', to: '/community-map', tier: 'more' },
  { key: 'nav.maintenanceCalendar', to: '/maintenance-calendar', tier: 'more' },
  { key: 'nav.contact', to: '/contact', tier: 'more' },
] as const;

export type PublicLink = (typeof publicLinks)[number];
