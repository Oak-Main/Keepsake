# Keepsake Almanac

Family Milestone Vault & Daily Heritage Calendar — keepsakealmanac.com

A privacy-first, no-account browser app for recording family memories, heirloom
recipes, calendar events, and time capsules. Entries are saved only in the
visitor's browser.

Operated by Oak and Main Developers LLC.

## Stack

- React 19 + TypeScript, built with Vite
- Tailwind CSS 4 (CSS-first config, no `tailwind.config.js`)
- React Router for client-side routing
- Cloudflare Pages for hosting, with one Pages Function (`functions/_middleware.ts`)
- `vite-plugin-pwa` for the installable/offline service worker

## Local development

```bash
npm ci
npm run dev       # start the dev server
npm run lint      # oxlint
npm test          # vault storage tests
npm run build     # type-check + production build to dist/
npm run preview   # serve the production build locally
```

## Data storage

Everything a user enters is saved to `localStorage` in their own browser —
memories, family members, calendar events, and time capsules each persist
under their own key (see `src/utils/vaultStore.ts`). There is no
account system.

Nothing a visitor writes is sent to a server. "Export All Data" downloads every
entry as JSON and "Restore Backup" adds the entries from that file without
replacing any. Do not rename the storage keys or restructure saved records:
visitors' only copy lives under them. Stored text that cannot be fully read is
copied to a `keepsake_unreadable_*` key before anything replaces it.

## Deployment

Deploys via Cloudflare Pages. `public/_headers` sets security headers
(CSP, HSTS, etc.) and `public/_redirects` provides the SPA fallback so
deep links like `/vault` work on refresh — both are read automatically by
Cloudflare Pages from the build output.

## Project structure

```
src/
  components/       UI components, one per section/feature
  components/legal/ Privacy Policy & Terms of Service pages
  data/             Static sample data (fictional demo content, clearly
                     disclosed as such in the UI)
  hooks/            useVault, useModalDismiss
  utils/almanac.ts  Date-driven season and moon-phase calculations
  utils/vault*.ts   Reads, repairs, saves, exports and restores entries
functions/          Cloudflare Pages middleware (Markdown mirrors, canonicals)
public/             Static assets, robots.txt, sitemap.xml, manifest.json,
                     _headers, _redirects
```
