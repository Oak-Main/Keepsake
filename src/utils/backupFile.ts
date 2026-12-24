import { toLocalISODate } from './almanac';
import { vault } from './vaultStore';

export function downloadBackup(): void {
  const blob = new Blob([vault.exportBackup()], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `keepsake-almanac-backup-${toLocalISODate(new Date())}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
