import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Heritage', path: '/heritage' },
    { label: 'Food', path: '/food' },
    { label: 'Nature', path: '/nature' },
    { label: 'Arts', path: '/arts' },
    { label: 'Activities', path: '/activities' },
    { label: 'Local Life', path: '/local-life' },
    { label: 'Stays', path: '/stays' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 px-6 xl:px-8 flex justify-between items-center transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md py-4 shadow-sm'
          : 'bg-[#faf9f5]/95 backdrop-blur-md py-6 shadow-sm'
      }`}
    >
      <Link to="/" className="flex items-center gap-2 group cursor-pointer">
        <span className="font-headline text-2xl xl:text-3xl font-bold text-[#815000] transition-colors group-hover:text-[#5a3a00]">
          Hoi An Heritage
        </span>
      </Link>

      <nav className="hidden md:flex items-center gap-4 lg:gap-6 xl:gap-10">
        {navLinks.map((link) => (
          <Link
            key={link.label}
            to={link.path}
            className={`font-medium transition-all py-1 text-sm lg:text-base xl:text-lg ${
              location.pathname === link.path
                ? 'text-[#815000] border-b-2 border-[#815000]'
                : 'text-gray-600 hover:text-[#815000]'
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-4">
        <div className="hidden lg:flex items-center bg-gray-100 rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-[#815000]/20 transition-all">
          <span className="material-symbols-outlined text-gray-400 text-sm mr-2">search</span>
          <input
            className="bg-transparent border-none focus:ring-0 text-sm w-28 placeholder:text-gray-400 outline-none"
            placeholder="Search food..."
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim()) {
                navigate(`/food?q=${encodeURIComponent(query.trim())}`);
              }
            }}
          />
        </div>
        <Link
          to="/activities"
          className="bg-[#815000] text-white px-5 py-3 rounded-sm text-sm xl:text-base font-semibold hover:bg-[#5a3a00] transition-all duration-300"
        >
          Plan a Trip
        </Link>
      </div>
    </header>
  );
}