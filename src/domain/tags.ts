/**
 * Canonical tag vocabulary for the site.
 *
 * `TAGS` is the single source of truth for every tag a place (or a
 * story card) can carry. One definition feeds six surfaces at once:
 * nav dropdown sub-items, hero pills, footer sitemap, bucket teaser
 * sections, filter chips, and the `?tag=` URL parameter. The bucket
 * sub-structures in `./buckets.ts` reference these ids, so there is
 * no second list anywhere.
 *
 * Two-axis model:
 * - `Bucket` (buckets.ts) is where the tag *lives* in the nav — the
 *   browse layer.
 * - `Tag.group` here is what the tag *means* semantically — the facet
 *   vocabulary from the ideas doc (docs/tag-bucket-ideas.txt):
 *   landmark, discovery, scenery, atmosphere, practical, food,
 *   occasion, activity, stay, heritage-influence, neighborhood, era,
 *   story. The two are independent (`riverside` is a stay sub-item
 *   but a `scenery` facet).
 *
 * Relationship to the database:
 * - `TagType` is derived from `TAG_TYPES` (vocabulary.ts), which a
 *   snapshot test (tests/db/vocabulary.test.ts) keeps in sync with
 *   the `tags_type_check` SQL CHECK.
 * - The `tags` table is seeded with a *subset* of these rows today
 *   (00002: unesco, japanese, chinese, colonial, family-owned;
 *   00006: the 6 neighborhood tags). The remaining ids are the
 *   forward-looking editorial set the data layer will seed when
 *   bucket landing pages are built.
 * - `ERA_TAGS` is *derived* from `ERA_VALUES` (not hand-listed) so
 *   era tags can never drift from the era vocabulary.
 *
 * Adding a tag: add the id to the `TagId` union, add a `Tag` entry
 * here (assigning a `group`), and — if it should exist in the
 * database — add a seed row in a migration (and, if it's a new
 * *type*, extend `TAG_TYPES` + the CHECK the documented way).
 */

import type { TagType } from "./vocabulary";
import { ERA_VALUES } from "./vocabulary";
import type { IconName } from "./types";

/**
 * The facet groups from the ideas doc (docs/tag-bucket-ideas.txt),
 * pruned to what the site distinguishes today. `Tag.group` is one of
 * these. The groups are a display/editorial construct on top of the
 * database's 4 `TagType`s — they are not a new DB enum.
 */
export const TAG_GROUPS = [
  "landmark",
  "discovery",
  "scenery",
  "atmosphere",
  "practical",
  "food",
  "occasion",
  "activity",
  "stay",
  "heritage-influence",
  "neighborhood",
  "era",
  "story",
] as const;
export type TagGroup = (typeof TAG_GROUPS)[number];

/**
 * Every tag id in the system. Stays manually enumerated (like
 * `CategoryId` in taxonomy.ts) so the compiler catches dangling
 * references. `era` ids mirror `ERA_VALUES`; everything else is
 * editorial.
 */
export type TagId =
  // Explore
  | "heritage-sites"
  | "neighborhoods"
  | "nature"
  | "hidden-gems"
  | "viewpoints"
  // Eat & Drink
  | "signature-dishes"
  | "food-experiences"
  | "cafes"
  | "restaurants"
  | "bars"
  | "night-market"
  // Experiences
  | "workshops"
  | "festivals"
  | "guided-tours"
  // Places to Stay
  | "homestays"
  | "boutique-hotels"
  | "riverside"
  | "resorts"
  // Stories (content-kinds as tags, see buckets.ts)
  | "local-life"
  | "history"
  | "travel-guides"
  | "itineraries"
  // Seed extras (00002) — vibe & attribute facets
  | "unesco"
  | "japanese"
  | "chinese"
  | "family-owned"
  // Neighborhoods (00006)
  | "old-town"
  | "an-hoi"
  | "cam-thanh"
  | "an-bang"
  | "tra-que"
  | "cam-kim"
  // Era (derived from ERA_VALUES — see ERA_TAGS below)
  | "1800s"
  | "1900s"
  | "colonial"
  | "pre-war"
  | "present";

export interface Tag {
  readonly id: TagId;
  /** Human label shown in nav dropdowns, chips, footer, filters. */
  readonly name: string;
  /** Optional shorter label for compact surfaces (filter chips, pills).
   *  Falls back to `name` when absent. */
  readonly shortName?: string;
  /** URL-safe id used in `?tag=` params; same value as `id` today. */
  readonly slug: string;
  readonly type: TagType;
  /** Semantic facet group (see TAG_GROUPS). */
  readonly group: TagGroup;
  /** Material Symbols codepoint, e.g. "local_cafe". */
  readonly icon: IconName;
}

const tag = (
  id: TagId,
  name: string,
  type: TagType,
  group: TagGroup,
  icon: IconName,
  shortName?: string,
): Tag => ({
  id,
  name,
  shortName,
  slug: id,
  type,
  group,
  icon,
});

/**
 * The canonical tag list. Grouped by owning bucket in the file so the
 * approved nav sub-structures (docs/DESIGN_NOTES.md §1) are visible in
 * one place; `buckets.ts` references these ids for the dropdowns. The
 * `group` field is the semantic facet (see TAG_GROUPS).
 *
 * "Events this month" is intentionally absent — it is date-driven
 * editorial (ThisMonthData), not a faceted tag.
 */
export const TAGS: readonly Tag[] = [
  // Explore
  tag("heritage-sites", "Heritage Sites", "theme", "landmark", "temple_buddhist", "Heritage"),
  tag("neighborhoods", "Neighborhoods", "theme", "landmark", "location_city"),
  tag("nature", "Nature & Outdoors", "theme", "landmark", "forest", "Nature"),
  tag("hidden-gems", "Hidden Gems", "theme", "discovery", "diamond"),
  tag("viewpoints", "Viewpoints", "theme", "scenery", "landscape"),
  // Eat & Drink
  tag("signature-dishes", "Signature Dishes", "feature", "food", "ramen_dining"),
  tag("food-experiences", "Food Experiences", "feature", "food", "restaurant", "Food"),
  tag("cafes", "Cafés", "feature", "food", "local_cafe"),
  tag("restaurants", "Restaurants", "feature", "food", "restaurant"),
  tag("bars", "Bars", "feature", "food", "local_bar"),
  tag("night-market", "Night Market", "feature", "food", "nightlife"),
  // Experiences
  tag("workshops", "Workshops", "feature", "activity", "palette"),
  tag("festivals", "Festivals", "feature", "activity", "celebration"),
  tag("guided-tours", "Guided Tours", "feature", "activity", "tour"),
  // Places to Stay
  tag("homestays", "Homestays", "feature", "stay", "home"),
  tag("boutique-hotels", "Boutique Hotels", "feature", "stay", "apartment"),
  tag("riverside", "Riverside", "feature", "scenery", "waves"),
  tag("resorts", "Resorts", "feature", "stay", "beach_access"),
  // Stories (content kinds surfaced as facetable tags)
  tag("local-life", "Local Life", "theme", "story", "groups"),
  tag("history", "History", "theme", "story", "menu_book"),
  tag("travel-guides", "Travel Guides", "feature", "story", "map"),
  tag("itineraries", "Itineraries", "feature", "story", "route"),
  // Seed extras — vibe & attribute facets (00002)
  tag("unesco", "UNESCO World Heritage", "theme", "heritage-influence", "workspace_premium"),
  tag("japanese", "Japanese Influence", "theme", "heritage-influence", "japan"),
  tag("chinese", "Chinese Influence", "theme", "heritage-influence", "china"),
  tag("family-owned", "Family-Owned", "feature", "practical", "storefront"),
  // Neighborhoods (00006)
  tag("old-town", "Old Town", "neighborhood", "neighborhood", "location_city"),
  tag("an-hoi", "An Hoi", "neighborhood", "neighborhood", "directions_boat"),
  tag("cam-thanh", "Cam Thanh", "neighborhood", "neighborhood", "forest"),
  tag("an-bang", "An Bang", "neighborhood", "neighborhood", "beach_access"),
  tag("tra-que", "Tra Que", "neighborhood", "neighborhood", "eco"),
  tag("cam-kim", "Cam Kim", "neighborhood", "neighborhood", "carpenter"),
];

/**
 * Era tags, derived from `ERA_VALUES` so they can never drift from
 * the era vocabulary. `id` is the era value itself; the seed's
 * `colonial` row matches this id.
 */
export const ERA_TAGS: readonly Tag[] = ERA_VALUES.map((value) => ({
  id: value as TagId,
  name: value.charAt(0).toUpperCase() + value.slice(1),
  slug: value,
  type: "era" as TagType,
  group: "era",
  icon: "history",
}));

export const TAG_BY_ID: Readonly<Record<TagId, Tag>> = Object.freeze(
  Object.fromEntries(TAGS.map((t) => [t.id, t])) as Record<TagId, Tag>,
);

export function findTagById(id: string): Tag | undefined {
  return (TAG_BY_ID as Record<string, Tag | undefined>)[id];
}

export function findTagsByType(type: TagType): readonly Tag[] {
  return TAGS.filter((t) => t.type === type);
}

export function findTagsByGroup(group: TagGroup): readonly Tag[] {
  return TAGS.filter((t) => t.group === group);
}