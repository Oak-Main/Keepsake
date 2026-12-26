import type { CalendarEvent } from '../data/keepsakeData';
import { toLocalISODate } from './almanac';

// Calendar dates are plain days ("1960-12-25") with no time or time zone.
interface Day {
  year: number;
  month: number; // 1 to 12
  day: number;
}

export function parseDay(text: string): Day | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  return year > 0 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month)
    ? { year, month, day }
    : null;
}

export function daysInMonth(year: number, month: number): number {
  const date = new Date(2000, month, 0);
  date.setFullYear(year, month, 0);
  return date.getDate();
}

// The day a date falls on in another year. February 29 is kept on February 28
// in years that have no February 29.
export function inYear(date: string, year: number): string | null {
  const parsed = parseDay(date);
  if (!parsed) return null;
  const day = Math.min(parsed.day, daysInMonth(year, parsed.month));
  return `${String(year).padStart(4, '0')}-${String(parsed.month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

type Dated = Pick<CalendarEvent, 'date' | 'repeats'>;

// Dates repeat every year unless the visitor turned that off.
export function repeatsYearly(event: Dated): boolean {
  return event.repeats !== false;
}

export function occursOn(event: Dated, day: string): boolean {
  if (event.date === day) return true;
  const target = parseDay(day);
  return target !== null && repeatsYearly(event) && event.date <= day && inYear(event.date, target.year) === day;
}

// The next day an event falls on, today included, or null when it is over or
// has no usable date.
export function nextOccurrence(event: Dated, today: string): string | null {
  const start = parseDay(event.date);
  const now = parseDay(today);
  if (!start || !now) return null;
  if (event.date >= today) return event.date;
  if (!repeatsYearly(event)) return null;
  const thisYear = inYear(event.date, now.year);
  return thisYear !== null && thisYear >= today ? thisYear : inYear(event.date, now.year + 1);
}

// Events still to come, soonest first, each with the next day it falls on.
export function upcomingEvents(events: CalendarEvent[], today: string): { evt: CalendarEvent; next: string }[] {
  return events
    .flatMap(evt => {
      const next = nextOccurrence(evt, today);
      return next ? [{ evt, next }] : [];
    })
    .sort((a, b) => a.next.localeCompare(b.next));
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUTC(to) - toUTC(from)) / 86400000);
}

function toUTC(text: string): number {
  const day = parseDay(text);
  if (!day) return NaN;
  const date = new Date(0);
  return date.setUTCFullYear(day.year, day.month - 1, day.day);
}

export function countdown(from: string, to: string): string {
  const days = daysBetween(from, to);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days.toLocaleString('en-US')} days`;
}

export function formatDay(text: string): string {
  const day = parseDay(text);
  if (!day) return text || 'No date';
  return new Date(toUTC(text)).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  });
}

export function addDays(date: Date, days: number): string {
  return toLocalISODate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days));
}
