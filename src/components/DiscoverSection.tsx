import { Link } from "react-router-dom";
import { discoverBucketData } from "../data/sections";
import { BUCKET_ROUTES } from "../lib/routes";
import { Reveal } from "./Reveal";

const spanClasses = [
  "lg:col-span-1 lg:row-span-2",
  "lg:col-span-1 lg:row-span-1",
  "lg:col-span-1 lg:row-span-1",
  "lg:col-span-2 lg:row-span-1",
];

/**
 * The "Discover Your Path" section: 4 immersive bucket cards
 * (Explore, Eat & Drink, Experiences, Places to Stay). Stories is
 * excluded — it is a storytelling destination, not a discovery path.
 *
 * Desktop uses a 3-column bento: one tall card, two small cards, and
 * one wide card. This breaks the generic equal-width grid while still
 * presenting all four journeys clearly.
 */
export default function DiscoverSection() {
  return (
    <section className="py-section-gap px-margin-mobile md:px-margin-desktop bg-surface-container-low">
      <div className="max-w-7xl mx-auto">
        <Reveal className="text-center mb-16">
          <h2 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface mb-4">
            {discoverBucketData.title}
          </h2>
          <div className="w-24 h-0.5 bg-outline mx-auto transition-all duration-700"></div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2 gap-gutter auto-rows-fr">
          {discoverBucketData.cards.map((card, index) => (
            <Reveal
              key={card.bucketId}
              delay={index * 100}
              className={`group relative h-full min-h-[320px] rounded-[16px] overflow-hidden hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 ${spanClasses[index]}`}
            >
              <Link
                to={BUCKET_ROUTES[card.bucketId]}
                className="absolute inset-0 z-10"
                aria-label={`${card.title}: ${card.cta}`}
              >
              </Link>
              <img
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                src={card.imageUrl}
                alt={card.title}
                loading={index === 0 ? "eager" : "lazy"}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-on-background/90 via-on-background/30 to-transparent"></div>
              <div className="absolute bottom-6 left-6 right-6 z-10 transition-transform duration-500 group-hover:translate-y-[-8px] pointer-events-none">
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${card.tagColor}`}
                  >
                    {card.count} places
                  </span>
                </div>
                <h3 className="font-headline text-2xl text-white mb-2">
                  {card.title}
                </h3>
                <p className="text-white/80 text-sm opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-500 mb-3">
                  {card.description}
                </p>
                <span className="inline-flex items-center gap-1 text-[#f4d03f] text-sm font-medium opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-500">
                  {card.cta}
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">arrow_forward</span>
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
