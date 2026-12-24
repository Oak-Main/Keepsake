import { describe, expect, it } from 'vitest';
import type { CalendarEvent, MemoryItem, TimeCapsule } from '../data/keepsakeData';
import { INITIAL_CALENDAR_EVENTS, INITIAL_MEMORIES, TIME_CAPSULES } from '../data/keepsakeData';
import { isOpen, outsideNote, sealedMessage } from './capsules';
import { addDays, countdown, daysInMonth, inYear, nextOccurrence, occursOn, parseDay } from './dates';
import { onThisDay } from './onThisDay';
import { readRecords } from './vaultRecords';

const birthday = { date: '1960-12-25' };
const leap = { date: '2000-02-29' };

describe('yearly dates', () => {
  it('repeats a birthday every year, and not before it happened', () => {
    expect(occursOn(birthday, '2026-12-25')).toBe(true);
    expect(occursOn(birthday, '1960-12-25')).toBe(true);
    expect(occursOn(birthday, '1959-12-25')).toBe(false);
    expect(occursOn(birthday, '2026-12-24')).toBe(false);
  });

  it('keeps February 29 on February 28 in other years, once', () => {
    expect(occursOn(leap, '2027-02-28')).toBe(true);
    expect(occursOn(leap, '2027-03-01')).toBe(false);
    expect(occursOn(leap, '2028-02-28')).toBe(false);
    expect(occursOn(leap, '2028-02-29')).toBe(true);
    expect(occursOn(leap, '2100-02-28')).toBe(true);
    expect(nextOccurrence(leap, '2027-02-28')).toBe('2027-02-28');
    expect(nextOccurrence(leap, '2027-03-01')).toBe('2028-02-29');
  });

  it('finds the next one from today, across the new year', () => {
    expect(nextOccurrence(birthday, '2026-12-24')).toBe('2026-12-25');
    expect(nextOccurrence(birthday, '2026-12-25')).toBe('2026-12-25');
    expect(nextOccurrence(birthday, '2026-12-26')).toBe('2027-12-25');
    expect(nextOccurrence({ date: '2030-01-05' }, '2026-12-24')).toBe('2030-01-05');
  });

  it('shows a one-time date once', () => {
    const once = { date: '2026-06-05', repeats: false };
    expect(occursOn(once, '2026-06-05')).toBe(true);
    expect(occursOn(once, '2027-06-05')).toBe(false);
    expect(nextOccurrence(once, '2026-12-24')).toBeNull();
  });

  it('copes with missing and impossible dates', () => {
    for (const date of ['', 'soon', '2026-02-30', '2026-13-01']) {
      expect(parseDay(date)).toBeNull();
      expect(occursOn({ date }, '2026-12-24')).toBe(false);
      expect(nextOccurrence({ date }, '2026-12-24')).toBeNull();
    }
    expect(inYear('2000-02-29', 2027)).toBe('2027-02-28');
    expect(daysInMonth(2026, 12)).toBe(31);
  });

  it('counts whole days, also across clock changes', () => {
    expect(countdown('2026-12-24', '2026-12-24')).toBe('Today');
    expect(countdown('2026-12-24', '2026-12-25')).toBe('Tomorrow');
    expect(countdown('2026-03-07', '2026-03-10')).toBe('In 3 days');
    expect(addDays(new Date(2026, 11, 31, 23, 30), 1)).toBe('2027-01-01');
  });

  it('gives every sample date a next occurrence', () => {
    for (const sample of INITIAL_CALENDAR_EVENTS) expect(nextOccurrence(sample, '2026-12-24')! >= '2026-12-24').toBe(true);
  });
});

describe('on this day', () => {
  const memory = (id: string, date: string) => ({ ...INITIAL_MEMORIES[0], id, date, title: id }) as MemoryItem;
  const event = { id: 'evt-1790000000000', title: 'Mom', date: '1950-12-24', type: 'Birthday' } as CalendarEvent;
  const capsule = { ...TIME_CAPSULES[0], id: 'tc-1790000000000', unlockDate: '2026-12-24' };

  it('gathers memories from today and other years, dates and capsules, oldest first', () => {
    const found = onThisDay('2026-12-24', [memory('new', '2026-12-24'), memory('old', '1979-12-24'), memory('other', '1979-12-23')], [event], [capsule]);
    expect(found.map((e) => e.key)).toEqual(['evt-1790000000000', 'old', 'new', 'tc-1790000000000']);
  });

  it('shows sample history only beside the sample memories', () => {
    expect(onThisDay('2026-08-09', INITIAL_MEMORIES, [], [])).toHaveLength(4);
    expect(onThisDay('2026-08-09', [memory('mem-1790000000000', '1979-01-01')], [], [])).toHaveLength(0);
  });
});

describe('time capsules', () => {
  const capsule: TimeCapsule = {
    id: 'tc-1790000000000', title: 'For Sam', createdDate: '2026-12-24', unlockDate: '2027-01-01', isUnlocked: false,
    contributor: '', previewText: 'For your birthday', message: 'I love you', sealedSecretCount: 1,
  };

  it('opens on its date, not before', () => {
    expect(isOpen(capsule, '2026-12-31')).toBe(false);
    expect(isOpen(capsule, '2027-01-01')).toBe(true);
    expect(isOpen({ ...capsule, unlockDate: '2020-01-01' }, '2026-12-24')).toBe(true);
  });

  it('treats the note of an older capsule as what it holds', () => {
    const older: TimeCapsule = { ...capsule, message: undefined };
    expect(outsideNote(older)).toBe('');
    expect(sealedMessage(older)).toBe('For your birthday');
    expect(outsideNote(capsule)).toBe('For your birthday');
    expect(sealedMessage(capsule)).toBe('I love you');
    expect(sealedMessage(TIME_CAPSULES[0])).toBeNull();
  });
});

describe('stored records', () => {
  it('keeps the new fields and leaves older records as they were', () => {
    const older = { id: 'evt-1790000000000', title: 'Mom', date: '1950-12-24', type: 'Birthday', personOrGroup: 'Family', notes: '' };
    expect(readRecords('calendarEvents', [older])).toEqual({ records: [older], lossy: false });
    expect(readRecords('calendarEvents', [{ ...older, repeats: false }]).records[0].repeats).toBe(false);
  });

  it('never passes on a message that is not text', () => {
    const { records, lossy } = readRecords('timeCapsules', [{ id: 'tc-1790000000000', title: 'x', message: { a: 1 } }]);
    expect(records[0].message).toBe('');
    expect(lossy).toBe(true);
  });
});
