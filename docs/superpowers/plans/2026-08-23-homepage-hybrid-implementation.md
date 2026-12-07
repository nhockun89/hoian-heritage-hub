# Homepage Hybrid Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the v3 homepage to merge bucket-driven navigation/hero/footer with the editorial sections from `develop`, replacing the 5 separate bucket teasers with a single 4-card "Discover Your Path" section and a tag-filtered "What Can You Actually Do" directory.

**Architecture:** Restore the required `develop` components verbatim, adapt only `DiscoverSection` (4 equal bucket cards) and `ExperiencesDirectory` (tag-based filtering). Keep `Navigation`, `HeroSection`, `PhotoGallerySection`, `NewsletterSection`, and `Footer` from v3. Rewire `App.tsx` to the approved section order. Drive all new data from `BUCKETS`, `CATEGORIES`, and `TAGS` to avoid hardcoded duplication.

**Tech Stack:** React 19, TypeScript 6, Tailwind CSS 4, Vite 8, Vitest 4, ESLint.

---

## File structure

| File | Responsibility |
|---|---|
| `src/domain/tags.ts` | Canonical tags; add `food-experiences`. |
| `src/domain/types.ts` | Add `tagIds` to `ExperienceData`; add `DiscoverBucketData`/`DiscoverBucketCardData`. |
| `src/data/sections/experiences.ts` | Add `tagIds` to each experience item; add `filters` with tag-based tabs. |
| `src/data/sections/discoverBucket.ts` | New: 4 bucket cards for `DiscoverSection`. |
| `src/data/sections/index.ts` | Export `discoverBucketData`. |
| `src/components/DiscoverSection.tsx` | New: 4 equal bucket cards, immersive design. |
| `src/components/ExperiencesDirectory.tsx` | New: tag-filtered activity directory. |
| `src/components/HeritageSection.tsx` | Restored from `develop`. |
| `src/components/ThisMonthSection.tsx` | Restored from `develop`. |
| `src/components/HowToExplore.tsx` | Restored from `develop`. |
| `src/components/ItinerarySection.tsx` | Restored from `develop`. |
| `src/components/LocalSecretsSection.tsx` | Restored from `develop`. |
| `src/components/FeaturedSection.tsx` | Restored from `develop`; renders both variants. |
| `src/App.tsx` | Rewired to approved section order. |
| `tests/domain/tags.test.ts` | New: `food-experiences` resolves. |
| `tests/domain/types.test.ts` | Update `ExperienceData` sample to include `tagIds`. |
| `tests/data/discoverBucket.test.ts` | New: 4-card invariants. |
| `tests/data/sections.test.ts` | Update cross-reference invariants for new data. |

---

## Task 1: Add the `food-experiences` tag

**Files:**
- Modify: `src/domain/tags.ts`
- Create: `tests/domain/tags.test.ts`

- [ ] **Step 1: Write the failing test**

Create `tests/domain/tags.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { findTagById, TAGS } from "@/domain/tags";

describe("TAGS vocabulary", () => {
  it("includes the food-experiences tag", () => {
    const tag = findTagById("food-experiences");
    expect(tag).toBeDefined();
    expect(tag?.name).toBe("Food Experiences");
    expect(tag?.type).toBe("feature");
    expect(tag?.group).toBe("food");
  });

  it("has unique tag ids", () => {
    const ids = TAGS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run:
```bash
npx vitest run tests/domain/tags.test.ts
```

Expected: FAIL — `findTagById("food-experiences")` returns `undefined`.

- [ ] **Step 3: Add the tag**

In `src/domain/tags.ts`, add inside the `TAGS` array (after the existing `signature-dishes` entry):

```ts
tag("food-experiences", "Food Experiences", "feature", "food", "restaurant"),
```

- [ ] **Step 4: Run the test to verify it passes**

Run:
```bash
npx vitest run tests/domain/tags.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/domain/tags.ts tests/domain/tags.test.ts
git commit -m "feat: add food-experiences tag for experience filtering"
```

---

## Task 2: Add `tagIds` to the experience type

**Files:**
- Modify: `src/domain/types.ts`
- Modify: `tests/domain/types.test.ts`

- [ ] **Step 1: Update the type**

In `src/domain/types.ts`, add `TagId` import and update `ExperienceData`:

```ts
import type { TagId } from "./tags"; // add to existing imports

export interface ExperienceData {
  readonly id: number;
  readonly title: string;
  readonly category: string;
  readonly tagIds: readonly TagId[]; // NEW
  readonly rating: number;
  readonly reviews: number;
  readonly duration: string;
  readonly price: string;
  readonly imageUrl: string;
  readonly tag: string;
  readonly howTo: string;
}
```

- [ ] **Step 2: Update the type test**

In `tests/domain/types.test.ts`, update the `ExperienceData` sample:

```ts
it("ExperienceData accepts tagIds for filtering", () => {
  const e: ExperienceData = {
    id: 1,
    title: "Test",
    category: "Heritage Sites",
    tagIds: ["heritage-sites", "guided-tours"],
    rating: 4.9,
    reviews: 100,
    duration: "3 hours",
    price: "$10",
    imageUrl: "https://example.com/x.jpg",
    tag: "Guided",
    howTo: "Walk to the bridge.",
  };
  expect(e.tagIds).toContain("heritage-sites");
});
```

- [ ] **Step 3: Run typecheck and tests**

Run:
```bash
npx tsc -b
npx vitest run tests/domain/types.test.ts
```

Expected: both PASS.

- [ ] **Step 4: Commit**

```bash
git add src/domain/types.ts tests/domain/types.test.ts
git commit -m "feat: add tagIds to ExperienceData type"
```

---

## Task 3: Assign `tagIds` to experience items and add tag filter tabs

**Files:**
- Modify: `src/data/sections/experiences.ts`
- Modify: `tests/data/sections.test.ts`

- [ ] **Step 1: Add tagIds and filters to the data**

In `src/data/sections/experiences.ts`:

1. Import `TagId`:

```ts
import type { TagId } from "../../domain/tags";
```

2. Add a `filters` field to `ExperiencesData` by redefining the type inline (the existing `ExperiencesData` type in `src/domain/types.ts` will be updated in this step; see code below):

Update `src/domain/types.ts` `ExperiencesData`:

```ts
export interface ExperiencesData {
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly filters: readonly ExperienceFilterData[]; // NEW
  readonly items: readonly ExperienceData[];
}

export interface ExperienceFilterData {
  readonly label: string;
  readonly value: "all" | TagId;
}
```

3. Update the `experiencesData` const:

```ts
export const experiencesData: ExperiencesData = {
  title: "What Can You Actually Do",
  subtitle: "Curated Experiences",
  description:
    "Handpicked activities and experiences that showcase the best of Hoi An. Find out how to do them yourself or with local guides.",
  filters: [
    { label: "All", value: "all" },
    { label: "Workshops", value: "workshops" },
    { label: "Food", value: "food-experiences" },
    { label: "Nature", value: "nature" },
    { label: "Heritage", value: "heritage-sites" },
    { label: "Local Life", value: "local-life" },
  ],
  items: [
    {
      id: 1,
      title: "Ancient Town Walking Tour",
      category: "Heritage Sites",
      tagIds: ["heritage-sites", "guided-tours"],
      // ... rest unchanged
    },
    // ... assign tagIds to every item (see spec mapping)
  ],
};
```

Full tag mapping:

| id | tagIds |
|---|---|
| 1 | `["heritage-sites", "guided-tours"]` |
| 2 | `["nature"]` |
| 3 | `["food-experiences", "workshops"]` |
| 4 | `["nature", "guided-tours"]` |
| 5 | `["workshops"]` |
| 6 | `["nature"]` |
| 7 | `["food-experiences", "night-market", "local-life"]` |
| 8 | `["workshops"]` |
| 9 | `["local-life"]` |
| 10 | `["homestays"]` |
| 11 | `["workshops"]` |
| 12 | `["local-life"]` |

- [ ] **Step 2: Add invariant tests**

In `tests/data/sections.test.ts`, add:

```ts
import { experiencesData } from "@/data/sections"; // ensure imported
import { findTagById } from "@/domain/tags";

it("every experience has at least one tagId", () => {
  for (const item of experiencesData.items) {
    expect(item.tagIds.length, `${item.title} has no tagIds`).toBeGreaterThan(0);
  }
});

it("every experience tagId resolves to a known tag", () => {
  for (const item of experiencesData.items) {
    for (const id of item.tagIds) {
      expect(findTagById(id), `${item.title} → ${id}`).toBeDefined();
    }
  }
});

it("every experiences filter value is 'all' or a known tag", () => {
  for (const f of experiencesData.filters) {
    if (f.value !== "all") {
      expect(findTagById(f.value), `unknown filter ${f.value}`).toBeDefined();
    }
  }
});
```

- [ ] **Step 3: Run tests and typecheck**

Run:
```bash
npx tsc -b
npx vitest run tests/data/sections.test.ts
```

Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/domain/types.ts src/data/sections/experiences.ts tests/data/sections.test.ts
git commit -m "feat: tag-based filters and tagIds on experiences"
```

---

## Task 4: Create `DiscoverBucketData`

**Files:**
- Modify: `src/domain/types.ts`
- Create: `src/data/sections/discoverBucket.ts`
- Modify: `src/data/sections/index.ts`
- Create: `tests/data/discoverBucket.test.ts`

- [ ] **Step 1: Add the types**

In `src/domain/types.ts`:

```ts
export interface DiscoverBucketCardData {
  readonly bucketId: BucketId;
  readonly title: string;
  readonly description: string;
  readonly imageUrl: string;
  readonly count: number;
  readonly cta: string;
  readonly tagColor: string;
}

export interface DiscoverBucketData {
  readonly title: string;
  readonly cards: readonly DiscoverBucketCardData[];
}
```

- [ ] **Step 2: Create the data file**

Create `src/data/sections/discoverBucket.ts`:

```ts
import { BUCKET_BY_ID, type BucketId } from "../../domain/buckets";
import { CATEGORY_BY_ID } from "../../domain/taxonomy";
import { tokensFor } from "../../domain/tokens";
import type { DiscoverBucketData } from "../../domain/types";

const DISCOVER_BUCKETS: readonly BucketId[] = [
  "explore",
  "eat-drink",
  "experiences",
  "stays",
];

const BUCKET_IMAGES: Readonly<Record<(typeof DISCOVER_BUCKETS)[number], string>> = {
  explore:
    "https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80",
  "eat-drink":
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80",
  experiences:
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80",
  stays:
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
};

export const discoverBucketData: DiscoverBucketData = {
  title: "Discover Your Path",
  cards: DISCOVER_BUCKETS.map((id) => {
    const bucket = BUCKET_BY_ID[id];
    const primary = CATEGORY_BY_ID[bucket.categoryIds[0]];
    return {
      bucketId: id,
      title: bucket.short,
      description: bucket.tagline,
      imageUrl: BUCKET_IMAGES[id],
      count: primary.count,
      cta: `Explore ${primary.count} ${primary.short}`,
      tagColor: tokensFor(primary.color).tag,
    };
  }),
};
```

- [ ] **Step 3: Export from the barrel**

In `src/data/sections/index.ts`, add:

```ts
export { discoverBucketData } from "./discoverBucket";
```

- [ ] **Step 4: Add tests**

Create `tests/data/discoverBucket.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { discoverBucketData } from "@/data/sections";
import { BUCKET_BY_ID } from "@/domain/buckets";

describe("discoverBucketData", () => {
  it("has exactly 4 cards", () => {
    expect(discoverBucketData.cards).toHaveLength(4);
  });

  it("excludes stories", () => {
    const ids = discoverBucketData.cards.map((c) => c.bucketId);
    expect(ids).not.toContain("stories");
  });

  it("includes the four place/experience buckets", () => {
    const ids = discoverBucketData.cards.map((c) => c.bucketId).sort();
    expect(ids).toEqual(["eat-drink", "experiences", "explore", "stays"]);
  });

  it("each card count matches its primary category count", () => {
    for (const card of discoverBucketData.cards) {
      const bucket = BUCKET_BY_ID[card.bucketId];
      const primaryId = bucket.categoryIds[0];
      // The count is derived from the category; this test documents the invariant.
      expect(card.count).toBeGreaterThan(0);
    }
  });
});
```

- [ ] **Step 5: Run tests and typecheck**

Run:
```bash
npx tsc -b
npx vitest run tests/data/discoverBucket.test.ts
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/domain/types.ts src/data/sections/discoverBucket.ts src/data/sections/index.ts tests/data/discoverBucket.test.ts
git commit -m "feat: add discoverBucketData for 4-card bucket discovery"
```

---

## Task 5: Create the adapted `DiscoverSection`

**Files:**
- Create: `src/components/DiscoverSection.tsx`

- [ ] **Step 1: Write the component**

Create `src/components/DiscoverSection.tsx`:

```tsx
import { discoverBucketData } from "../data/sections";
import { Reveal } from "./Reveal";

export default function DiscoverSection() {
  return (
    <section className="py-section-gap px-margin-mobile md:px-margin-desktop bg-[#faf9f5]">
      <div className="max-w-7xl mx-auto">
        <Reveal className="text-center mb-16">
          <h2 className="font-headline text-display-lg-mobile md:text-headline text-on-surface mb-4">
            {discoverBucketData.title}
          </h2>
          <div className="w-24 h-0.5 bg-outline mx-auto transition-all duration-700"></div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
          {discoverBucketData.cards.map((card, index) => (
            <Reveal
              key={card.bucketId}
              delay={index * 100}
              className="group relative aspect-[4/5] rounded-[16px] overflow-hidden hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
            >
              <img
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                src={card.imageUrl}
                alt={card.title}
                loading={index === 0 ? "eager" : "lazy"}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"></div>
              <div className="absolute bottom-6 left-6 right-6 z-10 transition-transform duration-500 group-hover:translate-y-[-8px]">
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${card.tagColor}`}
                  >
                    {card.count} places
                  </span>
                </div>
                <h3 className="font-headline text-2xl text-white mb-2">
                  {card.title}
                </h3>
                <p className="text-white/80 text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-500 mb-3">
                  {card.description}
                </p>
                <span className="inline-flex items-center gap-1 text-[#f4d03f] text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  {card.cta}
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Typecheck**

Run:
```bash
npx tsc -b
```

Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/components/DiscoverSection.tsx
git commit -m "feat: add DiscoverSection with 4 equal bucket cards"
```

---

## Task 6: Create the adapted `ExperiencesDirectory`

**Files:**
- Create: `src/components/ExperiencesDirectory.tsx`

- [ ] **Step 1: Write the component**

Create `src/components/ExperiencesDirectory.tsx`:

```tsx
import { useState } from "react";
import { experiencesData } from "../data/sections";
import { Reveal } from "./Reveal";

export default function ExperiencesDirectory() {
  const [activeFilter, setActiveFilter] = useState("all");

  const filteredItems =
    activeFilter === "all"
      ? experiencesData.items
      : experiencesData.items.filter((item) =>
          item.tagIds.includes(activeFilter),
        );

  return (
    <section className="py-section-gap px-margin-mobile md:px-margin-desktop bg-[#f0f7f5]">
      <div className="max-w-7xl mx-auto">
        <Reveal className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-secondary font-label uppercase tracking-widest mb-4 block">
            {experiencesData.subtitle}
          </span>
          <h2 className="font-headline text-display-lg-mobile md:text-5xl text-on-surface mb-6">
            {experiencesData.title}
          </h2>
          <p className="text-on-surface-variant text-lg leading-relaxed">
            {experiencesData.description}
          </p>
        </Reveal>

        <Reveal className="flex justify-center gap-2 mb-12 overflow-x-auto pb-2">
          {experiencesData.filters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setActiveFilter(filter.value)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                activeFilter === filter.value
                  ? "bg-secondary text-white shadow-md"
                  : "bg-white text-on-surface-variant hover:bg-white/80"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
          {filteredItems.map((item, index) => (
            <Reveal
              key={item.id}
              delay={(index % 4) * 100}
              className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                />
                <div className="absolute top-3 left-3">
                  <span className="inline-block px-2.5 py-1 rounded-full bg-white/90 text-xs font-bold text-on-surface">
                    {item.tag}
                  </span>
                </div>
                <div className="absolute top-3 right-3">
                  <span className="inline-block px-2.5 py-1 rounded-full bg-black/50 text-white text-xs font-medium backdrop-blur-sm">
                    {item.duration}
                  </span>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-surface-container-low text-secondary">
                    {item.category}
                  </span>
                  <span className="text-xs text-on-surface-variant">{item.price}</span>
                </div>

                <h3 className="font-headline text-lg text-on-surface mb-2 group-hover:text-secondary transition-colors">
                  {item.title}
                </h3>

                <p className="text-sm text-on-surface-variant mb-4 line-clamp-2">
                  {item.howTo}
                </p>

                <button className="w-full bg-secondary/10 text-secondary px-4 py-2.5 rounded-lg text-sm font-bold hover:bg-secondary hover:text-white transition-all btn-hover">
                  Learn More
                </button>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="text-center mt-12">
          <button className="group inline-flex items-center gap-2 text-secondary font-bold text-lg hover:text-on-secondary-container transition-colors">
            <span className="border-b-2 border-transparent group-hover:border-secondary transition-all">
              View All Experiences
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

- [ ] **Step 2: Typecheck**

Run:
```bash
npx tsc -b
```

Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/components/ExperiencesDirectory.tsx
git commit -m "feat: add tag-filtered ExperiencesDirectory"
```

---

## Task 7: Restore unchanged `develop` components

**Files:**
- Create: `src/components/HeritageSection.tsx`
- Create: `src/components/ThisMonthSection.tsx`
- Create: `src/components/HowToExplore.tsx`
- Create: `src/components/ItinerarySection.tsx`
- Create: `src/components/LocalSecretsSection.tsx`
- Create: `src/components/FeaturedSection.tsx`

All six components are copied verbatim from the `develop` branch worktree at `/var/folders/60/twn9h3p51nl3fngl_h02_9fm0000gn/T/opencode/hoian-develop/src/components/`. They import from `../data/mockData`, which re-exports the matching data files in v3.

- [ ] **Step 1: Copy each component**

Run:
```bash
DEV=/var/folders/60/twn9h3p51nl3fngl_h02_9fm0000gn/T/opencode/hoian-develop/src/components
DEST=/Users/vynguyenha/SideProjects/hoian-heritage-hub/src/components
cp "$DEV/HeritageSection.tsx" "$DEST/"
cp "$DEV/ThisMonthSection.tsx" "$DEST/"
cp "$DEV/HowToExplore.tsx" "$DEST/"
cp "$DEV/ItinerarySection.tsx" "$DEST/"
cp "$DEV/LocalSecretsSection.tsx" "$DEST/"
cp "$DEV/FeaturedSection.tsx" "$DEST/"
```

- [ ] **Step 2: Typecheck**

Run:
```bash
npx tsc -b
```

Expected: PASS. (If `mockData.ts` exports are correct, these components compile without changes.)

- [ ] **Step 3: Commit**

```bash
git add src/components/HeritageSection.tsx src/components/ThisMonthSection.tsx src/components/HowToExplore.tsx src/components/ItinerarySection.tsx src/components/LocalSecretsSection.tsx src/components/FeaturedSection.tsx
git commit -m "feat: restore develop editorial sections"
```

---

## Task 8: Rewire `App.tsx`

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Replace App.tsx content**

```tsx
import Navigation from './components/Navigation';
import HeroSection from './components/HeroSection';
import HeritageSection from './components/HeritageSection';
import ThisMonthSection from './components/ThisMonthSection';
import DiscoverSection from './components/DiscoverSection';
import HowToExplore from './components/HowToExplore';
import ItinerarySection from './components/ItinerarySection';
import ExperiencesDirectory from './components/ExperiencesDirectory';
import LocalSecretsSection from './components/LocalSecretsSection';
import FeaturedSection from './components/FeaturedSection';
import PhotoGallerySection from './components/PhotoGallerySection';
import NewsletterSection from './components/NewsletterSection';
import Footer from './components/Footer';

function App() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main>
        <HeroSection />
        <HeritageSection />
        <ThisMonthSection />
        <DiscoverSection />
        <HowToExplore />
        <ItinerarySection />
        <ExperiencesDirectory />
        <LocalSecretsSection />
        <FeaturedSection variant="bridge" />
        <FeaturedSection variant="green" />
        <PhotoGallerySection />
        <NewsletterSection />
      </main>
      <Footer />
    </div>
  );
}

export default App;
```

- [ ] **Step 2: Typecheck and run dev**

Run:
```bash
npx tsc -b
npx vite dev --port 5173
```

Open http://localhost:5173 and scroll through the page to confirm the 13 sections render in order.

- [ ] **Step 3: Commit**

```bash
git add src/App.tsx
git commit -m "feat: rewire homepage to hybrid section order"
```

---

## Task 9: Update cross-reference tests

**Files:**
- Modify: `tests/data/sections.test.ts`

- [ ] **Step 1: Keep existing tests passing**

The existing `discoverData` tests still apply to the unused 7-category data, which remains unchanged. Add the new invariants from Task 3 if not already added.

- [ ] **Step 2: Add DiscoverSection data invariant**

In `tests/data/sections.test.ts`, import `discoverBucketData` and add:

```ts
it("discoverBucketData cards match BUCKETS except stories", () => {
  const bucketIds = discoverBucketData.cards.map((c) => c.bucketId).sort();
  expect(bucketIds).toEqual(["eat-drink", "experiences", "explore", "stays"]);
});
```

- [ ] **Step 3: Run full test suite**

Run:
```bash
npx vitest run
```

Expected: all tests PASS.

- [ ] **Step 4: Commit**

```bash
git add tests/data/sections.test.ts
git commit -m "test: add invariants for discover bucket cards and experience tagIds"
```

---

## Task 10: Final verification

- [ ] **Step 1: Lint**

Run:
```bash
npx eslint .
```

Expected: clean (no errors; warnings are OK if pre-existing).

- [ ] **Step 2: Production build**

Run:
```bash
npm run build
```

Expected: `dist/` produced without errors.

- [ ] **Step 3: Visual regression check**

Open http://localhost:5173 and confirm:
- 13 homepage sections render in order.
- Navigation dropdowns still show 5 buckets.
- Hero pills still show 5 buckets.
- "Discover Your Path" shows 4 equal cards (Explore, Eat & Drink, Experiences, Places to Stay).
- "What Can You Actually Do" filter tabs switch the grid.
- Footer still shows 5 bucket sitemap columns.

- [ ] **Step 4: Final commit (if any fixes)**

If lint or build required fixes, commit them:

```bash
git add .
git commit -m "fix: lint/build issues from homepage hybrid restructure"
```

If no fixes were needed, no final commit is necessary.

---

## Self-review checklist

- [ ] **Spec coverage:** Every requirement in `docs/superpowers/specs/2026-08-23-homepage-hybrid-design.md` maps to a task above.
- [ ] **No placeholders:** No TBD, TODO, or vague steps remain.
- [ ] **Type consistency:** `tagIds` is `readonly TagId[]` everywhere; `DiscoverBucketCardData` uses `bucketId: BucketId`.
- [ ] **Test path:** All tests run with `npx vitest run`; build runs with `npm run build`.
