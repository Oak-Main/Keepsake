import React, { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { vault } from '../utils/vaultStore';
import type { ImportPlan } from '../utils/vaultStore';

type Step =
  | { kind: 'preview'; fileName: string; plan: ImportPlan }
  | { kind: 'message'; title: string; text: string };

export const RestoreBackup: React.FC = () => {
  const fileInput = useRef<HTMLInputElement>(null);
  const openButton = useRef<HTMLButtonElement>(null);
  const [step, setStep] = useState<Step | null>(null);

  const close = () => {
    setStep(null);
    openButton.current?.focus();
  };
  const dialogRef = useModalDismiss<HTMLDivElement>(step !== null, close);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // lets the same file be chosen again
    if (!file) return;
    try {
      setStep({ kind: 'preview', fileName: file.name, plan: vault.planImport(await file.text()) });
    } catch (err) {
      const text = err instanceof Error ? err.message : 'This file could not be read.';
      setStep({ kind: 'message', title: "This backup can't be restored", text: `${text} Nothing was changed.` });
    }
  };

  const restore = (plan: ImportPlan) => {
    const saved = vault.applyImport(plan);
    setStep({
      kind: 'message',
      title: saved ? 'Backup restored' : 'Restored for now, but not saved',
      text: saved
        ? `${plan.total} ${plan.total === 1 ? 'entry was' : 'entries were'} added to this browser.`
        : "The entries are on this page, but this browser couldn't store them. Keep your backup file.",
    });
  };

  return (
    <>
      <input
        ref={fileInput}
        type="file"
        accept=".json,application/json"
        aria-label="Choose a Keepsake Almanac backup file"
        onChange={handleFile}
        className="hidden"
      />
      <button
        ref={openButton}
        onClick={() => fileInput.current?.click()}
        className="flex items-center space-x-2 px-3.5 py-2 bg-amber-900/60 hover:bg-amber-900 text-amber-100 text-xs font-medium rounded-lg transition border border-amber-800/60"
      >
        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Restore Backup</span>
      </button>

      {step && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-fade-in no-print"
          onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="restore-title"
            className="bg-amber-50 text-stone-800 font-sans rounded-2xl max-w-lg w-full border border-amber-300 shadow-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 id="restore-title" className="text-xl font-serif-title font-bold text-stone-900">
                {step.kind === 'preview' ? 'Restore this backup?' : step.title}
              </h2>
              <button onClick={close} aria-label="Close dialog" className="p-1 rounded-lg text-stone-600 hover:bg-amber-100">
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {step.kind === 'message' ? (
              <p role="status" className="text-sm">{step.text}</p>
            ) : (
              <Preview fileName={step.fileName} plan={step.plan} />
            )}

            <div className="flex justify-end gap-3 pt-2">
              {step.kind === 'preview' && step.plan.total > 0 ? (
                <>
                  <button onClick={close} className="px-4 py-2 bg-stone-200 hover:bg-stone-300 text-stone-800 text-sm font-medium rounded-lg">
                    Cancel
                  </button>
                  <button onClick={() => restore(step.plan)} className="px-4 py-2 bg-amber-900 hover:bg-amber-950 text-amber-100 text-sm font-medium rounded-lg">
                    Add {step.plan.total} {step.plan.total === 1 ? 'entry' : 'entries'}
                  </button>
                </>
              ) : (
                <button onClick={close} className="px-4 py-2 bg-amber-900 hover:bg-amber-950 text-amber-100 text-sm font-medium rounded-lg">
                  Done
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const Preview: React.FC<{ fileName: string; plan: ImportPlan }> = ({ fileName, plan }) => {
  const sum = (field: 'already' | 'different' | 'samples') => plan.counts.reduce((n, c) => n + c[field], 0);
  const already = sum('already');
  const different = sum('different');
  const samples = sum('samples');

  return (
    <div className="text-sm space-y-3">
      <p className="break-words"><strong>{fileName}</strong></p>
      {plan.total > 0 ? (
        <>
          <p>These entries will be added. Nothing already in this browser is replaced or removed.</p>
          <ul className="list-disc pl-5">
            {plan.counts.filter(c => c.add > 0).map(c => <li key={c.name}>{c.add} {c.label}</li>)}
          </ul>
        </>
      ) : (
        <p>This backup has no new entries to add.</p>
      )}
      {already > 0 && <p>{already} already here.</p>}
      {different > 0 && (
        <p>{different} also here in a different version. The version in this browser is kept.</p>
      )}
      {samples > 0 && <p>{samples} sample {samples === 1 ? 'entry is' : 'entries are'} skipped.</p>}
      {plan.incomplete && (
        <p className="text-amber-900 font-medium">Part of this file was damaged and can't be restored. Keep the file.</p>
      )}
    </div>
  );
};
