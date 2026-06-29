import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Info, Target, Heart } from 'lucide-react';

interface AboutUsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AboutUsModal({ isOpen, onClose }: AboutUsModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#020c1b]/60 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="w-full max-w-lg gitolo-glass-dark rounded-[2rem] p-6 sm:p-8 relative z-[130] overflow-hidden border border-white/20 shadow-2xl"
            dir="rtl"
            id="about-us-modal"
          >
            {/* Top decorative gradient line */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-l from-[#00d2ff] to-[#3a7bd5]" />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#00d2ff]/20 rounded-xl border border-[#00d2ff]/30">
                  <Info className="w-5 h-5 text-[#00d2ff]" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white font-sans tracking-tight">من نحن</h3>
                  <p className="text-xs text-white/40 font-medium">حول منصة جي تولو</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-full text-white/40 hover:text-white transition-all duration-300 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="space-y-6">
              <div className="text-center py-4">
                <h2 className="text-2xl sm:text-3xl font-display font-black text-white text-glow mb-2">
                  منصة جي تولو | GITOLO
                </h2>
                <div className="w-16 h-1 bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] mx-auto rounded-full" />
              </div>

              <p className="text-sm sm:text-base text-white/80 font-medium leading-relaxed text-center bg-white/5 border border-white/10 p-5 rounded-2xl">
                منصة GITOLO هي المحرك التقني الأول والمزامِن اللحظي الأسرع في سوريا لمقارنة أسعار الأجهزة الذكية والالكترونيات. هدفنا هو خلق بيئة تجارية شفافة وعصرية تجمع المستهلك بالتاجر مباشرة، وتسهل معرفة أفضل العروض المتوفرة في السوق بناءً على الفئات الاقتصادية الحقيقية والعملة الجديدة.
              </p>

              {/* Core Values / Bullet points */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/10">
                  <Target className="w-5 h-5 text-[#00d2ff] shrink-0" />
                  <span className="text-xs font-bold text-white/80">شفافية الأسعار بنسبة 100%</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/10">
                  <Heart className="w-5 h-5 text-[#00d2ff] shrink-0" />
                  <span className="text-xs font-bold text-white/80">مساعد ذكي لكبار السن</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-8 pt-4 border-t border-white/10 flex justify-end">
              <button
                onClick={onClose}
                className="neon-btn px-6 py-2.5 rounded-xl font-bold text-sm cursor-pointer"
              >
                حسناً، فهمت
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
