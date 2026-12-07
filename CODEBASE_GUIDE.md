# Codebase Guide

> A new-developer-friendly walkthrough of how the code is organized, how data flows through the app, and how to make common changes.
>
> Start with [README.md](./README.md) for setup, then come back here for the **why** behind the layout. Domain words are defined in [CONTEXT.md](./CONTEXT.md).

---

## 1. The Mental Model in 30 Seconds

The app is a single long-scroll landing page about Hoi An. It is composed in `src/App.tsx` from **14 presentational components** (13 page sections plus Navigation and Footer; `Reveal` is a wrapper, not a section). Every section reads a typed const from **`src/data/sections/`** — either directly or through the legacy `mockData.ts` re-export shim.

Behind the scenes, a **typed PostgreSQL schema** (Drizzle + Supabase), hand-written SQL migrations, and Zod contracts are fully defined and tested — but no component reads the database yet.

```
Browser → src/components/*.tsx → src/data/sections/*.ts (via mockData.ts shim)
                                   ↑
                              (future live adapter)
                                   ↓
                              src/db/* + Supabase
```

There are **three TypeScript projects** (see `tsconfig.json`):

| Project   | Config                 | Covers |
| --------- | ---------------------- | ------ |
| `app`     | `tsconfig.app.json`    | Components, data, assets, `App.tsx`, `main.tsx`; excludes `src/db` and `src/lib` |
| `node`    | `tsconfig.node.json`   | Vite + scripts |
| `backend` | `tsconfig.backend.json`| `src/db`, `src/domain`, `src/lib`, tests, `drizzle.config`; owns the `@/*` alias |

`src/db` and `src/lib` are excluded from the app build on purpose — they reference `node:process` and `postgres`, which the browser bundle must not pull in.

---

## 2. UI Map — What Each Section Does

Reading `src/App.tsx` top to bottom:

| Order | Component | Purpose | Data source |
| ----- | --------- | ------- | ----------- |
| — | `Navigation` | Fixed header, hover dropdowns of bucket sub-items | `BUCKETS` + `TAGS` |
| 1 | `HeroSection` | Headline, search overlay, category pills, CTAs | `heroData` |
| 2 | `HeritageSection` | "The Essence of Vietnam" editorial stats | `heritageData` |
| 3 | `ThisMonthSection` | "What is Happening Now" events | `thisMonthData` |
| 4 | `DiscoverSection` | 4-card bento "Discover Your Path" | `discoverBucketData` |
| 5 | `HowToExplore` | 4-step guide | `howToExploreData` |
| 6 | `ItinerarySection` | "How to Spend 24 Hours" timeline | `itineraryData` |
| 7 | `ExperiencesDirectory` | Tag-filterable activity grid | `experiencesData` |
| 8 | `LocalSecretsSection` | "What the Guidebooks Miss" | `localSecretsData` |
| 9 | `FeaturedSection variant="bridge"` | Japanese Covered Bridge story | `featuredData` |
| 10 | `FeaturedSection variant="green"` | Cam Thanh basket boats | `featuredData` |
| 11 | `FoodSection` | "Savor the Story" dish cards | `foodData` |
| 12 | `PhotoGallerySection` | Category-filtered gallery | `photoGalleryData` |
| 13 | `NewsletterSection` | Email capture | `newsletterData` |
| — | `Footer` | Sitemap columns, socials, popular tags | `footerData` |

`FeaturedSection` is rendered twice with different `variant` values; it looks up the matching entry in `featuredData`.

`Reveal` wraps any block and adds `reveal-on-scroll` → `is-visible` when it enters the viewport. It owns one `IntersectionObserver` per instance. Most content sections use it; Hero and Navigation rely on static CSS classes instead.

All sections are presentational; only Navigation, Hero, Itinerary, Experiences, PhotoGallery, and Newsletter hold local UI state. None of them fetch.

`exploreTeaserData`, `eatDrinkTeaserData`, `staysTeaserData`, and `storiesTeaserData` are exported for future per-bucket landing pages but are not rendered on the homepage.

---

## 3. Where to Make Common Changes

### "I want to edit the hero copy"
→ `src/data/sections/hero.ts` → `heroData`.

### "I want to add a category"
1. `src/domain/taxonomy.ts` → add an entry to `CATEGORIES` with a `color` from `COLOR_THEMES`.
2. Discover cards, the experiences filter, nav, hero pills, and footer derive from it automatically.
3. If it needs a DB row, add a seed row in `supabase/migrations/00002_seed_data.sql` or a new migration.

### "I want to add a tag or change a bucket sub-item"
→ `src/domain/tags.ts` (`TagId` + `TAGS`) and `src/domain/buckets.ts` (`subItemTagIds`). Buckets reference tag ids; never duplicate the list.

### "I want to change the color palette"
→ `src/index.css` (`@theme` block). Per-category accent classes live in `src/domain/tokens.ts` (`TOKENS_BY_THEME`) — update both when a color changes.

### "I want to change the fonts"
→ `index.html` (Google Fonts links) and the `--font-*` tokens in `src/index.css`. Google Fonts v2 needs tuple syntax for multi-axis families; a bad query returns 400 and silently falls back.

### "I want to add a new section"
1. Define its data interface in `src/domain/types.ts`.
2. Create `src/data/sections/mySection.ts` exporting the typed const.
3. Re-export it from `src/data/sections/index.ts` (and `src/data/mockData.ts` only if a component must keep the legacy path).
4. Create `src/components/MyNewSection.tsx` (default export) and render it in `src/App.tsx`.
5. Add a cross-section invariant test under `tests/data/` if the data references taxonomy/bucket ids.

### "I want to read from the database instead of the section data"
1. Import the table from `src/db/schema.ts` and `db` from `src/db/index.ts`.
2. Run it on the server or through a future API route — a component import breaks the app build.
3. Validate any `place_contents.content_json` with `validateContentJson(type, data)`.
4. Add a test under `tests/db/`.

---

## 4. The Data Layer in Detail

### `src/domain/` — the single sources of truth

- **`taxonomy.ts`** — `CATEGORIES` (7): `heritage | food | nature | arts | activities | local-life | stays`. Each has `short`, `full`, `icon`, `color`, editorial `count`. `CATEGORY_BY_ID` for id lookups.
- **`buckets.ts`** — `BUCKETS` (5): `explore | eat-drink | experiences | stays | stories`. Each groups `categoryIds` and lists `subItemTagIds`. A category may appear in more than one bucket; that is intentional.
- **`tags.ts`** — `TAGS` with a semantic `group`, plus era tags derived from `ERA_VALUES`.
- **`vocabulary.ts`** — every DB enum as an `as const` array: `COLOR_THEMES`, `ERA_VALUES`, `TAG_TYPES`, `PLACE_CONTENT_TYPES`, `MEDIA_TYPES`, `MEDIA_ASSIGNMENT_ROLES`, `SUBMISSION_TYPES`, `SUBMISSION_STATUSES`, and `SQL_CHECK_LOCATIONS` mapping a constant to the migration that CHECKs it.
- **`types.ts`** — page-level prop contracts (`HeroData`, `DiscoverData`, `ExperiencesData`, …). These are deliberately different from the Drizzle row shapes in `src/db/types.ts`.
- **`tokens.ts`** — `TOKENS_BY_THEME` class strings (`swatch`, `tag`, `surface`, `ink`) per `ColorTheme`.

### `src/db/schema.ts`

Eleven tables, four groups.

**Lookup (text PKs)**
- `locations` — destinations (seed: `hoian`)
- `categories` — 7 top-level categories with a `color_theme` CHECK
- `tags` — `theme | era | feature | neighborhood` (type CHECK in 00006)

**Content (uuid PKs)**
- `places` — core entity: location, category, lat/lng, SEO meta, `published`, `sort_order`
- `contributors` — locals/travelers attributed for quotes, media, corrections
- `place_contents` — typed long-form blocks (`history | comparison | story | tip | highlight`) in `jsonb`
- `place_media` — `photo-past | photo-present | video | audio | document`, with `url` / `thumbnail_url` / `medium_url` / `large_url`

**Junctions**
- `place_tags` — many-to-many places ↔ tags
- `place_media_assignments` — many-to-many places ↔ media with `role` (`hero | gallery`) and `sort_order`

**Community**
- `local_voices` — quotes tied to a place and optional contributor; `verified` + `published`
- `submissions` — user submissions with `pending → approved | rejected`; `new_place` requires `place_id IS NULL`

### `src/db/validations.ts`

Zod enums are derived from `src/domain/vocabulary.ts`; each `place_contents.type` has a content schema wired into `contentJsonSchemaByType`. `validateContentJson(type, data)` is the runtime gate. If you add an enum value:

1. Update the constant in `src/domain/vocabulary.ts`.
2. Add the matching `z.enum` value and any content schema in `validations.ts`.
3. Add the SQL CHECK value in a new migration.
4. `tests/db/vocabulary.test.ts` fails until all three agree.

### `src/db/index.ts`

Drizzle + `postgres-js` client bound to `DATABASE_URL`. It throws at import time when the variable is missing. Only `tests/db/` consumes it today.

### `src/lib/supabase.ts`

Browser-safe Supabase client using `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`. The prefix is historical — this is Vite, not Next.js. Rename only together with `.env.example` and the hosting configuration.

### `src/lib/utils.ts`

Enum re-exports, `slugify(text)`, `eraDisplayName(era)`.

---

## 5. Migrations Cheat-Sheet

| File | Purpose |
| ---- | ------- |
| `00001_initial_schema.sql` | All 11 tables, CHECK constraints, indexes, FKs |
| `00002_seed_data.sql` | Seed locations, categories, sample places/tags |
| `00003_triggers_and_guards.sql` | `updated_at` maintenance + guards |
| `00004_rls_policies.sql` | Row-Level Security |
| `00005_category_taxonomy_update.sql` | Refined category taxonomy / `color_theme` CHECK |
| `00006_tag_type_update.sql` | `neighborhood` tag type + 6 seed tags |

**Order matters.** Apply numerically or run `supabase db reset`.

**To add a migration:**

1. Create `supabase/migrations/00007_your_change.sql`.
2. Apply it (`supabase db reset` locally or `psql $DATABASE_URL -f …` remotely).
3. Update `src/db/schema.ts` to match. Optionally compare with `npx drizzle-kit generate` (the generated SQL is a diff, not the source of truth).
4. Add or update a test in `tests/db/`.

---

## 6. Common Local Development Tasks

### First-time setup
```bash
nvm use 20
npm install
cp .env.example .env     # only needed for DB work
supabase start
supabase db reset
npm run dev
```

### Run tests / lint / build
```bash
npm test
npm run lint
npm run build
npm run preview          # http://localhost:4173
```

### Reset the local database
```bash
supabase db reset
```

---

## 7. Debugging Tips

- **"Module not found: @/db/..."** — the `@/` alias exists only in `tsconfig.backend.json` and `vitest.config.ts`. Frontend code uses relative imports.
- **"Cannot find module 'postgres'" in a Vite build** — you imported `src/db` from a component. Use Supabase in the browser or query server-side.
- **Tailwind class not applying** — Tailwind v4 scans source files; custom tokens belong in the `@theme` block in `src/index.css`. There is no `tailwind.config.js`.
- **Color looks wrong** — `color_theme` must be `heritage | food | nature | activity`; both the SQL CHECK and the vocabulary module enforce it.
- **Headlines use a fallback serif** — check the Google Fonts URL in `index.html` returns 200. Multi-axis families need tuple syntax (`9..144,400;9..144,600;…`).
- **A section is blank after scrolling** — `<Reveal>` reveals once on intersection. Jumping straight to the page bottom can skip an element; check for `is-visible` before suspecting CSS.

---

## 8. Glossary

- **Section** — a top-level chunk of the homepage. One component, one data file, one page-level type.
- **Taxonomy / Category** — the 7-element data axis. A place has exactly one category.
- **Bucket** — the 5-element browse axis (nav journeys). Groups categories and references tag ids.
- **Tag** — a facet attached to places; four `TagType`s and a semantic `group`.
- **Vocabulary** — an `as const` enum shared by TypeScript, Zod, and SQL CHECKs.
- **ColorTheme** — the 4-value visual theme (`heritage | food | nature | activity`); independent of category identity.
- **Adapter** — a producer of page-level data. Today: the per-section files. Future: a Supabase adapter.
- **Place** — a single heritage site, restaurant, beach, workshop, etc. in the DB schema.
- **Era** — `1800s | 1900s | colonial | pre-war | present`; Zod-validated but currently no SQL CHECK (documented gap).
- **Submission** — user-contributed correction, local voice, or new place, with a moderation workflow.