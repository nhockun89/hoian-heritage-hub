import type { BucketTeaserData } from "../../domain/types";

export const staysTeaserData: BucketTeaserData = {
  bucket: "stays",
  eyebrow: "Places to Stay",
  title: "Where to Unwind",
  description:
    "Boutique hotels, homestays, and riverfront resorts — from family homestays to heritage waterfront.",
  featured: {
    id: "homestays",
    title: "Family Homestays",
    tag: "Local & authentic",
    imageUrl:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
    description:
      "Sleep with a local family, share breakfast and stories, and get insider tips.",
  },
  cards: [
    {
      id: "boutique-hotels",
      title: "Boutique Hotels",
      tag: "Design & detail",
      imageUrl:
        "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=600&q=80",
      description: "Stylish stays in restored shophouses.",
    },
    {
      id: "riverside",
      title: "Riverside Stays",
      tag: "Riverfront",
      imageUrl:
        "https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=600&q=80",
      description: "Wake up to lantern reflections on the Thu Bon.",
    },
    {
      id: "resorts",
      title: "An Bang Resorts",
      tag: "Beach escape",
      imageUrl:
        "https://images.unsplash.com/photo-1528127269322-539801943592?w=600&q=80",
      description: "Steps from the water, minutes from the old town.",
    },
  ],
  exploreAll: "Explore All",
};
