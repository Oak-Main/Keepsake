import { describe, expect, it } from 'vitest';
import type { MemoryItem } from '../data/keepsakeData';
import { toLocalISODate } from './almanac';
import { UNREADABLE_PREFIX, VaultStore } from './vaultStore';

const MEMORIES = 'keepsake_memories';

class FakeStorage {
  data = new Map<string, string>();
  full = false;
  get length() {
    return this.data.size;
  }
  key(i: number) {
    return [...this.data.keys()][i] ?? null;
  }
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    if (this.full) throw new Error('QuotaExceededError');
    this.data.set(key, value);
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
}

function own(id: string, extra: Partial<MemoryItem> = {}): MemoryItem {
  return {
    id, title: 'Dad and the boat', date: '1979-06-02', category: 'Milestone', author: 'Ann',
    generation: 'Parents', location: '', summary: 'A story...', fullStory: 'A story', tags: ['Boat'],
    imageUrl: undefined, isFavorite: false, ...extra,
  };
}

const ids = (store: VaultStore) => store.get('memories').map((m) => m.id);

describe('samples', () => {
  it('clears samples everywhere and keeps the visitor’s own entries', () => {
    const storage = new FakeStorage();
    const store = new VaultStore(storage);
    store.update('memories', (m) => [own('mem-1790000000000'), ...m]);
    expect(store.get('memories')).toHaveLength(6);

    store.clearSamples();

    expect(ids(store)).toEqual(['mem-1790000000000']);
    expect(store.hasSamples()).toBe(false);
    const reloaded = new VaultStore(storage);
    expect(ids(reloaded)).toEqual(['mem-1790000000000']);
    expect(reloaded.hasSamples()).toBe(false);
  });

  it('still offers to clear samples on a later visit', () => {
    const storage = new FakeStorage();
    new VaultStore(storage).update('memories', (m) => [own('mem-1790000000000'), ...m]);
    expect(new VaultStore(storage).hasSamples()).toBe(true);
  });
});

describe('damaged data', () => {
  it('fills in missing fields', () => {
    const storage = new FakeStorage();
    storage.setItem(MEMORIES, JSON.stringify([{ id: 'mem-1790000000000', title: 'No tags', fullStory: 'x' }]));
    const store = new VaultStore(storage);
    expect(store.get('memories')[0]).toMatchObject({ title: 'No tags', tags: [], author: 'Unknown' });
    expect(store.getStatus().hadUnreadable).toBe(false);
  });

  it.each([
    ['cut-off text', '[{"id":"mem-1790000000000","title":"Half'],
    ['a list with a broken entry', '[null,{"id":"mem-1790000000000","title":"Fine"}]'],
    ['a field of the wrong kind', '[{"id":"mem-1790000000000","title":{"a":1}}]'],
    ['not a list', '{"a":1}'],
  ])('keeps the original of %s before replacing it', (_, raw) => {
    const storage = new FakeStorage();
    storage.setItem(MEMORIES, raw);
    const store = new VaultStore(storage);
    expect(store.getStatus().hadUnreadable).toBe(true);
    expect(storage.getItem(MEMORIES)).toBe(raw);
    expect(Object.values(JSON.parse(store.exportBackup()).unreadable)).toEqual([raw]);

    store.update('memories', (m) => [own('mem-2'), ...m]);

    const copies = [...storage.data].filter(([key]) => key.startsWith(UNREADABLE_PREFIX));
    expect(copies.map(([, text]) => text)).toEqual([raw]);
    expect(Object.values(JSON.parse(new VaultStore(storage).exportBackup()).unreadable)).toEqual([raw]);
  });
});

describe('failed saves', () => {
  it('reports a full disk, keeps the entry in the export, and saves it once there is room', () => {
    const storage = new FakeStorage();
    const store = new VaultStore(storage);
    storage.full = true;
    expect(store.update('memories', (m) => [own('mem-1790000000000'), ...m])).toBe(false);
    expect(store.getStatus().saveFailed).toBe(true);
    expect(store.hasUnsaved()).toBe(true);
    expect(store.exportBackup()).toContain('Dad and the boat');

    storage.full = false;
    expect(store.update('calendarEvents', (e) => e)).toBe(true);
    expect(store.getStatus().saveFailed).toBe(false);
    expect(ids(new VaultStore(storage))).toContain('mem-1790000000000');
  });

  it('never replaces damaged text it could not copy aside', () => {
    const storage = new FakeStorage();
    storage.setItem(MEMORIES, '[{"id":"mem');
    const store = new VaultStore(storage);
    storage.full = true;
    store.update('memories', () => [own('mem-1790000000000')]);
    expect(storage.getItem(MEMORIES)).toBe('[{"id":"mem');
  });

  it('works for the visit when the browser blocks storage', () => {
    const store = new VaultStore(null);
    expect(store.getStatus().saveFailed).toBe(true);
    store.update('memories', (m) => [own('mem-1790000000000'), ...m]);
    expect(ids(store)).toContain('mem-1790000000000');
  });
});

describe('two open tabs', () => {
  it('adds to what the other tab saved', () => {
    const storage = new FakeStorage();
    const first = new VaultStore(storage);
    const second = new VaultStore(storage);
    first.update('memories', (m) => [own('mem-1790000000001'), ...m]);
    second.update('memories', (m) => [own('mem-1790000000002'), ...m]);
    expect(ids(new VaultStore(storage))).toEqual(
      expect.arrayContaining(['mem-1790000000001', 'mem-1790000000002'])
    );
  });
});

describe('backup and restore', () => {
  it('returns every entry after the browser is wiped', () => {
    const store = new VaultStore(new FakeStorage());
    const memory = own('mem-1790000000000', { notes: [{ author: 'Bea', text: 'I was there', date: '2026-12-24' }] });
    store.update('memories', (m) => [memory, ...m]);
    store.update('familyMembers', (f) => [...f, { ...f[0], id: 'fam-1790000000000', name: 'Ann' }]);
    store.update('calendarEvents', (e) => [{ ...e[0], id: 'evt-1790000000000' }, ...e]);
    store.update('timeCapsules', (c) => [{ ...c[0], id: 'tc-1790000000000' }, ...c]);
    const backup = store.exportBackup();

    const wiped = new VaultStore(new FakeStorage());
    wiped.clearSamples();
    const plan = wiped.planImport(backup);
    expect(plan.total).toBe(4);
    expect(plan.incomplete).toBe(false);
    expect(wiped.applyImport(plan)).toBe(true);

    expect(JSON.parse(JSON.stringify(wiped.get('memories')))).toEqual([JSON.parse(JSON.stringify(memory))]);
    expect(wiped.get('familyMembers').map((f) => f.name)).toEqual(['Ann']);
    expect(wiped.get('calendarEvents')).toHaveLength(1);
    expect(wiped.get('timeCapsules')).toHaveLength(1);
    expect(wiped.planImport(backup)).toMatchObject({ total: 0 });
  });

  it('accepts files made by the earlier version, which had no format field', () => {
    const store = new VaultStore(new FakeStorage());
    const file = { memories: [own('mem-1790000000000')], familyMembers: [], calendarEvents: [], timeCapsules: [], exportedAt: 'x' };
    expect(store.planImport(JSON.stringify(file)).total).toBe(1);
  });

  it('keeps this browser’s version when the two differ', () => {
    const store = new VaultStore(new FakeStorage());
    store.update('memories', () => [own('mem-1790000000000', { title: 'Here' })]);
    const plan = store.planImport(JSON.stringify({ memories: [own('mem-1790000000000', { title: 'File' })] }));
    expect(plan.counts[0]).toMatchObject({ add: 0, different: 1 });
    store.applyImport(plan);
    expect(store.get('memories')[0].title).toBe('Here');
  });

  it.each(['not json', '[]', '{"other":1}', 'null'])('refuses %s', (text) => {
    expect(() => new VaultStore(new FakeStorage()).planImport(text)).toThrow('not a Keepsake Almanac backup');
  });
});

it('uses the visitor’s calendar date, not the UTC date', () => {
  expect(toLocalISODate(new Date(2026, 11, 24, 23, 30))).toBe('2026-12-24');
  expect(toLocalISODate(new Date(2026, 11, 24, 0, 30))).toBe('2026-12-24');
});
