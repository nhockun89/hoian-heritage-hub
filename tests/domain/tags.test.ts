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
