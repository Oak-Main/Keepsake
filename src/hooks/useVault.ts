import { useCallback, useSyncExternalStore } from 'react';
import type { CollectionName, CollectionRecords } from '../utils/vaultRecords';
import { vault } from '../utils/vaultStore';
import type { VaultStatus } from '../utils/vaultStore';

type Update<T> = (change: (current: T[]) => T[]) => boolean;

export function useVaultCollection<N extends CollectionName>(
  name: N
): [CollectionRecords[N][], Update<CollectionRecords[N]>] {
  const records = useSyncExternalStore(vault.subscribe, () => vault.get(name));
  const update = useCallback<Update<CollectionRecords[N]>>((change) => vault.update(name, change), [name]);
  return [records, update];
}

export function useVaultStatus(): VaultStatus {
  return useSyncExternalStore(vault.subscribe, vault.getStatus);
}

export function useHasSamples(): boolean {
  return useSyncExternalStore(vault.subscribe, () => vault.hasSamples());
}
