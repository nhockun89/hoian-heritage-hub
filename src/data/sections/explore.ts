import type { BucketTeaserData } from "../../domain/types";
import { discoverData } from "./discover";

/**
 * Explore bucket teaser. The heritage and nature cards derive their
 * title / image / editorial count from `discoverData` (single source);
 * hidden-gems and viewpoints are not discover categories, so they are
 * curated editorial cards here.
 */
const heritage = discoverData.categories.find((c) => c.id === "heritage");
const nature = discoverData.categories.find((c) => c.id === "nature");

export const exploreTeaserData: BucketTeaserData = {
  bucket: "explore",
  eyebrow: "Explore",
  title: "Discover Hoi An",
  description:
    "Heritage, nature, and the hidden corners worth seeking out — where to go and what's worth discovering.",
  featured: {
    id: "heritage-sites",
    title: heritage?.title ?? "Heritage Sites",
    tag: "Heritage & History",
    imageUrl:
      heritage?.imageUrl ??
      "https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80",
    count: `${heritage?.count ?? 12} sites`,
    description: heritage?.description,
  },
  cards: [
    {
      id: "nature",
      title: nature?.title ?? "Nature & Outdoors",
      tag: "Get outside",
      imageUrl:
        nature?.imageUrl ??
        "https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=600&q=80",
      count: `${nature?.count ?? 8} outdoor spots`,
    },
    {
      id: "hidden-gems",
      title: "Hidden Gems",
      tag: "Off the beaten path",
      imageUrl:
        "https://images.unsplash.com/photo-1600454309261-3dc9b7594592?w=600&q=80",
      description: "Secluded spots and local secrets the guidebooks miss.",
    },
    {
      id: "viewpoints",
      title: "Viewpoints",
      tag: "Photo worthy",
      imageUrl:
        "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=600&q=80",
      description: "The best rooftops, riverbanks, and golden-hour spots.",
    },
  ],
  exploreAll: "Explore All",
};
