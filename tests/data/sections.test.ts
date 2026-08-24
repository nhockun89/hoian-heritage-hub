import { describe, it, expect } from "vitest";
import { CATEGORIES } from "@/domain/taxonomy";
import { BUCKETS } from "@/domain/buckets";
import { findTagById } from "@/domain/tags";
import {
  discoverBucketData,
  discoverData,
  experiencesData,
  footerData,
  heroData,
} from "@/data/sections";

/**
 * Cross-reference invariants. The 7-element category vocabulary
 * is defined once in src/domain/taxonomy.ts. Every section that
 * references a category by its long name ("Heritage Sites",
 * "Food & Drink", …) must agree with that vocabulary. A typo
 * like "Heritage Site" (singular) would silently break the
 * experiences item-category cross-reference below.
 */

const FULL_NAMES = CATEGORIES.map((c) => c.full);
const SHORT_NAMES = CATEGORIES.map((c) => c.short);

describe("Section data cross-references", () => {
  it("heroData.searchCategories is ['All', ...all 5 bucket shorts]", () => {
    const [, ...rest] = heroData.searchCategories;
    expect(rest).toHaveLength(5);
    for (const b of BUCKETS) {
      expect(rest).toContain(b.short);
    }
  });

  it("discoverData.categories covers all 7 category ids", () => {
    const ids = discoverData.categories.map((c) => c.id);
    expect(ids.sort()).toEqual(CATEGORIES.map((c) => c.id).sort());
  });

  it("discoverData category counts match the CATEGORIES editorial counts", () => {
    for (const c of CATEGORIES) {
      const card = discoverData.categories.find((d) => d.id === c.id);
      expect(card?.count, `count mismatch for ${c.id}`).toBe(c.count);
    }
  });

  it("discoverData category full-title matches CATEGORIES full", () => {
    for (const c of CATEGORIES) {
      const card = discoverData.categories.find((d) => d.id === c.id);
      expect(card?.title, `title mismatch for ${c.id}`).toBe(c.full);
    }
  });

  it("every experiencesData item category matches a known full name (or 'All')", () => {
    const allowed = new Set(["All", ...FULL_NAMES]);
    for (const item of experiencesData.items) {
      expect(
        allowed.has(item.category),
        `unknown category "${item.category}" on experience "${item.title}"`,
      ).toBe(true);
    }
  });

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

  it("category short names are unique", () => {
    expect(new Set(SHORT_NAMES).size).toBe(7);
  });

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

  it("every non-all filter matches at least one experience", () => {
    for (const f of experiencesData.filters) {
      if (f.value !== "all") {
        const tagId = f.value;
        const matches = experiencesData.items.some((item) =>
          item.tagIds.includes(tagId),
        );
        expect(matches, `filter ${tagId} has no matching experiences`).toBe(true);
      }
    }
  });

  it("experience filter labels use shortName where set (compact chips)", () => {
    const expected: Record<string, string> = {
      all: "All",
      workshops: "Workshops",
      "food-experiences": "Food",
      nature: "Nature",
      "heritage-sites": "Heritage",
      "local-life": "Local Life",
    };
    for (const f of experiencesData.filters) {
      expect(f.label, `label for ${f.value}`).toBe(expected[f.value]);
    }
  });

  it("discoverBucketData cards match BUCKETS except stories", () => {
    const expected = BUCKETS.filter((b) => b.id !== "stories")
      .map((b) => b.id)
      .sort();
    const actual = discoverBucketData.cards.map((c) => c.bucketId).sort();
    expect(actual).toEqual(expected);
  });
});
