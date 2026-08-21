import { BUCKET_BY_ID } from "../domain/buckets";
import { CATEGORY_BY_ID } from "../domain/taxonomy";
import { tokensFor } from "../domain/tokens";
import type { BucketTeaserData } from "../domain/types";
import { Reveal } from "./Reveal";

interface BucketTeaserSectionProps {
  readonly data: BucketTeaserData;
}

/**
 * The shared "bucket section anatomy" (DESIGN_NOTES §1): eyebrow →
 * title → description → featured anchor card → 3-card grid → "Explore
 * All" link. One template drives all five homepage bucket sections.
 * The accent swatches derive from the bucket's primary category color
 * theme via `tokensFor`, so no hardcoded colors.
 */
export default function BucketTeaserSection({ data }: BucketTeaserSectionProps) {
  const bucket = BUCKET_BY_ID[data.bucket];
  const accent = tokensFor(CATEGORY_BY_ID[bucket.categoryIds[0]].color);

  return (
    <section className="py-section-gap px-margin-mobile md:px-margin-desktop">
      <div className="max-w-7xl mx-auto">
        <Reveal className="text-center max-w-3xl mx-auto mb-16">
          <span
            className={`flex items-center justify-center gap-2 font-label uppercase tracking-widest mb-4 ${accent.ink}`}
          >
            <span className="material-symbols-outlined">{bucket.icon}</span>
            {data.eyebrow}
          </span>
          <h2 className="font-headline text-display-lg-mobile md:text-5xl text-on-surface mb-6">
            {data.title}
          </h2>
          <p className="text-on-surface-variant text-lg leading-relaxed">
            {data.description}
          </p>
        </Reveal>

        {/* Featured anchor card */}
        <Reveal className="group relative rounded-[32px] overflow-hidden mb-gutter">
          <img
            className="w-full h-[420px] object-cover transition-transform duration-700 group-hover:scale-105"
            src={data.featured.imageUrl}
            alt={data.featured.title}
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"></div>
          <div className="absolute bottom-8 left-8 right-8">
            <span
              className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-3 ${accent.tag}`}
            >
              {data.featured.tag}
            </span>
            <h3 className="font-headline text-3xl text-white mb-2">
              {data.featured.title}
            </h3>
            {data.featured.count && (
              <span className="text-white/70 text-sm">{data.featured.count}</span>
            )}
            {data.featured.description && (
              <p className="text-white/80 mt-2 max-w-2xl">
                {data.featured.description}
              </p>
            )}
          </div>
        </Reveal>

        {/* Grid cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
          {data.cards.map((card, index) => (
            <Reveal
              key={card.id}
              delay={index * 100}
              className="group bg-surface-container-low rounded-3xl p-8 hover:shadow-lg transition-all duration-500 hover:-translate-y-1"
            >
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-6">
                <img
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  src={card.imageUrl}
                  alt={card.title}
                  loading="lazy"
                />
              </div>
              <span
                className={`text-xs font-medium px-2.5 py-1 rounded-full ${accent.swatch}`}
              >
                {card.tag}
              </span>
              <h4 className="font-headline text-xl text-on-surface mt-3 mb-2">
                {card.title}
              </h4>
              {card.count && (
                <span className="text-xs text-on-surface-variant">{card.count}</span>
              )}
              {card.description && (
                <p className="text-sm text-on-surface-variant mt-2 line-clamp-2">
                  {card.description}
                </p>
              )}
            </Reveal>
          ))}
        </div>

        <Reveal className="text-center mt-12">
          <button
            onClick={(e) => e.preventDefault()}
            className="group inline-flex items-center gap-2 text-on-surface-variant font-bold text-lg hover:text-tertiary transition-colors"
          >
            <span className="border-b-2 border-transparent group-hover:border-current transition-all">
              {data.exploreAll}
            </span>
            <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">
              arrow_forward
            </span>
          </button>
        </Reveal>
      </div>
    </section>
  );
}
