import React from 'react';
import { ShieldCheck, HeartHandshake, AlertCircle, PhoneCall, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DisclaimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSOS: () => void;
  isLightMode: boolean;
}

export function DisclaimerModal({ isOpen, onClose, onOpenSOS, isLightMode }: DisclaimerModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/75 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 16 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className={`relative w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden ${
            isLightMode 
              ? 'bg-stone-50/95 text-stone-900 border border-stone-200' 
              : 'bg-[#12141e]/95 text-neutral-100 border border-white/10'
          }`}
        >
          {/* Subtle ambient blur bubble */}
          <div className="absolute -top-20 -right-20 w-48 h-48 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            {/* Header Icon */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold tracking-tight">Supportive Space & Safety</h3>
                <p className={`text-xs ${isLightMode ? 'text-stone-500' : 'text-neutral-400'}`}>
                  A friendly message before we begin
                </p>
              </div>
            </div>

            {/* Disclaimer text quote */}
            <div className={`p-4 rounded-2xl mb-5 text-sm leading-relaxed border ${
              isLightMode 
                ? 'bg-amber-500/5 border-amber-500/20 text-stone-700' 
                : 'bg-indigo-950/30 border-indigo-500/20 text-neutral-200'
            }`}>
              <p className="font-serif-editorial text-base italic leading-relaxed mb-2 text-indigo-300">
                “Hey friend! Just a gentle reminder: I'm here to listen, offer supportive insights, and help you unwind like a thoughtful friend.”
              </p>
              <p className="text-xs text-neutral-300">
                I am <strong className="text-neutral-100 font-semibold">not</strong> a licensed medical professional, therapist, or doctor, and nothing here should be taken as clinical medical advice. If you are experiencing a crisis or severe distress, please connect with a qualified professional or reach out to immediate support services.
              </p>
            </div>

            {/* Trust points */}
            <div className="space-y-2 mb-6 text-xs text-neutral-400">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Your reflections and journal stay private & encrypted.</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>Evidence-based CBT reframing, calming breathwork, and ambient soundscapes.</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={onClose}
                className="flex-1 py-3 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white font-medium text-sm transition-all shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2"
              >
                I Understand & Let's Begin
              </button>
              <button
                onClick={() => {
                  onClose();
                  onOpenSOS();
                }}
                className={`py-3 px-4 rounded-2xl border active:scale-[0.98] text-xs font-medium transition-all flex items-center justify-center gap-2 ${
                  isLightMode 
                    ? 'border-rose-300 text-rose-600 bg-rose-50 hover:bg-rose-100' 
                    : 'border-rose-500/30 text-rose-300 bg-rose-500/10 hover:bg-rose-500/20'
                }`}
              >
                <PhoneCall className="w-3.5 h-3.5" />
                Need Urgent Help?
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
