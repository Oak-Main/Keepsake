import { COLLECTIONS, COLLECTION_NAMES, isSample, readRecords } from './vaultRecords';
import type { CollectionName, CollectionRecords } from './vaultRecords';

// The one place that reads and writes a visitor's entries. Rules it keeps:
//  - Text that could not be fully read is copied aside before it is replaced.
//  - A save that fails is reported, and the entries stay in memory.
//  - Changes made in another tab are picked up before writing, not overwritten.

export const UNREADABLE_PREFIX = 'keepsake_unreadable_';
export const BACKUP_FORMAT = 'keepsake-almanac-backup';

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;

export interface VaultStatus {
  saveFailed: boolean; // the latest entries exist only in this open page
  hadUnreadable: boolean; // something stored could not be fully read
}

export type AllRecords = { [N in CollectionName]: CollectionRecords[N][] };

interface Slot<T> {
  records: T[];
  raw: string | null; // the stored text these records came from or were saved as
  lossy: boolean;
  unsaved: boolean;
}
type Slots = { [N in CollectionName]: Slot<CollectionRecords[N]> };

export interface ImportPlan {
  add: AllRecords;
  counts: { name: CollectionName; label: string; add: number; already: number; different: number; samples: number }[];
  total: number;
  incomplete: boolean; // part of the file could not be read
}

function browserStorage(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null; // some browsers throw when site data is blocked
  }
}

export class VaultStore {
  private storage: StorageLike | null;
  private slots: Slots;
  private status: VaultStatus = { saveFailed: false, hadUnreadable: false };
  private listeners = new Set<() => void>();

  constructor(storage: StorageLike | null = browserStorage()) {
    this.storage = storage;
    this.slots = {
      memories: this.load('memories'),
      familyMembers: this.load('familyMembers'),
      calendarEvents: this.load('calendarEvents'),
      timeCapsules: this.load('timeCapsules'),
    };
    if (!this.canWrite()) this.status = { ...this.status, saveFailed: true };
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getStatus = (): VaultStatus => this.status;

  get<N extends CollectionName>(name: N): CollectionRecords[N][] {
    return this.slots[name].records;
  }

  // Returns whether the change reached the browser's storage.
  update<N extends CollectionName>(
    name: N,
    change: (current: CollectionRecords[N][]) => CollectionRecords[N][]
  ): boolean {
    this.pullOtherTabs(name);
    const slot = this.slots[name];
    slot.records = change(slot.records);
    slot.unsaved = true;
    for (const other of COLLECTION_NAMES) {
      if (this.slots[other].unsaved) this.save(other);
    }
    this.setStatus({ saveFailed: this.hasUnsaved() });
    return !slot.unsaved;
  }

  hasUnsaved(): boolean {
    return COLLECTION_NAMES.some((name) => this.slots[name].unsaved);
  }

  // Called for the browser's "storage" event: another tab saved something.
  refresh(): void {
    for (const name of COLLECTION_NAMES) this.pullOtherTabs(name);
    this.emit();
  }

  hasSamples(): boolean {
    return COLLECTION_NAMES.some((name) => this.get(name).some((r) => isSample(name, r.id)));
  }

  clearSamples(): boolean {
    return COLLECTION_NAMES.map((name) => this.clearSamplesIn(name)).every(Boolean);
  }

  private clearSamplesIn<N extends CollectionName>(name: N): boolean {
    return this.update(name, (current) => current.filter((r) => !isSample(name, r.id)));
  }

  exportBackup(now = new Date()): string {
    const unreadable: Record<string, string> = {};
    for (const [key, text] of this.unreadableCopies()) unreadable[key] = text;
    for (const name of COLLECTION_NAMES) {
      const slot = this.slots[name];
      if (slot.lossy && slot.raw !== null) unreadable[COLLECTIONS[name].key] = slot.raw;
    }
    return JSON.stringify(
      {
        format: BACKUP_FORMAT,
        memories: this.get('memories'),
        familyMembers: this.get('familyMembers'),
        calendarEvents: this.get('calendarEvents'),
        timeCapsules: this.get('timeCapsules'),
        exportedAt: now.toISOString(),
        ...(Object.keys(unreadable).length > 0 ? { unreadable } : {}),
      },
      null,
      2
    );
  }

  // Works out what a backup file would change, without changing anything.
  planImport(text: string): ImportPlan {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error('This file is not a Keepsake Almanac backup.');
    }
    const file = (typeof parsed === 'object' && parsed !== null ? parsed : {}) as Record<string, unknown>;
    if (!COLLECTION_NAMES.some((name) => Array.isArray(file[name]))) {
      throw new Error('This file is not a Keepsake Almanac backup.');
    }
    const add: AllRecords = { memories: [], familyMembers: [], calendarEvents: [], timeCapsules: [] };
    const plan: ImportPlan = { add, counts: [], total: 0, incomplete: file.unreadable !== undefined };
    for (const name of COLLECTION_NAMES) this.planCollection(name, file[name], plan);
    return plan;
  }

  private planCollection<N extends CollectionName>(name: N, value: unknown, plan: ImportPlan): void {
    const { records, lossy } = value === undefined ? { records: [], lossy: false } : readRecords(name, value);
    plan.incomplete ||= lossy;
    const count = { name, label: COLLECTIONS[name].label, add: 0, already: 0, different: 0, samples: 0 };
    const current = new Map(this.get(name).map((r) => [r.id, JSON.stringify(sortKeys(r))]));
    const additions = plan.add[name] as CollectionRecords[N][];
    for (const record of records) {
      const existing = current.get(record.id);
      if (isSample(name, record.id)) count.samples += 1;
      else if (existing === undefined) additions.push(record);
      else if (existing === JSON.stringify(sortKeys(record))) count.already += 1;
      else count.different += 1;
    }
    count.add = additions.length;
    plan.total += count.add;
    plan.counts.push(count);
  }

  applyImport(plan: ImportPlan): boolean {
    return COLLECTION_NAMES.map((name) => this.addMissing(name, plan.add[name] as never)).every(Boolean);
  }

  private addMissing<N extends CollectionName>(name: N, additions: CollectionRecords[N][]): boolean {
    if (additions.length === 0) return true;
    return this.update(name, (current) => {
      const ids = new Set(current.map((r) => r.id));
      return [...additions.filter((r) => !ids.has(r.id)), ...current];
    });
  }

  private load<N extends CollectionName>(name: N): Slot<CollectionRecords[N]> {
    const raw = this.readText(COLLECTIONS[name].key);
    if (raw === null) return { records: COLLECTIONS[name].samples, raw, lossy: false, unsaved: false };
    let value: unknown;
    try {
      value = JSON.parse(raw);
    } catch {
      value = undefined;
    }
    const { records, lossy } = readRecords(name, value);
    if (lossy) this.status = { ...this.status, hadUnreadable: true };
    return { records, raw, lossy, unsaved: false };
  }

  private pullOtherTabs<N extends CollectionName>(name: N): void {
    const slot = this.slots[name];
    if (slot.unsaved) return;
    const raw = this.readText(COLLECTIONS[name].key);
    // Emptied storage is not another tab's save: keep what this page holds.
    if (raw === null || raw === slot.raw) return;
    (this.slots as Record<CollectionName, unknown>)[name] = this.load(name);
  }

  private save(name: CollectionName): void {
    if (!this.storage) return;
    const slot = this.slots[name];
    const { key } = COLLECTIONS[name];
    const text = JSON.stringify(slot.records);
    try {
      if (slot.lossy && slot.raw !== null) {
        this.storage.setItem(`${UNREADABLE_PREFIX}${key}_${Date.now()}`, slot.raw);
        slot.lossy = false;
      }
      this.storage.setItem(key, text);
    } catch {
      return; // stays marked unsaved; the page warns and offers an export
    }
    slot.raw = text;
    slot.unsaved = false;
  }

  private readText(key: string): string | null {
    try {
      return this.storage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  private unreadableCopies(): [string, string][] {
    const copies: [string, string][] = [];
    try {
      for (let i = 0; i < (this.storage?.length ?? 0); i += 1) {
        const key = this.storage?.key(i);
        if (key?.startsWith(UNREADABLE_PREFIX)) copies.push([key, this.readText(key) ?? '']);
      }
    } catch {
      // storage went away; the entries in memory are still exported
    }
    return copies;
  }

  private canWrite(): boolean {
    try {
      this.storage?.setItem('keepsake_write_test', '1');
      this.storage?.removeItem('keepsake_write_test');
      return this.storage !== null;
    } catch {
      return false;
    }
  }

  private setStatus(change: Partial<VaultStatus>): void {
    this.status = { ...this.status, ...change };
    this.emit();
  }

  private emit(): void {
    for (const listener of this.listeners) listener();
  }
}

function sortKeys(record: object): object {
  return Object.fromEntries(Object.entries(record).sort(([a], [b]) => (a < b ? -1 : 1)));
}

export const vault = new VaultStore();

if (typeof window !== 'undefined') {
  window.addEventListener('storage', () => vault.refresh());
  window.addEventListener('beforeunload', (e) => {
    if (vault.hasUnsaved()) e.preventDefault(); // the browser asks before closing
  });
}
