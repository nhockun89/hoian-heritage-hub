import type { FooterData } from "../../domain/types";
import { BUCKETS } from "../../domain/buckets";
import { findTagById } from "../../domain/tags";

export const footerData: FooterData = {
  brand: "Hoi An Heritage",
  tagline:
    "A living museum of Japanese, Chinese, and European fusion on the Thu Bon River.",
  copyright: `© ${new Date().getFullYear()} Hoi An Heritage. Made for wanderers, by wanderers.`,
  buckets: BUCKETS.map((b) => ({
    title: b.short,
    links: b.subItemTagIds.map((id) => findTagById(id)?.name ?? id),
  })),
  plan: ["24-Hour Itinerary", "Weekend Guide", "Before You Go", "Local Secrets"],
  contact: [
    { icon: "location_on", text: "Old Town, Hoi An, VN" },
    { icon: "mail", text: "hello@hoianheritage.vn" },
    { icon: "call", text: "+84 235 123 456" },
  ],
  socials: [
    { name: "Instagram", href: "#" },
    { name: "Facebook", href: "#" },
    { name: "X", href: "#" },
  ],
  popularTags: [
    "Japanese Bridge",
    "Cao Lau",
    "Basket Boats",
    "Silk Lanterns",
    "Cooking Class",
    "Old Town",
    "Thu Bon River",
    "Night Market",
  ],
};
