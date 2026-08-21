import { useState, useEffect } from 'react';
import { BUCKETS } from '../domain/buckets';
import { findTagById } from '../domain/tags';

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = BUCKETS.map((bucket) => ({
    id: bucket.id,
    label: bucket.short,
    icon: bucket.icon,
    subItems: bucket.subItemTagIds.map((id) => findTagById(id)?.name ?? id),
  }));

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 px-8 flex justify-between items-center transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md py-4 shadow-sm'
          : 'bg-[#faf9f5]/95 backdrop-blur-md py-6 shadow-sm'
      }`}
    >
      <div className="flex items-center gap-2 group cursor-pointer">
        <span className="font-headline text-3xl font-bold text-[#815000] transition-colors group-hover:text-[#5a3a00]">
          Hoi An Heritage
        </span>
      </div>

      <nav className="hidden md:flex items-center gap-10">
        {navItems.map((item) => (
          <div key={item.id} className="relative group">
            <a
              href="#"
              title={item.label}
              onClick={(e) => e.preventDefault()}
              className="flex items-center gap-1 font-medium transition-all py-1 text-lg text-gray-600 hover:text-[#815000]"
            >
              {item.label}
              <span className="material-symbols-outlined text-base">arrow_drop_down</span>
            </a>
            <div className="absolute top-full left-0 pt-3 opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 z-50">
              <div className="bg-white rounded-2xl shadow-xl p-4 min-w-[200px]">
                {item.subItems.map((name) => (
                  <a
                    key={name}
                    href="#"
                    onClick={(e) => e.preventDefault()}
                    className="block px-3 py-2 text-sm text-gray-600 hover:text-[#815000] hover:bg-[#faf9f5] rounded-lg"
                  >
                    {name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        ))}
      </nav>

      <div className="flex items-center gap-4">
        <div className="hidden lg:flex items-center bg-gray-100 rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-[#815000]/20 transition-all">
          <span className="material-symbols-outlined text-gray-400 text-sm mr-2">
            search
          </span>
          <input
            className="bg-transparent border-none focus:ring-0 text-sm w-28 placeholder:text-gray-400 outline-none"
            placeholder="Search experien..."
            type="text"
          />
        </div>
        <button className="material-symbols-outlined text-[#815000] hover:text-[#5a3a00] transition-colors text-xl">
          person
        </button>
        <button className="bg-[#815000] text-white px-6 py-3 rounded-sm text-base font-semibold hover:bg-[#5a3a00] transition-all duration-300">
          Plan a Trip
        </button>
      </div>
    </header>
  );
}
