import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'motion/react';
import { Search, MapPin, ChevronDown, Smartphone, Laptop, Headphones, Zap, Watch, Shield, Menu, X, MessageCircle, HelpCircle } from 'lucide-react';
import { RoleSwitcher } from '../components/RoleSwitcher';
import { CityDropdown } from '../components/CityDropdown';
import { ProfileDropdown } from '../components/ProfileDropdown';
import { SupportModal } from '../components/SupportModal';
import { ElderlyConverter } from '../components/ElderlyConverter';
import { AboutUsModal } from '../components/AboutUsModal';
import { TermsModal } from '../components/TermsModal';

import { Logo } from '../components/Logo';
import { PriceComparisonEngine } from '../components/PriceComparisonEngine';

const CATEGORIES = [
  { id: 'mobiles', label: 'جوالات', icon: Smartphone },
  { id: 'laptops', label: 'لاب توب', icon: Laptop },
  { id: 'earphones', label: 'سماعات', icon: Headphones },
  { id: 'chargers', label: 'شواحن', icon: Zap },
  { id: 'smartwatches', label: 'ساعات ذكية', icon: Watch },
  { id: 'accessories', label: 'إكسسوارات', icon: Shield },
];

const MOCK_PRODUCTS = [
  { id: 1, name: 'iPhone 15 Pro Max - 256GB', category: 'mobiles', minPrice: 145000, offersCount: 5, image: 'https://images.unsplash.com/photo-1696446701796-da61225697cc?w=400&q=80' },
  { id: 2, name: 'Samsung Galaxy S24 Ultra', category: 'mobiles', minPrice: 132000, offersCount: 3, image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&q=80' },
  { id: 3, name: 'MacBook Air M3 - 16GB', category: 'laptops', minPrice: 185000, offersCount: 2, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&q=80' },
];

const MOCK_OFFERS = [
  { id: 1, shopName: 'Al-Ameen Store', price: 145000, city: 'دمشق', warranty: 'سنة كاملة', special: true },
  { id: 2, shopName: 'Syria Tech', price: 146500, city: 'دمشق', warranty: 'كفالة مجرب', special: false },
  { id: 3, shopName: 'Digital World', price: 148000, city: 'حلب', warranty: 'بدون كفالة', special: false },
];

export default function Landing() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);
  const [activeCategory, setActiveCategory] = useState('mobiles');
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<number | null>(null);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isAboutUsOpen, setIsAboutUsOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [hasShop, setHasShop] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);

  useEffect(() => {
    setHasShop(localStorage.getItem('has_shop') === 'true');
  }, []);

  useEffect(() => {
    const checkRole = async () => {
      if (user && !loading) {
        const role = localStorage.getItem('user_role');
        if (role === 'consumer') {
          setChecking(false);
        } else if (role === 'trader') {
          navigate('/dashboard');
        } else {
          setChecking(true);
          try {
            const { data } = await supabase
              .from('shops')
              .select('user_id')
              .eq('user_id', user.uid)
              .single();
            
            if (data) {
              localStorage.setItem('user_role', 'trader');
              localStorage.setItem('has_shop', 'true');
              setHasShop(true);
              navigate('/dashboard');
            } else {
              localStorage.removeItem('has_shop');
              setHasShop(false);
              navigate('/onboarding');
            }
          } catch (err) {
            console.error("Error or no shop found:", err);
            navigate('/onboarding');
          }
        }
      }
    };
    checkRole();
  }, [user, loading, navigate]);

  const handleGoogleSignIn = async () => {
    try {
      setSignInError(null);
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      console.error('Error signing in with Google', error);
      if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/user-cancelled') {
        setSignInError('تم إلغاء تسجيل الدخول. يرجى المحاولة مرة أخرى.');
      } else {
        setSignInError('حدث خطأ أثناء تسجيل الدخول. يرجى المحاولة لاحقاً.');
      }
    }
  };

  if (loading || checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black" dir="rtl">
        <div className="w-10 h-10 border-4 border-[#00d2ff]/50 border-t-[#00d2ff] rounded-full animate-spin"></div>
      </div>
    );
  }

  if (user && localStorage.getItem('user_role') === 'consumer') {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -15 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="min-h-screen flex flex-col relative" 
        dir="rtl"
      >
        {/* Top Floating Header */}
        <nav className="fixed top-0 inset-x-0 z-50 p-4 sm:p-6 pointer-events-none">
          <div className="max-w-7xl mx-auto flex items-center justify-between gitolo-glass rounded-full px-6 py-3 pointer-events-auto shadow-sm">
            <Logo className="w-10 h-10" imageClassName="w-full h-full" />
            
            {hasShop && (
              <div className="absolute left-1/2 -translate-x-1/2 hidden md:block">
                <RoleSwitcher currentRole="consumer" />
              </div>
            )}
            
            <div className="flex items-center gap-6">
              <CityDropdown />
              
              <div className="w-px h-6 bg-white/10 hidden sm:block"></div>
              
              <ProfileDropdown 
                user={user} 
                onSignOut={async () => {
                  localStorage.removeItem('user_role');
                  localStorage.removeItem('has_shop');
                  await signOut(auth);
                }} 
              />
            </div>
          </div>
        </nav>

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 flex flex-col items-center">
          {/* Hero Search */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="w-full max-w-3xl flex flex-col items-center text-center space-y-8 mt-10">
            <h2 className="text-5xl sm:text-7xl font-display font-bold leading-tight tracking-tight">
              ابحث عن <span className="metallic-text">الأفضل</span>
            </h2>
            
            <div className={`relative w-full transition-all duration-300 ease-out ${searchFocused ? 'scale-[1.02]' : 'scale-100'}`}>
              <div className={`absolute -inset-1 rounded-3xl blur-xl transition-all duration-300 ${searchFocused ? 'bg-[#00d2ff]/20 opacity-100' : 'bg-transparent opacity-0'}`}></div>
              <div className="gitolo-glass-dark rounded-2xl p-2 flex items-center relative z-10 hover:border-[#00d2ff]/30 transition-all duration-300">
                <Search className={`w-6 h-6 ml-4 flex-shrink-0 transition-colors duration-300 ${searchFocused ? 'text-[#00d2ff]' : 'text-white/40'}`} />
                <input 
                  type="text" 
                  placeholder="ابحث عن هاتف، لابتوب، أو أي منتج..." 
                  className="w-full bg-transparent border-none text-white focus:outline-none placeholder:text-white/30 text-lg py-4"
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                />
              </div>
            </div>
          </motion.div>

          {/* Category Grid */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full mt-16"
          >
            <div className="flex overflow-x-auto pb-4 gap-3 snap-x scrollbar-hide justify-start sm:justify-center">
              {CATEGORIES.map(cat => {
                const Icon = cat.icon;
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`snap-center flex-shrink-0 flex items-center gap-3 px-6 py-3.5 rounded-2xl transition-all duration-300 ease-out cursor-pointer ${isActive ? 'bg-[#00d2ff]/20 border-[#00d2ff]/40 shadow-[0_0_20px_rgba(0,210,255,0.15)] text-[#00d2ff]' : 'gitolo-glass hover:bg-white/10 hover:border-white/30 text-white/60 hover:text-white'}`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Product Rows */}
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ duration: 0.8, delay: 0.4 }}
            className="w-full mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {MOCK_PRODUCTS.map(product => (
              <div 
                key={product.id} 
                onClick={() => setSelectedProduct(product.id)}
                className="gitolo-glass rounded-3xl p-4 flex gap-4 cursor-pointer hover-glow group"
              >
                <div className="w-24 h-24 rounded-2xl bg-white/5 overflow-hidden flex-shrink-0 relative">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover opacity-80 group-hover:scale-110 smooth-transition" />
                </div>
                <div className="flex flex-col justify-center flex-1">
                  <h3 className="font-semibold text-lg text-white/90 leading-tight mb-2 group-hover:text-white smooth-transition">{product.name}</h3>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-white/50 mb-0.5">يبدأ من</p>
                      <p className="font-display font-bold text-[#00d2ff]">{product.minPrice.toLocaleString()} <span className="text-xs font-bold text-[#00d2ff]">ل.س جديدة</span></p>
                    </div>
                    <div className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg">
                      <span className="text-xs font-medium text-[#00d2ff]">{product.offersCount} عروض</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        </main>

        {/* Product Comparison Drawer/Modal */}
        <AnimatePresence>
          {selectedProduct && (() => {
            const activeProductObj = MOCK_PRODUCTS.find(p => p.id === selectedProduct);
            return activeProductObj ? (
              <>
                <motion.div 
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
                  onClick={() => setSelectedProduct(null)}
                />
                <motion.div 
                  initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '100%', opacity: 0 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                  className="fixed bottom-0 inset-x-0 h-[85vh] sm:h-screen sm:right-0 sm:left-auto sm:w-[500px] sm:top-0 gitolo-glass-heavy z-[70] flex flex-col rounded-t-[2.5rem] sm:rounded-none sm:border-l sm:border-white/10"
                >
                  <PriceComparisonEngine 
                    product={activeProductObj} 
                    onClose={() => setSelectedProduct(null)} 
                  />
                </motion.div>
              </>
            ) : null;
          })()}
        </AnimatePresence>

        <SupportModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} />
        <ElderlyConverter />
      </motion.div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 sm:p-8 relative" dir="rtl">
      {/* Abstract Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
         <div className="absolute top-1/4 -right-1/4 w-[800px] h-[800px] bg-[#00d2ff]/10 rounded-full blur-[120px] mix-blend-screen"></div>
         <div className="absolute bottom-0 -left-1/4 w-[600px] h-[600px] bg-[#3a7bd5]/10 rounded-full blur-[100px] mix-blend-screen"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md flex flex-col items-center relative z-10"
      >
        <Logo className="w-[180px] h-[180px] sm:w-[200px] sm:h-[200px] mb-10" imageClassName="w-full h-full" />

        <div className="gitolo-glass-dark w-full rounded-[2rem] p-8 sm:p-10 flex flex-col items-center text-center space-y-8">
          <div className="space-y-3 w-full">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              تسجيل الدخول
            </h2>
            <p className="text-sm sm:text-base text-white/50 font-medium">
              أدخل بياناتك للوصول إلى لوحة التحكم
            </p>
          </div>

          <div className="w-full space-y-4">
            <div className="space-y-3">
              <input 
                type="email" 
                placeholder="البريد الإلكتروني" 
                className="w-full glass-input rounded-xl px-4 py-3.5 outline-none" 
              />
              <input 
                type="password" 
                placeholder="كلمة المرور" 
                className="w-full glass-input rounded-xl px-4 py-3.5 outline-none" 
              />
            </div>
            
            <button className="w-full neon-btn py-3.5 rounded-xl font-bold text-lg tracking-wide">
              تسجيل الدخول
            </button>
            
            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="flex-shrink-0 mx-4 text-white/40 text-sm">أو</span>
              <div className="flex-grow border-t border-white/10"></div>
            </div>

            {signInError && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm font-medium"
              >
                {signInError}
              </motion.div>
            )}
            <button
              onClick={handleGoogleSignIn}
              className="w-full flex items-center justify-center gap-4 bg-white/5 hover:bg-white/10 border border-white/15 hover:border-white/30 hover:shadow-[0_0_30px_rgba(255,255,255,0.05)] text-white px-6 py-4 rounded-xl font-medium smooth-transition group cursor-pointer"
            >
            <div className="bg-white p-1 rounded-full group-hover:scale-110 smooth-transition">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
            </div>
            <span className="text-base sm:text-lg tracking-wide">المتابعة باستخدام جوجل</span>
          </button>
          
          <div className="flex items-center justify-center gap-6 pt-5 mt-2 border-t border-white/5 text-sm w-full">
            <button 
              onClick={() => setIsAboutUsOpen(true)}
              className="text-white/40 hover:text-[#00d2ff] transition-all duration-300 hover:shadow-[0_0_15px_rgba(0,210,255,0.2)] cursor-pointer font-bold text-xs sm:text-sm"
            >
              من نحن
            </button>
            <span className="text-white/10 font-light">|</span>
            <button 
              onClick={() => setIsTermsOpen(true)}
              className="text-white/40 hover:text-[#00d2ff] transition-all duration-300 hover:shadow-[0_0_15px_rgba(0,210,255,0.2)] cursor-pointer font-bold text-xs sm:text-sm"
            >
              شروط الاستخدام
            </button>
          </div>
          </div>
        </div>
      </motion.div>

      {/* Floating Support Button for Login Page */}
      <button 
        onClick={() => setIsSupportOpen(true)}
        className="fixed bottom-6 right-6 p-4 gitolo-glass rounded-full text-white/70 hover:text-white hover:bg-white/10 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] smooth-transition group z-50 cursor-pointer"
        title="الدعم الفني"
      >
        <HelpCircle className="w-6 h-6 group-hover:scale-110 smooth-transition" />
      </button>

      <SupportModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} />
      <AboutUsModal isOpen={isAboutUsOpen} onClose={() => setIsAboutUsOpen(false)} />
      <TermsModal isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} />
      <ElderlyConverter />
    </div>
  );
}
