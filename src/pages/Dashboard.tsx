import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { LogOut, Plus, Search, Tag, Shield, Edit2, Trash2, CheckCircle2, HelpCircle, Store, BarChart3, Settings, ArrowUpRight, ChevronDown, AlertCircle } from 'lucide-react';
import { RoleSwitcher } from '../components/RoleSwitcher';
import { ProfileDropdown } from '../components/ProfileDropdown';
import { SupportModal } from '../components/SupportModal';
import { UserSettingsDrawer } from '../components/UserSettingsDrawer';
import { Logo } from '../components/Logo';
import { ElderlyConverter } from '../components/ElderlyConverter';
import { GlassCustomSelect } from '../components/GlassCustomSelect';

const MOCK_ACTIVE_PRICES = [
  { id: 1, name: 'iPhone 15 Pro Max - 256GB', price: 145000, currency: 'New SYP', warranty: 'سنة واحدة', special: true, image: 'https://images.unsplash.com/photo-1696446701796-da61225697cc?w=400&q=80' },
  { id: 2, name: 'Samsung Galaxy S24 Ultra', price: 132000, currency: 'New SYP', warranty: 'سنة واحدة', special: false, image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&q=80' },
];

const CATEGORY_SPECS: Record<string, string[]> = {
  'هواتف': ['iPhone 15 Pro Max', 'Samsung Galaxy S24 Ultra', 'Xiaomi Redmi Note 13', 'Infinix Hot 40'],
  'لابتوبات': ['MacBook Pro M3', 'ASUS ROG Zephyrus', 'Lenovo ThinkPad X1 Carbon', 'Dell XPS 15', 'HP Spectre x360'],
  'سماعات': ['AirPods Pro 2', 'Sony WH-1000XM5', 'Samsung Galaxy Buds2 Pro', 'JBL Tune 510BT'],
  'ساعات': ['Apple Watch Series 9', 'Samsung Galaxy Watch 6', 'Huawei Watch GT 4', 'Xiaomi Smart Band 8'],
  'شواحن': ['Anker Nano 30W', 'Samsung 45W Super Fast Charger', 'Apple 20W USB-C Charger', 'Baseus 65W GaN'],
  'اكسسوارات': ['Magsafe Silicon Case', 'Tempered Glass Screen Protector', 'USB-C to Lightning Cable', 'Ring Light Phone Holder']
};

export default function Dashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [activePrices, setActivePrices] = useState<any[]>(() => {
    const saved = localStorage.getItem('trader_active_prices');
    if (saved) {
      try { return JSON.parse(saved); } catch(e) {}
    }
    return MOCK_ACTIVE_PRICES;
  });

  const [category, setCategory] = useState('هواتف');
  const [productName, setProductName] = useState('iPhone 15 Pro Max');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState<'New SYP' | 'USD'>('New SYP');
  const [warranty, setWarranty] = useState('بدون كفالة');
  const [isSpecialOffer, setIsSpecialOffer] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Inline editing state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editCurrency, setEditCurrency] = useState<'New SYP' | 'USD'>('New SYP');

  // Persist state to localstorage
  useEffect(() => {
    localStorage.setItem('trader_active_prices', JSON.stringify(activePrices));
  }, [activePrices]);

  // Automatically update the "Product Specification/Model" when category changes
  useEffect(() => {
    const defaultSpecs = CATEGORY_SPECS[category];
    if (defaultSpecs && defaultSpecs.length > 0) {
      setProductName(defaultSpecs[0]);
    }
  }, [category]);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/');
    }
  }, [user, loading, navigate]);

  const handleSignOut = async () => {
    try {
      localStorage.removeItem('user_role');
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error('Error signing out', error);
    }
  };

  const handleAddPrice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim() || !price) return;

    const nameLower = productName.toLowerCase();
    const image = nameLower.includes('iphone')
      ? 'https://images.unsplash.com/photo-1696446701796-da61225697cc?w=400&q=80'
      : nameLower.includes('samsung') || nameLower.includes('galaxy')
      ? 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&q=80'
      : nameLower.includes('macbook') || nameLower.includes('laptop') || nameLower.includes('asus') || nameLower.includes('lenovo') || nameLower.includes('dell') || nameLower.includes('hp')
      ? 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&q=80'
      : nameLower.includes('airpods') || nameLower.includes('sony') || nameLower.includes('buds') || nameLower.includes('headphones')
      ? 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80'
      : nameLower.includes('watch')
      ? 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80'
      : 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&q=80';

    const newPriceItem = {
      id: Date.now(),
      name: productName,
      price: parseFloat(price),
      currency: currency,
      warranty: warranty,
      special: isSpecialOffer,
      image,
    };

    setActivePrices([newPriceItem, ...activePrices]);
    setPrice('');
    setIsSpecialOffer(false);
    // Note: productName and warranty are kept/reset nicely according to default values
  };

  const handleDeletePrice = (id: number) => {
    setActivePrices(activePrices.filter(item => item.id !== id));
  };

  if (loading || !user) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen relative" 
      dir="rtl"
    >
      {/* Background Glow */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-[#00d2ff]/10 rounded-full blur-[100px] mix-blend-screen pointer-events-none"></div>

      {/* Top Navigation Bar */}
      <nav className="sticky top-0 z-50 gitolo-glass border-x-0 border-t-0 px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div onClick={() => navigate('/')} className="cursor-pointer">
            <Logo className="w-10 h-10" imageClassName="w-full h-full" />
          </div>
        </div>

        <div className="absolute left-1/2 -translate-x-1/2 hidden md:block">
          <RoleSwitcher currentRole="trader" />
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <button
            onClick={() => setIsSupportOpen(true)}
            className="hidden sm:flex items-center gap-2 text-white/70 hover:text-[#00d2ff] smooth-transition cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            <span className="text-sm font-medium">الدعم الفني</span>
          </button>

          <div className="w-px h-6 bg-white/10 hidden sm:block"></div>

          <ProfileDropdown
            user={user}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onSignOut={handleSignOut}
          />
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 relative z-10 space-y-8">
        
        {/* Welcome Header Banner */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="gitolo-glass-dark rounded-[2.5rem] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden"
        >
          <div className="flex items-center gap-5 relative z-10 text-center md:text-right flex-col md:flex-row">
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl shadow-inner">
              <Store className="w-8 h-8 text-[#00d2ff]" />
            </div>
            <div>
              <div className="flex items-center justify-center md:justify-start gap-3 mb-1.5">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">لوحة تحكم شريك GITOLO</h2>
                <span className="flex items-center gap-1.5 bg-[#00d2ff]/10 text-[#00d2ff] text-xs px-2.5 py-1 rounded-full border border-[#00d2ff]/20 font-bold">
                  <span className="w-2 h-2 rounded-full bg-[#00d2ff] animate-pulse"></span>
                  متصل
                </span>
              </div>
              <p className="text-sm text-white/60">أهلاً بك مجدداً! قم بتحديث الأسعار الحية والمخزون، وجذب المشترين في منطقتك عبر عروض حصرية.</p>
            </div>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto justify-center z-10">
            <div className="text-center bg-white/5 border border-white/10 px-5 py-3.5 rounded-2xl min-w-[100px]">
              <p className="text-2xl font-bold font-display text-white">{activePrices.length}</p>
              <p className="text-[11px] text-white/50">منتجات نشطة</p>
            </div>
          </div>
        </motion.div>

        {/* Clean Vertical Structure */}
        <div className="space-y-6">
          
          {/* Form Widget */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="gitolo-glass p-6 sm:p-8 rounded-3xl relative z-20"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-[#00d2ff]/10 border border-[#00d2ff]/20 rounded-xl">
                <Plus className="w-5 h-5 text-[#00d2ff]" />
              </div>
              <h3 className="text-xl font-bold text-white/95">المزامنة الحية للأسعار</h3>
            </div>
            
            <form onSubmit={handleAddPrice} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
                {/* Category Selection */}
                <div className="md:col-span-4">
                  <label className="block text-xs font-semibold text-white/50 mb-2">الفئة / التصنيف</label>
                  <GlassCustomSelect
                    value={category}
                    onChange={(val) => setCategory(val)}
                    options={Object.keys(CATEGORY_SPECS)}
                    id="dashboard-category-select"
                  />
                </div>

                {/* Product Specification/Model Selector */}
                <div className="md:col-span-8">
                  <label className="block text-xs font-semibold text-white/50 mb-2">المواصفات المحددة / الموديل</label>
                  <GlassCustomSelect
                    value={productName}
                    onChange={(val) => setProductName(val)}
                    options={[
                      ...(CATEGORY_SPECS[category] || []).map(spec => ({ value: spec, label: spec })),
                      { value: 'custom', label: '+ إضافة موديل مخصص...' }
                    ]}
                    id="dashboard-product-select"
                  />
                </div>

                {/* Custom spec input if selected custom */}
                {productName === 'custom' && (
                  <div className="md:col-span-12 mt-1">
                    <label className="block text-xs font-semibold text-white/50 mb-2">اكتب اسم الموديل المخصص</label>
                    <input
                      type="text"
                      required
                      className="w-full bg-[rgba(10,25,47,0.5)] backdrop-blur-xl border border-white/20 focus:border-[#00d2ff] focus:bg-black/30 focus:shadow-[0_0_15px_rgba(0,210,255,0.35)] transition-all duration-300 ease-out text-white placeholder:text-white/30 rounded-xl py-3 px-4 outline-none font-semibold"
                      placeholder="مثال: Google Pixel 8 Pro"
                      onChange={(e) => setProductName(e.target.value)}
                    />
                  </div>
                )}

                {/* Currency Selection */}
                <div className="md:col-span-4">
                  <label className="block text-xs font-semibold text-white/50 mb-2">العملة</label>
                  <GlassCustomSelect
                    value={currency}
                    onChange={(val) => setCurrency(val as 'New SYP' | 'USD')}
                    options={[
                      { value: 'New SYP', label: 'الليرة السورية الجديدة (New SYP)' },
                      { value: 'USD', label: 'الدولار الأمريكي (USD)' }
                    ]}
                    id="dashboard-currency-select"
                  />
                </div>

                {/* Price input */}
                <div className="md:col-span-4">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-xs font-semibold text-white/50">السعر الحالي</label>
                    {currency === 'New SYP' && (
                      <span className="text-[10px] bg-rose-500/10 text-rose-300 px-2.5 py-0.5 rounded-full border border-rose-500/20 font-bold animate-pulse">
                        الرجاء الإدخال بالليرة الجديدة حصراً
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Tag className="absolute right-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-white/40" />
                    <input 
                      type="number" 
                      required
                      min="1"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full bg-[rgba(10,25,47,0.5)] backdrop-blur-xl border border-white/20 focus:border-[#00d2ff] focus:bg-black/30 focus:shadow-[0_0_15px_rgba(0,210,255,0.35)] transition-all duration-300 ease-out text-white placeholder:text-white/30 rounded-xl py-3 pr-11 pl-4 font-bold outline-none text-left" 
                      dir="ltr" 
                      placeholder="0" 
                    />
                  </div>
                </div>

                {/* Warranty Selection Dropdown */}
                <div className="md:col-span-4">
                  <label className="block text-xs font-semibold text-white/50 mb-2">الكفالة / الضمان</label>
                  <GlassCustomSelect
                    value={warranty}
                    onChange={(val) => setWarranty(val)}
                    options={[
                      'بدون كفالة',
                      '3 أشهر',
                      '6 أشهر',
                      'سنة واحدة',
                      'سنتين',
                      'أكثر من سنتين'
                    ]}
                    id="dashboard-warranty-select"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-white/10">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${isSpecialOffer ? 'bg-[#00d2ff]' : 'bg-white/10 border border-white/10'}`}>
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform duration-300 shadow-sm ${isSpecialOffer ? 'left-1' : 'right-1 translate-x-0'}`}></div>
                  </div>
                  <span className="text-sm font-medium text-white/70 group-hover:text-white smooth-transition">تمييز كـ "عرض خاص" (يظهر أولاً للمشترين)</span>
                  <input type="checkbox" className="hidden" checked={isSpecialOffer} onChange={() => setIsSpecialOffer(!isSpecialOffer)} />
                </label>

                <button 
                  type="submit" 
                  className="w-full sm:w-auto neon-btn px-6 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  إدراج في المخزون
                </button>
              </div>
            </form>
          </motion.div>

          {/* Active Inventory List */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="gitolo-glass p-6 sm:p-8 rounded-3xl relative z-10"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#00d2ff]/10 border border-[#00d2ff]/20 rounded-xl">
                  <CheckCircle2 className="w-5 h-5 text-[#00d2ff]" />
                </div>
                <h3 className="text-xl font-bold text-white/95">قائمة المخزون الحالية</h3>
              </div>
              <span className="text-xs font-semibold bg-white/10 px-3 py-1.5 rounded-full text-white/60">
                {activePrices.length} وحدات مسجلة
              </span>
            </div>

            {activePrices.length === 0 ? (
              <div className="text-center py-12 text-white/40 border border-dashed border-white/15 rounded-2xl bg-white/5">
                <p className="text-sm">لا توجد أسعار مضافة حالياً. ابدأ بإضافة أول منتج لتتم مزامنته!</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                {activePrices.map((item, index) => {
                  const isEditing = editingId === item.id;
                  const itemCurrency = item.currency || 'New SYP';
                  
                  return (
                    <motion.div 
                      key={item.id} 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className={`gitolo-glass-dark p-4 rounded-2xl border transition-all duration-300 ease-out hover:border-white/30 hover:bg-white/10 ${
                        isEditing 
                          ? 'border-[#00d2ff] bg-[#00d2ff]/5 shadow-[0_0_20px_rgba(0,210,255,0.15)]' 
                          : ''
                      }`}
                    >
                      {isEditing ? (
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 w-full" dir="rtl">
                          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[11px] font-bold text-[#00d2ff] mb-1">تعديل السعر</label>
                              <div className="relative">
                                <input
                                  type="number"
                                  min="1"
                                  value={editPrice}
                                  onChange={(e) => setEditPrice(e.target.value)}
                                  className="w-full glass-input rounded-xl py-2 px-3 text-sm font-black outline-none"
                                  dir="ltr"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-[#00d2ff] mb-1">العملة</label>
                              <select
                                value={editCurrency}
                                onChange={(e) => setEditCurrency(e.target.value as 'New SYP' | 'USD')}
                                className="w-full glass-input rounded-xl py-2 px-3 text-xs outline-none cursor-pointer"
                              >
                                <option value="New SYP" className="bg-[#0a192f]">ليرة سورية جديدة</option>
                                <option value="USD" className="bg-[#0a192f]">دولار أمريكي</option>
                              </select>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-center pr-0 sm:pr-4 sm:border-r sm:border-white/10">
                            <button
                              onClick={() => {
                                const updatedPrice = parseFloat(editPrice);
                                if (!isNaN(updatedPrice) && updatedPrice > 0) {
                                  setActivePrices(activePrices.map(p => p.id === item.id ? { ...p, price: updatedPrice, currency: editCurrency } : p));
                                }
                                setEditingId(null);
                              }}
                              className="px-4 py-2 neon-btn rounded-xl text-xs cursor-pointer"
                            >
                              حفظ التعديل
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold smooth-transition cursor-pointer"
                            >
                              إلغاء
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-xl bg-white/5 overflow-hidden flex-shrink-0 border border-white/10">
                              <img src={item.image} alt={item.name} className="w-full h-full object-cover opacity-80 group-hover:scale-110 smooth-transition" referrerPolicy="no-referrer" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-bold text-white/90 text-sm sm:text-base">{item.name}</h4>
                                {item.special && (
                                  <span className="bg-[#00d2ff]/20 text-[#00d2ff] border border-[#00d2ff]/30 text-[10px] px-2 py-0.5 rounded-md font-bold animate-pulse">
                                    عرض مميز
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-3 text-xs text-white/50">
                                <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5 text-[#00d2ff]/80" /> {item.warranty}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-6">
                            <div className="text-left hidden sm:block">
                              <p className="font-display font-bold text-lg text-white">
                                {itemCurrency === 'USD' ? `$${item.price.toLocaleString()}` : `${item.price.toLocaleString()}`}
                              </p>
                              <p className="text-[10px] text-white/40 font-bold">
                                {itemCurrency === 'USD' ? 'دولار أمريكي' : 'ليرة جديدة'}
                              </p>
                            </div>
                            
                            <div className="flex items-center gap-1.5 border-r border-white/10 pr-4">
                              <button
                                onClick={() => {
                                  setEditingId(item.id);
                                  setEditPrice(item.price.toString());
                                  setEditCurrency(itemCurrency);
                                }}
                                className="flex items-center gap-1 px-2.5 py-1.5 bg-[#00d2ff]/10 hover:bg-[#00d2ff]/20 text-[#00d2ff] border border-[#00d2ff]/20 rounded-lg smooth-transition text-xs font-bold cursor-pointer"
                                title="تعديل سريع"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                                <span>تعديل سريع</span>
                              </button>

                              <button 
                                onClick={() => handleDeletePrice(item.id)}
                                className="p-2 text-white/40 hover:text-rose-400 hover:bg-white/10 rounded-lg smooth-transition cursor-pointer" 
                                title="حذف السعر"
                              >
                                <Trash2 className="w-4.5 h-4.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>

        </div>

      </main>

      <SupportModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} />
      <UserSettingsDrawer isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} user={user} />
      <ElderlyConverter />
    </motion.div>
  );
}
