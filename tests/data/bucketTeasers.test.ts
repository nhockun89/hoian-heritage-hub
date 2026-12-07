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
