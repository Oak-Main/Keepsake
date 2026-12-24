import React from 'react';
import { downloadBackup } from '../utils/backupFile';

// Shown if a page fails to draw, so entries can always be exported.
export class ErrorScreen extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="min-h-screen flex items-center justify-center p-6 bg-amber-50 text-stone-800">
        <div role="alert" className="max-w-lg bg-white border border-amber-300 rounded-2xl p-6 space-y-4">
          <h1 className="text-2xl font-serif-title font-bold text-stone-900">This page couldn't be shown</h1>
          <p>Your entries are still in this browser. Export a copy to be safe, then reload the page.</p>
          <div className="flex flex-wrap gap-3">
            <button onClick={downloadBackup} className="px-4 py-2 bg-amber-900 text-amber-100 text-sm font-medium rounded-lg">
              Export All Data
            </button>
            <button onClick={() => window.location.reload()} className="px-4 py-2 bg-stone-200 text-stone-800 text-sm font-medium rounded-lg">
              Reload
            </button>
          </div>
        </div>
      </main>
    );
  }
}
