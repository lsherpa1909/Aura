import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Plus, Sparkles, Heart, Droplets, Footprints, Shield, Coffee, Zap } from 'lucide-react';
import type { MicroWin } from '../types';
import { saveMicroWin, fetchMicroWins } from '../lib/storage';
import { useAuth } from '../context/AuthContext';
import { audioEngine } from '../lib/audioSynthesizer';
import confetti from 'canvas-confetti';

interface MicroWinsJarProps {
  isLightMode: boolean;
}

const QUICK_WINS = [
  { title: 'Drank a glass of water', category: 'health' as const, color: '#38bdf8', icon: Droplets },
  { title: 'Left bed on time', category: 'productivity' as const, color: '#f59e0b', icon: Zap },
  { title: 'Stepped outside for 5 mins', category: 'mindfulness' as const, color: '#10b981', icon: Footprints },
  { title: 'Stood up for my boundaries', category: 'courage' as const, color: '#ec4899', icon: Shield },
  { title: 'Showed myself gentle grace', category: 'self-care' as const, color: '#8b5cf6', icon: Heart },
  { title: 'Took 3 deep breaths before replying', category: 'mindfulness' as const, color: '#06b6d4', icon: Coffee },
];

export function MicroWinsJar({ isLightMode }: MicroWinsJarProps) {
  const { user, logAuditAction } = useAuth();
  
  const [wins, setWins] = useState<MicroWin[]>([]);
  const [customWinText, setCustomWinText] = useState('');
  const [customCategory, setCustomCategory] = useState<MicroWin['category']>('self-care');

  useEffect(() => {
    fetchMicroWins(user?.uid).then(setWins);
  }, [user?.uid]);

  const handleAddWin = async (title: string, category: MicroWin['category'], color: string) => {
    if (!title.trim()) return;

    const newWin: MicroWin = {
      id: `win_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      userId: user?.uid || 'guest-user',
      title: title.trim(),
      category,
      color,
      timestamp: Date.now()
    };

    const updated = [newWin, ...wins];
    setWins(updated);
    await saveMicroWin(newWin, user?.uid);

    // Celebration feedback
    audioEngine.playChime(784);
    audioEngine.strikeTibetanBowl(240);
    confetti({
      particleCount: 45,
      spread: 65,
      origin: { y: 0.65 },
      colors: [color, '#ffffff', '#a78bfa']
    });

    logAuditAction('log_micro_win', 'mood', { winTitle: title, category });
    setCustomWinText('');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
          <Trophy className="w-3.5 h-3.5" />
          <span>Daily Micro-Wins Jar</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          Every small step counts as a victory
        </h1>
        <p className={`text-xs sm:text-sm ${isLightMode ? 'text-stone-600' : 'text-neutral-400'}`}>
          Young adult life can feel overwhelming. Celebrate the micro-movements of your day and watch your jar fill with luminous marbles.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Visual Glass Jar Simulation (5 cols) */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className={`relative w-64 h-80 sm:w-72 sm:h-96 rounded-b-[48px] rounded-t-[20px] border-4 border-t-8 shadow-2xl p-4 flex flex-col justify-end overflow-hidden backdrop-blur-md transition-all ${
            isLightMode
              ? 'bg-indigo-50/40 border-stone-300 shadow-indigo-100'
              : 'bg-white/[0.02] border-white/20 shadow-indigo-950/40'
          }`}>
            {/* Glass Jar Lid accent */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-3 rounded-b-lg bg-white/20 border-x border-b border-white/30" />

            {/* Specular glass reflections */}
            <div className="absolute top-4 left-3 w-3 h-48 bg-gradient-to-b from-white/20 to-transparent rounded-full pointer-events-none" />
            <div className="absolute top-4 right-3 w-1.5 h-48 bg-gradient-to-b from-white/10 to-transparent rounded-full pointer-events-none" />

            {/* Glowing Marbles in Jar */}
            <div className="w-full flex flex-wrap-reverse gap-2 justify-center items-end max-h-[300px] overflow-hidden p-2 z-10">
              <AnimatePresence>
                {wins.slice(0, 36).map((w, index) => (
                  <motion.div
                    key={w.id}
                    initial={{ y: -150, scale: 0, opacity: 0 }}
                    animate={{ y: 0, scale: 1, opacity: 1 }}
                    transition={{
                      type: 'spring',
                      damping: 15,
                      stiffness: 220,
                      delay: Math.min(index * 0.03, 0.4)
                    }}
                    title={w.title}
                    style={{ backgroundColor: w.color }}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full shadow-lg border border-white/40 flex items-center justify-center text-[10px] cursor-pointer hover:scale-125 transition-transform"
                  >
                    <span className="opacity-0 hover:opacity-100 transition-opacity">✨</span>
                  </motion.div>
                ))}
              </AnimatePresence>

              {wins.length === 0 && (
                <p className="text-xs text-neutral-400 text-center py-12 italic">
                  Tap a micro-win below to drop your first glowing marble into the jar!
                </p>
              )}
            </div>

            {/* Bottom Glow */}
            <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-indigo-500/20 to-transparent pointer-events-none" />
          </div>

          <div className="mt-3 text-xs font-semibold font-mono text-neutral-400">
            Total Wins Collected: <strong className="text-yellow-400 font-bold">{wins.length}</strong>
          </div>
        </div>

        {/* Action Controls & Quick Log (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className={`p-6 rounded-3xl border shadow-xl ${
            isLightMode ? 'bg-white border-stone-200' : 'bg-[#12141e]/90 border-white/10'
          }`}>
            <h3 className="text-xs uppercase tracking-wider font-bold text-neutral-400 mb-3">
              One-Tap Quick Wins
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {QUICK_WINS.map((qw, idx) => {
                const IconComponent = qw.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => handleAddWin(qw.title, qw.category, qw.color)}
                    className={`p-3 rounded-2xl border text-left transition-all active:scale-[0.98] flex items-center gap-2.5 ${
                      isLightMode
                        ? 'bg-stone-50 border-stone-200 hover:bg-stone-100 text-stone-800'
                        : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07] text-neutral-200'
                    }`}
                  >
                    <div
                      style={{ backgroundColor: `${qw.color}25`, borderColor: `${qw.color}50` }}
                      className="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0"
                    >
                      <IconComponent className="w-4 h-4" style={{ color: qw.color }} />
                    </div>
                    <span className="text-xs font-semibold flex-1 leading-snug">{qw.title}</span>
                    <Plus className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  </button>
                );
              })}
            </div>

            {/* Custom Win Logger */}
            <div className="mt-5 pt-4 border-t border-white/10 space-y-3">
              <span className="text-xs uppercase tracking-wider font-bold text-neutral-400">
                Log a Custom Victory
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customWinText}
                  onChange={(e) => setCustomWinText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddWin(customWinText, customCategory, '#8b5cf6')}
                  placeholder="e.g., Brushed teeth and made tea..."
                  className={`flex-1 py-2 px-3 rounded-xl text-xs border outline-none ${
                    isLightMode
                      ? 'bg-stone-50 border-stone-300 focus:border-indigo-500'
                      : 'bg-white/[0.04] border-white/10 focus:border-indigo-500'
                  }`}
                />
                <button
                  onClick={() => handleAddWin(customWinText, customCategory, '#8b5cf6')}
                  disabled={!customWinText.trim()}
                  className="py-2 px-4 rounded-xl bg-yellow-600 hover:bg-yellow-500 disabled:opacity-40 text-white font-bold text-xs transition-all shadow-md shadow-yellow-600/20"
                >
                  Drop Marble
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
