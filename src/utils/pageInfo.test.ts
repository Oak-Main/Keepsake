import { describe, expect, it } from 'vitest';
import { questionFor } from '../data/dailyQuestions';
import { SECTIONS } from '../data/sections';
import { upcomingEvents } from './dates';
import { APP_PAGES, HOME_PAGE, pageTitle } from './pageInfo';

describe('page titles', () => {
  it('gives every section its own title', () => {
    const titles = SECTIONS.map(section => pageTitle(section.path));
    expect(new Set([HOME_PAGE.title, ...titles]).size).toBe(SECTIONS.length + 1);
    expect(Object.keys(APP_PAGES)).toEqual(SECTIONS.map(section => section.path));
  });

  it('ignores a final slash and names unknown pages', () => {
    expect(pageTitle('/vault/')).toBe(APP_PAGES['/vault'].title);
    expect(pageTitle('/')).toBe(HOME_PAGE.title);
    expect(pageTitle('/nope')).toBe('Page Not Found — Keepsake Almanac');
  });
});

describe("today's question", () => {
  it('stays the same all day and changes the next', () => {
    expect(questionFor('2026-12-26')).toEqual(questionFor('2026-12-26'));
    expect(questionFor('2026-12-27').title).not.toBe(questionFor('2026-12-26').title);
  });
});

describe('upcoming events', () => {
  it('puts the next one first and leaves out what is over', () => {
    const event = { personOrGroup: 'Family', notes: '', type: 'Birthday' as const };
    const events = [
      { ...event, id: 'a', title: 'August', date: '1924-08-14' },
      { ...event, id: 'b', title: 'January', date: '1960-01-02' },
      { ...event, id: 'c', title: 'Once', date: '2020-05-01', repeats: false },
    ];
    expect(upcomingEvents(events, '2026-12-26').map(({ evt, next }) => [evt.id, next]))
      .toEqual([['b', '2027-01-02'], ['a', '2027-08-14']]);
  });
});
