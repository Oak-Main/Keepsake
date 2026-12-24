import type { TimeCapsule } from '../data/keepsakeData';
import { parseDay } from './dates';
import { isSample } from './vaultRecords';

export function isOpen(capsule: TimeCapsule, today: string): boolean {
  return parseDay(capsule.unlockDate) ? capsule.unlockDate <= today : capsule.isUnlocked;
}

// What the capsule holds, hidden until it opens. Capsules sealed before there
// was a message field hold only the note their owner wrote, so that note is it.
export function sealedMessage(capsule: TimeCapsule): string | null {
  if (capsule.message !== undefined) return capsule.message;
  return isSample('timeCapsules', capsule.id) ? null : capsule.previewText;
}

// What may be read while the capsule is still sealed.
export function outsideNote(capsule: TimeCapsule): string {
  return capsule.message === undefined && !isSample('timeCapsules', capsule.id) ? '' : capsule.previewText;
}
