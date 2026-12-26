import { useState, useEffect } from 'react';
import { Routes, Route, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { Header } from './components/Header';
import { PhoneNav } from './components/PhoneNav';
import { DailyAlmanac } from './components/DailyAlmanac';
import { MilestoneVault } from './components/MilestoneVault';
import { AlmanacCalendar } from './components/AlmanacCalendar';
import { FamilyHeritage } from './components/FamilyHeritage';
import { TimeCapsules } from './components/TimeCapsules';
import { PrintExporter } from './components/PrintExporter';
import { AddMemoryModal } from './components/AddMemoryModal';
import { MemoryDetailModal } from './components/MemoryDetailModal';
import { NotFound } from './components/NotFound';
import { PrivacyPolicy } from './components/legal/PrivacyPolicy';
import { TermsOfService } from './components/legal/TermsOfService';
import { RestoreBackup } from './components/RestoreBackup';
import { VaultNotices } from './components/VaultNotices';
import type { MemoryItem, MemoryNote } from './data/keepsakeData';
import { useVaultCollection } from './hooks/useVault';
import { useStartLink } from './hooks/useStartLink';
import { downloadBackup } from './utils/backupFile';
import { pageTitle } from './utils/pageInfo';
import { startedMemory } from './utils/startLinks';
import type { StartedMemory } from './utils/startLinks';
import { Globe, ShieldCheck, Download } from 'lucide-react';

export function App() {
  const [memories, setMemories] = useVaultCollection('memories');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const linkedMemory = useStartLink(startedMemory);
  const [startedFrom, setStartedFrom] = useState(linkedMemory);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(linkedMemory !== null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingMemory, setEditingMemory] = useState<MemoryItem | null>(null);
  const navigate = useNavigate();
  const selectedMemory = memories.find(m => m.id === selectedId) ?? null;

  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    document.title = pageTitle(pathname);
    // Back and forward keep their place; a menu link starts at the top.
    if (navigationType === 'PUSH') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  const handleAnswerQuestion = (question: StartedMemory) => {
    setStartedFrom(question);
    setIsAddModalOpen(true);
  };

  const daily = (
    <DailyAlmanac
      memories={memories}
      onSelectMemory={(m) => setSelectedId(m.id)}
      onOpenAddModal={() => setIsAddModalOpen(true)}
      onAnswerQuestion={handleAnswerQuestion}
    />
  );

  const handleSaveMemory = (saved: MemoryItem) => setMemories(current =>
    // An entry deleted in another tab meanwhile is added back, not lost.
    current.some(m => m.id === saved.id)
      ? current.map(m => m.id === saved.id ? { ...saved, notes: m.notes, isFavorite: m.isFavorite } : m)
      : [saved, ...current]
  );

  const handleEditMemory = (id: string) => {
    setSelectedId(null);
    setEditingMemory(memories.find(m => m.id === id) ?? null);
  };

  const handleDeleteMemory = (id: string) => {
    setSelectedId(null);
    setMemories(current => current.filter(m => m.id !== id));
  };

  const handleAddNote = (id: string, note: MemoryNote) => {
    setMemories(current => current.map(m => m.id === id ? { ...m, notes: [...(m.notes ?? []), note] } : m));
  };

  const handleToggleFavorite = (id: string) => {
    setMemories(current => current.map(m => m.id === id ? { ...m, isFavorite: !m.isFavorite } : m));
  };

  return (
    <div className="min-h-screen bg-amber-50/40 text-stone-800 flex flex-col font-sans">

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-amber-900 focus:text-amber-50 focus:px-4 focus:py-2 focus:rounded-lg"
      >
        Skip to main content
      </a>

      {/* Navigation Header */}
      <Header
        onOpenAddModal={() => setIsAddModalOpen(true)}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSubmitSearch={() => navigate('/vault')}
      />

      {/* Main Content Area */}
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 min-h-screen outline-none">

        <VaultNotices />

        <Routes>
          <Route path="/" element={daily} />
          <Route path="/almanac" element={daily} />

          <Route
            path="/vault"
            element={
              <MilestoneVault
                memories={memories}
                onSelectMemory={(m) => setSelectedId(m.id)}
                onToggleFavorite={handleToggleFavorite}
                onOpenAddModal={() => setIsAddModalOpen(true)}
                searchQuery={searchQuery}
              />
            }
          />

          <Route path="/calendar" element={<AlmanacCalendar />} />
          <Route path="/heritage" element={<FamilyHeritage />} />
          <Route path="/capsules" element={<TimeCapsules />} />
          <Route path="/export" element={<PrintExporter memories={memories} />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="*" element={<NotFound />} />
        </Routes>

      </main>

      {/* Footer */}
      <footer className="bg-stone-900 text-amber-100/80 border-t border-amber-900/60 pt-10 pb-28 lg:pb-10 px-4 mt-16 no-print">
        <div className="max-w-7xl mx-auto flex flex-col gap-6 font-garamond">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-lg bg-amber-800 text-amber-100 flex items-center justify-center font-serif-title font-bold text-sm">
                KA
              </div>
              <div>
                <p className="font-serif-title font-bold text-amber-100 text-base">
                  KEEPSAKE ALMANAC
                </p>
                <p className="text-xs text-amber-300/60">
                  A free family vault and daily almanac
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-6 text-xs text-amber-200/80">
              <span className="flex items-center space-x-1">
                <Globe className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>keepsakealmanac.com</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <ShieldCheck className="w-3.5 h-3.5 text-green-400" aria-hidden="true" />
                <span>Stored Privately in Your Browser</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={downloadBackup}
                className="flex items-center space-x-2 px-3.5 py-2 bg-amber-900/60 hover:bg-amber-900 text-amber-100 text-xs font-medium rounded-lg transition border border-amber-800/60"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export All Data</span>
              </button>
              <RestoreBackup />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-amber-900/60 text-xs">
            <div className="flex flex-wrap items-center justify-center gap-x-4 text-amber-300/80">
              <a href="/guides/" className="hover:text-amber-100 transition py-3 sm:py-0">Guides</a>
              <span className="text-amber-800">•</span>
              <a href="/about/" className="hover:text-amber-100 transition py-3 sm:py-0">About</a>
              <span className="text-amber-800">•</span>
              <a href="/privacy/" className="hover:text-amber-100 transition py-3 sm:py-0">Privacy Policy</a>
              <span className="text-amber-800">•</span>
              <a href="/terms/" className="hover:text-amber-100 transition py-3 sm:py-0">Terms of Service</a>
              <span className="text-amber-800">•</span>
              {/* public/analytics-choice.js answers this button */}
              <button type="button" data-analytics-choice className="hover:text-amber-100 transition py-3 sm:py-0">Analytics Choice</button>
            </div>
            <p className="text-amber-200">
              © {new Date().getFullYear()} Oak and Main Developers LLC. All Rights Reserved.
            </p>
          </div>
        </div>
      </footer>

      <PhoneNav onOpenAddModal={() => setIsAddModalOpen(true)} />

      {/* Modals */}
      <AddMemoryModal
        key={editingMemory?.id ?? startedFrom?.title ?? 'new'}
        isOpen={isAddModalOpen || editingMemory !== null}
        editing={editingMemory}
        startedFrom={startedFrom}
        onClose={() => { setIsAddModalOpen(false); setEditingMemory(null); setStartedFrom(null); }}
        onSaveMemory={handleSaveMemory}
      />

      <MemoryDetailModal
        key={selectedId ?? 'none'}
        memory={selectedMemory}
        onClose={() => setSelectedId(null)}
        onToggleFavorite={handleToggleFavorite}
        onAddNote={handleAddNote}
        onEdit={handleEditMemory}
        onDelete={handleDeleteMemory}
      />

    </div>
  );
}

export default App;
