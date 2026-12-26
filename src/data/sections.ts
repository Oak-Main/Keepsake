import { BookOpen, Calendar, Clock, HelpCircle, Printer, Scroll, Users } from 'lucide-react';

// The site's sections, in menu order. `short` fits the phone bar.
export const SECTIONS = [
  { path: '/almanac', label: 'Daily Almanac', short: 'Today', icon: BookOpen },
  { path: '/vault', label: 'Milestone Vault', short: 'Vault', icon: Scroll },
  { path: '/calendar', label: 'Heirloom Calendar', short: 'Calendar', icon: Calendar },
  { path: '/heritage', label: 'Family Heritage', short: 'Family', icon: Users },
  { path: '/capsules', label: 'Time Capsules', short: 'Capsules', icon: Clock },
  { path: '/export', label: 'Print & Export', short: 'Print', icon: Printer },
] as const;

// The guides are plain pages outside the app, so they need a full page load.
export const GUIDES = { href: '/guides/', label: 'Guides', icon: HelpCircle } as const;

export function isCurrent(path: string, pathname: string): boolean {
  return pathname === path || (path === '/almanac' && pathname === '/');
}
