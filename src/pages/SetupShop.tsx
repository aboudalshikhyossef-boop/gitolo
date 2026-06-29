import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { motion } from 'motion/react';
import { Store, MapPin, Phone, Image as ImageIcon, Loader2 } from 'lucide-react';

const CITIES = ['دمشق', 'ريف دمشق', 'حلب', 'حمص', 'حماة', 'اللاذقية', 'طرطوس', 'السويداء', 'درعا', 'دير الزور', 'الحسكة', 'الرقة', 'إدلب'];

export default function SetupShop() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    shopName: '',
    city: 'دمشق',
    address: '',
    phone: '',
    logoUrl: ''
  });

  useEffect(() => {
    if (!loading && !user) navigate('/');
  }, [user, loading, navigate]);

  if (loading || !user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('shops').insert({
        user_id: user.uid,
        shop_name: formData.shopName,
        city: formData.city,
        address: formData.address,
        phone: formData.phone,
        logo_url: formData.logoUrl
      });

      if (error) throw error;

      localStorage.setItem('user_role', 'trader');
      navigate('/dashboard');
    } catch (error) {
      console.error("Error creating shop:", error);
      alert("حدث خطأ أثناء إنشاء المتجر. يرجى المحاولة مرة أخرى.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 sm:p-8" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-2xl"
      >
        <div className="text-center mb-10">
          <h2 className="text-4xl sm:text-5xl font-display font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-l from-[#00d2ff] to-white">
            أكمل ملف متجرك
          </h2>
          <p className="text-white/60 text-lg">أدخل تفاصيل نشاطك التجاري للبدء في المنصة</p>
        </div>

        <div className="gitolo-glass p-8 sm:p-10 rounded-3xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">اسم المحل</label>
              <div className="relative">
                <Store className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input required type="text" className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pr-12 pl-4 text-white placeholder:text-white/30 focus:outline-none focus:border-[#00d2ff] focus:bg-white/10 transition-all" placeholder="أدخل اسم المحل" value={formData.shopName} onChange={e => setFormData({...formData, shopName: e.target.value})} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">المدينة</label>
                <div className="relative">
                  <MapPin className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <select required className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pr-12 pl-4 text-white focus:outline-none focus:border-[#00d2ff] focus:bg-white/10 transition-all appearance-none [&>option]:bg-[#0a192f]" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})}>
                    {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">رقم التواصل أو الواتساب</label>
                <div className="relative">
                  <Phone className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input required type="text" className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pr-12 pl-4 text-white placeholder:text-white/30 focus:outline-none focus:border-[#00d2ff] focus:bg-white/10 transition-all text-left" dir="ltr" placeholder="+963 9X XXX XXXX" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">العنوان التفصيلي</label>
              <div className="relative">
                <MapPin className="absolute right-4 top-4 w-5 h-5 text-white/40" />
                <textarea required className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pr-12 pl-4 text-white placeholder:text-white/30 focus:outline-none focus:border-[#00d2ff] focus:bg-white/10 transition-all min-h-[100px] resize-none" placeholder="أدخل العنوان بالتفصيل..." value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">رابط الشعار (اختياري)</label>
              <div className="relative">
                <ImageIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input type="url" className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pr-12 pl-4 text-white placeholder:text-white/30 focus:outline-none focus:border-[#00d2ff] focus:bg-white/10 transition-all text-left" dir="ltr" placeholder="https://..." value={formData.logoUrl} onChange={e => setFormData({...formData, logoUrl: e.target.value})} />
              </div>
            </div>

            <div className="pt-4">
              <button type="submit" disabled={isSubmitting} className="w-full neon-btn  disabled:bg-[#00d2ff]/50 disabled:cursor-not-allowed text-white px-6 py-4 rounded-xl font-medium transition-all flex items-center justify-center gap-2 cursor-pointer">
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    جاري الإنشاء...
                  </>
                ) : (
                  'تأكيد وإنشاء الحساب'
                )}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
