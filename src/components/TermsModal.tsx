import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, FileText, ShieldAlert, Users, Mail } from 'lucide-react';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TermsModal({ isOpen, onClose }: TermsModalProps) {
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
            className="w-full max-w-xl gitolo-glass-dark rounded-[2rem] p-6 sm:p-8 relative z-[130] overflow-hidden border border-white/20 shadow-2xl"
            dir="rtl"
            id="terms-of-service-modal"
          >
            {/* Top decorative gradient line */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-l from-[#00d2ff] to-[#3a7bd5]" />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#00d2ff]/20 rounded-xl border border-[#00d2ff]/30">
                  <FileText className="w-5 h-5 text-[#00d2ff]" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white font-sans tracking-tight">شروط الاستخدام</h3>
                  <p className="text-xs text-white/40 font-medium">سياسات وقوانين منصة جي تولو</p>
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
            <div className="space-y-5">
              
              {/* Row 1: Merchant Policy */}
              <div className="flex gap-4 items-start p-4 bg-white/[0.02] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] rounded-2xl smooth-transition">
                <div className="p-2 bg-[#00d2ff]/10 rounded-xl text-[#00d2ff] shrink-0 mt-0.5">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-[#00d2ff]">بند التجار (Merchant Policy)</h4>
                  <p className="text-xs sm:text-sm text-white/70 font-semibold leading-relaxed">
                    يلتزم التاجر بتقديم أسعار حقيقية ودقيقة بالعملة السورية الجديدة (دون الأصفار الزائدة) أو بالدولار، مع تحديد نوع الكفالة بدقة.
                  </p>
                </div>
              </div>

              {/* Row 2: Consumer Policy */}
              <div className="flex gap-4 items-start p-4 bg-white/[0.02] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] rounded-2xl smooth-transition">
                <div className="p-2 bg-[#00d2ff]/10 rounded-xl text-[#00d2ff] shrink-0 mt-0.5">
                  <Users className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-[#00d2ff]">بند المستهلك (Consumer Policy)</h4>
                  <p className="text-xs sm:text-sm text-white/70 font-semibold leading-relaxed">
                    تلتزم المنصة بتوفير أدوات المقارنة ومساعد العملة لكبار السن مجاناً لضمان تجربة تصفح آمنة وموثوقة.
                  </p>
                </div>
              </div>

              {/* Row 3: Technical Support */}
              <div className="flex gap-4 items-start p-4 bg-[#00d2ff]/10 border border-[#00d2ff]/20 rounded-2xl smooth-transition">
                <div className="p-2 bg-[#00d2ff]/20 rounded-xl text-[#00d2ff] shrink-0 mt-0.5">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="space-y-1.5 w-full">
                  <h4 className="text-base font-bold text-white">الدعم التقني لحل النزاعات</h4>
                  <p className="text-xs sm:text-sm text-white/70 font-semibold leading-relaxed">
                    في حال وجود أي مشكلة تقنية أو استفسار، يتم التواصل حصرياً مع فريق الدعم الفني عبر البريد الرسمي للمنصة:
                  </p>
                  <div className="bg-black/40 border border-[#00d2ff]/30 rounded-xl p-2.5 text-center sm:text-left mt-1">
                    <span className="font-mono text-[#00d2ff] text-sm font-bold block sm:inline">gitolo.support@gmail.com</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Footer */}
            <div className="mt-8 pt-4 border-t border-white/10 flex justify-end">
              <button
                onClick={onClose}
                className="neon-btn px-6 py-2.5 rounded-xl font-bold text-sm cursor-pointer"
              >
                أوافق على الشروط
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
