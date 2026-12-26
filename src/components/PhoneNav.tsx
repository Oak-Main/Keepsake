import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';
import { GUIDES, SECTIONS, isCurrent } from '../data/sections';

const ITEM = 'flex flex-col items-center justify-center gap-0.5 min-h-14 w-full text-xs font-medium whitespace-nowrap rounded-lg';
const MORE_ITEM = 'flex items-center gap-3 min-h-12 px-4 rounded-lg text-base font-medium';
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-amber-700';

const [today, vaultPage, calendar, ...others] = SECTIONS;

// The menu on phones and tablets: a bar along the bottom of the screen.
export const PhoneNav: React.FC<{ onOpenAddModal: () => void }> = ({ onOpenAddModal }) => {
  const { pathname } = useLocation();
  const [showMore, setShowMore] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!showMore) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setShowMore(false);
      moreRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setShowMore(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [showMore]);

  const tab = (section: typeof SECTIONS[number]) => {
    const Icon = section.icon;
    const current = isCurrent(section.path, pathname);
    return (
      <li>
        <Link
          to={section.path}
          onClick={() => setShowMore(false)}
          aria-current={current ? 'page' : undefined}
          className={`${ITEM} ${FOCUS} ${current ? 'text-amber-950 bg-amber-200/70' : 'text-stone-700'}`}
        >
          <Icon className="w-5 h-5" aria-hidden="true" />
          {section.short}
        </Link>
      </li>
    );
  };

  const inMore = others.some(section => isCurrent(section.path, pathname));

  return (
    <nav
      ref={navRef}
      aria-label="Main sections"
      className="phone-nav lg:hidden fixed inset-x-0 bottom-0 z-40 bg-amber-50 border-t border-amber-300 no-print"
    >
      {showMore && (
        <ul id="more-sections" className="absolute bottom-full right-2 mb-2 w-60 p-2 bg-amber-50 border border-amber-300 rounded-xl shadow-xl">
          {others.map(section => {
            const Icon = section.icon;
            const current = isCurrent(section.path, pathname);
            return (
              <li key={section.path}>
                <Link
                  to={section.path}
                  onClick={() => setShowMore(false)}
                  aria-current={current ? 'page' : undefined}
                  className={`${MORE_ITEM} ${FOCUS} ${current ? 'text-amber-950 bg-amber-200/70' : 'text-stone-800'}`}
                >
                  <Icon className="w-5 h-5 text-amber-800" aria-hidden="true" />
                  {section.label}
                </Link>
              </li>
            );
          })}
          <li>
            <a href={GUIDES.href} className={`${MORE_ITEM} ${FOCUS} text-stone-800`}>
              <GUIDES.icon className="w-5 h-5 text-amber-800" aria-hidden="true" />
              {GUIDES.label}
            </a>
          </li>
        </ul>
      )}

      <ul className="grid grid-cols-[1fr_1fr_1.4fr_1fr_1fr] gap-1 max-w-lg mx-auto px-1 py-1">
        {tab(today)}
        {tab(vaultPage)}
        <li>
          <button
            type="button"
            onClick={() => { setShowMore(false); onOpenAddModal(); }}
            className={`${ITEM} ${FOCUS} bg-amber-900 text-amber-50`}
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            Add memory
          </button>
        </li>
        {tab(calendar)}
        <li>
          <button
            ref={moreRef}
            type="button"
            onClick={() => setShowMore(open => !open)}
            aria-expanded={showMore}
            aria-controls="more-sections"
            className={`${ITEM} ${FOCUS} ${inMore || showMore ? 'text-amber-950 bg-amber-200/70' : 'text-stone-700'}`}
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
            More
          </button>
        </li>
      </ul>
    </nav>
  );
};
