import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, User, Phone, Eye, EyeOff, Monitor, Moon, Sun } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';

interface UserSettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: FirebaseUser;
}

export function UserSettingsDrawer({ isOpen, onClose, user }: UserSettingsDrawerProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'preferences'>('profile');
  const [showHiddenOffers, setShowHiddenOffers] = useState(false);
  const [theme, setTheme] = useState<'system' | 'dark' | 'light'>('system');

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full sm:w-[400px] gitolo-glass-dark z-[110] border-l border-white/10 flex flex-col"
            dir="rtl"
          >
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-xl font-bold font-sans">إعدادات الحساب</h2>
              <button
                onClick={onClose}
                className="p-2 bg-white/5 hover:bg-white/10 rounded-full smooth-transition text-white/70"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex p-2 gap-2 border-b border-white/5 bg-white/[0.02]">
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex-1 py-2 text-sm font-medium rounded-lg smooth-transition ${
                  activeTab === 'profile' ? 'bg-white/10 text-white shadow-sm' : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                }`}
              >
                المعلومات الشخصية
              </button>
              <button
                onClick={() => setActiveTab('preferences')}
                className={`flex-1 py-2 text-sm font-medium rounded-lg smooth-transition ${
                  activeTab === 'preferences' ? 'bg-white/10 text-white shadow-sm' : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                }`}
              >
                التفضيلات
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <div className="flex items-center gap-4 mb-8">
                     <img src={user.photoURL || ''} alt="Profile" className="w-16 h-16 rounded-full border-2 border-[#00d2ff]/50 object-cover shadow-[0_0_15px_rgba(0,210,255,0.2)]" referrerPolicy="no-referrer" />
                     <div>
                       <h3 className="text-lg font-bold text-white/90">{user.displayName}</h3>
                       <p className="text-sm text-white/50">{user.email}</p>
                     </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-white/70">الاسم الكامل</label>
                      <div className="relative">
                        <User className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                        <input
                          type="text"
                          defaultValue={user.displayName || ''}
                          className="w-full glass-input rounded-xl py-3 pr-11 pl-4 text-white placeholder:text-white/30 text-sm outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-white/70">رقم التواصل</label>
                      <div className="relative">
                        <Phone className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                        <input
                          type="tel"
                          className="w-full glass-input rounded-xl py-3 pr-11 pl-4 text-white placeholder:text-white/30 text-sm outline-none text-left"
                          dir="ltr"
                          placeholder="+963"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'preferences' && (
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider">إدارة العروض</h3>
                    
                    <div className="flex items-center justify-between gitolo-glass p-4 rounded-2xl">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white/5 rounded-lg text-white/70">
                           {showHiddenOffers ? <Eye className="w-5 h-5 text-[#00d2ff]" /> : <EyeOff className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white/90">العروض المخفية</p>
                          <p className="text-xs text-white/50">إظهار العروض غير النشطة في اللوحة</p>
                        </div>
                      </div>
                      <label className="relative flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={showHiddenOffers} onChange={() => setShowHiddenOffers(!showHiddenOffers)} />
                        <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#00d2ff]"></div>
                      </label>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider">المظهر</h3>
                    
                    <div className="grid grid-cols-3 gap-3">
                      <button 
                        onClick={() => setTheme('system')}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border smooth-transition ${theme === 'system' ? 'bg-[#00d2ff]/10 border-[#00d2ff]/40 text-[#00d2ff]' : 'gitolo-glass border-white/5 text-white/50 hover:bg-white/10'}`}
                      >
                        <Monitor className="w-5 h-5" />
                        <span className="text-xs font-medium">النظام</span>
                      </button>
                      <button 
                        onClick={() => setTheme('dark')}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border smooth-transition ${theme === 'dark' ? 'bg-[#00d2ff]/10 border-[#00d2ff]/40 text-[#00d2ff]' : 'gitolo-glass border-white/5 text-white/50 hover:bg-white/10'}`}
                      >
                        <Moon className="w-5 h-5" />
                        <span className="text-xs font-medium">داكن</span>
                      </button>
                      <button 
                        onClick={() => setTheme('light')}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border smooth-transition ${theme === 'light' ? 'bg-[#00d2ff]/10 border-[#00d2ff]/40 text-[#00d2ff]' : 'gitolo-glass border-white/5 text-white/50 hover:bg-white/10'}`}
                      >
                        <Sun className="w-5 h-5" />
                        <span className="text-xs font-medium">فاتح</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-6 border-t border-white/10">
               <button className="w-full neon-btn px-6 py-3.5 rounded-xl text-sm font-bold smooth-transition">
                 حفظ التغييرات
               </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
