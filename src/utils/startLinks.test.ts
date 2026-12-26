import { describe, expect, it } from 'vitest';
import { startedCapsule, startedEvent, startedMemory, startsPerson } from './startLinks';

describe('links from the guides', () => {
  it('starts a memory with the question, category and generation', () => {
    expect(startedMemory('#record=What%20was%20your%20first%20job%3F&type=Heirloom%20Recipe&by=Grandparents'))
      .toEqual({ title: 'What was your first job?', category: 'Heirloom Recipe', generation: 'Grandparents' });
  });

  it('falls back when a category or generation is not one the form offers', () => {
    expect(startedMemory('#record=Hello&type=Nope&by=Nobody'))
      .toEqual({ title: 'Hello', category: 'Milestone', generation: 'Current Gen' });
  });

  it('starts nothing without a title', () => {
    expect(startedMemory('')).toBeNull();
    expect(startedMemory('#record=%20')).toBeNull();
    expect(startedMemory('#main-content')).toBeNull();
    expect(startedEvent('#record=Hello')).toBeNull();
  });

  it('keeps titles short', () => {
    expect(startedMemory(`#record=${'a'.repeat(500)}`)?.title).toHaveLength(160);
  });

  it('starts calendar dates, capsules and people', () => {
    expect(startedEvent('#add=Remembering%20them&type=Memorial')).toEqual({ title: 'Remembering them', type: 'Memorial' });
    expect(startedCapsule('#seal=A%20letter')).toEqual({ title: 'A letter' });
    expect(startsPerson('#add=person')).toBe(true);
    expect(startsPerson('')).toBe(false);
  });
});
