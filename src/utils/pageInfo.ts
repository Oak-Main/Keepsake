// The browser title and search description of each app page. The app sets the
// title as people move around, and functions/_middleware.ts puts both in the
// HTML that search engines and link previews read.
export interface PageInfo {
  title: string;
  description: string;
}

export const HOME_PAGE: PageInfo = {
  title: 'Keepsake Almanac — Family Milestone Vault & Daily Heritage Calendar',
  description: "A free place to keep your family's stories, recipes and dates. One question a day, birthdays that come round each year, and no account. It all stays in your browser.",
};

export const APP_PAGES: Record<string, PageInfo> = {
  '/almanac': {
    title: "Today's Almanac — Keepsake Almanac",
    description: "Today's question for your family, what they recorded on this date, the next dates coming up, and tonight's moon.",
  },
  '/vault': {
    title: 'Milestone Vault — Keepsake Almanac',
    description: 'Write down family stories, recipes, wisdom and milestones, and search them later. Free, with no account, and kept in your own browser.',
  },
  '/calendar': {
    title: 'Family Calendar — Keepsake Almanac',
    description: 'Keep birthdays, anniversaries, memorials and traditions on a family calendar that repeats every year and counts down to the next one.',
  },
  '/heritage': {
    title: 'Family Heritage — Keepsake Almanac',
    description: 'List the people in your family by generation, with where they came from and the words they lived by. Free, with no account.',
  },
  '/capsules': {
    title: 'Time Capsules — Keepsake Almanac',
    description: 'Write a message to your family and seal it until a date you choose. The words stay hidden on the page until that day.',
  },
  '/export': {
    title: 'Print & Export — Keepsake Almanac',
    description: 'Print the family memories you have saved as a book, or save them as a PDF, with an optional cover page.',
  },
};

const OTHER_TITLES: Record<string, string> = {
  '/': HOME_PAGE.title,
  '/privacy': 'Privacy Policy — Keepsake Almanac',
  '/terms': 'Terms of Service — Keepsake Almanac',
};

export function pageTitle(pathname: string): string {
  const path = pathname.replace(/\/+$/, '') || '/';
  return APP_PAGES[path]?.title ?? OTHER_TITLES[path] ?? 'Page Not Found — Keepsake Almanac';
}
