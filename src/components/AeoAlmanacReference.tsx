import React from 'react';

// The same words are in index.html, for readers and search engines without
// JavaScript, and in its FAQPage data. Change all three together.
const FAQS = [
  {
    question: "Where are my memories kept?",
    answer: "In this browser, on this device. There is no account and no copy on our servers, so nothing you write is sent to us. It also means another phone or computer won't show your entries unless you restore a backup there.",
  },
  {
    question: "How do I make sure I don't lose them?",
    answer: "Press Export All Data at the foot of the page and keep the file somewhere other than this device. Restore Backup, beside it, loads that file into any browser without replacing what is already there. Do it after every few entries, because clearing site data erases them, and some browsers, including Safari, can remove them after about a week of use without a visit.",
  },
  {
    question: "Is it free, and do you sell my family's information?",
    answer: "It's free, and there is no email address to give. Oak and Main Developers LLC does not sell personal information. We count page visits with Google Analytics, never what you write, and visitors in Europe and the UK are asked first.",
  },
  {
    question: "Can I print what I've saved?",
    answer: "Yes. Print & Export lays your memories out as a book that you can print or save as a PDF, with or without a cover page.",
  },
  {
    question: "What does the daily page show?",
    answer: "A question for your family, anything you recorded for today's date, the next dates on your calendar, the phase of the moon, and the season in the Northern Hemisphere.",
  },
];

export const AeoAlmanacReference: React.FC = () => (
  <div className="bg-white/90 rounded-2xl p-6 sm:p-8 border border-amber-200/80 shadow-sm space-y-8">
    <div className="space-y-4 border-b border-amber-200/60 pb-6"><header className="space-y-4">
      <p className="text-sm text-stone-600">Last updated: 2026-12-25 · Rewritten in plain words, with the long version moved to its own page</p>
      <h2 className="text-2xl font-serif-title font-bold text-stone-900">About Keepsake Almanac</h2>
      <p className="aeo-bluf text-stone-700 font-garamond text-lg leading-relaxed">Keepsake Almanac is a free place to write down your family&apos;s stories, recipes and dates, and to find them again. Each day it offers one question to ask a relative, shows what your family recorded for that date, and counts down to the next birthday or anniversary. Everything you write stays in this browser, with no account and no copy on our servers. Download a backup file whenever you like, or print it all as a book.</p></header>
      <aside aria-label="Key facts" className="aeo-key-facts bg-amber-50/70 rounded-xl p-4 sm:p-5 border border-amber-200/70">
        <ul className="list-disc pl-5 space-y-1.5 text-stone-700 font-garamond text-lg leading-relaxed">
          <li><strong>Kept in your browser.</strong> There is no account, and what you write is never sent to us. The <a href="https://keepsakealmanac.com/privacy/" className="text-amber-800 underline underline-offset-4">privacy policy</a> explains what is and isn&apos;t collected.</li>
          <li><strong>Yours to take away.</strong> Export every entry as a file, or print them as a book, at any time. See the <a href="https://keepsakealmanac.com/terms/" className="text-amber-800 underline underline-offset-4">terms of service</a>.</li>
          <li><strong>Keep two copies.</strong> The <a data-geo-provenance="true" href="https://www.digitalpreservation.gov/personalarchiving/photos.html" rel="noopener noreferrer" className="text-amber-800 underline underline-offset-4">Library of Congress</a> advises at least two copies of digital photos in different places. Treat your backup file the same way.</li>
          <li><strong>Look after the originals.</strong> The <a data-geo-provenance="true" href="https://www.archives.gov/preservation/family-archives/storing" rel="noopener noreferrer" className="text-amber-800 underline underline-offset-4">National Archives</a> advises storing papers and photos indoors, below 75°F and 65% humidity.</li>
        </ul>
      </aside>
    </div>

    <section id="is-it-right-for-your-family" className="space-y-4">
      <h3 className="text-xl font-serif-title font-bold text-stone-900">Is it right for your family?</h3>
      <p className="text-stone-700 font-garamond text-lg leading-relaxed">Keepsake Almanac suits a family that wants its stories in words, gathered a little at a time, without another account to manage. It is a poor fit if several people need to write in the same place at once, because each browser keeps its own copy.</p>
      <ul className="list-disc pl-5 space-y-1.5 text-stone-700 font-garamond text-lg leading-relaxed">
        <li><strong>Use Keepsake Almanac if</strong> you want to record stories, recipes, birthdays and messages for later, and print them for the people who weren&apos;t in the room.</li>
        <li><strong>Use something else if</strong> you need to store photographs or recordings. Entries hold text, and can point to a picture that is already online. Our <a href="/preserve-old-family-photos/" className="text-amber-800 underline underline-offset-4">photo guide</a> and <a href="/how-to-record-family-stories/" className="text-amber-800 underline underline-offset-4">recording guide</a> cover where to keep the files.</li>
        <li><strong>Not sure what to ask?</strong> The <a href="/guides/" className="text-amber-800 underline underline-offset-4">13 free guides</a> hold more than 300 questions and prompts, each with a link that opens the vault ready for the answer.</li>
      </ul>
    </section>

    <section id="frequently-asked-questions" className="space-y-4 pt-4 border-t border-amber-200/60">
      <h3 className="text-xl font-serif-title font-bold text-stone-900">Questions people ask</h3>
      <p className="text-stone-700 font-garamond text-lg leading-relaxed">These are the things worth knowing before you write down something you can&apos;t replace: where your entries are kept, how to back them up, what the site costs, and what it can print. The <a href="/about/" className="text-amber-800 underline underline-offset-4">about page</a> has the longer version, including how it compares with a printed book or a cloud service.</p>
      <div className="space-y-3">
        {FAQS.map(({ question, answer }) => (
          <details key={question} className="rounded-xl bg-amber-50/50 border border-amber-200/60">
            <summary className="min-h-11 px-4 py-2.5 text-base font-serif-title font-bold text-stone-900 cursor-pointer">{question}</summary>
            <p className="px-4 pb-4 text-stone-700 font-garamond text-lg leading-relaxed">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  </div>
);
