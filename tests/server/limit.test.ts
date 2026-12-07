import { describe, expect, it } from "vitest";
import { parseLimit } from "../../server/src/limit";

describe("parseLimit", () => {
  it("defaults to 20 when absent or blank", () => {
    expect(parseLimit(undefined)).toBe(20);
    expect(parseLimit("")).toBe(20);
    expect(parseLimit("   ")).toBe(20);
  });

  it("clamps to 1..100", () => {
    expect(parseLimit("0")).toBe(1);
    expect(parseLimit("-5")).toBe(1);
    expect(parseLimit("101")).toBe(100);
    expect(parseLimit("250")).toBe(100);
  });

  it("truncates and falls back on non-numeric input", () => {
    expect(parseLimit("7.9")).toBe(7);
    expect(parseLimit("abc")).toBe(20);
    expect(parseLimit(null)).toBe(20);
  });
});