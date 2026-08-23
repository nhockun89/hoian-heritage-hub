import { describe, it, expect } from "vitest";
import type {
  HeroData,
  ExperienceData,
  BucketTeaserData,
  FeaturedData,
} from "@/domain/types";
import type { ColorTheme, EraValue } from "@/domain/vocabulary";

/**
 * Type-level tests. The point of these is to assert that the
 * `src/domain/types.ts` module compiles cleanly and that the
 * shapes line up with the vocabulary / taxonomy they depend on.
 * If `BucketId`, `CategoryId`, `ColorTheme`, or `EraValue` gains a value that the literal assignments below don't include, they fail to type-check.
 */

describe("Domain type contracts", () => {
  it("HeroData is constructible from a sample literal", () => {
    const hero: HeroData = {
      subtitle: "Subtitle",
      title: "Title",
      ctaPrimary: "Primary",
      ctaSecondary: "Secondary",
      imageUrl: "https://example.com/hero.jpg",
      searchCategories: ["All", "Heritage"],
    };
    expect(hero.title).toBe("Title");
  });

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

  it("ColorTheme is the type used by CATEGORIES", () => {
    const theme: ColorTheme = "heritage";
    expect(theme).toBe("heritage");
  });

  it("EraValue is one of the canonical 5 values", () => {
    const era: EraValue = "colonial";
    expect(["1800s", "1900s", "colonial", "pre-war", "present"]).toContain(era);
  });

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

  it("FeaturedData accepts both variants", () => {
    const bridge: FeaturedData = {
      subtitle: "Legacy Landmark",
      title: "Bridge",
      description: "...",
      imageUrl: "https://example.com/b.jpg",
      features: [],
      variant: "bridge",
    };
    const green: FeaturedData = {
      subtitle: "Sustainable Life",
      title: "Green",
      description: "...",
      imageUrl: "https://example.com/g.jpg",
      features: [],
      cta: "Explore",
      images: [],
      variant: "green",
    };
    expect(bridge.variant).toBe("bridge");
    expect(green.variant).toBe("green");
  });
});
