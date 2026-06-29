import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, Settings, User as UserIcon } from 'lucide-react';
import type { User } from 'firebase/auth';

interface ProfileDropdownProps {
  user: User;
  onSignOut: () => void;
  onOpenSettings?: () => void;
}

export function ProfileDropdown({ user, onSignOut, onOpenSettings }: ProfileDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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
        className="flex items-center gap-3 group cursor-pointer"
      >
        <div className="text-left hidden sm:block">
          <p className="text-sm font-medium text-white/90 group-hover:text-white smooth-transition">{user.displayName}</p>
        </div>
        <img
          src={user.photoURL || ''}
          alt="Profile"
          className={`w-9 h-9 rounded-full border object-cover smooth-transition ${
            isOpen ? 'border-[#00d2ff] shadow-[0_0_15px_rgba(0,210,255,0.3)]' : 'border-white/20 group-hover:border-[#00d2ff]'
          }`}
          referrerPolicy="no-referrer"
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-full left-0 mt-4 w-56 bg-[rgba(10,25,47,0.5)] backdrop-blur-2xl rounded-2xl p-2 z-50 border border-white/20 shadow-[0_20px_50px_rgba(0,210,255,0.15)] origin-top"
            dir="rtl"
          >
            <div className="px-3 py-2 mb-2 border-b border-white/10">
              <p className="text-sm font-bold text-white truncate">{user.displayName}</p>
              <p className="text-xs text-white/50 truncate mt-0.5">{user.email}</p>
            </div>
            
            {onOpenSettings && (
              <button
                onClick={() => {
                  setIsOpen(false);
                  onOpenSettings();
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-white/70 hover:text-[#00d2ff] bg-transparent hover:bg-[#00d2ff]/15 rounded-xl transition-all duration-200 cursor-pointer mb-1"
              >
                <Settings className="w-4 h-4" />
                إعدادات الحساب
              </button>
            )}

            <button
              onClick={() => {
                setIsOpen(false);
                onSignOut();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-rose-400/80 hover:text-rose-400 bg-transparent hover:bg-rose-500/10 rounded-xl transition-all duration-200 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              تسجيل الخروج
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
