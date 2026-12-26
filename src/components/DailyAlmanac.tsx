import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Moon, Wind, Compass, Sparkles, BookOpen, Award, ArrowRight, Gift } from 'lucide-react';
import { questionFor } from '../data/dailyQuestions';
import type { MemoryItem } from '../data/keepsakeData';
import { useToday } from '../hooks/useToday';
import { useVaultCollection } from '../hooks/useVault';
import { buildTodayAlmanac } from '../utils/almanac';
import { countdown, formatDay, upcomingEvents } from '../utils/dates';
import { onThisDay } from '../utils/onThisDay';
import type { StartedMemory } from '../utils/startLinks';
import { isSample } from '../utils/vaultRecords';
import { AeoAlmanacReference } from './AeoAlmanacReference';

interface DailyAlmanacProps {
  memories: MemoryItem[];
  onSelectMemory: (mem: MemoryItem) => void;
  onOpenAddModal: () => void;
  onAnswerQuestion: (question: StartedMemory) => void;
}

export const DailyAlmanac: React.FC<DailyAlmanacProps> = ({
  memories,
  onSelectMemory,
  onOpenAddModal,
  onAnswerQuestion
}) => {
  const featuredMemory = memories.find(m => m.isFavorite) || memories[0];

  const today = useToday();
  const [events] = useVaultCollection('calendarEvents');
  const [capsules] = useVaultCollection('timeCapsules');
  const todaysEntries = onThisDay(today, memories, events, capsules);
  const almanac = useMemo(() => buildTodayAlmanac(new Date(`${today}T12:00:00`)), [today]);

  const question = questionFor(today);
  const comingUp = upcomingEvents(events, today).slice(0, 3);
  const hasOwnMemory = memories.some(m => !isSample('memories', m.id));

  return (
    <article id="keepsake-almanac-home" className="space-y-8 animate-fade-in">

      {/* Hero Almanac Cover Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 text-amber-50 p-5 sm:p-10 shadow-xl border border-amber-800/40">
        <div className="absolute -right-10 -bottom-10 w-80 h-80 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="hidden lg:block absolute right-12 top-8 text-amber-500/10 text-9xl font-serif-title pointer-events-none font-bold" aria-hidden="true">
          {today.slice(0, 4)}
        </div>

        <div className="relative z-10 max-w-3xl space-y-3 sm:space-y-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-amber-200">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-300" aria-hidden="true" />
              {almanac.dateString}
            </span>
            <span className="flex items-center gap-1.5">
              <Moon className="w-4 h-4 text-amber-300" aria-hidden="true" />
              {almanac.lunarPhase}
            </span>
            <span className="flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-amber-300" aria-hidden="true" />
              {almanac.seasonName}
            </span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-serif-title font-bold text-amber-100 tracking-tight leading-tight">
            Keep your family's stories, a day at a time
          </h2>

          <p className="hidden sm:block text-amber-200/90 font-garamond text-xl leading-relaxed">
            Write down a memory, a recipe or a birthday, and find it again when someone asks. It's free, there's no account, and it stays in your browser.
          </p>

          <div className="hidden sm:flex flex-wrap gap-3 pt-2">
            <button
              onClick={onOpenAddModal}
              className="min-h-11 px-5 bg-amber-200 hover:bg-amber-100 text-amber-950 font-semibold text-sm rounded-lg transition"
            >
              {hasOwnMemory ? 'Add a memory' : 'Add your first memory'}
            </button>
            <a
              href="/guides/"
              className="min-h-11 px-5 inline-flex items-center border border-amber-300/60 hover:bg-amber-900/60 text-amber-100 font-semibold text-sm rounded-lg transition"
            >
              See the questions
            </a>
          </div>
        </div>
      </div>

      {/* Today's question and the next family dates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section aria-labelledby="todays-question" className="bg-amber-100/60 rounded-2xl p-5 sm:p-8 border border-amber-300/70 shadow-sm flex flex-col gap-4">
          <h3 id="todays-question" className="flex items-center gap-2 text-amber-900 font-serif-title font-bold text-lg">
            <BookOpen className="w-5 h-5 text-amber-700" aria-hidden="true" />
            Today's question
          </h3>
          <p className="text-stone-900 font-garamond text-2xl leading-snug flex-1">{question.title}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <button
              onClick={() => onAnswerQuestion(question)}
              className="min-h-11 px-5 bg-amber-900 hover:bg-amber-950 text-amber-100 font-medium text-base rounded-lg transition inline-flex items-center gap-2"
            >
              Answer it
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <a href="/guides/" className="inline-flex items-center min-h-11 text-base font-medium text-amber-900 underline underline-offset-4">
              More questions
            </a>
          </div>
        </section>

        <section aria-labelledby="coming-up" className="bg-white/90 rounded-2xl p-5 sm:p-8 border border-amber-200/80 shadow-sm flex flex-col gap-4">
          <h3 id="coming-up" className="flex items-center gap-2 text-stone-900 font-serif-title font-bold text-lg">
            <Gift className="w-5 h-5 text-amber-700" aria-hidden="true" />
            Coming up
          </h3>
          {comingUp.length > 0 ? (
            <ul className="flex-1 divide-y divide-amber-200/70">
              {comingUp.map(({ evt, next }) => (
                <li key={evt.id} className="py-2 first:pt-0 flex items-baseline justify-between gap-4">
                  <span className="text-stone-900 font-medium text-base">
                    {evt.title}
                    <span className="block text-sm font-normal text-stone-600">{formatDay(next)}</span>
                  </span>
                  <span className="text-sm text-amber-900 whitespace-nowrap">{countdown(today, next)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex-1 text-stone-700 font-garamond text-lg">
              No dates yet. Add a birthday or an anniversary, and it will come round here every year.
            </p>
          )}
          <Link to="/calendar" className="inline-flex items-center min-h-11 self-start text-base font-medium text-amber-900 underline underline-offset-4">
            {comingUp.length > 0 ? 'Open the calendar' : 'Add a date'}
          </Link>
        </section>
      </div>

      {/* Main Grid: On This Day & Weather Lore */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* On This Day Timeline (2 Cols) */}
        <div className="lg:col-span-2 bg-white/90 rounded-2xl p-6 sm:p-8 border border-amber-200/80 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-amber-200/60 pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-serif-title font-bold text-stone-900">
                  On This Day in Family History ({almanac.dateString})
                </h3>
                <p className="text-xs text-stone-600 font-garamond italic">
                  Key milestones, historic arrivals, and recorded family events
                </p>
              </div>
            </div>
            <button
              onClick={onOpenAddModal}
              className="hidden sm:block text-xs font-semibold text-amber-800 hover:text-amber-950 underline underline-offset-4"
            >
              + Record Event
            </button>
          </div>

          {todaysEntries.length > 0 ? (
            <div className="space-y-4">
              {todaysEntries.map((evt) => (
                <div
                  key={evt.key}
                  className="group p-4 rounded-xl bg-amber-50/50 hover:bg-amber-100/60 border border-amber-200/50 transition flex items-start space-x-4"
                >
                  <div className="px-3 py-1 bg-amber-900 text-amber-100 font-serif-title font-bold text-sm rounded-md shadow-xs">
                    {evt.year}
                  </div>
                  <div className="flex-1 space-y-1">
                    <span className="inline-block px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-amber-200/80 text-amber-900 rounded">
                      {evt.category}
                    </span>
                    <p className="text-stone-800 font-garamond text-base leading-snug">
                      {evt.text}
                    </p>
                    {evt.memory && (
                      <button
                        onClick={() => evt.memory && onSelectMemory(evt.memory)}
                        className="text-xs font-semibold text-amber-800 hover:underline py-1"
                      >
                        Read Story →
                      </button>
                    )}
                    {evt.path && (
                      <Link to={evt.path} className="inline-block text-xs font-semibold text-amber-800 hover:underline py-1">
                        {evt.path === '/capsules' ? 'Open Time Capsules →' : 'See Calendar →'}
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 space-y-1">
              <p className="text-stone-600 font-garamond text-lg italic">
                No family history has been recorded for {almanac.dateString} yet.
              </p>
              <button
                onClick={onOpenAddModal}
                className="min-h-11 text-base font-semibold text-amber-800 hover:text-amber-950 underline underline-offset-4"
              >
                Be the first to add one
              </button>
            </div>
          )}
        </div>

        {/* Right Sidebar: Weather Lore & Daily Wisdom */}
        <div className="space-y-6">

          {/* Weather Lore Card */}
          <div className="bg-gradient-to-br from-amber-900 to-amber-950 text-amber-100 rounded-2xl p-6 border border-amber-700/50 shadow-sm space-y-3">
            <div className="flex items-center space-x-2 text-amber-300 font-serif-title font-bold text-sm uppercase tracking-wider">
              <Wind className="w-4 h-4 text-amber-400" />
              <span>Country Weather Lore</span>
            </div>
            <p className="text-amber-100 font-garamond text-lg italic leading-snug">
              "{almanac.weatherLore}"
            </p>
            <p className="text-xs text-amber-300/70">
              A traditional weather saying.
            </p>
          </div>

        </div>

      </div>

      {/* Featured Memory Highlight */}
      {featuredMemory && (
        <div className="bg-white/90 rounded-2xl p-6 sm:p-8 border border-amber-200 shadow-sm overflow-hidden space-y-6">
          <div className="flex items-center justify-between border-b border-amber-200/60 pb-3">
            <div className="flex items-center space-x-2 text-amber-800 font-serif-title font-bold text-sm uppercase tracking-wider">
              <Award className="w-4 h-4 text-amber-600" />
              <span>Featured Heirloom Memory Spotlight</span>
            </div>
            <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full">
              {featuredMemory.category}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            {featuredMemory.imageUrl && (
              <div className="md:col-span-1 h-56 rounded-xl overflow-hidden shadow-sm relative group">
                <img
                  src={featuredMemory.imageUrl}
                  alt={featuredMemory.title}
                  loading="lazy"
                  decoding="async"
                  width={800}
                  height={450}
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/memory-placeholder.svg'; }}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 text-xs text-amber-200 font-serif-title">
                  {featuredMemory.location || featuredMemory.date}
                </span>
              </div>
            )}

            <div className={`${featuredMemory.imageUrl ? 'md:col-span-2' : 'md:col-span-3'} space-y-3`}>
              <h4 className="text-2xl font-serif-title font-bold text-stone-900">
                {featuredMemory.title}
              </h4>
              <div className="flex flex-wrap items-center gap-x-3 text-xs text-amber-900 font-medium">
                <span>By {featuredMemory.author}</span>
                <span>•</span>
                <span>{featuredMemory.date}</span>
                <span>•</span>
                <span>{featuredMemory.generation}</span>
              </div>
              <p className="text-stone-700 font-garamond text-lg leading-relaxed italic">
                "{featuredMemory.fullStory}"
              </p>
              <div className="pt-2 flex items-center space-x-3">
                <button
                  onClick={() => onSelectMemory(featuredMemory)}
                  className="min-h-11 px-4 bg-amber-800 hover:bg-amber-900 text-amber-50 font-medium text-sm rounded-lg transition"
                >
                  View Full Memory & Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <AeoAlmanacReference />

    </article>
  );
};
