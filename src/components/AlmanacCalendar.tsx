import React, { useRef, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Gift, Bell } from 'lucide-react';
import type { CalendarEvent } from '../data/keepsakeData';
import { useVaultCollection } from '../hooks/useVault';
import { useStartLink } from '../hooks/useStartLink';
import { useToday } from '../hooks/useToday';
import { countdown, daysInMonth as countDays, formatDay, nextOccurrence, occursOn, parseDay, repeatsYearly } from '../utils/dates';
import { startedEvent } from '../utils/startLinks';
import { isSample } from '../utils/vaultRecords';
import { EntryActions } from './EntryActions';

const TYPE_ICONS: Record<string, string> = {
  Birthday: '🎂', Anniversary: '💍', Tradition: '🍂', Memorial: '🕯️', Harvest: '🌾',
};

function yearsSince(evt: CalendarEvent, next: string): string | null {
  const start = parseDay(evt.date);
  const years = start ? Number(next.slice(0, 4)) - start.year : 0;
  return start && years > 0 ? `${years} ${years === 1 ? 'year' : 'years'} since ${start.year}` : null;
}

export const AlmanacCalendar: React.FC = () => {
  const today = useToday();
  const [viewYear, setViewYear] = useState<number>(() => Number(today.slice(0, 4)));
  const [currentMonthIndex, setCurrentMonthIndex] = useState<number>(() => Number(today.slice(5, 7)) - 1);
  const [events, setEvents] = useVaultCollection('calendarEvents');
  const started = useStartLink(startedEvent);
  const [showAddEvent, setShowAddEvent] = useState<boolean>(started !== null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  const [newEventTitle, setNewEventTitle] = useState(started?.title ?? '');
  const [newEventDate, setNewEventDate] = useState('');
  const [newEventType, setNewEventType] = useState<CalendarEvent['type']>(started?.type ?? 'Birthday');
  const [newEventNotes, setNewEventNotes] = useState('');
  const [newEventRepeats, setNewEventRepeats] = useState(true);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const handlePrevMonth = () => {
    if (currentMonthIndex === 0) {
      setCurrentMonthIndex(11);
      setViewYear(y => y - 1);
    } else {
      setCurrentMonthIndex(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonthIndex === 11) {
      setCurrentMonthIndex(0);
      setViewYear(y => y + 1);
    } else {
      setCurrentMonthIndex(m => m + 1);
    }
  };

  const closeForm = () => {
    setEditingId(null);
    setNewEventTitle('');
    setNewEventDate('');
    setNewEventType('Birthday');
    setNewEventNotes('');
    setNewEventRepeats(true);
    setShowAddEvent(false);
  };

  const startEditing = (evt: CalendarEvent) => {
    setEditingId(evt.id);
    setNewEventTitle(evt.title);
    setNewEventDate(evt.date);
    setNewEventType(evt.type);
    setNewEventNotes(evt.notes);
    setNewEventRepeats(repeatsYearly(evt));
    setShowAddEvent(true);
    // The form sits at the top of the page, away from the entry's button.
    setTimeout(() => titleRef.current?.focus());
  };

  const handleDelete = (id: string) => {
    setEvents(current => current.filter(evt => evt.id !== id));
    if (editingId === id) closeForm();
  };

  const handleEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle || !newEventDate) return;

    const fields = {
      title: newEventTitle,
      date: newEventDate,
      type: newEventType,
      notes: newEventNotes,
      repeats: newEventRepeats
    };

    if (editingId) {
      setEvents(current => current.map(evt => evt.id === editingId ? { ...evt, ...fields } : evt));
    } else {
      setEvents(current => [{ id: `evt-${Date.now()}`, personOrGroup: 'Family', ...fields }, ...current]);
    }
    closeForm();
  };

  const upcoming: { evt: CalendarEvent; next: string }[] = [];
  const past: CalendarEvent[] = [];
  for (const evt of events) {
    const next = nextOccurrence(evt, today);
    if (next) upcoming.push({ evt, next });
    else past.push(evt);
  }
  upcoming.sort((a, b) => a.next.localeCompare(b.next));
  past.sort((a, b) => b.date.localeCompare(a.date));

  const actions = (evt: CalendarEvent) => !isSample('calendarEvents', evt.id) && (
    <EntryActions dark title={evt.title} onEdit={() => startEditing(evt)} onDelete={() => handleDelete(evt.id)} />
  );

  const daysInMonth = countDays(viewYear, currentMonthIndex + 1);
  const firstDayOfWeek = new Date(viewYear, currentMonthIndex, 1).getDay();

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header Bar */}
      <div className="bg-white/90 rounded-2xl p-6 border border-amber-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-serif-title font-bold text-stone-900">
            Heirloom Calendar & Anniversaries
          </h2>
          <p className="text-sm text-stone-600 font-garamond italic">
            Track family birthdays, wedding jubilees, seasonal lore, and remembrance days
          </p>
        </div>

        <button
          onClick={() => showAddEvent ? closeForm() : setShowAddEvent(true)}
          className="px-4 py-2 bg-amber-900 hover:bg-amber-950 text-amber-100 font-medium text-xs rounded-lg transition shadow-xs flex items-center space-x-2 self-start sm:self-auto"
        >
          <Bell className="w-4 h-4 text-amber-300" aria-hidden="true" />
          <span>{showAddEvent ? 'Close Form' : '+ Add Anniversary / Date'}</span>
        </button>
      </div>

      {/* Add Event Form Modal / Inline */}
      {showAddEvent && (
        <form onSubmit={handleEventSubmit} className="bg-amber-100/70 p-6 rounded-2xl border border-amber-300 shadow-sm space-y-4">
          <h3 className="text-base font-serif-title font-bold text-amber-950">{editingId ? 'Edit This Date' : 'Add New Family Anniversary or Event'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="cal-event-title" className="block text-xs font-semibold text-amber-900 mb-1">Event Title</label>
              <input
                id="cal-event-title"
                ref={titleRef}
                type="text"
                required
                placeholder="e.g. Uncle John's Birthday"
                value={newEventTitle}
                onChange={e => setNewEventTitle(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label htmlFor="cal-event-date" className="block text-xs font-semibold text-amber-900 mb-1">Date</label>
              <input
                id="cal-event-date"
                type="date"
                required
                value={newEventDate}
                onChange={e => setNewEventDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg text-sm"
              />
              <label className="mt-2 flex items-center gap-2 text-xs text-stone-800 cursor-pointer py-1">
                <input
                  type="checkbox"
                  checked={newEventRepeats}
                  onChange={e => setNewEventRepeats(e.target.checked)}
                  className="w-4 h-4 accent-amber-800"
                />
                <span>Repeats every year</span>
              </label>
              <p className="text-xs text-stone-600">For a birthday or anniversary, use the original year if you know it.</p>
            </div>
            <div>
              <label htmlFor="cal-event-type" className="block text-xs font-semibold text-amber-900 mb-1">Category Type</label>
              <select
                id="cal-event-type"
                value={newEventType}
                onChange={e => setNewEventType(e.target.value as CalendarEvent['type'])}
                className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg text-sm"
              >
                <option value="Birthday">Birthday</option>
                <option value="Anniversary">Anniversary</option>
                <option value="Tradition">Tradition</option>
                <option value="Memorial">Memorial</option>
                <option value="Harvest">Harvest</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="cal-event-notes" className="block text-xs font-semibold text-amber-900 mb-1">Notes / Instructions</label>
            <input
              id="cal-event-notes"
              type="text"
              placeholder="e.g. Call at 10 AM, Send handwritten card"
              value={newEventNotes}
              onChange={e => setNewEventNotes(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-amber-900 text-amber-100 font-medium text-xs rounded-lg hover:bg-amber-950"
          >
            {editingId ? 'Save Changes' : 'Save Event to Calendar'}
          </button>
        </form>
      )}

      {/* Main Grid Layout: Month View + Event List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Month View (2 Cols) */}
        <div className="lg:col-span-2 bg-white/90 rounded-2xl p-6 border border-amber-200 shadow-sm space-y-6">

          {/* Controls */}
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-serif-title font-bold text-stone-900 flex items-center space-x-2">
              <CalendarIcon className="w-5 h-5 text-amber-700" aria-hidden="true" />
              <span>{monthNames[currentMonthIndex]} {viewYear}</span>
            </h3>
            <div className="flex items-center space-x-2">
              <button
                onClick={handlePrevMonth}
                aria-label="Previous month"
                className="p-2 rounded-lg bg-amber-100/60 hover:bg-amber-200 text-amber-900 transition"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                onClick={handleNextMonth}
                aria-label="Next month"
                className="p-2 rounded-lg bg-amber-100/60 hover:bg-amber-200 text-amber-900 transition"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-amber-900 uppercase tracking-wider py-2 border-y border-amber-200/60">
            <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
          </div>

          {/* Month Days Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Blank slots */}
            {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
              <div key={`blank-${idx}`} className="h-20 bg-amber-50/20 rounded-lg" />
            ))}

            {/* Days */}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const formattedDateStr = `${viewYear}-${String(currentMonthIndex + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const dayEvts = events.filter(e => occursOn(e, formattedDateStr));
              const isToday = formattedDateStr === today;

              return (
                <div
                  key={`day-${dayNum}`}
                  aria-current={isToday ? 'date' : undefined}
                  className={`h-20 p-2 rounded-lg border transition flex flex-col justify-between ${
                    isToday
                      ? 'bg-amber-100 border-amber-400 ring-2 ring-amber-500/40'
                      : dayEvts.length > 0
                      ? 'bg-amber-50/80 border-amber-300'
                      : 'bg-white/60 border-amber-100'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-bold ${isToday ? 'text-amber-900' : 'text-stone-700'}`}>
                      {dayNum}
                    </span>
                    {isToday && (
                      <span className="w-2 h-2 rounded-full bg-amber-600 animate-pulse" aria-hidden="true" />
                    )}
                  </div>

                  {dayEvts.length > 0 && (
                    <div className="space-y-1 overflow-hidden">
                      {dayEvts.map(de => (
                        <div
                          key={de.id}
                          className="px-1.5 py-0.5 text-[9px] bg-amber-900 text-amber-100 rounded truncate font-medium"
                          title={de.title}
                        >
                          {TYPE_ICONS[de.type] ?? '📅'} {de.title}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>

        {/* Sidebar: Upcoming Countdown Cards */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-stone-900 to-amber-950 text-amber-50 p-6 rounded-2xl border border-amber-800/40 shadow-sm space-y-4">
            <h3 className="text-lg font-serif-title font-bold text-amber-100 flex items-center space-x-2">
              <Gift className="w-5 h-5 text-amber-400" aria-hidden="true" />
              <span>Upcoming Keepsake Dates</span>
            </h3>

            <div className="space-y-3">
              {events.length === 0 && (
                <p className="text-sm text-amber-200/80 font-garamond italic">No dates yet. Add a birthday or anniversary to begin.</p>
              )}
              {events.length > 0 && upcoming.length === 0 && (
                <p className="text-sm text-amber-200/80 font-garamond italic">Nothing coming up.</p>
              )}
              {upcoming.map(({ evt, next }) => (
                <div key={evt.id} className="p-3.5 rounded-xl bg-amber-900/40 border border-amber-700/40 space-y-1">
                  <div className="flex items-center justify-between text-xs text-amber-300 font-medium">
                    <span>{evt.type}</span>
                    <span>{countdown(today, next)}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-amber-100">
                    {evt.title}
                  </h4>
                  <p className="text-xs text-amber-200/90">
                    {[formatDay(next), yearsSince(evt, next)].filter(Boolean).join(' · ')}
                  </p>
                  {evt.date.endsWith('-02-29') && !next.endsWith('-02-29') && (
                    <p className="text-xs text-amber-200/90">February 29 falls on February 28 this time.</p>
                  )}
                  {evt.notes && (
                    <p className="text-xs text-amber-200/70 font-garamond italic">
                      "{evt.notes}"
                    </p>
                  )}
                  {actions(evt)}
                </div>
              ))}
            </div>

            {past.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-amber-800/40">
                <h3 className="text-sm font-serif-title font-bold text-amber-100">Past Dates</h3>
                {past.map(evt => (
                  <div key={evt.id} className="p-3.5 rounded-xl bg-amber-900/20 border border-amber-700/30 space-y-1">
                    <h4 className="text-sm font-semibold text-amber-100">{evt.title}</h4>
                    <p className="text-xs text-amber-200/90">{formatDay(evt.date)}</p>
                    {actions(evt)}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
