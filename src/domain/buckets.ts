/**
 * The 5 browse buckets.
 *
 * `BUCKETS` is the single source of truth for the 5 journeys a visitor
 * can take through the site (Explore, Eat & Drink, Experiences,
 * Places to Stay, Stories). Every surface that shows them as a "mini-
 * hub" — the hero pills, the nav dropdowns, the footer sitemap, the
 * homepage section taglines, and the per-bucket landing pages — derives
 * from here, so renaming or reordering a bucket is a one-file change.
 *
 * A bucket is a *browse-layer* concept, deliberately distinct from the
 * data axis:
 * - `categoryIds` groups Taxonomy entries (the 7 categories stay
 *   untouched — schema, filters, and counts hang off them). A category
 *   may appear in more than one bucket (e.g. `local-life` surfaces in
 *   both Eat & Drink via the night market and Stories).
 * - `subItemTagIds` are the nav dropdown / footer sub-items, each a
 *   tag id from `tags.ts` (never a second list). "Events this month"
 *   is intentionally absent — it is date-driven editorial
 *   (ThisMonthData), not a faceted tag.
 *
 * Two-axis model: Bucket = where the content *lives* in the nav;
 * `Tag.group` (tags.ts) = what the tag *means* semantically. They are
 * independent on purpose — `riverside` is a stay sub-item (bucket
 * `stays`) but a `scenery` facet (group).
 */

import type { CategoryId } from "./taxonomy";
import type { IconName } from "./types";
import type { TagId } from "./tags";

export type BucketId =
  | "explore"
  | "eat-drink"
  | "experiences"
  | "stays"
  | "stories";

export interface Bucket {
  /** Editorial key (also the slug). */
  readonly id: BucketId;
  /** Nav / footer / hero-pill label. */
  readonly short: string;
  /** Homepage section tagline. */
  readonly tagline: string;
  /** Material Symbols codepoint, e.g. "explore". */
  readonly icon: IconName;
  /** Categories this bucket surfaces (data axis — taxonomy.ts). */
  readonly categoryIds: readonly CategoryId[];
  /** Nav dropdown / footer sub-items — tag ids from TAGS. */
  readonly subItemTagIds: readonly TagId[];
}

export const BUCKETS: readonly Bucket[] = [
  {
    id: "explore",
    short: "Explore",
    tagline:
      "Where should you go? Heritage, nature, and the city's hidden corners.",
    icon: "explore",
    categoryIds: ["heritage", "nature"],
    subItemTagIds: [
      "heritage-sites",
      "neighborhoods",
      "nature",
      "hidden-gems",
      "viewpoints",
    ],
  },
  {
    id: "eat-drink",
    short: "Eat & Drink",
    tagline:
      "What to eat and where to eat it — from street stalls to riverside tables.",
    icon: "restaurant",
    categoryIds: ["food", "local-life"],
    subItemTagIds: [
      "signature-dishes",
      "cafes",
      "restaurants",
      "bars",
      "night-market",
    ],
  },
  {
    id: "experiences",
    short: "Experiences",
    tagline:
      "What can you actually do — workshops, tours, festivals, hands-on craft.",
    icon: "directions_bike",
    categoryIds: ["activities", "arts"],
    subItemTagIds: ["workshops", "festivals", "guided-tours"],
  },
  {
    id: "stays",
    short: "Places to Stay",
    tagline:
      "Where would you enjoy staying — homestays, boutique hotels, riverfront resorts.",
    icon: "hotel",
    categoryIds: ["stays"],
    subItemTagIds: ["homestays", "boutique-hotels", "riverside", "resorts"],
  },
  {
    id: "stories",
    short: "Stories",
    tagline:
      "Why Hoi An is interesting — local life, history, guides, and itineraries.",
    icon: "menu_book",
    categoryIds: ["local-life", "heritage"],
    subItemTagIds: ["local-life", "history", "travel-guides", "itineraries"],
  },
] as const;

export const BUCKET_BY_ID: Readonly<Record<BucketId, Bucket>> = Object.freeze(
  Object.fromEntries(BUCKETS.map((b) => [b.id, b])) as Record<BucketId, Bucket>,
);

export function findBucketById(id: string): Bucket | undefined {
  return (BUCKET_BY_ID as Record<string, Bucket | undefined>)[id];
}

/** Buckets that surface a given category (a category may belong to more than one). */
export function findBucketsForCategory(categoryId: CategoryId): readonly Bucket[] {
  return BUCKETS.filter((b) => b.categoryIds.includes(categoryId));
}