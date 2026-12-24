import React, { useEffect, useRef, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';

interface EntryActionsProps {
  title: string;
  onEdit: () => void;
  onDelete: () => void;
  dark?: boolean; // for cards with a dark background
}

// Edit and delete for one of the visitor's own entries. Deleting asks first,
// because this browser may hold the only copy.
export const EntryActions: React.FC<EntryActionsProps> = ({ title, onEdit, onDelete, dark }) => {
  const [confirming, setConfirming] = useState(false);
  const keepRef = useRef<HTMLButtonElement>(null);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const wasConfirming = useRef(false);

  useEffect(() => {
    if (confirming) keepRef.current?.focus();
    else if (wasConfirming.current) deleteRef.current?.focus();
    wasConfirming.current = confirming;
  }, [confirming]);

  const quiet = `inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition ${
    dark ? 'text-amber-200 hover:bg-amber-500/20' : 'text-amber-900 hover:bg-amber-100'
  }`;

  if (confirming) {
    return (
      <div role="group" aria-label={`Delete "${title}"?`} className="flex flex-wrap items-center gap-2 text-xs">
        <span className={dark ? 'text-amber-100' : 'text-stone-800'}>Delete this for good?</span>
        <button type="button" ref={keepRef} onClick={() => setConfirming(false)} className={quiet}>Keep it</button>
        <button
          type="button"
          onClick={onDelete}
          className="px-3 py-2 rounded-lg text-xs font-semibold bg-red-800 text-white hover:bg-red-900 transition"
        >
          Yes, delete
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <button type="button" onClick={onEdit} aria-label={`Edit "${title}"`} className={quiet}>
        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Edit</span>
      </button>
      <button type="button" ref={deleteRef} onClick={() => setConfirming(true)} aria-label={`Delete "${title}"`} className={quiet}>
        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Delete</span>
      </button>
    </div>
  );
};
