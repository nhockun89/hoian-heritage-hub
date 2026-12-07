# AGENTS.md — Hoi An Heritage Hub

Repo rules for coding agents. Read this before changing code. For the newcomer
walkthrough see `CODEBASE_GUIDE.md`; for domain words see `CONTEXT.md`.

## What this repo is

A single-page React 19 + TypeScript + Vite 8 + Tailwind v4 site about Hoi An.
There is **no router, no server, and no live database connection in the UI**.
The page is composed in `src/App.tsx` from 14 presentational components. Content
comes from typed consts in `src/data/sections/`. A complete PostgreSQL schema
(11 tables), hand-written migrations, Drizzle schema, and Zod contracts exist and
are tested, but nothing in `src/components` imports them.

## Commands (verified)

```bash
npm run dev       # Vite on http://localhost:5173
npm test          # vitest run — 10 files / 111 tests
npm run lint      # eslint .
npm run build     # tsc -b && vite build
```

Run `npm test`, `npm run lint`, and `npm run build` before claiming a change is
done. All three must pass.

## Where things live

- `src/App.tsx` — page order; `src/components/` — presentational sections and `Reveal`.
- `src/data/sections/` — one typed const per section; `mockData.ts` is a re-export shim only.
- `src/domain/` — sources of truth: `taxonomy.ts`, `buckets.ts`, `tags.ts`, `vocabulary.ts`, `types.ts`, `tokens.ts`.
- `src/db/` and `src/lib/` — backend only; excluded from the app build.
- `supabase/migrations/` — SQL is the database source of truth.
- `tests/{data,domain,db}/` — invariant and contract tests.

Section-level detail lives in `README.md` and `CODEBASE_GUIDE.md`; do not duplicate it here.

## Hard invariants

1. **Two axes stay separate.** A place has exactly one of the 7 `CATEGORIES`
   (schema/filter axis). The 5 `BUCKETS` are a browse grouping only. Do not merge
   them, add a second category list, or hardcode bucket sub-items — they are
   `subItemTagIds` readings of `TAGS`.
2. **One vocabulary, three mirrors.** `src/domain/vocabulary.ts` →
   Zod enums in `src/db/validations.ts` → SQL CHECK constraints. Adding a value
   means editing all three, plus a new migration when the DB must accept it.
   `tests/db/vocabulary.test.ts` fails if they drift.
3. **Frontend cannot import the DB layer.** `tsconfig.app.json` excludes
   `src/db` and `src/lib` so `postgres`/`node:*` never enter the browser bundle.
   Use `@supabase/supabase-js` in the browser instead.
4. **`@/*` alias is backend/test only.** `tsconfig.app.json` and Vite declare no
   alias; frontend imports must be relative (`../domain/tags`).
5. **No document-wide scroll observer.** `Reveal` owns one
   `IntersectionObserver` per instance. Do not reintroduce `querySelectorAll` /
   `MutationObserver` reveal hooks.
6. **Tailwind has no JS config.** Tokens live in the `@theme` block of
   `src/index.css`. Colors per category go through `TOKENS_BY_THEME`, never
   duplicated hex switches in components.
7. **Data changes go in `src/data/sections/<section>.ts`**, not inside
   components and not in `mockData.ts` (which is a re-export only). New section:
   add the interface to `src/domain/types.ts`, the const file, the barrel
   export, then render it in `App.tsx`.
8. **`src/App.css` is legacy** and not imported. Do not add styles there.

## External assets

Images are hotlinked from Unsplash and icons/fonts from Google Fonts.

- Before adding a hotlinked image, confirm the URL returns `200` from a browser
  (some old `photo-*` ids are dead and render as broken images).
- The Google Fonts v2 API needs tuple syntax for multi-axis families:
  `family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700`. A malformed
  query returns HTTP 400 and silently falls back to a system font.
- After changing fonts or images, load the page and check
  `[...document.images].filter(i => !i.naturalWidth)` is empty and that
  `document.fonts` contains the expected families.

## Testing rules

- Tests are the only place that uses the `@/` alias and the backend tsconfig.
- Data/domain tests pin cross-section invariants, not implementation details.
- If you change a vocabulary value, expect `tests/db/vocabulary.test.ts` to fail
  until the SQL migration is updated.
- There are no component tests yet. Do not add jsdom/Testing Library
  dependencies without being asked.

## Docs

- `README.md` — setup, scripts, structure, page composition.
- `CODEBASE_GUIDE.md` — deeper walkthrough of the data model and change recipes.
- `CONTEXT.md` — glossary; update it when domain words change meaning.
- `docs/superpowers/` — historical specs/plans. The code is the source of truth
  when they disagree; note deliberate deviations in the relevant doc header.