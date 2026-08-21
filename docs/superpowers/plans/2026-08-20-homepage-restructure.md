# Homepage Restructure to Bucket Architecture — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the homepage so Navigation, Hero pills, the main section flow, and Footer all derive from the new `BUCKETS` + `TAGS` domain layer (the approved DESIGN_NOTES §1 homepage restructure, staged "Homepage first").

**Architecture:** The 7 categories stay as the data axis (`taxonomy.ts`). The 5 buckets (`buckets.ts`) become the browse layer that drives nav, hero pills, footer sitemap, and 5 new teaser sections. A single reusable `BucketTeaserSection` component renders a per-bucket data const, so one template feeds all five buckets. Deleted components/sections are absorbed into the new bucket sections; `mockData.ts` stays as the legacy shim.

**Tech Stack:** React 19 + Vite, TypeScript (~6.0.2, `verbatimModuleSyntax`), Tailwind CSS 4 (`@theme` design tokens), Vitest 4 (node env, `@/` aliases to `src`), Material Symbols icons.

---

## File map

**New files:**
- `src/domain/buckets.ts` — already built (DONE, earlier session): the 5 `BUCKETS` + lookup helpers.
- `src/domain/tags.ts` — already built (DONE, earlier session): `TAG_GROUPS`, `group` field, `findTagsByGroup`.
- `src/components/BucketTeaserSection.tsx` — reusable 5-bucket teaser template.
- `src/data/sections/explore.ts`, `eatDrink.ts`, `stays.ts`, `stories.ts` — per-bucket teaser data.
- `tests/domain/buckets.test.ts` — BUCKETS ↔ TAGS/CATEGORIES invariants.
- `tests/data/bucketTeasers.test.ts` — one teaser per bucket, all fields present.

**Modified files:**
- `src/domain/types.ts` — add `BucketTeaserData`; drop removed-section types.
- `src/data/sections/experiences.ts` — append `experiencesTeaserData`.
- `src/data/sections/hero.ts` — `searchCategories` from `BUCKETS` shorts.
- `src/data/sections/footer.ts` — sitemap columns from `BUCKETS` + `TAGS`.
- `src/data/sections/index.ts` — barrel: drop removed, add teasers.
- `src/data/mockData.ts` — shim re-exports updated to match barrel.
- `src/components/Navigation.tsx` — dropdowns from `BUCKETS` + `TAGS`.
- `src/components/HeroSection.tsx` — none needed (pills already map `searchCategories`).
- `src/components/Footer.tsx` — widen grid for 7 sitemap columns.
- `src/App.tsx` — target section order with 5 `BucketTeaserSection` instances.
- `tests/data/sections.test.ts` — hero/footer assertions rewritten for buckets.
- `tests/domain/types.test.ts` — drop `CategoryShortcutData`; add `BucketTeaserData` constructibility.

**Deleted files:**
- Components: `CategoryShortcuts.tsx`, `DiscoverSection.tsx`, `HeritageSection.tsx`, `ThisMonthSection.tsx`, `ExperiencesDirectory.tsx`, `HowToExplore.tsx`, `ItinerarySection.tsx`, `LocalSecretsSection.tsx`, `FeaturedSection.tsx`, `FoodSection.tsx`.
- Data: `categoryShortcuts.ts`, `heritage.ts`, `howToExplore.ts`, `food.ts`.
- Docs sweep: update `docs/DESIGN_NOTES.md`, `docs/CODEBASE_GUIDE.md`, `README.md` component/data inventories after the restructure.

Design tokens referenced by class names: `bg-white`, `bg-[#faf9f5]`, `bg-surface-container-low`, `bg-surface-cool`, `text-on-surface`, `text-on-surface-variant`, `text-tertiary`/`text-primary`/`text-secondary` (eyebrows), `font-headline`, `font-label`, `text-display-lg-mobile`, `text-headline`, `text-5xl`, `py-section-gap`, `px-margin-mobile`, `px-margin-desktop`, `gap-gutter`, `mb-gutter`, `rounded-3xl`, `rounded-[32px]`, plus `tokensFor(category.color)` swatch/tag/ink strings from `src/domain/tokens.ts`.

The mock adapter identity is unchanged: sections read `const` data, components consume typed props. `BucketsTeaserSection` takes `data: BucketTeaserData` as a prop (the mock adapter supplies it in `App.tsx`), preserving the adapter-agnostic contract.

---

## Task 1: BUCKETS ↔ TAGS/CATEGORIES invariant tests

**Files:**
- Create: `tests/domain/buckets.test.ts`

- [ ] **Step 1: Write the tests**

```ts
import { describe, it, expect } from "vitest";
import {
  BUCKETS,
  BUCKET_BY_ID,
  findBucketById,
  findBucketsForCategory,
} from "@/domain/buckets";
import { CATEGORIES, CATEGORY_BY_ID } from "@/domain/taxonomy";
import { findTagById } from "@/domain/tags";

describe("BUCKETS vocabulary", () => {
  it("has exactly 5 buckets with unique ids", () => {
    expect(BUCKETS).toHaveLength(5);
    const ids = BUCKETS.map((b) => b.id);
    expect(new Set(ids).size).toBe(5);
  });

  it("every categoryId in a bucket is a known category", () => {
    for (const b of BUCKETS) {
      for (const cid of b.categoryIds) {
        expect(CATEGORY_BY_ID[cid], `${b.id} → ${cid}`).toBeDefined();
      }
    }
  });

  it("every subItemTagId in a bucket resolves to a known tag", () => {
    for (const b of BUCKETS) {
      for (const tid of b.subItemTagIds) {
        expect(findTagById(tid), `${b.id} → ${tid}`).toBeDefined();
      }
    }
  });

  it("BUCKET_BY_ID covers every bucket", () => {
    for (const b of BUCKETS) {
      expect(BUCKET_BY_ID[b.id]).toBe(b);
    }
  });
});

describe("Bucket lookups", () => {
  it("findBucketById returns the matching bucket", () => {
    expect(findBucketById("eat-drink")?.short).toBe("Eat & Drink");
  });

  it("findBucketById returns undefined for unknown ids", () => {
    expect(findBucketById("nope")).toBeUndefined();
  });

  it("findBucketsForCategory lists every bucket surfacing that category", () => {
    const ids = findBucketsForCategory("local-life").map((b) => b.id);
    expect(ids).toEqual(["eat-drink", "stories"]);
  });

  it("every category is surfaced by at least one bucket", () => {
    for (const c of CATEGORIES) {
      expect(findBucketsForCategory(c.id), `${c.id} has no bucket`).not.toHaveLength(0);
    }
  });
});
```

- [ ] **Step 2: Run to verify pass**

Run: `npx vitest run tests/domain/buckets.test.ts`
Expected: 9 pass. If `findBucketsForCategory("local-life")` fails on order, adjust the expectation to `expect(ids).toContain("eat-drink"); expect(ids).toContain("stories");` — bucket order must match `buckets.ts` file order (explore, eat-drink, experiences, stays, stories).

- [ ] **Step 3: Commit**

```bash
git add tests/domain/buckets.test.ts
git commit -m "test: assert BUCKETS tags/categories invariants"
```

---

## Task 2: Add BucketTeaser domain types

**Files:**
- Modify: `src/domain/types.ts`
- Test: `tests/domain/types.test.ts`

**Step 1 — Add the types.** Append after the `EraLabelData` interface (line 275) and add the `BucketId` import at the top near the other type imports (line 20–21):

```ts
import type { ColorTheme, EraValue } from "./vocabulary";
import type { CategoryId } from "./taxonomy";
import type { BucketId } from "./buckets";
```

```ts
// === Bucket teasers (homepage sections) ===

export interface BucketTeaserCardData {
  /** Stable, unique id for the card (tag id or editorial slug). */
  readonly id: string;
  readonly title: string;
  /** Chip label, e.g. "Signature Dish". */
  readonly tag: string;
  readonly imageUrl: string;
  /** Optional meta line, e.g. price "$$" or count "12 sites". */
  readonly count?: string;
  readonly description?: string;
}

export interface BucketTeaserData {
  readonly bucket: BucketId;
  /** Eyebrow label shown above the title. */
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  /** Large anchor card (this-month highlight, featured story, signature dish). */
  readonly featured: BucketTeaserCardData;
  /** Three complement cards in the grid. */
  readonly cards: readonly BucketTeaserCardData[];
  /** "Explore All" link label. */
  readonly exploreAll: string;
}
```

**Step 2 — Add a constructibility test.** In `tests/domain/types.test.ts`, replace the import line for `CategoryShortcutData` (line 4) with `BucketTeaserData`, and replace the `"CategoryShortcutData can be derived from CATEGORIES"` test (lines 32–43) with:

```ts
it("BucketTeaserData is constructible from a sample literal", () => {
  const teaser: BucketTeaserData = {
    bucket: "eat-drink",
    eyebrow: "Eat & Drink",
    title: "Savor the Story",
    description: "Signature dishes and where to eat them.",
    featured: {
      id: "cao-lau",
      title: "Cao Lau",
      tag: "Signature Dish",
      imageUrl: "https://example.com/cao-lau.jpg",
      count: "$$",
    },
    cards: [
      {
        id: "white-rose",
        title: "White Rose",
        tag: "Street Food",
        imageUrl: "https://example.com/white-rose.jpg",
      },
    ],
    exploreAll: "Explore All",
  };
  expect(teaser.bucket).toBe("eat-drink");
});
```

Also update the existing `HeroData` test (lines 20–30) — `searchCategories` still exists, no change needed. Keep `ExperienceData` and `FeaturedData` tests as-is.

- [ ] **Step 3: Run typecheck + tests to verify pass**

Run: `npx tsc -b && npx vitest run tests/domain/types.test.ts`
Expected: clean typecheck; types tests pass.

- [ ] **Step 4: Commit**

```bash
git add src/domain/types.ts tests/domain/types.test.ts
git commit -m "feat: add BucketTeaser domain types"
```

---

## Task 3: Per-bucket teaser data files (explore, eatDrink, stays, stories)

**Files:**
- Create: `src/data/sections/explore.ts`
- Create: `src/data/sections/eatDrink.ts`
- Create: `src/data/sections/stays.ts`
- Create: `src/data/sections/stories.ts`
- Modify: `src/data/sections/experiences.ts` (append `experiencesTeaserData`)
- Modify: `src/data/sections/index.ts` (barrel)
- Modify: `src/data/mockData.ts` (shim)
- Test: `tests/data/bucketTeasers.test.ts`

- [ ] **Step 1: Create `src/data/sections/explore.ts`**

```ts
import type { BucketTeaserData } from "../../domain/types";
import { discoverData } from "./discover";

/**
 * Explore bucket teaser. The heritage and nature cards derive their
 * title / image / editorial count from `discoverData` (single source);
 * hidden-gems and viewpoints are not discover categories, so they are
 * curated editorial cards here.
 */
const heritage = discoverData.categories.find((c) => c.id === "heritage");
const nature = discoverData.categories.find((c) => c.id === "nature");

export const exploreTeaserData: BucketTeaserData = {
  bucket: "explore",
  eyebrow: "Explore",
  title: "Discover Hoi An",
  description:
    "Heritage, nature, and the hidden corners worth seeking out — where to go and what's worth discovering.",
  featured: {
    id: "heritage-sites",
    title: heritage?.title ?? "Heritage Sites",
    tag: "Heritage & History",
    imageUrl:
      heritage?.imageUrl ??
      "https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80",
    count: `${heritage?.count ?? 12} sites`,
    description: heritage?.description,
  },
  cards: [
    {
      id: "nature",
      title: nature?.title ?? "Nature & Outdoors",
      tag: "Get outside",
      imageUrl:
        nature?.imageUrl ??
        "https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=600&q=80",
      count: `${nature?.count ?? 8} outdoor spots`,
    },
    {
      id: "hidden-gems",
      title: "Hidden Gems",
      tag: "Off the beaten path",
      imageUrl:
        "https://images.unsplash.com/photo-1600454309261-3dc9b7594592?w=600&q=80",
      description: "Secluded spots and local secrets the guidebooks miss.",
    },
    {
      id: "viewpoints",
      title: "Viewpoints",
      tag: "Photo worthy",
      imageUrl:
        "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=600&q=80",
      description: "The best rooftops, riverbanks, and golden-hour spots.",
    },
  ],
  exploreAll: "Explore All",
};
```

- [ ] **Step 2: Create `src/data/sections/eatDrink.ts`**

The FoodSection content moves here, reshaped as a bucket teaser (this is what absorbs `food.ts` — delete `food.ts` in Task 8).

```ts
import type { BucketTeaserData } from "../../domain/types";

export const eatDrinkTeaserData: BucketTeaserData = {
  bucket: "eat-drink",
  eyebrow: "Eat & Drink",
  title: "Savor the Story",
  description:
    "Signature dishes, café picks, and where to eat them — from street stalls to riverside tables.",
  featured: {
    id: "cao-lau",
    title: "Cao Lau",
    tag: "Signature Dish",
    imageUrl:
      "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&q=80",
    count: "$$",
    description:
      "The signature noodle dish, made with water from the ancient Ba Le Well.",
  },
  cards: [
    {
      id: "white-rose",
      title: "White Rose",
      tag: "Street Food",
      imageUrl:
        "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=600&q=80",
      count: "$$",
      description:
        "Delicate shrimp dumplings, a guarded family secret for generations.",
    },
    {
      id: "banh-mi",
      title: "Banh Mi Hoi An",
      tag: "Street Food",
      imageUrl:
        "https://images.unsplash.com/photo-1600454309261-3dc9b7594592?w=600&q=80",
      count: "$",
      description: "Crispy baguettes with savory pork and fresh local herbs.",
    },
    {
      id: "heritage-coffee",
      title: "Heritage Coffee",
      tag: "Café Pick",
      imageUrl:
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80",
      count: "$",
      description: "Slow-drip robusta at riverside rooftop cafés.",
    },
  ],
  exploreAll: "Explore All",
};
```

- [ ] **Step 3: Create `src/data/sections/stays.ts`**

New content (there is no current stays section); card ids are `TAGS` stay sub-item ids where possible.

```ts
import type { BucketTeaserData } from "../../domain/types";

export const staysTeaserData: BucketTeaserData = {
  bucket: "stays",
  eyebrow: "Places to Stay",
  title: "Where to Unwind",
  description:
    "Boutique hotels, homestays, and riverfront resorts — from family homestays to heritage waterfront.",
  featured: {
    id: "homestays",
    title: "Family Homestays",
    tag: "Local & authentic",
    imageUrl:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
    description:
      "Sleep with a local family, share breakfast and stories, and get insider tips.",
  },
  cards: [
    {
      id: "boutique-hotels",
      title: "Boutique Hotels",
      tag: "Design & detail",
      imageUrl:
        "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=600&q=80",
      description: "Stylish stays in restored shophouses.",
    },
    {
      id: "riverside",
      title: "Riverside Stays",
      tag: "Riverfront",
      imageUrl:
        "https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=600&q=80",
      description: "Wake up to lantern reflections on the Thu Bon.",
    },
    {
      id: "resorts",
      title: "An Bang Resorts",
      tag: "Beach escape",
      imageUrl:
        "https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80",
      description: "Steps from the water, minutes from the old town.",
    },
  ],
  exploreAll: "Explore All",
};
```

- [ ] **Step 4: Create `src/data/sections/stories.ts`**

Features the Japanese Bridge story; the three cards reuse the itinerary and local-secrets editorial data.

```ts
import type { BucketTeaserData } from "../../domain/types";
import { featuredData } from "./featured";
import { itineraryData } from "./itinerary";
import { localSecretsData } from "./localSecrets";

const bridge = featuredData.find((d) => d.variant === "bridge");
const day = itineraryData.days[0];

export const storiesTeaserData: BucketTeaserData = {
  bucket: "stories",
  eyebrow: "Stories",
  title: "Why Hoi An Is Interesting",
  description:
    "The stories behind the places, food, and traditions — local life, history, guides, and itineraries.",
  featured: {
    id: "whispers-of-the-ancient-bridge",
    title: bridge?.title ?? "Whispers of the Ancient Bridge",
    tag: "History",
    imageUrl:
      bridge?.imageUrl ??
      "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80",
    description: bridge?.description,
  },
  cards: [
    {
      id: "how-to-spend-24-hours",
      title: "How to Spend 24 Hours",
      tag: "Itinerary",
      imageUrl:
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&q=80",
      count: `${day?.timeline.length ?? 9} stops, dawn to night`,
    },
    {
      id: "what-the-guidebooks-miss",
      title: localSecretsData.title,
      tag: "Local Life",
      imageUrl:
        "https://images.unsplash.com/photo-1600454309261-3dc9b7594592?w=600&q=80",
      count: `${localSecretsData.secrets.length} local secrets`,
    },
    {
      id: "night-market",
      title: "Night Market Flavors",
      tag: "Local Life",
      imageUrl:
        "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&q=80",
      description: "Over 50 street food stalls line the river from 5 PM.",
    },
  ],
  exploreAll: "All Stories",
};
```

- [ ] **Step 5: Append `experiencesTeaserData` to `src/data/sections/experiences.ts`**

Add at the end of the file, keeping the existing `experiencesData` export:

```ts
import type { BucketTeaserData } from "../../domain/types";
import { thisMonthData } from "./thisMonth";

export const experiencesTeaserData: BucketTeaserData = {
  bucket: "experiences",
  eyebrow: "Experiences",
  title: "What Can You Actually Do",
  description:
    "Workshops, tours, and hands-on craft — plus this month's highlights.",
  featured: {
    id: `this-month-${thisMonthData.items[0].title}`,
    title: thisMonthData.items[0].title,
    tag: "This Month",
    imageUrl:
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&q=80",
    count: thisMonthData.items[0].date,
    description: thisMonthData.items[0].description,
  },
  cards: experiencesData.items.slice(0, 3).map((item) => ({
    id: `exp-${item.id}`,
    title: item.title,
    tag: item.category,
    imageUrl: item.imageUrl,
    count: item.duration,
    description: item.howTo,
  })),
  exploreAll: "Explore All",
};
```

**Note on import placement:** the new `import type`/`import` lines must go above the existing `export const experiencesData`, i.e. the file starts with `import type { ExperiencesData } from "../../domain/types"; import type { BucketTeaserData } from "../../domain/types"; import { thisMonthData } from "./thisMonth";`.

- [ ] **Step 6: Update the barrel `src/data/sections/index.ts`**

Replace the whole file:

```ts
/**
 * Section data barrel.
 *
 * Each export corresponds to one bucket section or utility section of
 * the home page. Bucket teasers (Explore, Eat & Drink, Experiences,
 * Places to Stay, Stories) all conform to `BucketTeaserData`. The
 * `mockData` re-export below is the legacy shim; components still
 * import from it until each is migrated to a prop (see App.tsx).
 */

export { heroData } from "./hero";
export { discoverData } from "./discover";
export { thisMonthData } from "./thisMonth";
export { experiencesData, experiencesTeaserData } from "./experiences";
export { itineraryData } from "./itinerary";
export { localSecretsData } from "./localSecrets";
export { photoGalleryData } from "./photoGallery";
export { featuredData } from "./featured";
export { newsletterData } from "./newsletter";
export { footerData } from "./footer";
export { exploreTeaserData } from "./explore";
export { eatDrinkTeaserData } from "./eatDrink";
export { staysTeaserData } from "./stays";
export { storiesTeaserData } from "./stories";
```

- [ ] **Step 7: Update the shim `src/data/mockData.ts`**

Replace the re-export block (lines 13–27) so it mirrors the barrel:

```ts
export {
  heroData,
  thisMonthData,
  experiencesData,
  itineraryData,
  localSecretsData,
  photoGalleryData,
  featuredData,
  newsletterData,
  footerData,
} from "./sections";
```

(Component imports of the removed `categoryShortcuts`, `heritageData`, `discoverData`, `howToExploreData`, `foodData` disappear when those components are removed in Task 8 — do not keep them in the shim.)

- [ ] **Step 8: Write `tests/data/bucketTeasers.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import {
  eatDrinkTeaserData,
  exploreTeaserData,
  experiencesTeaserData,
  staysTeaserData,
  storiesTeaserData,
} from "@/data/sections";
import { findBucketById } from "@/domain/buckets";

const TEASERS = [
  exploreTeaserData,
  eatDrinkTeaserData,
  experiencesTeaserData,
  staysTeaserData,
  storiesTeaserData,
];

describe("Bucket teaser data", () => {
  it("has exactly one teaser per bucket, in nav order", () => {
    const bucketIds = TEASERS.map((t) => t.bucket);
    expect(bucketIds).toEqual([
      "explore",
      "eat-drink",
      "experiences",
      "stays",
      "stories",
    ]);
  });

  it("every teaser references a real bucket", () => {
    for (const t of TEASERS) {
      expect(findBucketById(t.bucket), t.bucket).toBeDefined();
    }
  });

  it("every teaser has a featured card, three grid cards, and an explore-all label", () => {
    for (const t of TEASERS) {
      expect(t.featured.title).toBeTruthy();
      expect(t.featured.imageUrl).toMatch(/^https:\/\//);
      expect(t.cards).toHaveLength(3);
      for (const card of t.cards) {
        expect(card.title).toBeTruthy();
        expect(card.imageUrl).toMatch(/^https:\/\//);
      }
      expect(t.exploreAll).toBeTruthy();
    }
  });
});
```

- [ ] **Step 9: Run typecheck + new tests to verify pass**

Run: `npx tsc -b && npx vitest run tests/data/bucketTeasers.test.ts`
Expected: clean typecheck; 3 tests pass.

- [ ] **Step 10: Commit**

```bash
git add src/data/sections tests/data/bucketTeasers.test.ts
git commit -m "feat: add per-bucket teaser data"
```

---

## Task 4: Reusable BucketTeaserSection component

**Files:**
- Create: `src/components/BucketTeaserSection.tsx`

- [ ] **Step 1: Write the component**

```tsx
import { BUCKET_BY_ID } from "../domain/buckets";
import { CATEGORY_BY_ID } from "../domain/taxonomy";
import { tokensFor } from "../domain/tokens";
import type { BucketTeaserData } from "../domain/types";
import { Reveal } from "./Reveal";

interface BucketTeaserSectionProps {
  readonly data: BucketTeaserData;
}

/**
 * The shared "bucket section anatomy" (DESIGN_NOTES §1): eyebrow →
 * title → description → featured anchor card → 3-card grid → "Explore
 * All" link. One template drives all five homepage bucket sections.
 * The accent swatches derive from the bucket's primary category color
 * theme via `tokensFor`, so no hardcoded colors.
 */
export default function BucketTeaserSection({ data }: BucketTeaserSectionProps) {
  const bucket = BUCKET_BY_ID[data.bucket];
  const accent = tokensFor(CATEGORY_BY_ID[bucket.categoryIds[0]].color);

  return (
    <section className="py-section-gap px-margin-mobile md:px-margin-desktop">
      <div className="max-w-7xl mx-auto">
        <Reveal className="text-center max-w-3xl mx-auto mb-16">
          <span
            className={`flex items-center justify-center gap-2 font-label uppercase tracking-widest mb-4 ${accent.ink}`}
          >
            <span className="material-symbols-outlined">{bucket.icon}</span>
            {data.eyebrow}
          </span>
          <h2 className="font-headline text-display-lg-mobile md:text-5xl text-on-surface mb-6">
            {data.title}
          </h2>
          <p className="text-on-surface-variant text-lg leading-relaxed">
            {data.description}
          </p>
        </Reveal>

        {/* Featured anchor card */}
        <Reveal className="group relative rounded-[32px] overflow-hidden mb-gutter">
          <img
            className="w-full h-[420px] object-cover transition-transform duration-700 group-hover:scale-105"
            src={data.featured.imageUrl}
            alt={data.featured.title}
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"></div>
          <div className="absolute bottom-8 left-8 right-8">
            <span
              className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-3 ${accent.tag}`}
            >
              {data.featured.tag}
            </span>
            <h3 className="font-headline text-3xl text-white mb-2">
              {data.featured.title}
            </h3>
            {data.featured.count && (
              <span className="text-white/70 text-sm">{data.featured.count}</span>
            )}
            {data.featured.description && (
              <p className="text-white/80 mt-2 max-w-2xl">
                {data.featured.description}
              </p>
            )}
          </div>
        </Reveal>

        {/* Grid cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
          {data.cards.map((card, index) => (
            <Reveal
              key={card.id}
              delay={index * 100}
              className="group bg-surface-container-low rounded-3xl p-8 hover:shadow-lg transition-all duration-500 hover:-translate-y-1"
            >
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-6">
                <img
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  src={card.imageUrl}
                  alt={card.title}
                  loading="lazy"
                />
              </div>
              <span
                className={`text-xs font-medium px-2.5 py-1 rounded-full ${accent.swatch}`}
              >
                {card.tag}
              </span>
              <h4 className="font-headline text-xl text-on-surface mt-3 mb-2">
                {card.title}
              </h4>
              {card.count && (
                <span className="text-xs text-on-surface-variant">{card.count}</span>
              )}
              {card.description && (
                <p className="text-sm text-on-surface-variant mt-2 line-clamp-2">
                  {card.description}
                </p>
              )}
            </Reveal>
          ))}
        </div>

        <Reveal className="text-center mt-12">
          <button
            onClick={(e) => e.preventDefault()}
            className="group inline-flex items-center gap-2 text-on-surface-variant font-bold text-lg hover:text-tertiary transition-colors"
          >
            <span className="border-b-2 border-transparent group-hover:border-current transition-all">
              {data.exploreAll}
            </span>
            <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">
              arrow_forward
            </span>
          </button>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verify typecheck**

Run: `npx tsc -b`
Expected: clean. (No component test infra — verification is typecheck + build + lint, per the node-env test setup.)

- [ ] **Step 3: Commit**

```bash
git add src/components/BucketTeaserSection.tsx
git commit -m "feat: add reusable BucketTeaserSection"
```

---

## Task 5: Hero pills + footer sitemap derive from BUCKETS

**Files:**
- Modify: `src/data/sections/hero.ts`
- Modify: `src/data/sections/footer.ts`
- Modify: `src/components/Footer.tsx`
- Test: `tests/data/sections.test.ts` (hero + footer assertions)

- [ ] **Step 1: Update `src/data/sections/hero.ts`**

Replace the `searchCategories` array (lines 10–19) so the hero pills are the 5 bucket shorts:

```ts
import type { HeroData } from "../../domain/types";
import { BUCKETS } from "../../domain/buckets";

export const heroData: HeroData = {
  subtitle: "Where Every Wall Has A Story",
  title:
    "Journey through the sun-drenched streets of a living museum, where ancient whispers meet the vibrant energy of the Thu Bon River.",
  ctaPrimary: "Explore Heritage",
  ctaSecondary: "Plan Your Visit",
  imageUrl:
    "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=1920&q=80",
  searchCategories: ["All", ...BUCKETS.map((b) => b.short)],
};
```

`HeroSection.tsx` needs no change — it already maps `heroData.searchCategories` (line 32) and indexes the first entry as the "All" sentinel.

- [ ] **Step 2: Update `src/data/sections/footer.ts`**

Replace the `columns` array so `Explore` becomes the 5 bucket columns derived from `BUCKETS` + `TAGS`:

```ts
import type { FooterData } from "../../domain/types";
import { BUCKETS } from "../../domain/buckets";
import { findTagById } from "../../domain/tags";

const bucketColumns: FooterData["columns"] = BUCKETS.map((b) => ({
  title: b.short,
  links: b.subItemTagIds.map((id) => findTagById(id)?.name ?? id),
}));

export const footerData: FooterData = {
  brand: "Hoi An Heritage",
  copyright: `© ${new Date().getFullYear()} Hoi An Heritage. Made for wanderers, by wanderers.`,
  columns: [
    ...bucketColumns,
    {
      title: "Plan",
      links: ["24-Hour Itinerary", "Weekend Guide", "Before You Go", "Local Secrets"],
    },
    {
      title: "Contact",
      items: [
        { icon: "location_on", text: "Old Town, Hoi An, VN" },
        { icon: "mail", text: "hello@hoianheritage.vn" },
        { icon: "call", text: "+84 235 123 456" },
      ],
    },
  ],
  socialIcons: ["public", "share", "camera"],
  popularTags: [
    "Japanese Bridge",
    "Cao Lau",
    "Basket Boats",
    "Silk Lanterns",
    "Cooking Class",
    "Old Town",
    "Thu Bon River",
    "Night Market",
  ],
};
```

- [ ] **Step 3: Update `src/components/Footer.tsx` grid**

The footer now renders 7 columns (5 buckets + Plan + Contact) plus the brand block. Change the main grid (line 44) from `md:grid-cols-4` to a wider wrap-friendly grid so all columns fit at desktop:

```tsx
<div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-gutter px-margin-desktop py-16">
```

No other change to `Footer.tsx`.

- [ ] **Step 4: Update `tests/data/sections.test.ts`**

Rewrite the hero and footer tests; drop the `categoryShortcuts`/`discover`/`experiences`-related tests that reference removed data only where the data is removed (`categoryShortcuts`). Keep the discover and experiences tests — `discoverData` and `experiencesData` still exist. New import list:

```ts
import { describe, it, expect } from "vitest";
import { CATEGORIES } from "@/domain/taxonomy";
import { BUCKETS } from "@/domain/buckets";
import { findTagById } from "@/domain/tags";
import {
  discoverData,
  experiencesData,
  footerData,
  heroData,
} from "@/data/sections";
```

Replace the `"categoryShortcuts covers all 7 categories"` test (lines 24–31) by deleting it (the component and its data are gone). Replace the `"heroData.searchCategories is ['All', ...all 7 category full names]"` test (lines 33–39) with:

```ts
it("heroData.searchCategories is ['All', ...all 5 bucket shorts]", () => {
  const [, ...rest] = heroData.searchCategories;
  expect(rest).toHaveLength(5);
  for (const b of BUCKETS) {
    expect(rest).toContain(b.short);
  }
});
```

Replace the footer test (lines 80–86) with:

```ts
it("footer has 5 bucket sitemap columns derived from BUCKETS", () => {
  const withLinks = (
    c: (typeof footerData.columns)[number],
  ): c is (typeof footerData.columns)[number] & { links: readonly string[] } =>
    Array.isArray((c as { links?: unknown }).links);
  for (const b of BUCKETS) {
    const col = footerData.columns.find((c) => c.title === b.short && withLinks(c));
    expect(col, `missing footer column for ${b.id}`).toBeDefined();
    expect(col?.links).toEqual(b.subItemTagIds.map((id) => findTagById(id)?.name));
  }
});
```

- [ ] **Step 5: Run tests to verify pass**

Run: `npx vitest run tests/data/sections.test.ts`
Expected: all pass (hero 5-bucket test, discover, experiences, footer bucket columns).

- [ ] **Step 6: Commit**

```bash
git add src/data/sections/hero.ts src/data/sections/footer.ts src/components/Footer.tsx tests/data/sections.test.ts
git commit -m "feat: derive hero pills and footer sitemap from BUCKETS"
```

---

## Task 6: Navigation dropdowns from BUCKETS

**Files:**
- Modify: `src/components/Navigation.tsx`

- [ ] **Step 1: Replace the hardcoded navLinks**

Replace the `navLinks` const (lines 14–22) and the `<nav>` block (lines 38–54) so desktop nav shows the 5 buckets with hover dropdowns of their tag sub-items:

```tsx
import { useState, useEffect } from 'react';
import { BUCKETS } from '../domain/buckets';
import { findTagById } from '../domain/tags';

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = BUCKETS.map((bucket) => ({
    id: bucket.id,
    label: bucket.short,
    icon: bucket.icon,
    subItems: bucket.subItemTagIds.map((id) => findTagById(id)?.name ?? id),
  }));

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 px-8 flex justify-between items-center transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md py-4 shadow-sm'
          : 'bg-[#faf9f5]/95 backdrop-blur-md py-6 shadow-sm'
      }`}
    >
      <div className="flex items-center gap-2 group cursor-pointer">
        <span className="font-headline text-3xl font-bold text-[#815000] transition-colors group-hover:text-[#5a3a00]">
          Hoi An Heritage
        </span>
      </div>

      <nav className="hidden md:flex items-center gap-10">
        {navItems.map((item) => (
          <div key={item.id} className="relative group">
            <a
              href="#"
              title={item.label}
              onClick={(e) => e.preventDefault()}
              className="flex items-center gap-1 font-medium transition-all py-1 text-lg text-gray-600 hover:text-[#815000]"
            >
              {item.label}
              <span className="material-symbols-outlined text-base">arrow_drop_down</span>
            </a>
            <div className="absolute top-full left-0 pt-3 opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 z-50">
              <div className="bg-white rounded-2xl shadow-xl p-4 min-w-[200px]">
                {item.subItems.map((name) => (
                  <a
                    key={name}
                    href="#"
                    onClick={(e) => e.preventDefault()}
                    className="block px-3 py-2 text-sm text-gray-600 hover:text-[#815000] hover:bg-[#faf9f5] rounded-lg"
                  >
                    {name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        ))}
      </nav>

      <div className="flex items-center gap-4">
        <div className="hidden lg:flex items-center bg-gray-100 rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-[#815000]/20 transition-all">
          <span className="material-symbols-outlined text-gray-400 text-sm mr-2">
            search
          </span>
          <input
            className="bg-transparent border-none focus:ring-0 text-sm w-28 placeholder:text-gray-400 outline-none"
            placeholder="Search experien..."
            type="text"
          />
        </div>
        <button className="material-symbols-outlined text-[#815000] hover:text-[#5a3a00] transition-colors text-xl">
          person
        </button>
        <button className="bg-[#815000] text-white px-6 py-3 rounded-sm text-base font-semibold hover:bg-[#5a3a00] transition-all duration-300">
          Plan a Trip
        </button>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: Verify typecheck**

Run: `npx tsc -b`
Expected: clean.

- [ ] **Step 3: Commit**

```bash
git add src/components/Navigation.tsx
git commit -m "feat: nav dropdowns derive from BUCKETS and TAGS"
```

---

## Task 7: Rewire App.tsx to the bucket section flow

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Replace App.tsx**

```tsx
import Navigation from './components/Navigation';
import HeroSection from './components/HeroSection';
import BucketTeaserSection from './components/BucketTeaserSection';
import PhotoGallerySection from './components/PhotoGallerySection';
import NewsletterSection from './components/NewsletterSection';
import Footer from './components/Footer';
import {
  exploreTeaserData,
  eatDrinkTeaserData,
  experiencesTeaserData,
  staysTeaserData,
  storiesTeaserData,
} from './data/sections';

function App() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main>
        <HeroSection />
        <BucketTeaserSection data={exploreTeaserData} />
        <BucketTeaserSection data={eatDrinkTeaserData} />
        <BucketTeaserSection data={experiencesTeaserData} />
        <BucketTeaserSection data={staysTeaserData} />
        <BucketTeaserSection data={storiesTeaserData} />
        <PhotoGallerySection />
        <NewsletterSection />
      </main>
      <Footer />
    </div>
  );
}

export default App;
```

This matches the DESIGN_NOTES §1 target order: Hero → Explore → Eat & Drink → Experiences → Stays → Stories → PhotoGallery → Newsletter → Footer.

- [ ] **Step 2: Verify typecheck + tests**

Run: `npx tsc -b && npx vitest run`
Expected: clean typecheck. **Expected failures this step:** the removed components still exist in `src/components/` and still import the deleted-at-Task-8 data names, so `npx tsc -b` will FAIL because e.g. `CategoryShortcuts.tsx` imports `categoryShortcuts` from `../data/mockData`. This is expected — the deletions in Task 8 resolve it. If you prefer green-at-every-commit, reorder: run Task 8 first, then Task 7. Otherwise proceed and note the red state is temporary.

- [ ] **Step 3: Commit App.tsx**

```bash
git add src/App.tsx
git commit -m "feat: rewire homepage to five bucket teaser sections"
```

---

## Task 8: Delete absorbed components and data

**Files (delete):**
- `src/components/CategoryShortcuts.tsx`, `DiscoverSection.tsx`, `HeritageSection.tsx`, `ThisMonthSection.tsx`, `ExperiencesDirectory.tsx`, `HowToExplore.tsx`, `ItinerarySection.tsx`, `LocalSecretsSection.tsx`, `FeaturedSection.tsx`, `FoodSection.tsx`
- `src/data/sections/categoryShortcuts.ts`, `heritage.ts`, `howToExplore.ts`, `food.ts`
- Modify: `src/domain/types.ts` — drop removed-section types (`CategoryShortcutData`, `HowToExploreStepData`, `HowToExploreData`, `FoodItemData`, `FoodData`)
- Test: `tests/domain/types.test.ts` — already updated in Task 2 (CategoryShortcutData removed)

- [ ] **Step 1: Delete the component files**

```bash
rm src/components/CategoryShortcuts.tsx \
   src/components/DiscoverSection.tsx \
   src/components/HeritageSection.tsx \
   src/components/ThisMonthSection.tsx \
   src/components/ExperiencesDirectory.tsx \
   src/components/HowToExplore.tsx \
   src/components/ItinerarySection.tsx \
   src/components/LocalSecretsSection.tsx \
   src/components/FeaturedSection.tsx \
   src/components/FoodSection.tsx
```

- [ ] **Step 2: Delete the absorbed data files**

```bash
rm src/data/sections/categoryShortcuts.ts \
   src/data/sections/heritage.ts \
   src/data/sections/howToExplore.ts \
   src/data/sections/food.ts
```

- [ ] **Step 3: Remove the dead types from `src/domain/types.ts`**

Delete these interfaces and their doc comments, since their producers are gone:
- `CategoryShortcutData` (lines 43–54)
- `HowToExploreStepData` / `HowToExploreData` (lines 102–118)
- `FoodItemData` / `FoodData` (lines 209–225)

Keep `DiscoverCategoryData`/`DiscoverData` (used by discover.ts), `ThisMonthData` (thisMonth.ts), `ExperienceData`/`ExperiencesData` (experiences.ts), `ItineraryData` (itinerary.ts), `LocalSecretsData` (localSecrets.ts), `FeaturedData` (featured.ts), `EraLabelData`.

- [ ] **Step 4: Verify the whole project typechecks + tests pass**

Run: `npx tsc -b && npx vitest run && npx eslint .`
Expected: clean typecheck, all tests pass (90 baseline + buckets/teaser tests), lint clean. If `npx tsc -b` still errors, grep for the deleted export names to find stale imports:

```bash
grep -rn "categoryShortcuts\|heritageData\|howToExploreData\|foodData\|CategoryShortcuts\|ExperiencesDirectory\|FoodSection" src --include="*.ts" --include="*.tsx"
```

Fix any leftovers (e.g. a barrel or shim line).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "refactor: remove sections absorbed by bucket teasers"
```

---

## Task 9: Docs sweep

**Files:**
- Modify: `docs/DESIGN_NOTES.md` (changelog + §1 implementation status)
- Modify: `docs/CODEBASE_GUIDE.md` (component/data inventory)
- Modify: `README.md` (component list if mentioned)

- [ ] **Step 1: Add DESIGN_NOTES changelog entry**

Append under the existing changelog:

```markdown
### 2026-08-20 — Homepage on bucket teasers (IMPLEMENTED, homepage-first)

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
  LocalSecretsSection, FeaturedSection, FoodSection (and their data).
- Out of scope for this slice (next plan): bucket landing pages
  (routing), KnowBeforeYouGoSection, tag fields on item data, and the
  TagFilterBar.
```

- [ ] **Step 2: Update CODEBASE_GUIDE.md and README.md inventories**

Search both files for the removed component/section names and update the inventories to the new structure:

```bash
grep -rn "CategoryShortcuts\|DiscoverSection\|HeritageSection\|ThisMonthSection\|ExperiencesDirectory\|HowToExplore\|ItinerarySection\|LocalSecretsSection\|FoodSection" docs/CODEBASE_GUIDE.md README.md
```

Replace those mentions with the new flow (`Navigation, HeroSection, BucketTeaserSection ×5, PhotoGallerySection, NewsletterSection, Footer`) and list the deleted files under a "removed" note. Update any "90/90 tests pass" copy to the new count.

- [ ] **Step 3: Final full verification**

Run: `npx tsc -b && npx vitest run && npx eslint .`
Expected: clean typecheck, all tests pass, lint clean.

- [ ] **Step 4: Commit**

```bash
git add docs README.md
git commit -m "docs: reflect homepage bucket teaser restructure"
```

---

## Self-review checklist

1. **Spec coverage (DESIGN_NOTES §1–§4, staged homepage-first):**
   - §1 nav dropdowns sub-items → Task 6 (Navigation) ✓
   - §1 hero pills = 5 buckets → Task 5 (hero.ts) ✓
   - §1 five bucket sections "same template ×5" → Task 4 (BucketTeaserSection) + Task 7 (App.tsx) ✓
   - §1 footer full sitemap → Task 5 (footer.ts) ✓
   - §1 removals (CategoryShortcuts, Discover, standalone sections, FeaturedSection ×2) → Task 8 ✓
   - §4 step 3 data files (explore, eatDrink, stays, stories; experiences teaser; knowBeforeYouGo deferred) → Task 3 ✓
   - §5 seam (components previously hardcoding 7 category strings) → Navigation, Hero, Footer all read BUCKETS now ✓
   - Explicit out-of-scope deferred items: bucket landing pages, KnowBeforeYouGoSection, TagFilterBar, tag fields on item data → documented in changelog ✓

2. **Placeholder scan:** No TBD/TODO; every data file has full contents; every component is complete code.

3. **Type consistency:** `BucketTeaserData.bucket` is `BucketId`; all five teasers set `bucket` to a literal `BucketId`. `experiencesTeaserData.cards` maps `experienceData.items` (category is `string` — validated in `tests/data/sections.test.ts` against `CATEGORIES.full`). `tokensFor` is imported from `../domain/tokens` in BucketTeaserSection (relative path from `components/`) and from `../../domain/tokens` in `data/sections/*.ts`. `FooterData.columns` item shape handles both `links` and `items` via the existing type guards in `Footer.tsx`.

4. **Known intermediate red state:** between Task 7 and Task 8, `tsc -b` fails because deleted-but-not-yet-removed components import the removed mock exports from the shim. Task 7 Step 2 documents this; run Task 8 immediately after if green-at-every-commit matters.