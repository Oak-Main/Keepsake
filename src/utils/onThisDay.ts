import { SAMPLE_ON_THIS_DAY_EVENTS } from '../data/keepsakeData';
import type { CalendarEvent, MemoryItem, TimeCapsule } from '../data/keepsakeData';
import { occursOn, parseDay } from './dates';
import { isSample } from './vaultRecords';

export interface DayEntry {
  key: string;
  year: number;
  category: string;
  text: string;
  memory?: MemoryItem;
  path?: string; // the page that shows this entry
}

// Everything the family recorded for this day of the year, oldest first.
export function onThisDay(
  today: string,
  memories: MemoryItem[],
  events: CalendarEvent[],
  capsules: TimeCapsule[]
): DayEntry[] {
  const entries: DayEntry[] = [];
  const yearOf = (date: string) => parseDay(date)?.year ?? 0;

  for (const memory of memories) {
    if (!occursOn(memory, today)) continue;
    entries.push({ key: memory.id, year: yearOf(memory.date), category: memory.category, text: memory.title, memory });
  }
  for (const event of events) {
    if (!occursOn(event, today)) continue;
    entries.push({ key: event.id, year: yearOf(event.date), category: event.type, text: event.title, path: '/calendar' });
  }
  for (const capsule of capsules) {
    if (capsule.unlockDate !== today) continue;
    entries.push({
      key: capsule.id, year: yearOf(today), category: 'Time Capsule', path: '/capsules',
      text: `“${capsule.title}” opens today.`,
    });
  }
  if (memories.some((m) => isSample('memories', m.id))) {
    for (const sample of SAMPLE_ON_THIS_DAY_EVENTS) {
      if (sample.monthDay !== today.slice(5)) continue;
      entries.push({ key: `sample-${sample.year}`, year: sample.year, category: sample.category, text: sample.text });
    }
  }
  return entries.sort((a, b) => a.year - b.year);
}
