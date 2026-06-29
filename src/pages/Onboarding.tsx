import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Store, ShoppingBag } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useEffect } from 'react';

export default function Onboarding() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) navigate('/');
  }, [user, loading, navigate]);

  if (loading || !user) return null;

  const selectConsumer = () => {
    localStorage.setItem('user_role', 'consumer');
    navigate('/');
  };

  const selectTrader = () => {
    navigate('/setup-shop');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 sm:p-8" dir="rtl">
       <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="w-full max-w-4xl text-center space-y-12">
          <div className="space-y-4">
            <h2 className="text-4xl sm:text-5xl font-display font-bold text-white/90">حدد نوع حسابك</h2>
            <p className="text-white/50 text-lg">اختر كيف تريد استخدام منصة جي تولو (GITOLO) لتخصيص تجربتك</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
             {/* Consumer Card */}
             <button onClick={selectConsumer} className="gitolo-glass p-8 sm:p-12 rounded-3xl flex flex-col items-center gap-6 hover:bg-white/[0.15] border-white/10 hover:border-[#00d2ff]/30 transition-all duration-300 group text-center cursor-pointer">
                <div className="p-5 bg-[#00d2ff]/10 rounded-2xl group-hover:scale-110 group-hover:bg-[#00d2ff]/20 transition-all duration-300">
                  <ShoppingBag className="w-10 h-10 text-[#00d2ff]" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold mb-3">مستهلك / باحث عن عروض</h3>
                  <p className="text-white/50 leading-relaxed">أريد تصفح المنتجات ومقارنة الأسعار والعروض المتوفرة في السوق السوري بكل سهولة.</p>
                </div>
             </button>

             {/* Trader Card */}
             <button onClick={selectTrader} className="gitolo-glass p-8 sm:p-12 rounded-3xl flex flex-col items-center gap-6 hover:bg-white/[0.15] border-white/10 hover:border-[#00d2ff]/30 transition-all duration-300 group text-center cursor-pointer">
                <div className="p-5 bg-[#00d2ff]/10 rounded-2xl group-hover:scale-110 group-hover:bg-[#00d2ff]/20 transition-all duration-300">
                  <Store className="w-10 h-10 text-[#00d2ff]" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold mb-3">تاجر / صاحب محل</h3>
                  <p className="text-white/50 leading-relaxed">أريد تسجيل متجري وإضافة المنتجات والعروض للوصول إلى شريحة أوسع من العملاء.</p>
                </div>
             </button>
          </div>
       </motion.div>
    </div>
  );
}
