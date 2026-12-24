import React from 'react';
import { useHasSamples, useVaultStatus } from '../hooks/useVault';
import { downloadBackup } from '../utils/backupFile';
import { vault } from '../utils/vaultStore';

const BOX = 'mb-6 text-sm rounded-lg p-3 flex flex-wrap items-center justify-between gap-2 no-print border';
const ACTION = 'underline font-medium whitespace-nowrap py-1 sm:py-0';

export const VaultNotices: React.FC = () => {
  const { saveFailed, hadUnreadable } = useVaultStatus();
  const hasSamples = useHasSamples();

  return (
    <>
      {saveFailed && (
        <div role="alert" className={`${BOX} bg-red-50 border-red-300 text-red-900`}>
          <span>
            <strong>This browser isn't saving your entries.</strong> Its storage is full or blocked. Anything you add
            now will be lost when you close this page, so export a copy first.
          </span>
          <button onClick={downloadBackup} className={ACTION}>Export All Data</button>
        </div>
      )}

      {hadUnreadable && (
        <div role="status" className={`${BOX} bg-amber-100 border-amber-400 text-amber-950`}>
          <span>
            Some saved entries were damaged and couldn't be fully read. Nothing was deleted: the original is kept in
            this browser and included in your export.
          </span>
          <button onClick={downloadBackup} className={ACTION}>Export All Data</button>
        </div>
      )}

      {hasSamples && (
        <div className={`${BOX} bg-blue-50 border-blue-200 text-blue-900`}>
          <span>
            The Harrison and Sterling entries are samples that show how Keepsake Almanac works. Clearing them keeps
            everything you've added yourself.
          </span>
          <button onClick={() => vault.clearSamples()} className={ACTION}>Clear samples</button>
        </div>
      )}
    </>
  );
};
