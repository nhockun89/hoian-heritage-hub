# Hoi An Heritage Hub

A curated heritage tourism site for **Hoi An, Vietnam** — a single long-scroll homepage that presents the town as a "living museum" of Japanese, Chinese, and European cultural fusion: heritage sites, artisan food, lantern-lit streets, itineraries, local secrets, and a community-driven content model with moderated submissions.

Built with **React 19, TypeScript, Vite 8, Tailwind CSS v4, Supabase, and Drizzle ORM**.

> **Status:** the homepage is fully implemented from per-section data files in `src/data/sections/`. The PostgreSQL schema (11 tables), migrations, Zod contracts, and Drizzle types are in place and tested, but the UI is **not** wired to the database yet. There is no router and no backend server — the browser bundle is static.

---

## Table of Contents

- [Stack](#stack)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Page Composition](#page-composition)
- [Environment Variables](#environment-variables)
- [Database & Migrations](#database--migrations)
- [Working with Data](#working-with-data)
- [Testing](#testing)
- [Theming](#theming)
- [Content Authoring](#content-authoring)
- [Code Conventions](#code-conventions)
- [Deployment](#deployment)
- [Documentation](#documentation)
- [Roadmap](#roadmap)
- [Troubleshooting](#troubleshooting)

---

## Stack

| Layer        | Tool                                             |
| ------------ | ------------------------------------------------ |
| UI           | React 19, TypeScript ~6.0                        |
| Build        | Vite 8, `@vitejs/plugin-react` (Oxc)             |
| Styling      | Tailwind CSS v4 (CSS-first `@theme` config)      |
| Icons        | Material Symbols Outlined (Google Fonts)         |
| Typefaces    | Fraunces (headline/display) + Manrope (body/label) |
| Database     | PostgreSQL (Supabase local or remote)            |
| ORM          | Drizzle ORM + `drizzle-kit`                      |
| BaaS         | Supabase (Auth, Storage, PostgREST, RLS)         |
| Validation   | Zod                                              |
| Testing      | Vitest (node environment)                        |
| Linting      | ESLint flat config + `typescript-eslint`         |

---

## Prerequisites

- **Node.js ≥ 20** (Vite 8 and TypeScript 6 need it)
- **npm** (or pnpm / yarn — examples use npm)

Optional, only for database work:

- **Supabase CLI** — `brew install supabase/tap/supabase`
- **PostgreSQL 14+** with the `pgcrypto` extension

---

## Quick Start

The frontend is standalone — no database, no env vars:

```bash
git clone <your-fork-url> hoian-heritage-hub
cd hoian-heritage-hub
npm install
npm run dev
```

Open **http://localhost:5173**. The homepage renders Navigation, Hero, and 12 content sections plus Footer, all from `src/data/sections/`.

### With a local database (optional)

```bash
cp .env.example .env        # edit DATABASE_URL and Supabase keys
supabase start
supabase db reset           # replays the 6 migrations + seed data
npm test                    # includes the DB-backed contract tests
```

---

## Available Scripts

| Script            | What it does                                                       |
| ----------------- | ------------------------------------------------------------------ |
| `npm run dev`     | Vite dev server with HMR on `http://localhost:5173`                |
| `npm run build`   | `tsc -b` (app + node + backend projects) then `vite build`         |
| `npm run preview` | Serve the production build on `http://localhost:4173`              |
| `npm start`       | Alias of `npm run preview`                                         |
| `npm run lint`    | ESLint over the whole repo                                         |
| `npm test`        | Vitest run once (`tests/data`, `tests/domain`, `tests/db`)         |

`npm run build`, `npm run lint`, and `npm test` are the three gates; all pass at HEAD.

---

## Project Structure

```
hoian-heritage-hub/
├── index.html                  # Vite entry; Google Fonts links (Fraunces, Manrope, Material Symbols)
├── package.json
├── tsconfig.json               # Solution-style references: app / node / backend
├── tsconfig.app.json           # Browser bundle: components, data, App, main; excludes src/db + src/lib
├── tsconfig.backend.json       # src/db, src/domain, src/lib, tests, drizzle.config (@/ alias)
├── tsconfig.node.json          # Vite config + scripts
├── vite.config.ts              # Vite + React plugin
├── vitest.config.ts            # Node environment + @/ alias
├── drizzle.config.ts           # drizzle-kit: schema=src/db/schema.ts, out=./drizzle
├── postcss.config.js           # Tailwind v4 via @tailwindcss/postcss
├── eslint.config.js            # Flat config: js + ts + react-hooks + react-refresh
│
├── public/                     # favicon.svg + unused Vite starter SVGs
│
├── src/
│   ├── main.tsx                # React 19 root + StrictMode
│   ├── App.tsx                 # Page composition (see Page Composition)
│   ├── App.css                 # Legacy; not imported
│   ├── index.css               # Tailwind import, @theme tokens, base + component layers
│   │
│   ├── assets/                 # hero.png + unused Vite starter SVGs
│   │
│   ├── components/             # 14 sections + Reveal utility (all default-exported except Reveal)
│   │   ├── Navigation.tsx
│   │   ├── HeroSection.tsx
│   │   ├── HeritageSection.tsx
│   │   ├── ThisMonthSection.tsx
│   │   ├── DiscoverSection.tsx
│   │   ├── HowToExplore.tsx
│   │   ├── ItinerarySection.tsx
│   │   ├── ExperiencesDirectory.tsx
│   │   ├── LocalSecretsSection.tsx
│   │   ├── FeaturedSection.tsx          # Rendered twice: variant="bridge" | "green"
│   │   ├── FoodSection.tsx
│   │   ├── PhotoGallerySection.tsx
│   │   ├── NewsletterSection.tsx
│   │   ├── Footer.tsx
│   │   └── Reveal.tsx                   # Named export; per-element IntersectionObserver
│   │
│   ├── data/
│   │   ├── mockData.ts         # Legacy re-export shim over ./sections (still used by 11 components)
│   │   └── sections/           # One typed const per section + index.ts barrel
│   │       ├── hero.ts, heritage.ts, thisMonth.ts, discover.ts, discoverBucket.ts,
│   │       ├── howToExplore.ts, itinerary.ts, experiences.ts, localSecrets.ts,
│   │       ├── featured.ts, food.ts, photoGallery.ts, newsletter.ts, footer.ts
│   │       └── explore.ts, eatDrink.ts, stays.ts, stories.ts   # Bucket teaser data (not rendered)
│   │
│   ├── domain/                 # Browser-safe single sources of truth
│   │   ├── taxonomy.ts         # CATEGORIES (7) + CategoryId, CATEGORY_BY_ID
│   │   ├── buckets.ts          # BUCKETS (5) + sub-item tag ids
│   │   ├── tags.ts             # TAGS, TagId, groups, era tags
│   │   ├── vocabulary.ts       # DB enums as `as const` arrays (+ SQL_CHECK_LOCATIONS)
│   │   ├── types.ts            # Page-level prop contracts (HeroData, DiscoverData, …)
│   │   └── tokens.ts           # TOKENS_BY_THEME: per-ColorTheme class strings
│   │
│   ├── db/
│   │   ├── index.ts            # Drizzle client bound to DATABASE_URL (postgres-js)
│   │   ├── schema.ts           # 11 tables (locations → submissions)
│   │   ├── types.ts            # Inferred row types + ContentJson discriminated union
│   │   └── validations.ts      # Zod enums + per-content-type schemas + validateContentJson()
│   │
│   └── lib/
│       ├── supabase.ts         # Browser Supabase client (NEXT_PUBLIC_* env names)
│       └── utils.ts            # slugify, eraDisplayName, enum re-exports
│
├── supabase/migrations/        # 6 hand-written SQL migrations (source of truth for the DB)
├── tests/
│   ├── data/                   # Cross-section invariants, bucket teasers, discover buckets
│   ├── domain/                 # Taxonomy, buckets, tags, page-level types
│   └── db/                     # Schema, Zod validations, vocabulary ↔ SQL CHECK agreement
│
├── research-data-templates/    # Contributor workbooks; v3 (split per table) is current
├── docs/                       # DESIGN_NOTES, tag-bucket ideas, superpowers specs/plans
├── CODEBASE_GUIDE.md           # New-developer walkthrough
├── CONTEXT.md                  # Domain glossary (Section, Taxonomy, Bucket, Tag, …)
└── AGENTS.md                   # Instructions for coding agents working in this repo
```

---

## Page Composition

`src/App.tsx` renders, in order:

| # | Section | Data source | Notes |
| - | ------- | ----------- | ----- |
| — | `Navigation` | `BUCKETS` + `TAGS` | Fixed header; scrolled state; hover dropdowns |
| 1 | `HeroSection` | `heroData` | Search overlay + category pills; hero image |
| 2 | `HeritageSection` | `heritageData` | "The Essence of Vietnam" stats |
| 3 | `ThisMonthSection` | `thisMonthData` | "What is Happening Now" events |
| 4 | `DiscoverSection` | `discoverBucketData` | 4-card bento "Discover Your Path" |
| 5 | `HowToExplore` | `howToExploreData` | 4-step guide |
| 6 | `ItinerarySection` | `itineraryData` | "How to Spend 24 Hours" timeline |
| 7 | `ExperiencesDirectory` | `experiencesData` | Tag-filterable activity grid |
| 8 | `LocalSecretsSection` | `localSecretsData` | "What the Guidebooks Miss" |
| 9 | `FeaturedSection variant="bridge"` | `featuredData[bridge]` | Japanese Covered Bridge story |
| 10 | `FeaturedSection variant="green"` | `featuredData[green]` | Cam Thanh basket-boat story |
| 11 | `FoodSection` | `foodData` | "Savor the Story" dish cards |
| 12 | `PhotoGallerySection` | `photoGalleryData` | Category-filtered gallery |
| 13 | `NewsletterSection` | `newsletterData` | Email capture |
| — | `Footer` | `footerData` | Sitemap columns, socials, popular tags |

`Reveal` is a wrapper, not a section: it owns one `IntersectionObserver` per instance and adds `reveal-on-scroll` → `is-visible`. The old document-wide `useScrollReveal` hook is gone; do not reintroduce it.

`exploreTeaserData`, `eatDrinkTeaserData`, `staysTeaserData`, and `storiesTeaserData` remain exported for future per-bucket landing pages but are not rendered on the homepage.

---

## Environment Variables

Copy `.env.example` to `.env`:

```env
# PostgreSQL connection string used by Drizzle (src/db/index.ts)
DATABASE_URL=postgresql://postgres:password@localhost:5432/hoian_heritage_hub

# Supabase project (NEXT_PUBLIC_* names are historical)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Server-only — never expose to the browser
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

> **Naming note:** the `NEXT_PUBLIC_` prefix is historical — this is a Vite app, not Next.js. Vite does **not** inline `process.env` for arbitrary prefixes; `src/lib/supabase.ts` reads `process.env.*`, so these names only work where a bundler/runtime injects them. If you migrate to Vite-native env vars, switch to `import.meta.env.VITE_*` and rename the keys in `.env.example` and the hosting provider together.

---

## Database & Migrations

The schema is **hand-authored SQL** in `supabase/migrations/` (not generated by `drizzle-kit`). Eleven tables in four groups:

- **Lookup (text PKs):** `locations`, `categories`, `tags`
- **Content (uuid PKs):** `places`, `contributors`, `place_contents`, `place_media`
- **Junctions:** `place_tags`, `place_media_assignments`
- **Community:** `local_voices`, `submissions`

Constraints of note (enforced in SQL and mirrored in Drizzle):
- `categories.color_theme` ∈ `heritage | food | nature | activity`
- `place_contents.type` ∈ `history | comparison | story | tip | highlight`
- `place_media.type` ∈ `photo-past | photo-present | video | audio | document`
- `tags.type` ∈ `theme | era | feature | neighborhood`
- `submissions.status` defaults to `pending`; `type = 'new_place'` requires `place_id IS NULL`

RLS policies live in `00004_rls_policies.sql`.

| Migration | Purpose |
| --------- | ------- |
| `00001_initial_schema.sql` | All 11 tables, CHECK constraints, indexes, FKs |
| `00002_seed_data.sql` | Seed locations, categories, sample places/tags |
| `00003_triggers_and_guards.sql` | `updated_at` maintenance + guard triggers |
| `00004_rls_policies.sql` | Row-Level Security |
| `00005_category_taxonomy_update.sql` | Refined category taxonomy / `color_theme` CHECK |
| `00006_tag_type_update.sql` | Added `neighborhood` tag type + 6 seed tags |

**Order matters.** Apply numerically, or use `supabase db reset` locally.

If you change `src/db/schema.ts`, compare against the manual SQL:

```bash
npx drizzle-kit generate   # writes a diff to ./drizzle; reconcile by hand
```

The contract is `schema.ts` ↔ `00001_initial_schema.sql` ↔ `src/db/validations.ts`, enforced by `tests/db/vocabulary.test.ts` and `tests/db/schema.test.ts`.

---

## Working with Data

Components consume **page-level types** from `src/domain/types.ts`. Producers are the per-section consts in `src/data/sections/`; the planned live producer is a Supabase adapter.

```ts
// Today
import { heroData } from "@/data/sections";
// Legacy path still used by 11 components: import { heroData } from "../data/mockData";

// Future: live data
import { db } from "@/db";
import { places } from "@/db/schema";
import { and, eq } from "drizzle-orm";

const featured = await db
  .select()
  .from(places)
  .where(and(eq(places.published, true), eq(places.location_id, "hoian")));
```

`place_contents.content_json` is `jsonb`; parse it through `validateContentJson(type, data)` from `src/db/validations.ts` before use. `ContentJson` in `src/db/types.ts` mirrors the Zod schemas so TypeScript narrows correctly.

**Adding a category** (one-file change for the UI): add to `CATEGORIES` in `src/domain/taxonomy.ts`. Discover cards, experiences filters, nav, hero pills, and footer derive from it. If it must exist in the database, add the matching row/CHECK in a migration.

**Adding a tag**: extend `TagId` + `TAGS` in `src/domain/tags.ts`. Bucket sub-items reference tag ids — never duplicate the list.

---

## Testing

```bash
npm test        # vitest run — 10 files, 111 tests
```

| Area | Files | What they pin |
| ---- | ----- | ------------- |
| `tests/data/` | `sections.test.ts`, `bucketTeasers.test.ts`, `discoverBucket.test.ts` | Cross-section invariants (7 categories agree across hero/discover/footer), bucket teaser shape, 4-card discover set |
| `tests/domain/` | `taxonomy.test.ts`, `buckets.test.ts`, `tags.test.ts`, `types.test.ts` | Data-axis vs browse-axis rules, unique ids, tag references resolve |
| `tests/db/` | `schema.test.ts`, `validations.test.ts`, `vocabulary.test.ts` | Drizzle schema shape, Zod contracts, vocabulary ↔ SQL CHECK agreement |

There are **no component tests** yet (no jsdom/Testing Library dependency). Add them when sections start consuming live data.

---

## Theming

Tailwind v4 CSS-first config. All tokens live in the `@theme { … }` block of `src/index.css`:

- `primary` / `primary-container` — warm gold (heritage)
- `secondary` / `secondary-container` — teal (nature)
- `tertiary` / `tertiary-container` — amber (food)
- `surface-*` / `on-*` — warm neutrals and ink
- Spacing tokens: `--spacing-margin-mobile`, `--spacing-margin-desktop`, `--spacing-section-gap`, `--spacing-gutter`
- Fonts: `--font-headline` / `--font-display-lg` (Fraunces), `--font-body` / `--font-label` (Manrope)
- Animations: `--animate-breath`, `--animate-lantern-glow`, `--animate-pulse-slow`

Use the semantic tokens in components. Per-category accent classes are centralized in `TOKENS_BY_THEME` (`src/domain/tokens.ts`) — look up with `tokens.tag(category.color)` instead of writing hex classes.

Fonts load from Google Fonts in `index.html`. Use the v2 API tuple syntax for multi-axis families; a malformed query returns HTTP 400 and silently leaves the fallback font in place.

---

## Content Authoring

`research-data-templates/` holds contributor workbooks. **v3 is current** and split per table:

- `v3-core-places.xlsx` — place records
- `v3-content.xlsx` — `place_contents` rows
- `v3-media.xlsx` — `place_media` rows
- `v3-local-voices.xlsx` — quotes and attributions

`v1/` and `v2/` are reference only.

---

## Code Conventions

- **TypeScript strict**, no `any` in new code. `verbatimModuleSyntax` and `erasableSyntaxOnly` are on — use `import type`.
- **Three TS projects.** Frontend = `tsconfig.app.json` (excludes `src/db` and `src/lib`). Backend/tests = `tsconfig.backend.json`. The `@/*` alias exists **only** in the backend project and Vitest — frontend code uses relative imports.
- **Components** are functional, default-exported, presentational. Only `Navigation`, `HeroSection`, `ItinerarySection`, `ExperiencesDirectory`, `PhotoGallerySection`, `NewsletterSection`, and `Reveal` hold local state; none fetch.
- **Single sources of truth:** categories → `taxonomy.ts`, buckets → `buckets.ts`, tags → `tags.ts`, DB enums → `vocabulary.ts`, colors → `tokens.ts` + `index.css`. Never inline a second copy.
- **No comments** unless they explain non-obvious intent. Several existing files carry design rationale in headers; keep them accurate when changing behavior.
- **Lint and tests must pass** before a PR.

---

## Deployment

Production runs on a Google Compute VM (Ubuntu 26.04) at **https://balebloom.com**.

- **nginx** serves `dist/` and proxies `/api/` to the Fastify process on `127.0.0.1:3005`.
- **PM2** keeps the API online (`hoian-api`, boot unit `pm2-hoian`).
- **PostgreSQL** runs on the VM; `hoian_migrator` owns DDL and `hoian_app` has read grants only. The RLS migration (`00004`) is deliberately not applied.
- **Releases** live in `/srv/hoian/releases/<sha>` with a `current` symlink, a pre-deploy `pg_dump`, migration checksums, and rollback to the previous release.
- **GitHub Actions** (`.github/workflows/deploy.yml`) verifies, bundles, rsyncs, and activates a release on every push to `production`.

Local build of the API bundle: `npm run build:api` → `server/dist/server.cjs`.

Full runbook: [deploy/system/README.md](./deploy/system/README.md). Design: `docs/superpowers/specs/2026-12-07-vm-deploy-design.md`.

---

## Documentation

- **[CODEBASE_GUIDE.md](./CODEBASE_GUIDE.md)** — walkthrough of the data model and how to make common changes.
- **[CONTEXT.md](./CONTEXT.md)** — domain glossary (Section, Taxonomy, Bucket, Tag, Vocabulary, ColorTheme, Adapter).
- **`docs/superpowers/`** — historical specs and plans for the homepage restructure/hybrid design; the rendered page is the source of truth when they disagree.
- **[AGENTS.md](./AGENTS.md)** — repo rules for coding agents.

---

## Roadmap

- [ ] Wire sections to live Supabase queries (replace `src/data/sections/*` reads; retire `mockData.ts`)
- [ ] Add a router and per-bucket landing pages (teaser data already exists)
- [ ] Supabase Auth for contributor / admin flows
- [ ] Admin moderation UI for `submissions`
- [ ] Component tests (Vitest + Testing Library)
- [ ] i18n (English + Vietnamese)
- [ ] Lighthouse pass and an image pipeline (local assets instead of Unsplash hotlinks)

---

## Troubleshooting

**`npm run dev` fails with "Cannot find native binding"**
Vite 8 ships rolldown platform binaries. Reinstall:

```bash
rm -rf node_modules package-lock.json && npm install
```

**Headlines render in a generic serif**
The Google Fonts request in `index.html` is malformed (the API returns 400). Use tuple syntax: `Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700`.

**"Cannot find module 'postgres'" in the browser build**
You imported `src/db` from a component. Use `@supabase/supabase-js` in the browser, or run the query server-side.

**Tailwind class not applying**
Tailwind v4 scans source files; custom tokens belong in the `@theme` block in `src/index.css`. There is no `tailwind.config.js` by design.

**A section stays invisible after scrolling**
`<Reveal>` reveals once when its element intersects the viewport. Jumping to the page bottom in one step can skip an element; normal scrolling does not. Check `is-visible` on the element before suspecting CSS.

---

## License

Private / unlicensed. Add a `LICENSE` file before publishing.