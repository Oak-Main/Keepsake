import React, { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Calendar, Scroll, Users, Clock, Printer, Plus, Search, Sparkles, X } from 'lucide-react';
import { buildTodayAlmanac } from '../utils/almanac';

interface HeaderProps {
  onOpenAddModal: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSubmitSearch: () => void; // results are shown in the vault
}

export const Header: React.FC<HeaderProps> = ({
  onOpenAddModal,
  searchQuery,
  setSearchQuery,
  onSubmitSearch
}) => {
  const location = useLocation();
  const almanac = useMemo(() => buildTodayAlmanac(new Date()), []);

  const navItems = [
    { path: '/almanac', label: 'Daily Almanac', icon: BookOpen },
    { path: '/vault', label: 'Milestone Vault', icon: Scroll },
    { path: '/calendar', label: 'Heirloom Calendar', icon: Calendar },
    { path: '/heritage', label: 'Family Heritage', icon: Users },
    { path: '/capsules', label: 'Time Capsules', icon: Clock },
    { path: '/export', label: 'Print & Export', icon: Printer },
  ];

  return (
    <header className="sticky top-0 z-40 bg-amber-50/90 backdrop-blur-md border-b border-amber-200/60 shadow-sm no-print">
      {/* Top Banner Bar — hidden on small screens so it doesn't push primary content below the fold */}
      <div className="hidden sm:block bg-gradient-to-r from-amber-950 via-stone-900 to-amber-950 text-amber-100/90 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2 font-garamond text-sm">
          <div className="flex items-center space-x-3">
            <span className="text-amber-400 font-semibold tracking-wider flex items-center gap-1">
              <span>{almanac.lunarIcon}</span>
              <span>{almanac.lunarPhase}</span>
            </span>
            <span className="text-amber-300/40">•</span>
            <span>{almanac.seasonName}</span>
          </div>
          <div className="flex items-center space-x-2 text-amber-300/80 italic">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>"{almanac.quote.text}"</span>
          </div>
        </div>
      </div>

      {/* Main Header Brand Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 sm:py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

          {/* Logo & Title */}
          <Link to="/almanac" className="flex items-center space-x-3.5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-600 via-amber-700 to-stone-900 text-amber-100 flex items-center justify-center shadow-md ring-2 ring-amber-400/30">
              <BookOpen className="w-6 h-6 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-serif-title font-bold text-stone-900 tracking-tight leading-none">
                  KEEPSAKE ALMANAC
                </h1>
                <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-widest bg-amber-200/70 text-amber-900 rounded-full border border-amber-300">
                  EST. {new Date().getFullYear()}
                </span>
              </div>
              <p className="text-xs text-amber-900 font-garamond italic mt-0.5">
                The Heritage Vault for Family Milestones, Memories & Daily Wisdom
              </p>
            </div>
          </Link>

          {/* Action Bar & Search */}
          <div className="flex items-center space-x-3">
            <form
              role="search"
              onSubmit={(e) => { e.preventDefault(); onSubmitSearch(); }}
              className="relative flex-1 md:w-64"
            >
              <label htmlFor="site-search" className="sr-only">Search stories, recipes, dates</label>
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" aria-hidden="true" />
              <input
                id="site-search"
                type="search"
                enterKeyHint="search"
                placeholder="Search stories, recipes, dates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-white/90 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-600 focus:border-amber-500 text-stone-800 placeholder-stone-400 transition [&::-webkit-search-cancel-button]:hidden"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-1 rounded focus:outline-none focus:ring-2 focus:ring-amber-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>

            <button
              onClick={onOpenAddModal}
              aria-label="Add Memory"
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-amber-700 to-amber-800 hover:from-amber-800 hover:to-amber-900 text-amber-50 font-medium text-sm rounded-lg shadow-sm hover:shadow-md transition ring-2 ring-amber-600/30 active:scale-95"
            >
              <Plus className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span className="hidden sm:inline">Add Memory</span>
            </button>
          </div>

        </div>

        {/* Navigation Tabs */}
        <nav
          aria-label="Main sections"
          className="flex space-x-2 overflow-x-auto pt-2 mt-1 sm:pt-4 sm:mt-2 border-t border-amber-200/50 scrollbar-none [mask-image:linear-gradient(to_right,black_92%,transparent)] sm:[mask-image:none]"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap ${
                  isActive
                    ? 'bg-amber-900 text-amber-100 shadow-sm ring-1 ring-amber-700'
                    : 'text-stone-700 hover:text-amber-900 hover:bg-amber-100/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-amber-300' : 'text-amber-700/70'}`} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
