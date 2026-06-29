import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Search, MapPin, Shield, MessageCircle, SlidersHorizontal, 
  ArrowUpDown, Phone, Store, Tag, Sparkles, Check, HelpCircle,
  ChevronDown
} from 'lucide-react';

interface Product {
  id: number;
  name: string;
  category: string;
  minPrice: number;
  offersCount: number;
  image: string;
}

interface PriceComparisonEngineProps {
  product: Product;
  onClose: () => void;
}

interface ShopOffer {
  id: string | number;
  shopName: string;
  city: string;
  address: string;
  phone: string;
  logoUrl: string;
  price: number;
  warranty: string;
  special: boolean;
}

// Deterministic helpers based on shop metadata
const getDeterministicPrice = (shopId: string | number, basePrice: number) => {
  const idStr = String(shopId);
  let hash = 0;
  for (let i = 0; i < idStr.length; i++) {
    hash = idStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  const deviationPercent = ((Math.abs(hash) % 15) - 5) / 100; // -5% to +9%
  const price = Math.round((basePrice * (1 + deviationPercent)) / 10000) * 10000;
  return price;
};

const getDeterministicWarranty = (shopId: string | number) => {
  const idStr = String(shopId);
  let hash = 0;
  for (let i = 0; i < idStr.length; i++) {
    hash = idStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % 3;
  return ['سنة كاملة', 'كفالة مجرب - ٦ أشهر', 'كفالة الأجهزة الأصلية'][index];
};

const getDeterministicSpecial = (shopId: string | number) => {
  const idStr = String(shopId);
  let hash = 0;
  for (let i = 0; i < idStr.length; i++) {
    hash = idStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  return (Math.abs(hash) % 10) < 3; // 30% chance of being special
};

// Default high-end shops to enrich database
const PREMIER_SHOPS = [
  { id: 'premier-1', shop_name: 'الأمين ستور Al-Ameen Store', city: 'دمشق', address: 'شارع الشعلان، دمشق', phone: '+963944222333', logo_url: 'https://images.unsplash.com/photo-1472851294608-062f824d296e?w=80&q=80' },
  { id: 'premier-2', shop_name: 'سيريا تك Syria Tech', city: 'دمشق', address: 'برج دمشق، المرجة', phone: '+963955333444', logo_url: 'https://images.unsplash.com/photo-1570126618983-dd7519998340?w=80&q=80' },
  { id: 'premier-3', shop_name: 'ديجيتال وورلد Digital World', city: 'حلب', address: 'شارع الموكامبو، حلب', phone: '+963933444555', logo_url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=80&q=80' },
  { id: 'premier-4', shop_name: 'اللاذقية للإلكترونيات Lattakia Electronics', city: 'اللاذقية', address: 'شارع بغداد، اللاذقية', phone: '+963999111222', logo_url: 'https://images.unsplash.com/photo-1534452203293-494d7ddbf7e0?w=80&q=80' },
];

// Syrian Cities list
const SYRIAN_CITIES = [
  'كل المدن',
  'دمشق',
  'ريف دمشق',
  'حلب',
  'حمص',
  'اللاذقية',
  'حماة',
  'طرطوس',
  'درعا',
  'السويداء',
  'القنيطرة',
  'دير الزور',
  'الرقة',
  'الحسكة',
  'إدلب'
];

export function PriceComparisonEngine({ product, onClose }: PriceComparisonEngineProps) {
  const [shops, setShops] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState(() => {
    return localStorage.getItem('selected_city') || 'كل المدن';
  });
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'special_first'>('price_asc');
  const [showFilters, setShowFilters] = useState(false);

  // Searchable City dropdown state
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [citySearchQuery, setCitySearchQuery] = useState('');
  const cityDropdownRef = useRef<HTMLDivElement>(null);

  // Sync with CityDropdown custom event
  useEffect(() => {
    const handleCityChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      setSelectedCity(customEvent.detail);
    };
    window.addEventListener('city_changed', handleCityChange);
    return () => window.removeEventListener('city_changed', handleCityChange);
  }, []);

  // Click outside to close city dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (cityDropdownRef.current && !cityDropdownRef.current.contains(event.target as Node)) {
        setIsCityDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCitySelect = (city: string) => {
    setSelectedCity(city);
    localStorage.setItem('selected_city', city);
    window.dispatchEvent(new CustomEvent('city_changed', { detail: city }));
    setIsCityDropdownOpen(false);
    setCitySearchQuery('');
  };

  const filteredCities = SYRIAN_CITIES.filter(city => 
    city.toLowerCase().includes(citySearchQuery.toLowerCase())
  );

  // Fetch shops from Supabase
  useEffect(() => {
    async function loadShops() {
      setLoading(true);
      try {
        const { data, error } = await supabase.from('shops').select('*');
        if (error) throw error;
        
        // Merge database shops with premier preset shops to make comparison beautiful and robust
        const allShops = [...(data || []), ...PREMIER_SHOPS];
        
        // Remove duplicates based on ID or shop name
        const uniqueShops = allShops.filter((shop, index, self) => 
          index === self.findIndex((s) => s.id === shop.id || s.shop_name === shop.shop_name)
        );

        setShops(uniqueShops);
      } catch (err) {
        console.error('Error loading shops for comparison:', err);
        setShops(PREMIER_SHOPS); // Fallback to premier list if request fails
      } finally {
        setLoading(false);
      }
    }
    loadShops();
  }, []);

  // Map shops to dynamic offers for this product
  const baseOffers: ShopOffer[] = shops.map((shop) => {
    const shopId = shop.id;
    const price = getDeterministicPrice(shopId, product.minPrice);
    const warranty = getDeterministicWarranty(shopId);
    const special = getDeterministicSpecial(shopId);

    return {
      id: shopId,
      shopName: shop.shop_name,
      city: shop.city,
      address: shop.address,
      phone: shop.phone,
      logoUrl: shop.logo_url || 'https://images.unsplash.com/photo-1472851294608-062f824d296e?w=80&q=80',
      price,
      warranty,
      special,
      currency: 'New SYP'
    } as any;
  });

  // Load trader added offers matching this product from localStorage
  const traderOffers: ShopOffer[] = [];
  const savedTraderPricesStr = localStorage.getItem('trader_active_prices');
  if (savedTraderPricesStr) {
    try {
      const savedTraderPrices = JSON.parse(savedTraderPricesStr);
      // Find matching ones
      const matchingPrices = savedTraderPrices.filter((tp: any) => tp.name === product.name);
      matchingPrices.forEach((tp: any) => {
        traderOffers.push({
          id: `trader-${tp.id}`,
          shopName: 'متجر شريك جي تولو التجريبي (أنت)',
          city: 'دمشق',
          address: 'دمشق، شعلان - شريك مسجل لـ GITOLO',
          phone: '+963944222333',
          logoUrl: 'https://images.unsplash.com/photo-1570126618983-dd7519998340?w=80&q=80',
          price: tp.price,
          warranty: tp.warranty || 'سنة واحدة',
          special: tp.special || false,
          currency: tp.currency || 'New SYP'
        } as any);
      });
    } catch (e) {
      console.error(e);
    }
  }

  const offers = [...traderOffers, ...baseOffers];

  // Filter and sort offers
  const filteredOffers = offers
    .filter((offer) => {
      // Search filter
      const matchesSearch = offer.shopName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        offer.address.toLowerCase().includes(searchQuery.toLowerCase());
      
      // City filter
      const matchesCity = selectedCity === 'كل المدن' || offer.city === selectedCity;

      return matchesSearch && matchesCity;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') {
        return a.price - b.price;
      } else if (sortBy === 'price_desc') {
        return b.price - a.price;
      } else {
        // Special first, then price asc
        if (a.special && !b.special) return -1;
        if (!a.special && b.special) return 1;
        return a.price - b.price;
      }
    });

  const handleWhatsApp = (offer: ShopOffer) => {
    const cleanPhone = offer.phone.replace(/[+\s\-()]/g, '');
    const message = `مرحباً، أود الاستفسار عن ${product.name} المتوفر لديكم في متجر (${offer.shopName}) بسعر ${offer.price.toLocaleString()} ل.س على منصة جي تولو.`;
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <div className="flex items-center justify-between p-6 border-b border-white/10 bg-slate-900/40 backdrop-blur-md">
        <div>
          <span className="text-xs font-bold text-[#00d2ff] bg-[#00d2ff]/10 px-2.5 py-1 rounded-full border border-[#00d2ff]/20">
            مقارنة الأسعار الذكية
          </span>
          <h3 className="text-xl font-bold text-white/95 mt-1.5">مقارنة أسعار المحلات</h3>
        </div>
        <button 
          onClick={onClose} 
          className="p-2.5 bg-white/5 hover:bg-white/10 hover:text-white rounded-full smooth-transition border border-white/5"
          aria-label="إغلاق مقارنة الأسعار"
        >
          <X className="w-5 h-5 text-white/70" />
        </button>
      </div>
      
      {/* Product Highlight Header */}
      <div className="p-6 border-b border-white/5 bg-white/[0.01] relative overflow-hidden">
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-64 h-64 bg-[#00d2ff]/5 rounded-full blur-[50px] pointer-events-none" />
        
        <div className="flex gap-5 relative z-10 items-center">
          <div className="w-20 h-20 rounded-2xl bg-white/5 overflow-hidden flex-shrink-0 border border-white/10 shadow-lg">
            <img src={product.image} alt={product.name} className="w-full h-full object-cover opacity-90" referrerPolicy="no-referrer" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold text-white/95 tracking-tight">{product.name}</h2>
            <p className="text-xs text-[#00d2ff] mt-1 flex items-center gap-1.5 font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              أفضل سعر متوفر حالياً: {filteredOffers.length > 0 ? filteredOffers[0].price.toLocaleString() : product.minPrice.toLocaleString()} ل.س
            </p>
          </div>
        </div>
      </div>

      {/* Control Bar (Search, Custom Searchable City Dropdown, Filters toggler) */}
      <div className="p-4 sm:p-5 border-b border-white/5 bg-white/[0.02] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        {/* Product/Shop Name Search */}
        <div className="relative flex-1">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-white/40" />
          <input 
            type="text" 
            placeholder="ابحث باسم المحل أو منطقته..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full glass-input rounded-xl py-2.5 pr-11 pl-4 text-white placeholder:text-white/30 text-sm outline-none border border-white/5 focus:border-[#00d2ff]/50 smooth-transition" 
          />
        </div>
        
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Custom Searchable Syrian City Dropdown */}
          <div className="relative flex-1 sm:flex-initial" ref={cityDropdownRef}>
            <button
              onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
              className="w-full flex items-center justify-between sm:justify-start gap-2.5 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl text-xs font-semibold text-white/80 hover:text-white smooth-transition cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#00d2ff]" />
                <span>{selectedCity}</span>
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-white/40 smooth-transition ${isCityDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {isCityDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 5, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-64 bg-[rgba(10,25,47,0.5)] backdrop-blur-2xl border border-white/20 rounded-2xl shadow-[0_20px_50px_rgba(0,210,255,0.15)] z-50 overflow-hidden flex flex-col origin-top"
                >
                  {/* City Search Field */}
                  <div className="p-3 border-b border-white/10">
                    <div className="relative">
                      <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
                      <input
                        type="text"
                        placeholder="ابحث عن محافظة سورية..."
                        value={citySearchQuery}
                        onChange={(e) => setCitySearchQuery(e.target.value)}
                        className="w-full bg-black/30 border border-white/10 rounded-xl py-2 pr-9 pl-3 text-white placeholder:text-white/20 text-xs outline-none focus:border-[#00d2ff]/50 smooth-transition"
                        dir="rtl"
                      />
                    </div>
                  </div>

                  {/* Cities List */}
                  <div className="max-h-60 overflow-y-auto py-1.5 divide-y divide-white/[0.02]" dir="rtl">
                    {filteredCities.length === 0 ? (
                      <p className="p-4 text-xs text-center text-white/40 font-medium">لم يتم العثور على نتائج</p>
                    ) : (
                      filteredCities.map((city) => (
                        <button
                          key={city}
                          onClick={() => handleCitySelect(city)}
                          className={`w-full text-right px-4.5 py-2.5 text-xs font-semibold bg-transparent hover:bg-[#00d2ff]/15 hover:text-[#00d2ff] hover:shadow-[0_0_15px_rgba(0,210,255,0.1)] transition-all duration-200 cursor-pointer flex items-center justify-between ${
                            selectedCity === city 
                              ? 'text-[#00d2ff] bg-[#00d2ff]/10!' 
                              : 'text-white/70'
                          }`}
                        >
                          <span>{city}</span>
                          {selectedCity === city && (
                            <Check className="w-3.5 h-3.5 text-[#00d2ff]" />
                          )}
                        </button>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Filter Trigger Button */}
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold smooth-transition w-full sm:w-auto cursor-pointer ${
              showFilters 
                ? 'bg-[#00d2ff]/20 text-[#00d2ff] border-[#00d2ff]/40 shadow-[0_0_15px_rgba(99,102,241,0.2)]' 
                : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            تصفية
          </button>
        </div>
      </div>

      {/* Advanced Filter drawer */}
      <AnimatePresence>
        {showFilters && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden bg-slate-900/80 border-b border-white/5 px-6 py-4 space-y-4"
          >
            {/* Sorting Choice */}
            <div>
              <label className="block text-xs font-bold text-white/50 mb-2">ترتيب العروض حسب</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setSortBy('price_asc')}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold smooth-transition ${
                    sortBy === 'price_asc'
                      ? 'bg-[#00d2ff]/20 text-[#00d2ff] border-[#00d2ff]/30'
                      : 'bg-white/5 border-white/5 text-white/60 hover:text-white'
                  }`}
                >
                  السعر الأقل أولاً
                </button>
                <button
                  onClick={() => setSortBy('price_desc')}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold smooth-transition ${
                    sortBy === 'price_desc'
                      ? 'bg-[#00d2ff]/20 text-[#00d2ff] border-[#00d2ff]/30'
                      : 'bg-white/5 border-white/5 text-white/60 hover:text-white'
                  }`}
                >
                  السعر الأعلى أولاً
                </button>
                <button
                  onClick={() => setSortBy('special_first')}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold smooth-transition ${
                    sortBy === 'special_first'
                      ? 'bg-[#00d2ff]/20 text-[#00d2ff] border-[#00d2ff]/30'
                      : 'bg-white/5 border-white/5 text-white/60 hover:text-white'
                  }`}
                >
                  العروض الخاصة أولاً
                </button>
              </div>
            </div>

            {/* Selected City Info */}
            <div className="flex items-center justify-between text-xs text-white/50 pt-2 border-t border-white/5">
              <span>المدينة النشطة حالياً: <strong className="text-white">{selectedCity}</strong></span>
              <span className="text-[10px] text-white/30">يمكنك تغيير المدينة وتصفيتها مباشرة من شريط التحكم أعلاه</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Offers List */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-8 h-8 border-3 border-[#00d2ff]/30 border-t-[#00d2ff] rounded-full animate-spin"></div>
            <p className="text-sm text-white/50">جاري تحميل عروض المحلات من قاعدة البيانات...</p>
          </div>
        ) : filteredOffers.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-white/10 rounded-2xl p-6">
            <Store className="w-10 h-10 mx-auto text-white/20 mb-3" />
            <p className="text-sm text-white/60 font-semibold">لم نعثر على أي عروض مطابقة</p>
            <p className="text-xs text-white/40 mt-1 leading-relaxed">
              جرّب تغيير خيار البحث أو قم باختيار "كل المدن" من شريط التنقل العلوي لرؤية عروض من المحافظات الأخرى.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOffers.map((offer, index) => (
              <motion.div 
                key={offer.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
                className="gitolo-glass p-4.5 rounded-2xl relative overflow-hidden group hover:bg-white/[0.04] border border-white/5 hover:border-white/10 smooth-transition"
              >
                {/* Special offer tag */}
                {offer.special && (
                  <div className="absolute top-0 left-0 bg-amber-500 text-black text-[9px] font-bold px-3.5 py-1 rounded-br-xl flex items-center gap-1 shadow-md">
                    <Sparkles className="w-3 h-3 fill-current" />
                    عروض مميزة
                  </div>
                )}

                <div className="flex justify-between items-start mb-4 gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex-shrink-0 overflow-hidden flex items-center justify-center">
                      <img src={offer.logoUrl} alt={offer.shopName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <div>
                      <h4 className="font-bold text-base text-white/95 group-hover:text-[#00d2ff] smooth-transition">
                        {offer.shopName}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-white/50">
                        <span className="flex items-center gap-1 text-[#00d2ff]">
                          <MapPin className="w-3.5 h-3.5 text-[#00d2ff]/80" /> {offer.city}
                        </span>
                        <span className="flex items-center gap-1">
                          <Shield className="w-3.5 h-3.5 text-[#00d2ff]/80" /> {offer.warranty}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-left flex-shrink-0 pt-1">
                    <p className="font-display font-black text-xl text-white tracking-tight group-hover:text-[#00d2ff] smooth-transition">
                      {(offer as any).currency === 'USD' ? `$${offer.price.toLocaleString()}` : `${offer.price.toLocaleString()}`}
                    </p>
                    <p className="text-[10px] text-white/40 font-bold uppercase">
                      {(offer as any).currency === 'USD' ? 'دولار أمريكي' : 'ل.س جديدة'}
                    </p>
                  </div>
                </div>

                {/* Info and Address */}
                {offer.address && (
                  <p className="text-xs text-white/40 mb-4 line-clamp-1 border-t border-white/5 pt-3">
                    العنوان: {offer.address}
                  </p>
                )}

                {/* Call to Action Button */}
                <button 
                  onClick={() => handleWhatsApp(offer)}
                  className="w-full py-3 bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#25D366] border border-[#25D366]/20 hover:border-[#25D366]/40 rounded-xl font-bold flex items-center justify-center gap-2 smooth-transition cursor-pointer shadow-sm hover:shadow-[#25D366]/10"
                >
                  <MessageCircle className="w-4.5 h-4.5 fill-current" />
                  تواصل لحجز الهاتف عبر واتساب
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
