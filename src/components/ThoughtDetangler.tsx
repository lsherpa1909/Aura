import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, Sparkles, Wand2, Trash2, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { audioEngine } from '../lib/audioSynthesizer';
import { saveDetangledThought } from '../lib/storage';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';

interface ThoughtDetanglerProps {
  isLightMode: boolean;
}

export function ThoughtDetangler({ isLightMode }: ThoughtDetanglerProps) {
  const { user, logAuditAction } = useAuth();
  
  const [thought, setThought] = useState('');
  const [isDissolving, setIsDissolving] = useState(false);
  const [isReframing, setIsReframing] = useState(false);
  const [reframeResult, setReframeResult] = useState<{ distortion: string; reframe: string } | null>(null);
  const [hasDissolved, setHasDissolved] = useState(false);

  // Dissolve thought into stardust animation & audio release
  const handleDissolve = async () => {
    if (!thought.trim() || isDissolving) return;

    setIsDissolving(true);
    audioEngine.playChime(440);
    audioEngine.strikeTibetanBowl(180);

    // Stardust confetti burst from bottom center
    confetti({
      particleCount: 80,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#a78bfa', '#f472b6', '#38bdf8', '#fbbf24', '#ffffff']
    });

    await saveDetangledThought({
      id: `thought_${Date.now()}`,
      userId: user?.uid || 'guest-user',
      rawThought: thought.trim(),
      action: 'dissolved',
      timestamp: Date.now()
    }, user?.uid);

    logAuditAction('dissolve_worry_thought', 'mood');

    setTimeout(() => {
      setIsDissolving(false);
      setHasDissolved(true);
      setThought('');
      setTimeout(() => setHasDissolved(false), 4000);
    }, 1200);
  };

  // Refocus / Cognitive reframe with AI
  const handleRefocus = async () => {
    if (!thought.trim() || isReframing) return;

    setIsReframing(true);
    setReframeResult(null);

    try {
      const res = await fetch('/api/detangle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawThought: thought.trim() })
      });
      const data = await res.json();
      setReframeResult(data);
      audioEngine.playChime(660);

      await saveDetangledThought({
        id: `thought_${Date.now()}`,
        userId: user?.uid || 'guest-user',
        rawThought: thought.trim(),
        action: 'reframed',
        reframedThought: data.reframe,
        distortionIdentified: data.distortion,
        timestamp: Date.now()
      }, user?.uid);

      logAuditAction('refocus_cbt_thought', 'ai_chat', { distortion: data.distortion });
    } catch (e) {
      setReframeResult({
        distortion: 'Catastrophizing',
        reframe: 'This feeling is valid, but thoughts are not unchangeable facts. Take a breath and focus on what is within your reach today.'
      });
    } finally {
      setIsReframing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Flame className="w-3.5 h-3.5" />
          <span>Thought De-tangler • Burn or Refocus</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          What heavy thought is occupying your mind?
        </h1>
        <p className={`text-xs sm:text-sm ${isLightMode ? 'text-stone-600' : 'text-neutral-400'}`}>
          Put your worry onto paper. You can choose to dismantle its distortion or dissolve it completely into stardust.
        </p>
      </div>

      {/* Main Interactive Scratchpad */}
      <div className={`p-6 sm:p-8 rounded-3xl border shadow-2xl relative overflow-hidden transition-all ${
        isLightMode ? 'bg-white border-stone-200' : 'bg-[#12141e]/90 border-white/10'
      }`}>
        {/* Soft background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-4 relative z-10">
          <label className="block text-xs uppercase tracking-wider font-bold text-neutral-400">
            Write down the exact raw thought:
          </label>

          {/* Textarea with dissolving animation */}
          <div className="relative">
            <motion.div
              animate={isDissolving ? { opacity: [1, 0.5, 0], scale: [1, 1.05, 0.9], filter: 'blur(8px)' } : { opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 1.1 }}
            >
              <textarea
                value={thought}
                onChange={(e) => setThought(e.target.value)}
                placeholder="e.g., 'If I don't get an A on this exam, my entire future is ruined and everyone will know I failed...'"
                rows={5}
                className={`w-full p-4 rounded-2xl text-sm font-normal leading-relaxed border outline-none resize-none transition-all ${
                  isLightMode
                    ? 'bg-stone-50 border-stone-200 focus:border-amber-500 text-stone-800'
                    : 'bg-white/[0.03] border-white/10 focus:border-amber-500 text-neutral-100'
                }`}
              />
            </motion.div>

            {hasDissolved && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 rounded-2xl bg-indigo-950/90 border border-indigo-500/30 backdrop-blur-md flex flex-col items-center justify-center text-center p-6 text-indigo-200"
              >
                <Sparkles className="w-8 h-8 text-amber-300 mb-2 animate-bounce" />
                <h4 className="font-bold text-base text-white">Thought Dissolved into Stardust</h4>
                <p className="text-xs text-neutral-300 mt-1 max-w-sm">
                  You do not have to carry every thought that knocks at your door. You are free to let it drift away.
                </p>
              </motion.div>
            )}
          </div>

          {/* Action Choice Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {/* Action: Dissolve into Stardust */}
            <button
              onClick={handleDissolve}
              disabled={!thought.trim() || isDissolving || isReframing}
              className="py-3.5 px-4 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 disabled:opacity-40 text-white font-bold text-xs transition-all shadow-lg shadow-rose-600/20 flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <Flame className="w-4 h-4" />
              <span>Release & Dissolve to Stardust</span>
            </button>

            {/* Action: Refocus with AI Reframe */}
            <button
              onClick={handleRefocus}
              disabled={!thought.trim() || isDissolving || isReframing}
              className="py-3.5 px-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-40 text-white font-bold text-xs transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <Wand2 className="w-4 h-4" />
              <span>{isReframing ? 'Deconstructing distortion...' : 'Refocus with CBT Reframe'}</span>
            </button>
          </div>
        </div>

        {/* AI Reframe Output Card */}
        {reframeResult && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-6 p-5 rounded-2xl border ${
              isLightMode
                ? 'bg-indigo-50 border-indigo-200 text-indigo-950'
                : 'bg-indigo-950/40 border-indigo-500/30 text-neutral-100'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Identified Pattern: {reframeResult.distortion}
              </span>
            </div>
            <h4 className="font-serif-editorial text-base italic leading-relaxed text-indigo-200 mt-2">
              “{reframeResult.reframe}”
            </h4>
          </motion.div>
        )}
      </div>
    </div>
  );
}
