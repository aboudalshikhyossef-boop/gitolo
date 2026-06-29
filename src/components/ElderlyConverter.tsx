import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calculator, X, AlertCircle, ArrowLeftRight, Landmark, ArrowLeft, Coins } from 'lucide-react';

export function ElderlyConverter() {
  const [isOpen, setIsOpen] = useState(false);
  const [oldVal, setOldVal] = useState('');
  const [newVal, setNewVal] = useState('');
  const modalRef = useRef<HTMLDivElement>(null);

  // Focus trap and escape key closer
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setIsOpen(false);
    }
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleOldChange = (val: string) => {
    // Keep only numbers and a single decimal point
    const clean = val.replace(/[^0-9.]/g, '');
    setOldVal(clean);
    
    if (clean === '') {
      setNewVal('');
      return;
    }
    
    const num = parseFloat(clean);
    if (!isNaN(num)) {
      // Divide by 100 to get new currency
      const calculated = num / 100;
      // Precision handling to avoid JS float precision errors
      setNewVal(Number(calculated.toFixed(4)).toString());
    } else {
      setNewVal('');
    }
  };

  const handleNewChange = (val: string) => {
    // Keep only numbers and a single decimal point
    const clean = val.replace(/[^0-9.]/g, '');
    setNewVal(clean);
    
    if (clean === '') {
      setOldVal('');
      return;
    }
    
    const num = parseFloat(clean);
    if (!isNaN(num)) {
      // Multiply by 100 to get old currency
      const calculated = num * 100;
      setOldVal(Number(calculated.toFixed(4)).toString());
    } else {
      setOldVal('');
    }
  };

  const clearFields = () => {
    setOldVal('');
    setNewVal('');
  };

  // Matrix data for elderly users
  const DENOMINATIONS = [
    { new: '500 جديدة', old: '50,000 ليرة قديمة' },
    { new: '200 جديدة', old: '20,000 ليرة قديمة' },
    { new: '100 جديدة', old: '10,000 ليرة قديمة' },
    { new: '50 جديدة', old: '5,000 ليرة قديمة' },
    { new: '25 جديدة', old: '2,500 ليرة قديمة' },
    { new: '10 جديدة', old: '1,000 ليرة قديمة' },
  ];

  return (
    <>
      {/* Sleek, Compact Frosted Glass Floating Action Button (FAB) - Bottom Left */}
      <div className="fixed bottom-6 left-6 z-[80]">
        <motion.button
          onClick={() => setIsOpen(true)}
          whileHover={{ scale: 1.1, border: '1px solid rgba(0, 210, 255, 0.4)' }}
          whileTap={{ scale: 0.9 }}
          className="p-4 bg-[#0a192f]/60 hover:bg-[#0a192f]/80 backdrop-blur-md text-white/70 hover:text-[#00d2ff] rounded-full shadow-[0_8px_32px_rgba(0,210,255,0.15)] border border-white/20 smooth-transition group cursor-pointer flex items-center justify-center relative w-[56px] h-[56px]"
          aria-label="مساعد تحويل العملة السورية"
          title="مساعد العملة السورية المبسط"
          id="elderly-converter-fab"
        >
          {/* Subtle slow pulse ring behind the button */}
          <span className="absolute inset-0 rounded-full bg-[#00d2ff]/5 animate-pulse" />

          <Calculator className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300" />
          
          {/* Sleek, tiny badge indicating the scale ratio */}
          <span className="absolute -top-1 -right-1 text-[8px] bg-[#00d2ff] text-slate-950 font-black px-1 rounded-md border border-[#0a192f] shadow-sm leading-tight">
            ١٠٠:١
          </span>

          {/* Tooltip on hover */}
          <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 bg-[#0a192f]/90 backdrop-blur-md border border-white/10 text-white text-xs font-bold px-3 py-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap shadow-xl">
            مساعد العملة السورية المبسط
          </div>
        </motion.button>
      </div>

      {/* Modal Overlay */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto">
            {/* Background Closer */}
            <div className="absolute inset-0" onClick={() => setIsOpen(false)} />

            {/* High-Contrast Accessible Modal Box */}
            <motion.div
              ref={modalRef}
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="gitolo-glass-dark rounded-3xl w-full max-w-md p-4 sm:p-5.5 shadow-[0_20px_50px_rgba(0,0,0,0.6)] relative z-10 overflow-hidden flex flex-col my-auto"
              dir="rtl"
              id="elderly-converter-modal"
            >
              {/* Subtle top decoration */}
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-l from-[#00d2ff] to-[#3a7bd5]" />

              {/* Header */}
              <div className="flex items-start justify-between border-b border-white/5 pb-3.5 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#00d2ff]/10 border border-[#00d2ff]/20 flex items-center justify-center text-[#00d2ff] flex-shrink-0">
                    <Calculator className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2">
                      <span>مساعد تحويل العملة السورية</span>
                    </h2>
                    <p className="text-[10px] sm:text-[11px] text-white/50 mt-0.5 font-semibold">
                      توضيح الفارق الحسابي بدقة وسهولة فائقة
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 bg-white/5 hover:bg-white/10 hover:text-white rounded-full border border-white/10 smooth-transition cursor-pointer"
                  aria-label="إغلاق النافذة"
                >
                  <X className="w-4 h-4 text-white/80" />
                </button>
              </div>

              {/* Informative Warning Card (Clear and Actionable) */}
              <div className="bg-[#00d2ff]/10 border border-[#00d2ff]/15 rounded-xl p-3 mb-4 flex gap-2.5 items-start">
                <AlertCircle className="w-4.5 h-4.5 text-[#00d2ff] flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-[#00d2ff]">طريقة التحويل الذهبية (حذف صفرين):</p>
                  <p className="text-[11px] text-white/70 font-semibold leading-relaxed">
                    الليرة الجديدة تساوي <strong>١٠٠ ليرة قديمة</strong>. 
                    قم بحذف صفرين من المبلغ القديم لمعرفة الجديد.
                  </p>
                </div>
              </div>

              {/* High Contrast Dual Input Box */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch relative">
                {/* Old Currency Frame */}
                <div className="space-y-1.5 bg-white/[0.02] border border-white/5 p-3 rounded-2xl hover:border-white/10 smooth-transition flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] font-black uppercase text-[#00d2ff] tracking-wider">العملة السابقة</span>
                    <label className="block text-xs font-extrabold text-white mt-0.5">
                      المبلغ بالقديم (ل.س)
                    </label>
                  </div>
                  <div className="relative mt-1">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={oldVal}
                      onChange={(e) => handleOldChange(e.target.value)}
                      placeholder="مثال: 50,000"
                      className="w-full bg-[#020c1b]/80 border border-white/15 hover:border-white/30 focus:border-[#00d2ff] rounded-lg py-1.5 px-2.5 text-base font-black text-white placeholder:text-white/20 outline-none text-left tracking-wide"
                      dir="ltr"
                    />
                  </div>
                </div>

                {/* New Currency Frame */}
                <div className="space-y-1.5 bg-white/[0.02] border border-white/5 p-3 rounded-2xl hover:border-white/10 smooth-transition flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] font-black uppercase text-[#00d2ff] tracking-wider">العملة الجديدة</span>
                    <label className="block text-xs font-extrabold text-white mt-0.5">
                      القيمة بالجديد (ل.س.ج)
                    </label>
                  </div>
                  <div className="relative mt-1">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={newVal}
                      onChange={(e) => handleNewChange(e.target.value)}
                      placeholder="مثال: 500"
                      className="w-full bg-[#020c1b]/80 border border-white/15 hover:border-white/30 focus:border-[#00d2ff] rounded-lg py-1.5 px-2.5 text-base font-black text-[#00d2ff] placeholder:text-white/20 outline-none text-left tracking-wide"
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic live match indicator */}
              <AnimatePresence>
                {(oldVal || newVal) && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="mt-3 p-3 bg-[#020c1b]/50 border border-white/5 rounded-xl text-center space-y-0.5 shadow-inner"
                  >
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2.5 font-bold text-xs">
                      <span className="text-white/60">بالقديم:</span>
                      <span className="text-xs font-black text-white">
                        {Number(oldVal || 0).toLocaleString()} ل.س
                      </span>
                      <span className="text-white/30 hidden sm:inline">←</span>
                      <span className="text-white/60">بالجديد:</span>
                      <span className="text-xs font-black text-[#00d2ff]">
                        {Number(newVal || 0).toLocaleString()} ل.س.ج
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Guide Denomination Matrix (Highly Requested) */}
              <div className="mt-4 border-t border-white/5 pt-3.5">
                <div className="flex items-center gap-1.5 mb-2.5">
                  <Coins className="w-3.5 h-3.5 text-[#00d2ff]" />
                  <h3 className="text-xs font-bold text-white/80">جدول مقارنة الفئات السريعة:</h3>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {DENOMINATIONS.map((denom, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => {
                        const parsedNew = parseFloat(denom.new.replace(/[^0-9.]/g, ''));
                        handleNewChange(parsedNew.toString());
                      }}
                      className="bg-white/[0.01] border border-white/5 hover:bg-white/[0.04] hover:border-[#00d2ff]/30 rounded-lg p-2 text-center cursor-pointer smooth-transition group"
                    >
                      <p className="text-xs font-black text-[#00d2ff] group-hover:scale-105 smooth-transition leading-none">{denom.new}</p>
                      <p className="text-[9px] font-bold text-white/40 mt-1 leading-none">{denom.old}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Control Actions */}
              <div className="mt-4 flex gap-2.5 border-t border-white/5 pt-3.5">
                <button
                  onClick={clearFields}
                  disabled={!oldVal && !newVal}
                  className="flex-1 py-2 bg-white/5 hover:bg-white/10 disabled:opacity-40 disabled:hover:bg-white/5 border border-white/10 rounded-lg font-bold text-xs text-white smooth-transition cursor-pointer"
                >
                  تفريغ البدء من جديد
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="flex-1 py-2 neon-btn rounded-lg font-bold text-xs smooth-transition cursor-pointer"
                >
                  حسناً، إغلاق
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
