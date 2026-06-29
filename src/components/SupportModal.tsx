import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MessageSquare, Send, Link as LinkIcon, AlertCircle, CheckCircle2, Loader2, ChevronDown } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ISSUE_OPTIONS = [
  { value: 'bug', label: 'مشكلة تقنية (Bug)' },
  { value: 'login', label: 'مشكلة في تسجيل الدخول' },
  { value: 'ui', label: 'مشكلة في العرض (UI)' },
  { value: 'other', label: 'أخرى' },
];

export function SupportModal({ isOpen, onClose }: SupportModalProps) {
  const { user } = useAuth();
  const [username, setUsername] = useState('');
  const [issueType, setIssueType] = useState('bug');
  const [description, setDescription] = useState('');
  const [screenshot, setScreenshot] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<{
    username: string;
    email: string;
    issueType: string;
    description: string;
    screenshot: string;
  } | null>(null);
  
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showToast, setShowToast] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Reset modal state on close or open
  useEffect(() => {
    if (isOpen) {
      setUsername(user?.displayName || '');
      setIssueType('bug');
      setDescription('');
      setScreenshot('');
      setIsSubmitting(false);
      setIsSubmitted(false);
      setIsDropdownOpen(false);
    }
  }, [isOpen, user]);

  // Toast automatic dismissal after 5 seconds
  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => {
        setShowToast(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    if (!description.trim()) return;

    setIsSubmitting(true);

    try {
      const collectionPath = 'support_tickets';
      const currentUserEmail = user?.email || 'anonymous@gitolo.com';
      const cleanUsername = username.trim();
      const cleanDescription = description.trim();
      const cleanScreenshot = screenshot.trim();

      // 1. Direct write of Support Ticket to Firebase Firestore with correct schema for Trigger Email Extension
      await addDoc(collection(db, collectionPath), {
        to: "gitolo.support@gmail.com",
        message: {
          subject: `بلاغ جديد في جي تولو من: ${cleanUsername}`,
          text: cleanDescription,
          html: `<h3>بلاغ جديد</h3><p><b>التصنيف:</b> ${issueType}</p><p><b>الوصف:</b> ${cleanDescription}</p>`
        },
        userEmail: currentUserEmail,
        category: issueType,
        description: cleanDescription,
        targetTeam: "gitolo.support@gmail.com",
        status: "open",
        timestamp: serverTimestamp(),
        username: cleanUsername,
        screenshotUrl: cleanScreenshot || null
      });

      console.log("[SUPPORT API] Support ticket logged successfully in Firestore.");

      // 2. Background automatic email delivery using Web3Forms if key is present (Spark/Free plan solution)
      const web3FormsKey = (import.meta as any).env.VITE_WEB3FORMS_ACCESS_KEY;
      if (web3FormsKey) {
        try {
          await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              access_key: web3FormsKey,
              name: cleanUsername,
              email: currentUserEmail,
              subject: `بلاغ جديد في جي تولو من: ${cleanUsername}`,
              message: `مرحباً فريق الدعم،\n\nلقد تم تسجيل بلاغ جديد بنجاح في قاعدة البيانات:\n\n- اسم المستخدم: ${cleanUsername}\n- البريد الإلكتروني: ${currentUserEmail}\n- نوع المشكلة: ${issueType}\n- الوصف:\n${cleanDescription}\n\n${cleanScreenshot ? 'لقطة الشاشة / الرابط: ' + cleanScreenshot : ''}`,
            }),
          });
          console.log("[SUPPORT API] Email sent successfully via Web3Forms.");
        } catch (mailErr) {
          console.error("[SUPPORT API] Web3Forms delivery skipped or failed:", mailErr);
        }
      }

      // 3. Save copy for manual mailto fallback prior to clearing
      setSubmittedTicket({
        username: cleanUsername,
        email: currentUserEmail,
        issueType: issueType,
        description: cleanDescription,
        screenshot: cleanScreenshot
      });

      // 4. Clear all form fields upon successful completion
      setUsername('');
      setIssueType('bug');
      setDescription('');
      setScreenshot('');

      setIsSubmitting(false);
      setIsSubmitted(true);

      // 5. UI Success Callback: Smooth transition to closing and popping toast
      setTimeout(() => {
        onClose(); // Close the modal
        setShowToast(true); // Pop the glassmorphic success toast
      }, 1000);

    } catch (error) {
      setIsSubmitting(false);
      handleFirestoreError(error, OperationType.WRITE, 'support_tickets');
    }
  };

  const handleDirectMailto = () => {
    if (!submittedTicket) return;
    const { username: subName, email: subEmail, issueType: subType, description: subDesc, screenshot: subScreen } = submittedTicket;
    
    const categoryLabel = ISSUE_OPTIONS.find(opt => opt.value === subType)?.label || subType;
    const subject = encodeURIComponent(`طلب دعم فني في جي تولو: ${categoryLabel}`);
    const body = encodeURIComponent(
      `مرحباً فريق الدعم في جي تولو،\n\n` +
      `لقد تم تسجيل بلاغ فني جديد بنجاح في قاعدة البيانات ورقم التذكرة قيد الحفظ، وتفاصيله كالتالي:\n\n` +
      `- اسم المستخدم: ${subName}\n` +
      `- البريد الإلكتروني للمرسل: ${subEmail}\n` +
      `- تصنيف المشكلة: ${categoryLabel}\n` +
      `- وصف المشكلة:\n${subDesc}\n` +
      (subScreen ? `\n- رابط لقطة الشاشة: ${subScreen}\n` : '') +
      `\nشكراً لكم.`
    );
    
    window.location.href = `mailto:gitolo.support@gmail.com?subject=${subject}&body=${body}`;
  };

  const selectedOption = ISSUE_OPTIONS.find(opt => opt.value === issueType) || ISSUE_OPTIONS[0];

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/70 backdrop-blur-md z-[100]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] max-w-sm bg-[#061427]/80 backdrop-blur-2xl rounded-2xl z-[110] overflow-hidden border border-white/20 shadow-2xl"
              dir="rtl"
            >
              {/* Header */}
              <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 bg-[#00d2ff]/20 rounded-lg border border-[#00d2ff]/30">
                    <MessageSquare className="w-4.5 h-4.5 text-[#00d2ff]" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white/90 font-sans leading-none">مركز الدعم الفني</h3>
                    <p className="text-[10px] text-white/50 mt-1 leading-none">للمشاكل التقنية فقط</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-1.5 bg-white/5 hover:bg-white/10 rounded-full smooth-transition text-white/70 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <AnimatePresence mode="wait">
                {!isSubmitted ? (
                  <motion.form 
                    key="support-form"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-4.5 space-y-3.5" 
                    onSubmit={handleSubmitReport}
                  >
                    {/* Name field */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-white/60">اسم المستخدم <span className="text-[#00d2ff]">*</span></label>
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full bg-[rgba(10,25,47,0.5)] border border-white/15 focus:border-[#00d2ff] focus:bg-black/30 transition-all duration-300 rounded-lg py-2 px-3 text-white placeholder:text-white/20 text-xs outline-none font-semibold text-right"
                        placeholder="أدخل اسمك الكريم"
                      />
                    </div>

                    {/* Glass Custom Dropdown */}
                    <div className="space-y-1" ref={dropdownRef}>
                      <label className="block text-[11px] font-bold text-white/60">نوع المشكلة <span className="text-[#00d2ff]">*</span></label>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                          className={`w-full flex items-center justify-between text-right py-2 px-3 bg-[rgba(10,25,47,0.5)] border rounded-lg text-xs font-semibold text-white transition-all duration-300 ease-out cursor-pointer ${
                            isDropdownOpen ? 'border-[#00d2ff] shadow-[0_0_12px_rgba(0,210,255,0.25)] bg-black/40' : 'border-white/15 hover:border-white/25'
                          }`}
                        >
                          <span>{selectedOption.label}</span>
                          <ChevronDown className={`w-3.5 h-3.5 text-white/40 smooth-transition ${isDropdownOpen ? 'rotate-180 text-[#00d2ff]' : ''}`} />
                        </button>

                        <AnimatePresence>
                          {isDropdownOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: 5, scale: 0.98 }}
                              animate={{ opacity: 1, y: 2, scale: 1 }}
                              exit={{ opacity: 0, y: 5, scale: 0.98 }}
                              transition={{ duration: 0.15 }}
                              className="absolute z-[120] left-0 right-0 max-h-48 overflow-y-auto bg-[#0a1b32]/95 backdrop-blur-xl border border-white/20 rounded-lg shadow-xl py-1 origin-top"
                            >
                              {ISSUE_OPTIONS.map((option) => (
                                <button
                                  key={option.value}
                                  type="button"
                                  onClick={() => {
                                    setIssueType(option.value);
                                    setIsDropdownOpen(false);
                                  }}
                                  className={`w-full text-right px-3 py-2 text-xs font-semibold bg-transparent hover:bg-[#00d2ff]/10 hover:text-[#00d2ff] transition-all duration-150 cursor-pointer ${
                                    issueType === option.value ? 'text-[#00d2ff] bg-[#00d2ff]/5!' : 'text-white/70'
                                  }`}
                                >
                                  {option.label}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* Description field */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-white/60">الوصف التفصيلي <span className="text-[#00d2ff]">*</span></label>
                      <textarea
                        required
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full bg-[rgba(10,25,47,0.5)] border border-white/15 focus:border-[#00d2ff] focus:bg-black/30 transition-all duration-300 rounded-lg py-2 px-3 text-white placeholder:text-white/20 text-xs outline-none resize-none h-20 font-semibold text-right"
                        placeholder="يرجى كتابة تفاصيل المشكلة لنتمكن من مساعدتك..."
                      />
                    </div>

                    {/* Link field */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-white/60">رابط أو لقطة شاشة (اختياري)</label>
                      <div className="relative">
                        <LinkIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/40" />
                        <input
                          type="url"
                          value={screenshot}
                          onChange={(e) => setScreenshot(e.target.value)}
                          className="w-full bg-[rgba(10,25,47,0.5)] border border-white/15 focus:border-[#00d2ff] focus:bg-black/30 transition-all duration-300 rounded-lg py-2 pr-9 pl-3 text-white placeholder:text-white/20 text-xs outline-none text-left font-semibold"
                          dir="ltr"
                          placeholder="https://"
                        />
                      </div>
                    </div>

                    {/* Email Note */}
                    <div className="bg-[#00d2ff]/10 border border-[#00d2ff]/15 rounded-xl p-2.5 flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-[#00d2ff] shrink-0 mt-0.5" />
                      <p className="text-[10px] text-[#00d2ff]/90 leading-relaxed font-semibold">
                        سيتم إرسال هذا الطلب مباشرة إلى فريق الدعم التقني عبر بريد المنصة الرسمي:
                        <span className="block mt-1 font-mono bg-[#00d2ff]/15 px-1.5 py-0.5 rounded text-white w-max text-[9px]">gitolo.support@gmail.com</span>
                      </p>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-[#00d2ff]/15 hover:bg-[#00d2ff]/25 border border-[#00d2ff]/30 text-white px-4 py-2.5 rounded-lg text-xs font-bold smooth-transition flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_4px_12px_rgba(0,210,255,0.1)] hover:shadow-[0_4px_15px_rgba(0,210,255,0.2)] group disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00d2ff]" />
                          <span>جاري إرسال البلاغ...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 smooth-transition text-[#00d2ff]" />
                          <span>إرسال البلاغ</span>
                        </>
                      )}
                    </button>
                  </motion.form>
                ) : (
                  <motion.div 
                    key="support-success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-5.5 text-center space-y-4"
                  >
                    <div className="w-11 h-11 rounded-full bg-[#00d2ff]/10 border border-[#00d2ff]/30 flex items-center justify-center text-[#00d2ff] mx-auto">
                      <CheckCircle2 className="w-6.5 h-6.5 animate-bounce" />
                    </div>
                    
                    <div className="space-y-2">
                      <h4 className="text-sm font-black text-white">تم حفظ البلاغ بقاعدة البيانات!</h4>
                      <p className="text-[11px] text-white/70 font-semibold leading-relaxed px-1">
                        لقد تم تسجيل بلاغك بنجاح في لوحة التحكم. لضمان وصول نسخة فورية ومباشرة إلى إيميل الدعم الفني دون الاعتماد على ميزات السحاب المدفوعة، يمكنك النقر على الزر أدناه لإرسال نسخة مباشرة:
                      </p>
                    </div>

                    <div className="space-y-2 pt-1">
                      <button
                        onClick={handleDirectMailto}
                        className="w-full bg-[#00d2ff]/15 hover:bg-[#00d2ff]/25 border border-[#00d2ff]/45 text-white font-bold text-xs py-2 px-3 rounded-lg smooth-transition flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_4px_12px_rgba(0,210,255,0.1)]"
                      >
                        <Send className="w-3.5 h-3.5 text-[#00d2ff]" />
                        <span>إرسال نسخة مباشرة بالإيميل</span>
                      </button>

                      <button
                        onClick={onClose}
                        className="w-full bg-white/5 hover:bg-white/10 text-white/80 font-semibold text-[11px] py-1.5 px-3 rounded-lg smooth-transition cursor-pointer"
                      >
                        حسناً، اكتفي بالتسجيل في القاعدة
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Glassmorphic Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 20, stiffness: 150 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[1000] w-[90%] max-w-md bg-white/10 backdrop-blur-md border border-[#00d2ff] shadow-[0_8px_32px_rgba(0,210,255,0.25)] rounded-xl p-4 flex items-center justify-between gap-3 text-right"
            dir="rtl"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#00d2ff]/20 flex items-center justify-center text-[#00d2ff] shrink-0">
                <CheckCircle2 className="w-5 h-5 animate-pulse" />
              </div>
              <p className="text-xs sm:text-sm font-bold text-white">
                تم إرسال بلاغك بنجاح إلى فريق جي تولو! سنتواصل معك قريباً.
              </p>
            </div>
            <button 
              onClick={() => setShowToast(false)}
              className="p-1 text-white/40 hover:text-white/80 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
