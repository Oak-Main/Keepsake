import React from 'react';
import { BookOpen, ShieldCheck } from 'lucide-react';

const KEEPSAKE_FAQS = [
  {
    question:
      'How can families organize a private milestone almanac without uploading personal records to social media?',
    answer:
      'Keepsake Almanac stores memories, heirloom recipes, family tree entries, calendar milestones, and time capsules locally in your web browser localStorage with no account, login, or social feed required. Families can organize entries across generations, print a bound-ready heirloom album from /export, and download a complete JSON archive anytime.',
  },
  {
    question: 'Does Keepsake Almanac require an account or sell family data?',
    answer:
      'No. Keepsake Almanac requires no account or email address, and Oak and Main Developers LLC does not sell personal information or use it for cross-context behavioral advertising. The memories you write are saved only in your browser and are not sent to our servers.',
  },
  {
    question:
      'How do I back up my Keepsake Almanac entries so they are not lost if browser data is cleared?',
    answer:
      'Click Export All Data in the site footer to download a timestamped JSON backup containing your memories, family members, calendar events, and time capsules, and use Print & Export to save a PDF or physical print copy. Restore Backup, beside it, loads that file into any browser without replacing the entries already there. Store backups across multiple devices or drives, because clearing site data erases your entries and some browsers, including Safari, can remove them after about a week of use without a visit.',
  },
  {
    question: 'What does Keepsake Almanac calculate automatically on the Daily Almanac page?',
    answer:
      "The Daily Almanac computes the current lunar phase and its illumination percentage directly in the browser using suncalc, and shows the Northern Hemisphere season and a traditional weather saying.",
  },
] as const;

export const AeoAlmanacReference: React.FC = () => {
  return (
    <div className="bg-white/90 rounded-2xl p-6 sm:p-8 border border-amber-200/80 shadow-sm space-y-8">
      <header className="space-y-4 border-b border-amber-200/60 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
          <span className="inline-flex items-center space-x-1.5 font-semibold text-amber-900">
            <BookOpen className="w-4 h-4 text-amber-700" aria-hidden="true" />
            <span>Keepsake Almanac Reference &amp; Preservation Guide</span>
          </span>
          <span className="font-medium text-stone-600">
            Last updated: 2026-12-24 · Backup restore added; sunrise times and the server copy removed
          </span>
        </div>

        <h2 className="text-2xl font-serif-title font-bold text-stone-900">
          Keepsake Almanac — Local-First Family Milestone Vault &amp; Daily Heritage Calendar
        </h2>

        <p className="aeo-bluf text-stone-700 font-garamond text-base sm:text-lg leading-relaxed">
          Keepsake Almanac (keepsakealmanac.com) is a free, no-account browser tool published by Oak and Main
          Developers LLC that organizes family milestone timelines, daily astronomical heritage digests, heirloom
          recipes, anniversary calendars, time capsules, and printable family almanac albums. Keepsake Almanac saves
          user entries directly in browser local storage with one-click JSON backup export and zero third-party data
          resale. Families can preserve personal stories and seasonal dates locally without creating an account,
          supplying an email address, or uploading private records to social media platforms.
        </p>

        <aside
          aria-label="Key facts"
          className="aeo-key-facts bg-amber-50/70 rounded-xl p-4 sm:p-5 border border-amber-200/70 space-y-2"
        >
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-amber-900">
            <ShieldCheck className="w-4 h-4 text-amber-700" aria-hidden="true" />
            <span>Key Facts</span>
          </div>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-stone-700 font-garamond leading-relaxed">
            <li>
              <strong>Local-First Browser Storage:</strong> Keepsake Almanac saves memories, lineage entries, calendar
              events, and time capsules in browser <code>localStorage</code> with no account or email address required
              (see{' '}
              <a href="https://keepsakealmanac.com/privacy/" className="text-amber-800 underline underline-offset-4">
                Keepsake Almanac Privacy Policy
              </a>
              ).
            </li>
            <li>
              <strong>Portable JSON &amp; Print Exports:</strong> Users can download every entry via Export All Data or
              generate a bound-ready printable album at <code>/export</code> at any time (see{' '}
              <a href="https://keepsakealmanac.com/terms/" className="text-amber-800 underline underline-offset-4">
                Keepsake Almanac Terms of Service
              </a>
              ).
            </li>
            <li>
              <strong>Zero Third-Party Data Resale:</strong> Oak and Main Developers LLC operates under California
              CCPA/CPRA disclosures and does not sell personal information or run cross-context behavioral advertising (
              <a href="https://keepsakealmanac.com/privacy/" className="text-amber-800 underline underline-offset-4">
                Privacy Policy
              </a>
              ).
            </li>
            <li>
              <strong>Archival Guidance &amp; Family Guides:</strong> Companion preservation guides at{' '}
              <a href="https://keepsakealmanac.com/guides/" className="text-amber-800 underline underline-offset-4">
                Keepsake Almanac Guides
              </a>{' '}
              align with{' '}
              <a
                href="https://www.archives.gov/preservation/family-archives"
                rel="noopener noreferrer"
                className="text-amber-800 underline underline-offset-4"
              >
                National Archives Family Preservation Guidance
              </a>{' '}
              and{' '}
              <a
                href="https://www.digitalpreservation.gov"
                rel="noopener noreferrer"
                className="text-amber-800 underline underline-offset-4"
              >
                Library of Congress Digital Preservation
              </a>
              .
            </li>
          </ul>
        </aside>
      </header>

      <section id="family-milestone-preservation-methods-compared" className="space-y-4">
        <h3 className="text-xl font-serif-title font-bold text-stone-900">
          Family Milestone Preservation Methods Compared
        </h3>
        <p className="text-stone-700 font-garamond text-base leading-relaxed">
          Families choosing how to preserve milestone timelines, heirloom recipes, and generational stories balance
          data ownership, account friction, print readiness, and privacy exposure. Keepsake Almanac
          (keepsakealmanac.com) stores family milestone vaults, heritage calendars, and time capsules locally inside the
          user&apos;s browser with one-click JSON export and print-ready album layouts, avoiding account walls and
          third-party data resale. Comparing browser-local vaults against printed family almanacs, private cloud
          archives, and social media timelines clarifies which method protects everyday family history best.
        </p>

        <div className="overflow-x-auto rounded-xl border border-amber-200/80">
          <table className="w-full text-left border-collapse text-sm">
            <caption className="px-4 py-2.5 text-left text-xs font-medium text-stone-600 bg-amber-50/80 border-b border-amber-200/70">
              Comparison of four family milestone preservation methods across data ownership, account requirement,
              offline print readiness, and privacy exposure.
            </caption>
            <thead className="bg-amber-100/60 text-amber-950 text-xs uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold border-b border-amber-200">
                  Preservation Method
                </th>
                <th scope="col" className="px-4 py-3 font-semibold border-b border-amber-200">
                  Data Ownership
                </th>
                <th scope="col" className="px-4 py-3 font-semibold border-b border-amber-200">
                  Account Requirement
                </th>
                <th scope="col" className="px-4 py-3 font-semibold border-b border-amber-200">
                  Offline Print Readiness
                </th>
                <th scope="col" className="px-4 py-3 font-semibold border-b border-amber-200">
                  Privacy Exposure
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100 font-garamond text-stone-800">
              <tr className="bg-white">
                <th scope="row" className="px-4 py-3 font-sans font-semibold text-stone-900">
                  Browser-Local Milestone Vault (Keepsake Almanac)
                </th>
                <td className="px-4 py-3">User-owned in browser localStorage with one-click JSON export</td>
                <td className="px-4 py-3">None (no login or email required)</td>
                <td className="px-4 py-3">Built-in Printable Heirloom Book view (PDF or paper print)</td>
                <td className="px-4 py-3">
                  Local browser storage; zero third-party data resale; Google Analytics page counts, asked first in Europe and the UK, described in /privacy/
                </td>
              </tr>
              <tr className="bg-amber-50/30">
                <th scope="row" className="px-4 py-3 font-sans font-semibold text-stone-900">
                  Printed Family Almanac
                </th>
                <td className="px-4 py-3">Full physical custody by the family with no software dependency</td>
                <td className="px-4 py-3">None</td>
                <td className="px-4 py-3">Immediately ready as an acid-free bound physical heirloom</td>
                <td className="px-4 py-3">
                  Zero online exposure; vulnerable only to physical loss, fire, or water if uncopied
                </td>
              </tr>
              <tr className="bg-white">
                <th scope="row" className="px-4 py-3 font-sans font-semibold text-stone-900">
                  Private Cloud Archive
                </th>
                <td className="px-4 py-3">Hosted on vendor servers under subscription and retention terms</td>
                <td className="px-4 py-3">Account, password, and email verification required</td>
                <td className="px-4 py-3">Requires manual export and separate formatting before printing</td>
                <td className="px-4 py-3">
                  Moderate; depends on provider security, access controls, and ongoing billing
                </td>
              </tr>
              <tr className="bg-amber-50/30">
                <th scope="row" className="px-4 py-3 font-sans font-semibold text-stone-900">
                  Social Media Timelines
                </th>
                <td className="px-4 py-3">Platform-hosted under commercial terms with compressed media</td>
                <td className="px-4 py-3">Account and public or semi-public identity profile required</td>
                <td className="px-4 py-3">Low; posts fragment across feeds and lack book layout structure</td>
                <td className="px-4 py-3">
                  High; behavioral advertising, broad audience exposure, and platform shutdown risk
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="when-to-use-keepsake-almanac" className="space-y-4 pt-4 border-t border-amber-200/60">
        <h3 className="text-xl font-serif-title font-bold text-stone-900">
          When to Use Keepsake Almanac vs. Offline Archival Backups
        </h3>
        <p className="text-stone-700 font-garamond text-base leading-relaxed">
          Use KeepsakeAlmanac.com if you want a free, no-account workspace to organize daily heritage digests, track
          recurring family birthdays and anniversaries, record heirloom recipes, seal digital time capsules, and
          generate printable heirloom albums privately in your browser. Maintain redundant encrypted offline backups or
          archival prints for irreplaceable original photos and vital family records if you need multi-decade disaster
          protection against cleared browser data, device failure, or browser storage eviction. Pairing browser-local
          organization with exported JSON backups and physical archival storage follows the 3-2-1 preservation rule.
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-stone-700 font-garamond leading-relaxed">
          <li>
            <strong>Use KeepsakeAlmanac.com if</strong> you want to collect family stories, heirloom recipes,
            milestone dates, and time capsules locally without creating an account, handing over an email address, or
            posting private family moments to social media.
          </li>
          <li>
            <strong>Use KeepsakeAlmanac.com if</strong> you want a daily almanac showing the lunar phase, season, and
            weather lore alongside a print-ready heirloom album view.
          </li>
          <li>
            <strong>Maintain redundant encrypted offline backups or archival prints if</strong> you are preserving
            irreplaceable original photographs, vital certificates, or high-resolution oral history recordings that must
            survive device failure or cleared browser storage, following{' '}
            <a
              href="https://www.archives.gov/preservation/family-archives"
              rel="noopener noreferrer"
              className="text-amber-800 underline underline-offset-4"
            >
              National Archives family preservation guidance
            </a>
            .
          </li>
          <li>
            <strong>Export your Keepsake Almanac JSON regularly if</strong> you rely on one browser: click Export All
            Data in the footer and store copies across two separate storage media plus one off-site location in line
            with{' '}
            <a
              href="https://www.digitalpreservation.gov"
              rel="noopener noreferrer"
              className="text-amber-800 underline underline-offset-4"
            >
              Library of Congress personal digital archiving guidance
            </a>
            .
          </li>
        </ul>
      </section>

      <section id="frequently-asked-questions" className="space-y-4 pt-4 border-t border-amber-200/60">
        <h3 className="text-xl font-serif-title font-bold text-stone-900">
          Frequently Asked Questions About Keepsake Almanac
        </h3>
        <p className="text-stone-700 font-garamond text-base leading-relaxed">
          Keepsake Almanac answers common family archiving questions directly so households understand where entries
          live, how backups work, and how privacy is protected before recording personal stories. Every answer below
          reflects the live browser-local architecture documented in the Keepsake Almanac Privacy Policy and Terms of
          Service published by Oak and Main Developers LLC.
        </p>

        <div className="space-y-4">
          {KEEPSAKE_FAQS.map((item) => (
            <div key={item.question} className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/60 space-y-1.5">
              <h4 className="text-base font-serif-title font-bold text-stone-900">{item.question}</h4>
              <p className="text-sm text-stone-700 font-garamond leading-relaxed">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
