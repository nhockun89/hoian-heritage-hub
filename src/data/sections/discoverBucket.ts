import { BUCKET_BY_ID } from "../../domain/buckets";
import { CATEGORY_BY_ID } from "../../domain/taxonomy";
import { tokensFor } from "../../domain/tokens";
import type { DiscoverBucketData } from "../../domain/types";

const DISCOVER_BUCKETS = [
  "explore",
  "eat-drink",
  "experiences",
  "stays",
] as const;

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
