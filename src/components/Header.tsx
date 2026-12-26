import React, { useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Plus, Search, Sparkles, X } from 'lucide-react';
import { GUIDES, SECTIONS, isCurrent } from '../data/sections';
import { useToday } from '../hooks/useToday';
import { buildTodayAlmanac } from '../utils/almanac';

interface HeaderProps {
  onOpenAddModal: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSubmitSearch: () => void; // results are shown in the vault
}

const TAB = 'flex items-center space-x-2 px-2.5 xl:px-3.5 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap';
const PLAIN_TAB = 'text-stone-700 hover:text-amber-900 hover:bg-amber-100/60';

export const Header: React.FC<HeaderProps> = ({
  onOpenAddModal,
  searchQuery,
  setSearchQuery,
  onSubmitSearch
}) => {
  const { pathname } = useLocation();
  const today = useToday();
  const almanac = useMemo(() => buildTodayAlmanac(new Date(`${today}T12:00:00`)), [today]);
  const searchRef = useRef<HTMLInputElement>(null);
  const [searchOpened, setSearchOpened] = useState(false);
  // Phones hide the search field behind a button, but never while it's
  // filtering what they see.
  const showSearch = searchOpened || searchQuery !== '';

  const toggleSearch = () => {
    setSearchOpened(!showSearch);
    if (showSearch) setSearchQuery('');
    else requestAnimationFrame(() => searchRef.current?.focus());
  };

  return (
    <header className="sticky top-0 z-40 bg-amber-50/90 backdrop-blur-md border-b border-amber-200/60 shadow-sm no-print">
      {/* Top Banner Bar, only where there is room for it */}
      <div className="hidden lg:block bg-gradient-to-r from-amber-950 via-stone-900 to-amber-950 text-amber-100/90 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-2 font-garamond text-sm">
          <div className="flex items-center space-x-3 whitespace-nowrap">
            <span className="text-amber-400 font-semibold tracking-wider flex items-center gap-1">
              <span aria-hidden="true">{almanac.lunarIcon}</span>
              <span>{almanac.lunarPhase}</span>
            </span>
            <span className="text-amber-300/40">•</span>
            <span>{almanac.seasonName}</span>
          </div>
          <div className="flex items-center space-x-2 text-amber-300/80 italic min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
            <span className="truncate">"{almanac.quote.text}"</span>
          </div>
        </div>
      </div>

      {/* Main Header Brand Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 lg:py-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4">

          {/* Logo & Title */}
          <Link to="/almanac" className="flex items-center space-x-3 lg:space-x-3.5 min-h-14">
            <div className="w-9 h-9 lg:w-11 lg:h-11 rounded-xl bg-gradient-to-br from-amber-600 via-amber-700 to-stone-900 text-amber-100 flex items-center justify-center shadow-md ring-2 ring-amber-400/30">
              <BookOpen className="w-5 h-5 lg:w-6 lg:h-6 text-amber-200" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-lg lg:text-2xl font-serif-title font-bold text-stone-900 tracking-tight leading-none whitespace-nowrap">
                KEEPSAKE ALMANAC
              </h1>
              <p className="hidden lg:block text-xs text-amber-900 font-garamond italic mt-0.5">
                The Heritage Vault for Family Milestones, Memories & Daily Wisdom
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={toggleSearch}
            aria-expanded={showSearch}
            aria-controls="site-search-form"
            aria-label={showSearch ? 'Close search' : 'Search'}
            className="lg:hidden w-11 h-11 -mr-2 flex items-center justify-center rounded-lg text-amber-900 hover:bg-amber-100"
          >
            {showSearch ? <X className="w-5 h-5" aria-hidden="true" /> : <Search className="w-5 h-5" aria-hidden="true" />}
          </button>

          {/* Action Bar & Search */}
          <div className={`${showSearch ? 'flex' : 'hidden'} lg:flex items-center space-x-3 w-full lg:w-auto pb-2 lg:pb-0`}>
            <form
              id="site-search-form"
              role="search"
              onSubmit={(e) => { e.preventDefault(); onSubmitSearch(); }}
              className="relative flex-1 lg:w-64"
            >
              <label htmlFor="site-search" className="sr-only">Search stories, recipes, dates</label>
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" aria-hidden="true" />
              <input
                ref={searchRef}
                id="site-search"
                type="search"
                enterKeyHint="search"
                placeholder="Search stories, recipes, dates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 min-h-11 lg:min-h-0 text-base lg:text-sm bg-white/90 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-600 focus:border-amber-500 text-stone-800 placeholder-stone-500 transition [&::-webkit-search-cancel-button]:hidden"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="hidden lg:block absolute right-2 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-700 p-1 rounded focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>

            <button
              onClick={onOpenAddModal}
              className="hidden lg:flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-amber-700 to-amber-800 hover:from-amber-800 hover:to-amber-900 text-amber-50 font-medium text-sm rounded-lg shadow-sm hover:shadow-md transition ring-2 ring-amber-600/30 active:scale-95"
            >
              <Plus className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span>Add Memory</span>
            </button>
          </div>

        </div>

        {/* Navigation Tabs; phones and tablets use PhoneNav */}
        <nav aria-label="Main sections" className="hidden lg:flex space-x-1 xl:space-x-2 pt-4 mt-2 border-t border-amber-200/50">
          {SECTIONS.map((item) => {
            const Icon = item.icon;
            const isActive = isCurrent(item.path, pathname);
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={isActive ? 'page' : undefined}
                className={`${TAB} ${isActive ? 'bg-amber-900 text-amber-100 shadow-sm ring-1 ring-amber-700' : PLAIN_TAB}`}
              >
                <Icon className={`hidden xl:block w-4 h-4 ${isActive ? 'text-amber-300' : 'text-amber-700/70'}`} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <a href={GUIDES.href} className={`${TAB} ${PLAIN_TAB}`}>
            <GUIDES.icon className="hidden xl:block w-4 h-4 text-amber-700/70" aria-hidden="true" />
            <span>{GUIDES.label}</span>
          </a>
        </nav>
      </div>
    </header>
  );
};
