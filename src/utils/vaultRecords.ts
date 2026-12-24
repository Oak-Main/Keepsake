import {
  INITIAL_CALENDAR_EVENTS,
  INITIAL_FAMILY_MEMBERS,
  INITIAL_MEMORIES,
  TIME_CAPSULES,
} from '../data/keepsakeData';
import type { CalendarEvent, FamilyMember, MemoryItem, MemoryNote, TimeCapsule } from '../data/keepsakeData';

// Reads whatever is stored (or in a backup file) into records the app can
// render. Missing fields get a safe default, so one incomplete record can never
// blank the app. `lossy` means some of the original could not be carried over;
// callers must then keep the original text instead of overwriting it.

type Raw = Record<string, unknown>;

export interface Repaired<T> {
  record: T;
  lossy: boolean;
}

class Reader {
  lossy = false;
  private raw: Raw;

  constructor(raw: Raw) {
    this.raw = raw;
  }

  text(key: string, fallback = ''): string {
    const value = this.raw[key];
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    if (value !== undefined && value !== null) this.lossy = true;
    return fallback;
  }

  optionalText(key: string): string | undefined {
    return this.raw[key] === undefined || this.raw[key] === null ? undefined : this.text(key);
  }

  number(key: string, fallback: number): number {
    const value = this.raw[key];
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (value !== undefined && value !== null) this.lossy = true;
    return fallback;
  }

  textList(key: string): string[] {
    const value = this.raw[key];
    if (value === undefined || value === null) return [];
    if (typeof value === 'string') return value.split(',').map((t) => t.trim()).filter(Boolean);
    if (!Array.isArray(value)) {
      this.lossy = true;
      return [];
    }
    const texts = value.filter((t): t is string => typeof t === 'string');
    if (texts.length !== value.length) this.lossy = true;
    return texts;
  }
}

function isPlainObject(value: unknown): value is Raw {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readNotes(raw: Raw, r: Reader): MemoryNote[] | undefined {
  const value = raw.notes;
  if (value === undefined || value === null) return undefined;
  if (!Array.isArray(value)) {
    r.lossy = true;
    return undefined;
  }
  return value.filter(isPlainObject).map((note) => {
    const n = new Reader(note);
    const read = { author: n.text('author'), text: n.text('text'), date: n.text('date') };
    r.lossy ||= n.lossy;
    return read;
  });
}

function repairMemory(raw: Raw, r: Reader): MemoryItem {
  const fullStory = r.text('fullStory');
  const memory: MemoryItem = {
    ...raw,
    id: r.text('id'),
    title: r.text('title', 'Untitled memory'),
    date: r.text('date'),
    category: r.text('category', 'Milestone') as MemoryItem['category'],
    author: r.text('author', 'Unknown'),
    generation: r.text('generation', 'Current Gen'),
    location: r.optionalText('location'),
    summary: r.text('summary', fullStory.slice(0, 120)),
    fullStory,
    tags: r.textList('tags'),
    imageUrl: r.optionalText('imageUrl'),
    isFavorite: raw.isFavorite === true,
  };
  const notes = readNotes(raw, r);
  if (notes) memory.notes = notes;
  else delete memory.notes;
  return memory;
}

function repairFamilyMember(raw: Raw, r: Reader): FamilyMember {
  return {
    ...raw,
    id: r.text('id'),
    name: r.text('name', 'Unnamed family member'),
    relation: r.text('relation'),
    birthYear: r.text('birthYear'),
    deathYear: r.optionalText('deathYear'),
    hometown: r.text('hometown'),
    motto: r.text('motto'),
    avatarUrl: r.text('avatarUrl', '/images/avatar-placeholder.svg'),
    generation: r.text('generation', 'Current Gen') as FamilyMember['generation'],
    keyMemoriesCount: r.number('keyMemoriesCount', 1),
  };
}

function repairCalendarEvent(raw: Raw, r: Reader): CalendarEvent {
  const event: CalendarEvent = {
    ...raw,
    id: r.text('id'),
    title: r.text('title', 'Untitled date'),
    date: r.text('date'),
    type: r.text('type', 'Tradition') as CalendarEvent['type'],
    personOrGroup: r.text('personOrGroup', 'Family'),
    notes: r.text('notes'),
  };
  if (raw.repeats === false) event.repeats = false;
  else delete event.repeats;
  return event;
}

function repairTimeCapsule(raw: Raw, r: Reader): TimeCapsule {
  const capsule: TimeCapsule = {
    ...raw,
    id: r.text('id'),
    title: r.text('title', 'Untitled capsule'),
    createdDate: r.text('createdDate'),
    unlockDate: r.text('unlockDate'),
    isUnlocked: raw.isUnlocked === true,
    contributor: r.text('contributor'),
    previewText: r.text('previewText'),
    sealedSecretCount: r.number('sealedSecretCount', 0),
  };
  const message = r.optionalText('message');
  if (message === undefined) delete capsule.message;
  else capsule.message = message;
  return capsule;
}

export interface CollectionRecords {
  memories: MemoryItem;
  familyMembers: FamilyMember;
  calendarEvents: CalendarEvent;
  timeCapsules: TimeCapsule;
}
export type CollectionName = keyof CollectionRecords;

interface CollectionSpec<T> {
  key: string; // localStorage key; never rename, saved entries live under it
  label: string;
  idPrefix: string;
  samples: T[];
  repair: (raw: Raw, r: Reader) => T;
}

export const COLLECTIONS: { [N in CollectionName]: CollectionSpec<CollectionRecords[N]> } = {
  memories: { key: 'keepsake_memories', label: 'memories', idPrefix: 'mem', samples: INITIAL_MEMORIES, repair: repairMemory },
  familyMembers: { key: 'keepsake_family_members', label: 'family members', idPrefix: 'fam', samples: INITIAL_FAMILY_MEMBERS, repair: repairFamilyMember },
  calendarEvents: { key: 'keepsake_calendar_events', label: 'calendar dates', idPrefix: 'evt', samples: INITIAL_CALENDAR_EVENTS, repair: repairCalendarEvent },
  timeCapsules: { key: 'keepsake_time_capsules', label: 'time capsules', idPrefix: 'tc', samples: TIME_CAPSULES, repair: repairTimeCapsule },
};

export const COLLECTION_NAMES = Object.keys(COLLECTIONS) as CollectionName[];

// Samples use fixed ids (mem-1). A visitor's own entries use a timestamp.
export function isSample(name: CollectionName, id: string): boolean {
  return COLLECTIONS[name].samples.some((s) => s.id === id);
}

export interface ReadResult<T> {
  records: T[];
  lossy: boolean;
}

export function readRecords<N extends CollectionName>(name: N, value: unknown): ReadResult<CollectionRecords[N]> {
  if (!Array.isArray(value)) return { records: [], lossy: true };
  const spec = COLLECTIONS[name];
  const seen = new Set<string>();
  const records: CollectionRecords[N][] = [];
  let lossy = false;
  value.forEach((item, index) => {
    if (!isPlainObject(item)) {
      lossy = true;
      return;
    }
    const reader = new Reader(item);
    const record = spec.repair(item, reader);
    lossy ||= reader.lossy;
    // Ids are only used to tell entries apart, so a missing or repeated one is
    // replaced. It depends on position alone, so reading twice gives the same id.
    if (!record.id || seen.has(record.id)) record.id = `${spec.idPrefix}-repaired-${record.id || 'x'}-${index}`;
    seen.add(record.id);
    records.push(record);
  });
  return { records, lossy };
}
