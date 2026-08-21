# Design Notes — Homepage Restructure & Tag-Driven Discovery

> Status: **approved design, partially implemented.** Schema layer done
> (migration 00006 — see the changelog at the bottom); component/data
> layer is planned but not yet built.
>
> Product goal: *"Let travelers discover Hoi An easily, and explore it
> as a local — as interesting as they can."*

---

## 1. The Restructure: 15 Sections → 5 Buckets + 3 Utility

The current homepage (App.tsx) is a long scroll of ~15 independent
sections. The design collapses them into **5 journey buckets** — each
nav item gets its own homepage "mini-hub" — plus 3 utility sections.

### The 5 buckets (approved sub-structure)

| Nav item | Sub-items (dropdown / tags) |
|---|---|
| **Explore** | Heritage sites · Neighborhoods · Nature · Hidden gems · Viewpoints |
| **Eat & Drink** | Signature dishes · Cafés · Restaurants · Bars · Night market |
| **Experiences** | Workshops · Festivals · Guided tours · Events this month |
| **Places to Stay** | Homestays · Boutique hotels · Riverside · Old Town · Resorts |
| **Stories** | Local life · History · Travel Guides · Itineraries |

Naming decision: **"Places to Stay"** (not "Stay Like a Local") —
neutral, impressive, and covers every stay type (resorts, budget
hotels, homestays) without forcing a "local" angle. Tagline example:
*"From family homestays to riverfront resorts."*

### What each bucket absorbs (current components)

| Bucket | Absorbs |
|---|---|
| Explore | CategoryShortcuts (part), HeritageSection, LocalSecretsSection, HowToExplore, DiscoverSection content |
| Eat & Drink | FoodSection (+ new café/restaurant/bar/story content) |
| Experiences | ExperiencesDirectory, ThisMonthSection |
| Places to Stay | NEW — "stays" is only a category count today; **100% new content** |
| Stories | FeaturedSection (×2 variants — pick one), ItinerarySection, heritage narrative |

### Homepage section order (target)

```
 1. HeroSection            — 5 bucket quick-jump pills (not 7) + search + CTAs
 2. ExploreSection         — teaser: 4 highlight cards + "Explore All Explore"
 3. EatDrinkSection        — teaser: signature dishes, café & restaurant picks + "Explore All"
 4. ExperiencesSection     — teaser: This Month highlight + 3 experience cards + "Explore All"
 5. StaysSection           — teaser: 4 stay-type cards + "Explore All"
 6. StoriesSection         — featured story + 2–3 story cards + "Voices of Hoi An" links + "All Stories"
 7. PhotoGallerySection    — visual breather (moved up)
 8. KnowBeforeYouGoSection — NEW: weather, getting around, money, etiquette + FAQ accordion
 9. NewsletterSection      — "Free Guide" email capture
10. Footer                 — full sitemap (all bucket sub-items)
```

**Bucket section anatomy** (same template ×5): tagline → 3–5 curated
highlight cards → one "Explore All" link. The homepage is a *menu of
journeys*; full content lives on bucket landing pages (Capitol Reef
Country pattern: `capitolreefcountry.com`).

### Design rationale (from review)

- **Why buckets**: nav, hero pills, footer, and sections all derive
  from one `BUCKETS` definition → no parallel systems, easy renames.
- **Why teasers**: 5 mini-hubs × 5 sub-blocks would be *more* scroll
  fatigue than today. Highlights + "Explore All" keeps the homepage a
  menu. This is the answer to "how do we add new sub-structure later"
  — append to the bucket's landing page, homepage stays stable.
- **Know Before You Go placement**: after PhotoGallery, before
  Newsletter — desire peaks at the gallery, practical info lands when
  visitors shift from "wow" to "how do I do this", Newsletter captures
  peak planning intent. (Capitol Reef buries logistics mid-page; we
  deliberately improve on that.)

---

## 2. Tag-Driven Discovery (the filter model)

Everything — nav dropdowns, hero pills, filter chips, footer sitemap —
is a derivation of one tag definition. Tags power **filtering**; the
buckets are the *browse* layer on top.

### The 4 tag types (APPROVED — implemented in migration 00006)

| Type | Meaning | Examples |
|---|---|---|
| `theme` | Vibe & cultural angle | hidden-gem, viewpoints, unesco, japanese-influence |
| `era` | Time period (derive from ERA_VALUES) | colonial, 1800s, pre-war, present |
| `feature` | Offering & attributes | cafes, workshops, guided-tour, family-friendly, free-wifi |
| `neighborhood` | Where in Hoi An | old-town, an-hoi, cam-thanh, an-bang, tra-que, cam-kim |

### Why `neighborhood` was the only addition

The original 3 types couldn't express *"where"* — `locations` models
the town itself; neighborhood tags model intra-town geography. That's
the single filter axis travelers actually use ("things near my hotel",
"restaurants in An Hoi"), and it's orthogonal to theme/era/feature.
Rejected alternatives: `place-type` (redundant with `categories`),
`audience` (fits under feature), `diet` (no content yet — add later
when justified; adding a type is a ~4-touchpoint change).

### Filter semantics

- **Category** = primary axis (single-value `category_id`, e.g. "Food
  & Drink").
- **Tags** = cross-cutting facets (multi-value `place_tags`).
- Filter UI: category dropdown + multi-select tag chips.
- Within a type: OR. Across types: AND. (e.g. "cafés **or** bars" +
  "hidden gem" = places that are (café|bar) AND hidden-gem.)
- Runs client-side over mock data now; server-side later via the
  Supabase adapter (already planned).
- Multi-bucket items (e.g. Night market = Eat & Drink + Experiences):
  canonical placement governed by category; tags enable surfacing
  elsewhere. Homepage teasers dedupe.

### The 25 sub-items → tag map (reference for data layer)

| Bucket | Tag (id) | Type |
|---|---|---|
| Explore | heritage-sites, neighborhoods, nature, hidden-gems, viewpoints | theme |
| Eat & Drink | signature-dishes, cafes, restaurants, bars, night-market | feature |
| Experiences | workshops, festivals, guided-tours | feature |
| Places to Stay | homestays, boutique-hotels, riverside, resorts | feature |
| (Stay, location) | old-town, an-hoi, cam-thanh, an-bang, tra-que, cam-kim | neighborhood |
| Stories | content types, not place tags — see §3 | — |

"Events this month" is **not** a tag — it's date-driven editorial
(ThisMonthData).

---

## 3. Stories: the differentiator (content layer)

Capitol Reef buries stories under "Tools → Blog". Hoi An's Stories
bucket is the site's differentiator for the "explore as local" goal.

- **Places** use category + tags (above).
- **Stories** use the existing content types: `place_contents.type`
  (`history`, `story`, `tip`, `highlight`) + `local_voices` +
  `contributors` — all already in the schema (00001). Era/theme tags
  apply to story cards via the same tag table.
- Stories bucket = featured story card (from FeaturedSection) + story
  cards + "Voices of Hoi An" links (blog / magazine / people's voices)
  + "All Stories".
- Do NOT force stories into place tags — two content kinds, one tag
  table, separate facets.

---

## 4. Implementation blueprint (when build starts)

| Step | Files |
|---|---|
| 1. Bucket layer | `src/domain/buckets.ts` — 5 BUCKETS + sub-item tag references (single source) |
| 2. Tag domain | `src/domain/tags.ts` — canonical TAGS (id, name, slug, type, group, icon) |
| 3. Data | `src/data/sections/explore.ts`, `eatDrink.ts`, `stays.ts`, `stories.ts`, `knowBeforeYouGo.ts`; add `tags` field to item types in `domain/types.ts` |
| 4. Components | `ExploreSection`, `EatDrinkSection`, `StaysSection`, `StoriesSection`, `KnowBeforeYouGoSection`, reusable `TagFilterBar` |
| 5. Refactors | HeroSection (5 pills from BUCKETS), Navigation (dropdowns from BUCKETS), Footer (sitemap from BUCKETS), ExperiencesSection ← ExperiencesDirectory + ThisMonth |
| 6. Removals | CategoryShortcuts, DiscoverSection, standalone sections after folding; FeaturedSection → single variant in Stories |

Open questions tracked separately: per-bucket landing pages (routing)
vs single-page anchors; hero pill count ("All" + 5 = 6 pills).

---

## 5. Categories ↔ Buckets: the 7 stay, the 5 present

Design decision (audited 2026-08-08): **the taxonomy keeps all 7
categories; the 5 buckets are a browse layer on top.** Schema, filter
dropdowns, and editorial counts hang off the 7 — a bucket groups
categories, it never replaces one.

| Category (taxonomy.ts) | Count | Bucket home | Verdict |
|---|---|---|---|
| heritage — Heritage Sites | 12 | Explore: "Heritage sites"; Stories: "History" | Keep — core |
| food — Food & Drink | 24 | Eat & Drink | Keep — core |
| nature — Nature & Outdoors | 8 | Explore: "Nature" | Keep |
| arts — Arts & Crafts | 6 | Experiences: "Workshops" (crafts fold in) | Keep — no dedicated sub-item |
| activities — Activities & Experiences | 15 | Experiences: "Guided tours", "Festivals" | Keep — core |
| local-life — Local Life & Markets | 10 | Stories: "Local life"; Eat & Drink: "Night market" | Keep — split across 2 buckets |
| stays — Stays & Accommodation | 18 | Places to Stay | Keep — core |

Five categories map 1:1 onto a bucket. `arts` and `local-life` are
re-homed rather than dropped: their *data* stays on the category axis
(and in filters), their *surfaces* move into the buckets via tags and
content.

**Seam found during the audit:** `Navigation.tsx`, `hero.ts`,
`footer.ts`, and `experiences.ts` **hardcode** the 7 category strings
instead of importing `CATEGORIES` — taxonomy.ts's docblock claims all
sections derive from it, but only `categoryShortcuts.ts` and
`types.ts` actually import the constant today. Routing every surface
through `BUCKETS`/`TAGS` (blueprint steps 1–5) closes this seam.

## 6. The layer stack (how the site handles things)

One definition feeds every surface; nothing is duplicated by hand:

```
components (Navigation, Hero, Footer, section components)
   ↑ import typed consts from
data/sections/*.ts          — per-section data (the mock adapter)
   ↑ typed against
domain/                     — single sources of truth:
   vocabulary.ts              enums + SQL CHECK locations (TAG_TYPES, …)
   taxonomy.ts                CATEGORIES — the 7 data categories
   tags.ts                TAG_GROUPS + TAGS — semantics (group) + every facet id
   buckets.ts             BUCKETS — the 5 journeys, group categories + tag sub-items
   ↑ mirrored by
db/                         — Drizzle schema + Zod enums (derived from vocabulary)
   ↑ asserted by
tests/db/vocabulary.test.ts — SQL CHECK ↔ constant agreement
```

Worked example — "Eat & Drink ▾ Cafés":

1. The nav sub-item is *rendered* from `BUCKETS["eat-drink"].subItems`
   → tag id `cafes` (not hardcoded).
2. Clicking it goes to `/eat?tag=cafes` — the URL carries the tag slug.
3. The listing page filters items whose `tags` include `cafes`
   (client-side over `data/sections` today; Supabase adapter later).
4. The same `cafes` id feeds hero pills, footer sitemap, filter chips.
5. The DB agrees: `tags_type_check` in migration 00006 accepts
   `feature` — proven by the vocabulary snapshot test.

Bottom-up, the chain answers "what is allowed here?" Top-down, it
answers "where does this string come from?" — always one source.

---

## Changelog

### 2026-08-21 — Homepage on bucket teasers (IMPLEMENTED, homepage-first)

- Navigation, hero pills, and footer sitemap now derive from `BUCKETS`
  (`src/domain/buckets.ts`); hero pills are the 5 bucket shorts, nav
  shows hover dropdowns of each bucket's tag sub-items, footer renders
  the 5 bucket sitemap columns from `BUCKETS` + `TAGS`.
- Added the reusable `BucketTeaserSection` component + 5 per-bucket
  teaser data consts (`explore`, `eatDrink`, `stays`, `stories` in
  `src/data/sections/`; `experiencesTeaserData` appended to
  `experiences.ts`). App.tsx now renders Hero → 5 bucket teasers →
  PhotoGallery → Newsletter → Footer.
- Removed the sections absorbed by buckets: CategoryShortcuts,
  DiscoverSection, HeritageSection, ThisMonthSection,
  ExperiencesDirectory, HowToExplore, ItinerarySection,
  LocalSecretsSection, FeaturedSection, FoodSection (and their data
  files + orphaned types).
- Out of scope for this slice (next plan): bucket landing pages
  (routing), KnowBeforeYouGoSection, tag fields on item data, and the
  TagFilterBar.

### 2026-08-20 — Buckets + tag grouping (domain layer)

- `src/domain/buckets.ts` (new): the 5 `BUCKETS` — Explore, Eat & Drink,
  Experiences, Places to Stay, Stories. Each groups `categoryIds` (data
  axis, from taxonomy.ts) and `subItemTagIds` (nav/footer sub-items,
  from tags.ts). Helpers: `BUCKET_BY_ID`, `findBucketById`,
  `findBucketsForCategory`. The definition the hero pills, nav
  dropdowns, footer sitemap, and section taglines will all derive from.
- `src/domain/tags.ts`: added `TAG_GROUPS` (13 semantic facet groups
  from docs/tag-bucket-ideas.txt — landmark, discovery, scenery,
  atmosphere, practical, food, occasion, activity, stay,
  heritage-influence, neighborhood, era, story) and a `group` field on
  every `Tag`. Two-axis model: Bucket = nav home, Group = meaning.
  `ERA_TAGS` get `group: "era"`. Added `findTagsByGroup`. No DB change
  — the groups are a code-level construct over the 4 `TagType`s.
- Deferred (noted, not built): new tags from the ideas doc (quiet,
  sunset, price-tier, …) and sortable place columns (price, duration).
- Result: backend typecheck clean; 90/90 tests pass.

### 2026-08-08 — Schema layer: tag types expanded (IMPLEMENTED)

- `src/domain/vocabulary.ts`: added `TAG_TYPES` (`theme`, `era`,
  `feature`, `neighborhood`) + `TagType` type.
- `src/db/validations.ts`: added `tagTypeSchema` (derived from
  TAG_TYPES).
- `src/db/schema.ts`: `tags_type_check` now includes `neighborhood`.
- `supabase/migrations/00006_tag_type_update.sql` (new): ALTERs
  `tags_type_check`; seeds 6 neighborhood tags (old-town, an-hoi,
  cam-thanh, an-bang, tra-que, cam-kim).
- `tests/db/vocabulary.test.ts`: restructured so each constant reads
  its own migration file via `SQL_CHECK_LOCATIONS` (fixed pre-existing
  failure where COLOR_THEMES pointed at 00001 but its CHECK lives in
  00005); added TAG_TYPES ↔ `tags_type_check` agreement + Zod tests.
- `tests/db/validations.test.ts`: added tagTypeSchema coverage.
- Result: 90/90 tests pass; backend typecheck clean.

**Known seam note**: `ERA_VALUES` has no SQL CHECK (documented
intentional gap). If an `era` CHECK is ever added, wire it into
`SQL_CHECK_LOCATIONS` the same way.

### 2026-08-11 — Docs: category audit + layer-stack explanation

- DESIGN_NOTES: new §5 (categories ↔ buckets — all 7 stay, none
  obsolete; seam found: components hardcode category strings) and §6
  (the layer stack + worked tag-filter example).
- CONTEXT.md: added **Bucket**, **Tag**, **TagType** terms; taxonomy
  and vocabulary entries updated for the 7-stay / 5-browse model.
- CODEBASE_GUIDE.md: `tags` CHECK now 4 values; migrations table
  includes 00006. README.md: migration tree includes 00006.