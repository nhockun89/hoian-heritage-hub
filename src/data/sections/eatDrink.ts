import type { BucketTeaserData } from "../../domain/types";

export const eatDrinkTeaserData: BucketTeaserData = {
  bucket: "eat-drink",
  eyebrow: "Eat & Drink",
  title: "Savor the Story",
  description:
    "Signature dishes, café picks, and where to eat them — from street stalls to riverside tables.",
  featured: {
    id: "cao-lau",
    title: "Cao Lau",
    tag: "Signature Dish",
    imageUrl:
      "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&q=80",
    count: "$$",
    description:
      "The signature noodle dish, made with water from the ancient Ba Le Well.",
  },
  cards: [
    {
      id: "white-rose",
      title: "White Rose",
      tag: "Street Food",
      imageUrl:
        "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=600&q=80",
      count: "$$",
      description:
        "Delicate shrimp dumplings, a guarded family secret for generations.",
    },
    {
      id: "banh-mi",
      title: "Banh Mi Hoi An",
      tag: "Street Food",
      imageUrl:
        "https://images.unsplash.com/photo-1715925717159-92e29c32ad06?w=600&q=80",
      count: "$",
      description: "Crispy baguettes with savory pork and fresh local herbs.",
    },
    {
      id: "heritage-coffee",
      title: "Heritage Coffee",
      tag: "Café Pick",
      imageUrl:
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80",
      count: "$",
      description: "Slow-drip robusta at riverside rooftop cafés.",
    },
  ],
  exploreAll: "Explore All",
};
