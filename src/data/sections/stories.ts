import type { BucketTeaserData } from "../../domain/types";
import { featuredData } from "./featured";
import { itineraryData } from "./itinerary";
import { localSecretsData } from "./localSecrets";

const bridge = featuredData.find((d) => d.variant === "bridge");
const day = itineraryData.days[0];

export const storiesTeaserData: BucketTeaserData = {
  bucket: "stories",
  eyebrow: "Stories",
  title: "Why Hoi An Is Interesting",
  description:
    "The stories behind the places, food, and traditions — local life, history, guides, and itineraries.",
  featured: {
    id: "whispers-of-the-ancient-bridge",
    title: bridge?.title ?? "Whispers of the Ancient Bridge",
    tag: "History",
    imageUrl:
      bridge?.imageUrl ??
      "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800&q=80",
    description: bridge?.description,
  },
  cards: [
    {
      id: "how-to-spend-24-hours",
      title: "How to Spend 24 Hours",
      tag: "Itinerary",
      imageUrl:
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&q=80",
      count: `${day?.timeline.length ?? 9} stops, dawn to night`,
    },
    {
      id: "what-the-guidebooks-miss",
      title: localSecretsData.title,
      tag: "Local Life",
      imageUrl:
        "https://images.unsplash.com/photo-1600454309261-3dc9b7594592?w=600&q=80",
      count: `${localSecretsData.secrets.length} local secrets`,
    },
    {
      id: "night-market",
      title: "Night Market Flavors",
      tag: "Local Life",
      imageUrl:
        "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&q=80",
      description: "Over 50 street food stalls line the river from 5 PM.",
    },
  ],
  exploreAll: "All Stories",
};
