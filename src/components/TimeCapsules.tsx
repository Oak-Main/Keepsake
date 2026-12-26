import React, { useRef, useState } from 'react';
import { Clock, Lock, Unlock, Plus } from 'lucide-react';
import type { TimeCapsule } from '../data/keepsakeData';
import { useVaultCollection } from '../hooks/useVault';
import { useStartLink } from '../hooks/useStartLink';
import { useToday } from '../hooks/useToday';
import { isOpen, outsideNote, sealedMessage } from '../utils/capsules';
import { addDays, countdown, formatDay, parseDay } from '../utils/dates';
import { startedCapsule } from '../utils/startLinks';
import { isSample } from '../utils/vaultRecords';
import { EntryActions } from './EntryActions';
import { RecommendedResources } from './RecommendedResources';

export const TimeCapsules: React.FC = () => {
  const today = useToday();
  const [capsules, setCapsules] = useVaultCollection('timeCapsules');
  const showsSamples = capsules.some(c => isSample('timeCapsules', c.id));
  const started = useStartLink(startedCapsule);
  const [showAddForm, setShowAddForm] = useState<boolean>(started !== null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [readingIds, setReadingIds] = useState<string[]>([]);
  const titleRef = useRef<HTMLInputElement>(null);
  const editing = capsules.find(c => c.id === editingId);
  const editingSealed = editing !== undefined && !isOpen(editing, today);

  const [title, setTitle] = useState(started?.title ?? '');
  const [unlockDate, setUnlockDate] = useState('');
  const [contributor, setContributor] = useState('');
  const [previewText, setPreviewText] = useState('');
  const [message, setMessage] = useState('');

  const closeForm = () => {
    setEditingId(null);
    setTitle('');
    setUnlockDate('');
    setContributor('');
    setPreviewText('');
    setMessage('');
    setShowAddForm(false);
  };

  const startEditing = (cap: TimeCapsule) => {
    setEditingId(cap.id);
    setTitle(cap.title);
    setUnlockDate(cap.unlockDate);
    setContributor(cap.contributor);
    setPreviewText(outsideNote(cap));
    // A sealed message stays hidden, even from the person editing.
    setMessage(isOpen(cap, today) ? sealedMessage(cap) ?? '' : '');
    setShowAddForm(true);
    // The form sits at the top of the page, away from the capsule's button.
    setTimeout(() => titleRef.current?.focus());
  };

  const handleDelete = (id: string) => {
    setCapsules(current => current.filter(c => c.id !== id));
    if (editingId === id) closeForm();
  };

  const toggleReading = (id: string) => {
    setReadingIds(ids => ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !unlockDate) return;

    const fields = { title, unlockDate, contributor, previewText, isUnlocked: unlockDate <= today };
    if (editing) {
      setCapsules(current => current.map(c => c.id === editing.id
        ? { ...c, ...fields, message: editingSealed && !message ? sealedMessage(c) ?? '' : message }
        : c));
    } else {
      setCapsules(current => [
        { id: `tc-${Date.now()}`, createdDate: today, ...fields, message, sealedSecretCount: 1 },
        ...current
      ]);
    }
    closeForm();
  };

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="bg-white/90 rounded-2xl p-6 border border-amber-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-serif-title font-bold text-stone-900 flex items-center space-x-2">
            <Clock className="w-6 h-6 text-amber-700" aria-hidden="true" />
            <span>Digital Family Time Capsules</span>
          </h2>
          <p className="text-sm text-stone-600 font-garamond italic">
            Sealed milestone vaults, letters to future generations, and secret archives
          </p>
          {showsSamples && (
            <p className="text-xs text-stone-500 italic mt-1">
              Some capsules below are samples to illustrate the feature. "Clear samples" removes them and keeps your own.
            </p>
          )}
        </div>

        <button
          onClick={() => showAddForm ? closeForm() : setShowAddForm(true)}
          className="px-4 py-2 bg-amber-900 hover:bg-amber-950 text-amber-100 text-xs font-medium rounded-lg transition flex items-center space-x-2 shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-amber-300" aria-hidden="true" />
          <span>{showAddForm ? 'Close Form' : 'Seal New Time Capsule'}</span>
        </button>
      </div>

      {/* Add Capsule Form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-amber-100/70 p-6 rounded-2xl border border-amber-300 shadow-sm space-y-4">
          <h3 className="text-base font-serif-title font-bold text-amber-950">{editing ? 'Edit This Time Capsule' : 'Seal a New Family Time Capsule'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="tc-title" className="block text-xs font-semibold text-amber-900 mb-1">Capsule Title</label>
              <input
                id="tc-title"
                ref={titleRef}
                type="text"
                required
                placeholder="e.g. Message for 2050 Grandchildren"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label htmlFor="tc-unlock-date" className="block text-xs font-semibold text-amber-900 mb-1">Opens On</label>
              <input
                id="tc-unlock-date"
                type="date"
                required
                min={editing ? undefined : addDays(new Date(), 1)}
                value={unlockDate}
                onChange={e => setUnlockDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label htmlFor="tc-contributor" className="block text-xs font-semibold text-amber-900 mb-1">Sealed By (Contributor)</label>
              <input
                id="tc-contributor"
                type="text"
                placeholder="e.g. Grandmother Rose"
                value={contributor}
                onChange={e => setContributor(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="tc-message" className="block text-xs font-semibold text-amber-900 mb-1">Message Sealed Inside</label>
            <textarea
              id="tc-message"
              rows={5}
              required={!editingSealed}
              aria-describedby="tc-message-help"
              placeholder={editingSealed ? 'Leave empty to keep the sealed message as it is' : 'Write your letter, prediction or wish...'}
              value={message}
              onChange={e => setMessage(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg text-base font-garamond"
            />
            <p id="tc-message-help" className="text-xs text-stone-700 mt-1">
              {editingSealed
                ? 'The message is still sealed. Anything you write here replaces it.'
                : 'Hidden on this page until the date above. It is not encrypted, and Export All Data includes it.'}
            </p>
          </div>
          <div>
            <label htmlFor="tc-preview" className="block text-xs font-semibold text-amber-900 mb-1">Note on the Outside (Readable While Sealed)</label>
            <input
              id="tc-preview"
              type="text"
              placeholder="e.g. Open on Sarah's 25th birthday..."
              value={previewText}
              onChange={e => setPreviewText(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-amber-900 text-amber-100 font-medium text-xs rounded-lg hover:bg-amber-950"
          >
            {editing ? 'Save Changes' : '🔒 Seal Capsule into Vault'}
          </button>
        </form>
      )}

      {/* Time Capsules Grid */}
      {capsules.length === 0 && (
        <p className="text-center py-8 text-stone-600 font-garamond italic">
          No capsules yet. Seal a message for a birthday, a wedding or a future reunion.
        </p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {capsules.map(cap => {
          const open = isOpen(cap, today);
          const sample = isSample('timeCapsules', cap.id);
          const contents = open ? sealedMessage(cap) : null;
          const reading = readingIds.includes(cap.id);
          const note = outsideNote(cap);
          return (
            <div
              key={cap.id}
              className={`rounded-2xl p-6 border shadow-sm space-y-4 flex flex-col justify-between transition duration-300 ${
                open
                  ? 'bg-amber-50/90 border-amber-300'
                  : 'bg-stone-900 text-amber-50 border-amber-800/60 ring-1 ring-amber-700/30'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider rounded-full flex items-center space-x-1.5 ${
                    open
                      ? 'bg-green-100 text-green-900 border border-green-300'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}>
                    {open ? (
                      <>
                        <Unlock className="w-3 h-3 text-green-700" aria-hidden="true" />
                        <span>Open</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3 text-amber-400" aria-hidden="true" />
                        <span>Sealed</span>
                      </>
                    )}
                  </span>
                  {!open && parseDay(cap.unlockDate) && (
                    <span className="text-xs text-amber-300">{countdown(today, cap.unlockDate)}</span>
                  )}
                </div>

                <h3 className={`text-xl font-serif-title font-bold ${open ? 'text-stone-900' : 'text-amber-100'}`}>
                  {cap.title}
                </h3>

                <p className={`text-sm ${open ? 'text-stone-700' : 'text-amber-200'}`}>
                  {open ? 'Opened' : 'Opens'} {formatDay(cap.unlockDate)}
                </p>

                {note && (
                  <p className={`text-sm font-garamond italic ${open ? 'text-stone-600' : 'text-amber-200/80'}`}>
                    "{note}"
                  </p>
                )}

                {contents !== null && (
                  <>
                    <button
                      type="button"
                      onClick={() => toggleReading(cap.id)}
                      aria-expanded={reading}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-900 text-amber-100 hover:bg-amber-950 transition"
                    >
                      {reading ? 'Close Message' : 'Read the Message'}
                    </button>
                    {reading && (
                      <p className="text-stone-800 font-garamond text-lg leading-relaxed whitespace-pre-line break-words bg-white/80 p-4 rounded-xl border border-amber-200/80">
                        {contents || 'This capsule was sealed without a message.'}
                      </p>
                    )}
                  </>
                )}
              </div>

              <div className={`pt-4 border-t text-xs space-y-2 ${
                open ? 'border-amber-200 text-stone-600' : 'border-amber-800/40 text-amber-300/80'
              }`}>
                <p>Created {formatDay(cap.createdDate)}{cap.contributor && ` by ${cap.contributor}`}</p>
                {!sample && (
                  <EntryActions dark={!open} title={cap.title} onEdit={() => startEditing(cap)} onDelete={() => handleDelete(cap.id)} />
                )}
              </div>

            </div>
          );
        })}
      </div>

      <RecommendedResources
        title="Seal It Properly"
        links={[
          { label: 'Memorial Keepsake Boxes', description: 'Engraved, archival-safe boxes built to be opened decades later.', href: '#' },
          { label: 'Recordable Audio Keepsakes', description: 'Capture a voice or story to seal inside the next capsule.', href: '#' },
        ]}
      />

    </div>
  );
};
