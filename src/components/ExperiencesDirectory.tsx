import { useState } from "react";
import { Link } from "react-router-dom";
import { experiencesData } from "../data/sections";
import type { TagId } from "../domain/tags";
import { CATEGORY_BY_ID } from "../domain/taxonomy";
import { CATEGORY_ROUTES } from "../lib/routes";
import { Reveal } from "./Reveal";

/**
 * The "What Can You Actually Do" section: a dense, filterable grid of
 * experience cards (image, duration, price, "Learn More"). The filter
 * tabs are tag-driven (all, workshops, food-experiences, nature,
 * heritage-sites, local-life). This is the "pick an activity" pair to
 * `DiscoverSection`'s "choose a journey" — cool background, compact
 * cards, no overlays.
 */
export default function ExperiencesDirectory() {
  const [activeFilter, setActiveFilter] = useState<"all" | TagId>("all");

  const filteredItems =
    activeFilter === "all"
      ? experiencesData.items
      : experiencesData.items.filter((item) =>
          item.tagIds.includes(activeFilter),
        );

  return (
    <section className="py-section-gap px-margin-mobile md:px-margin-desktop bg-surface-cool">
      <div className="max-w-7xl mx-auto">
        <Reveal className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-secondary font-label uppercase tracking-widest mb-4 block">
            {experiencesData.subtitle}
          </span>
          <h2 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface mb-6">
            {experiencesData.title}
          </h2>
          <p className="text-on-surface-variant text-lg leading-relaxed">
            {experiencesData.description}
          </p>
        </Reveal>

        <Reveal className="flex justify-center gap-2 mb-12 overflow-x-auto pb-2">
          {experiencesData.filters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setActiveFilter(filter.value)}
              aria-pressed={activeFilter === filter.value}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                activeFilter === filter.value
                  ? "bg-secondary text-white shadow-md"
                  : "bg-white text-on-surface-variant hover:bg-white/80"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
          {filteredItems.map((item, index) => (
            <Reveal
              key={item.id}
              delay={(index % 3) * 100}
              className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                />
                <div className="absolute top-3 left-3">
                  <span className="inline-block px-2.5 py-1 rounded-full bg-white/90 text-xs font-bold text-on-surface">
                    {item.tag}
                  </span>
                </div>
                <div className="absolute top-3 right-3">
                  <span className="inline-block px-2.5 py-1 rounded-full bg-on-background/50 text-white text-xs font-medium backdrop-blur-sm">
                    {item.duration}
                  </span>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-surface-container-low text-secondary">
                    {CATEGORY_BY_ID[item.categoryId].full}
                  </span>
                  <span className="text-xs text-on-surface-variant">{item.price}</span>
                </div>

                <h3 className="font-headline text-lg text-on-surface mb-2 group-hover:text-secondary transition-colors">
                  {item.title}
                </h3>

                <p className="text-sm text-on-surface-variant mb-4 line-clamp-2">
                  {item.howTo}
                </p>

                <Link
                  to={CATEGORY_ROUTES[item.categoryId]}
                  className="block w-full text-center bg-secondary/10 text-secondary px-4 py-2.5 rounded-lg text-sm font-bold hover:bg-secondary hover:text-white transition-all btn-hover"
                  aria-label={`View activity: ${item.title}`}
                >
                  View activity
                </Link>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="text-center mt-12">
          <Link to="/activities" className="group inline-flex items-center gap-2 text-secondary font-bold text-lg hover:text-on-secondary-container transition-colors">
            <span className="border-b-2 border-transparent group-hover:border-secondary transition-all">
              View All Experiences
            </span>
            <span
              aria-hidden="true"
              className="material-symbols-outlined group-hover:translate-x-1 transition-transform"
            >
              arrow_forward
            </span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
