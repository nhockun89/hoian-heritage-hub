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
      expect(b.categoryIds.length, `${b.id} has no categories`).toBeGreaterThan(0);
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
