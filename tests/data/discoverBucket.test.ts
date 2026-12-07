import { describe, it, expect } from "vitest";
import { discoverBucketData } from "@/data/sections";
import { BUCKET_BY_ID } from "@/domain/buckets";
import { CATEGORY_BY_ID } from "@/domain/taxonomy";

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
      const primary = CATEGORY_BY_ID[BUCKET_BY_ID[card.bucketId].categoryIds[0]];
      expect(card.count, `${card.bucketId} count`).toBe(primary.count);
    }
  });
});
