# Homepage Hybrid Design — v3 Bucket Structure + Develop Sections

> Status: approved by design review, 2026-08-23.
> Branch target: `v3-major-structure-change`.

## Objective

Rebuild the v3 homepage so that it keeps the bucket-driven navigation, hero, and footer, but reintroduces the richer editorial sections from the `develop` branch. The result is a hybrid landing page: bucket architecture on top, develop storytelling and utility sections below.

## Final homepage section order

```
 1. Navigation                — fixed header, 5 bucket hover dropdowns
 2. HeroSection               — bucket pills (5) + search + CTAs
 3. HeritageSection           — "The Essence of Vietnam"
 4. ThisMonthSection          — "What is Happening Now"
 5. DiscoverSection           — "Discover Your Path", 4 bucket cards
 6. HowToExplore              — "How to Explore Hoi An"
 7. ItinerarySection          — "How to Spend 24 Hours"
 8. ExperiencesDirectory      — "What Can You Actually Do", tag-filtered
 9. LocalSecretsSection       — "What the Guidebooks Miss"
10. FeaturedSection bridge    — "Whispers of the Ancient Bridge"
11. FeaturedSection green     — "Where Green Meets Gold"
12. FoodSection               — "Savor the Story"
13. PhotoGallerySection       — visual breather
14. NewsletterSection         — email capture
15. Footer                    — bucket sitemap + popular tags
```

## Components: restore, keep, drop

### Restore from `develop`

Restore these components (they were deleted in v3) and adapt where noted:

| Component | Source path in develop | Changes for v3 |
|---|---|---|
| `HeritageSection` | `src/components/HeritageSection.tsx` | None. |
| `ThisMonthSection` | `src/components/ThisMonthSection.tsx` | None. |
| `DiscoverSection` | `src/components/DiscoverSection.tsx` | Consume new `discoverBucketData` (4 cards, equal grid). |
| `HowToExplore` | `src/components/HowToExplore.tsx` | None. |
| `ItinerarySection` | `src/components/ItinerarySection.tsx` | None. |
| `ExperiencesDirectory` | `src/components/ExperiencesDirectory.tsx` | Filter by `tagIds`, not `category`; new title/subtitle; new tab labels. |
| `LocalSecretsSection` | `src/components/LocalSecretsSection.tsx` | None. |
| `FeaturedSection` | `src/components/FeaturedSection.tsx` | Render both `variant="bridge"` and `variant="green"`. |
| `FoodSection` | `src/components/FoodSection.tsx` | None. Restored on review — "Savor the Story" adds editorial richness distinct from the Eat & Drink bucket card. |

### Keep from v3

| Component | Notes |
|---|---|
| `Navigation` | Bucket-driven dropdowns already derive from `BUCKETS`. |
| `HeroSection` | Keep 5 bucket search pills. |
| `PhotoGallerySection` | No change. |
| `NewsletterSection` | No change. |
| `Footer` | Keep bucket-driven sitemap. |

### Drop

| Component / data | Reason |
|---|---|
| `BucketTeaserSection` | Replaced by `DiscoverSection` on the homepage. |
| `CategoryShortcuts` | Duplicate with `Discover Your Path` buckets. |

The 5 `*TeaserData` files (`explore.ts`, `eatDrink.ts`, `experiences.ts`, `stays.ts`, `stories.ts`) are no longer rendered on the homepage. Keep them in `src/data/sections/` for the upcoming bucket landing pages; do not delete.

## Data model changes

### 1. `DiscoverBucketData` for `DiscoverSection`

Create `src/data/sections/discoverBucket.ts` exporting `discoverBucketData: DiscoverBucketData`.

```ts
export interface DiscoverBucketData {
  readonly title: string;
  readonly cards: readonly DiscoverBucketCardData[];
}

export interface DiscoverBucketCardData {
  readonly bucketId: BucketId; // explore | eat-drink | experiences | stays
  readonly title: string;
  readonly description: string;
  readonly imageUrl: string;
  readonly count: number;
  readonly cta: string;
  readonly tagColor: string; // from tokensFor(primaryCategory.color).tag
}
```

Only the four "place/experience" buckets are included. `stories` is excluded because it is a storytelling destination, not a discovery path.

Card content derives from `BUCKETS` and `CATEGORIES`:
- Title = `bucket.short`
- Description = `bucket.tagline`
- Count = primary category `count` (`bucket.categoryIds[0]`)
- `tagColor` = `tokensFor(CATEGORY_BY_ID[bucket.categoryIds[0]].color).tag`
- `imageUrl`, `cta` = editorial curation in `discoverBucketData`

### 2. Tag-based filtering for `ExperiencesDirectory`

Update `ExperienceData` in `src/domain/types.ts`:

```ts
export interface ExperienceData {
  readonly id: number;
  readonly title: string;
  readonly category: string; // kept as display badge
  readonly tagIds: readonly TagId[]; // NEW — drives filtering
  readonly rating: number;
  readonly reviews: number;
  readonly duration: string;
  readonly price: string;
  readonly imageUrl: string;
  readonly tag: string; // kept as human-readable card chip
  readonly howTo: string;
}
```

Filter tabs (labels from `tag.shortName ?? tag.name` to keep chips compact while preserving the single-source-of-truth principle; only `"All"` is hardcoded):

| Tab label | Tag id |
|---|---|
| All | — |
| Workshops | `workshops` |
| Food | `food-experiences` |
| Nature | `nature` |
| Heritage | `heritage-sites` |
| Local Life | `local-life` |

`shortName` is an optional field on `Tag` (`src/domain/tags.ts`); it is set only on tags whose `name` is too long for a compact chip (Food, Nature, Heritage). Nav dropdowns and the footer sitemap continue to use the full `name`.

Filter semantics: a card is shown if its `tagIds` include the selected tab's tag id. Multi-tag cards may appear under multiple tabs.

### 3. New tag: `food-experiences`

Add to `src/domain/tags.ts`:

```ts
tag("food-experiences", "Food Experiences", "feature", "food", "restaurant")
```

### 4. Assign `tagIds` to experience items

Populate `tagIds` for each item in `src/data/sections/experiences.ts`. Example mapping:

| Item | tagIds |
|---|---|
| Ancient Town Walking Tour | `["heritage-sites", "guided-tours"]` |
| Sunset River Cruise | `["nature"]` |
| Cooking Class with Local Chef | `["food-experiences", "workshops"]` |
| Basket Boat Adventure | `["nature", "guided-tours"]` |
| Lantern Making Workshop | `["workshops"]` |
| Coconut Forest Cycling | `["nature"]` |
| Street Food Night Tour | `["food-experiences", "night-market", "local-life"]` |
| Traditional Silk Weaving | `["workshops"]` |
| Morning Market Exploration | `["local-life"]` |
| Heritage Homestay Experience | `["homestays"]` |
| Wood Carving Workshop | `["workshops"]` |
| Tailor-Made Clothing | `["local-life"]` |

The existing `category` and `tag` strings stay as display metadata; filtering is driven by `tagIds`.

## Visual differentiation between Discover and ExperiencesDirectory

To avoid the two sections feeling like duplicate card grids:

- **Discover Your Path** — immersive, editorial, low information density.
  - Large image cards with gradient overlays.
  - Minimal text: title, short description, "X places", CTA.
  - Purpose: choose a journey/bucket.

- **What Can You Actually Do** — dense, actionable directory.
  - Compact cards with image, title, duration badge, price, rating/reviews, tag chip, "Learn More" button.
  - Filter tabs at the top.
  - Purpose: pick a specific activity.

## Layout details

### DiscoverSection grid

- Grid: `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`.
- All 4 cards are equal size; remove the develop "first card spans full width" logic.
- Aspect ratio per card: `aspect-[4/5]` on desktop, `aspect-[21/9]` optional on mobile.

### ExperiencesDirectory grid

- Keep develop layout: `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`.
- Keep filter tabs and "View All" CTA.

## Navigation, hero, footer

- **Navigation:** 5 buckets with hover dropdowns (unchanged).
- **Hero pills:** 5 buckets (unchanged). The `Stories` pill can anchor-link to the storytelling sections.
- **Footer:** bucket-driven sitemap (unchanged).

The asymmetry is intentional: nav/hero/footer expose all 5 buckets, while `Discover Your Path` only surfaces the four place/experience buckets because Stories is a storytelling destination.

## Open questions resolved

- Section ordering: intro sections first, then bucket discovery, then deep-dive sections, then gallery/newsletter/footer.
- Bucket teasers: removed from homepage; replaced by single `DiscoverSection`.
- Duplicates: `CategoryShortcuts` dropped. `FoodSection` initially dropped but restored on review.
- Stories treatment: not a Discover card; represented by `LocalSecretsSection`, `FeaturedSection` variants, and `ItinerarySection`.
- Tag filter tabs: cross-bucket activity tags (Option B).
- Discover layout: 4 equal cards.

## Verification

After implementation:

- `npx tsc -b` clean.
- `npx vitest run` passes.
- `npx eslint .` clean.
- `npx vite build` succeeds.
- Visual check: open http://localhost:5173 and confirm 14 sections render in order, filters work, no duplicated card-grid feel.

## Changelog

- 2026-08-23 — Design approved after Visual Companion review (options C → A → 4-card Discover → cross-bucket tag filters).
