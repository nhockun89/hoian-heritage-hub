import type { HeroData } from "../../domain/types";
import { BUCKETS } from "../../domain/buckets";

export const heroData: HeroData = {
  subtitle: "Where Every Wall Has A Story",
  title:
    "Journey through the sun-drenched streets of a living museum, where ancient whispers meet the vibrant energy of the Thu Bon River.",
  ctaPrimary: "Explore Heritage",
  ctaSecondary: "Plan Your Visit",
  imageUrl:
    "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=1920&q=80",
  searchCategories: ["All", ...BUCKETS.map((b) => b.short)],
};
