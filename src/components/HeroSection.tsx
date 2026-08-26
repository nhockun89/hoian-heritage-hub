import { heroData } from '../data/mockData';

export default function HeroSection() {
  return (
    <section className="relative min-h-[65vh] w-full flex items-center justify-start overflow-hidden mt-16">
      <div className="absolute inset-0 z-0">
        <img
          className="w-full h-full object-cover scale-110 animate-breath"
          src={heroData.imageUrl}
          alt="Hoi An Ancient Town"
        />
        <div className="absolute inset-0 bg-on-background/40"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-on-background/70 via-on-background/30 to-transparent"></div>
      </div>

      <div className="relative z-10 px-margin-mobile md:px-margin-desktop w-full max-w-3xl text-left">
        <span className="text-white/80 font-label uppercase tracking-[0.2em] mb-4 block text-sm reveal-on-scroll hero-stagger-1 is-visible">
          {heroData.subtitle}
        </span>
        <h1 className="font-headline text-3xl md:text-4xl lg:text-5xl text-white mb-8 leading-tight reveal-on-scroll hero-stagger-2 is-visible">
          {heroData.title}
        </h1>

        <div className="reveal-on-scroll hero-stagger-3 is-visible">
          <button
            onClick={(e) => e.preventDefault()}
            className="bg-primary-container text-on-primary-fixed px-8 py-3 rounded-lg font-bold text-base hover:bg-[#e7c433] transition-all duration-300 btn-hover shadow-lg"
          >
            {heroData.ctaPrimary}
          </button>

          <div className="mt-8 flex flex-wrap gap-2">
            {heroData.searchCategories.slice(1).map((category) => (
              <span
                key={category}
                className="px-3 py-1 rounded-full text-xs font-medium bg-white/15 text-white border border-white/20 backdrop-blur-sm"
              >
                {category}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
