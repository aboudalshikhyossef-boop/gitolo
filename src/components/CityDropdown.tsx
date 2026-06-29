import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, ChevronDown } from 'lucide-react';

const CITIES = ['كل المدن', 'دمشق', 'حلب', 'حمص', 'اللاذقية', 'حماة', 'طرطوس'];

export function CityDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState(() => {
    return localStorage.getItem('selected_city') || CITIES[0];
  });
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    localStorage.setItem('selected_city', city);
    window.dispatchEvent(new CustomEvent('city_changed', { detail: city }));
    setIsOpen(false);
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="hidden sm:flex items-center gap-2 text-white/70 hover:text-white transition-colors group cursor-pointer"
      >
        <MapPin className={`w-4 h-4 smooth-transition ${isOpen ? 'text-[#00d2ff]' : 'group-hover:text-[#00d2ff]'}`} />
        <span className="text-sm font-medium font-sans">{selectedCity}</span>
        <ChevronDown className={`w-4 h-4 smooth-transition ${isOpen ? 'rotate-180 opacity-100' : 'opacity-50 group-hover:opacity-100'}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-full right-0 mt-4 w-48 bg-[rgba(10,25,47,0.5)] backdrop-blur-2xl rounded-2xl py-2 z-50 border border-white/20 shadow-[0_20px_50px_rgba(0,210,255,0.15)] origin-top"
            dir="rtl"
          >
            {CITIES.map((city) => (
              <button
                key={city}
                onClick={() => handleCityChange(city)}
                className={`w-full text-right px-4 py-2.5 text-sm font-semibold bg-transparent hover:bg-[#00d2ff]/15 hover:text-[#00d2ff] hover:shadow-[0_0_15px_rgba(0,210,255,0.1)] transition-all duration-200 cursor-pointer ${
                  selectedCity === city ? 'text-[#00d2ff] bg-[#00d2ff]/10!' : 'text-white/70'
                }`}
              >
                {city}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
