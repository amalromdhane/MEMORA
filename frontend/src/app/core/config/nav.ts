export interface NavItem { path: string; label: string; blurb: string; }

/** Single source of truth for navigation (header + home page). */
export const NAV_ITEMS: NavItem[] = [
  { path: '/timeline', label: 'Timeline', blurb: 'Twenty years of change, from 2026 to 2046.' },
  { path: '/exhibitions', label: 'Exhibitions', blurb: 'Browse the galleries and plan your visit.' },
  { path: '/copilot', label: 'Copilot', blurb: 'Ask the museum guide anything.' },
  { path: '/detective', label: 'Detective', blurb: 'Answer five questions to find your path.' },
  { path: '/game', label: 'Brick breaker', blurb: 'A quick game to earn a stamp.' },
  { path: '/products', label: 'Catalogue', blurb: 'Smart products from the future shop.' },
  { path: '/passport', label: 'Passport', blurb: 'Track your stamps and progress.' }
];
