import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';

interface Option {
  value: string;
  label: string;
}

interface GlassCustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: (string | Option)[];
  className?: string;
  id?: string;
}

export function GlassCustomSelect({ value, onChange, options, className = '', id }: GlassCustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const normalizedOptions = options.map(opt => {
    if (typeof opt === 'string') {
      return { value: opt, label: opt };
    }
    return opt;
  });

  const selectedOption = normalizedOptions.find(opt => opt.value === value) || { value, label: value };

  return (
    <div className={`relative ${isOpen ? 'z-[100]' : 'z-10'} ${className}`} ref={containerRef} id={id}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between text-right px-4 py-3 bg-[rgba(10,25,47,0.5)] backdrop-blur-xl border rounded-xl font-bold text-white transition-all duration-300 ease-out cursor-pointer ${
          isOpen ? 'border-[#00d2ff] shadow-[0_0_15px_rgba(0,210,255,0.35)] bg-black/30' : 'border-white/20 hover:border-white/30'
        }`}
      >
        <ChevronDown className={`w-4 h-4 text-white/40 smooth-transition ${isOpen ? 'rotate-180 text-[#00d2ff]' : ''}`} />
        <span className="truncate">{selectedOption.label}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 4, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute z-[100] left-0 right-0 max-h-60 overflow-y-auto bg-[rgba(10,25,47,0.55)] backdrop-blur-2xl border border-white/25 rounded-2xl shadow-[0_20px_50px_rgba(0,210,255,0.2)] py-2 origin-top scrollbar-thin scrollbar-thumb-white/10"
            dir="rtl"
          >
            {normalizedOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full text-right px-4 py-2.5 text-xs sm:text-sm font-semibold bg-transparent hover:bg-[#00d2ff]/15 hover:text-[#00d2ff] hover:shadow-[0_0_15px_rgba(0,210,255,0.1)] transition-all duration-200 cursor-pointer ${
                  value === option.value ? 'text-[#00d2ff] bg-[#00d2ff]/10!' : 'text-white/70'
                }`}
              >
                {option.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
