import type { CalendarEvent, MemoryItem } from '../data/keepsakeData';

// The guides in public/ link into the app with a form already started, such as
// /vault#record=What%20was%20your%20first%20job%3F&type=Wisdom&by=Grandparents.
// It all sits after the #, which browsers never send to a server.

const MAX_TITLE = 160;

function oneOf<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return allowed.find(option => option === value) ?? fallback;
}

function startedTitle(hash: string, key: string): { title: string; params: URLSearchParams } | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const title = params.get(key)?.trim().slice(0, MAX_TITLE);
  return title ? { title, params } : null;
}

export interface StartedMemory {
  title: string;
  category: MemoryItem['category'];
  generation: string;
}

export function startedMemory(hash: string): StartedMemory | null {
  const started = startedTitle(hash, 'record');
  return started && {
    title: started.title,
    category: oneOf(started.params.get('type'),
      ['Milestone', 'Heirloom Recipe', 'Wisdom', 'Tradition', 'Achievement', 'Letter'], 'Milestone'),
    generation: oneOf(started.params.get('by'),
      ['Ancestors', 'Grandparents', 'Parents', 'Current Gen'], 'Current Gen'),
  };
}

export function startedEvent(hash: string): { title: string; type: CalendarEvent['type'] } | null {
  const started = startedTitle(hash, 'add');
  return started && {
    title: started.title,
    type: oneOf(started.params.get('type'),
      ['Birthday', 'Anniversary', 'Tradition', 'Memorial', 'Harvest'], 'Birthday'),
  };
}

export function startedCapsule(hash: string): { title: string } | null {
  const started = startedTitle(hash, 'seal');
  return started && { title: started.title };
}

export function startsPerson(hash: string): boolean {
  return hash === '#add=person';
}
