import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wind, 
  Play, 
  Square, 
  RotateCcw, 
  Sparkles, 
  Compass, 
  Eye, 
  Hand, 
  Ear, 
  Flower2, 
  Coffee,
  CheckCircle2,
  Heart
} from 'lucide-react';
import { audioEngine } from '../lib/audioSynthesizer';
import { saveBreathingSession } from '../lib/storage';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';

interface BreathingStudioProps {
  initialTechnique?: 'box' | '478' | 'physio_sigh';
  initialMode?: 'breathing' | 'grounding';
  isLightMode: boolean;
}

type Technique = 'box' | '478' | 'physio_sigh';

interface PhaseConfig {
  name: string;
  duration: number; // seconds
  scale: number;
  instruction: string;
}

const TECHNIQUES: Record<Technique, { name: string; subtitle: string; description: string; phases: PhaseConfig[] }> = {
  box: {
    name: 'Box Breathing',
    subtitle: '4 • 4 • 4 • 4 Pattern',
    description: 'Navy SEAL protocol for resetting acute panic, regulating cortisol, and restoring laser focus.',
    phases: [
      { name: 'Inhale', duration: 4, scale: 1.4, instruction: 'Breathe in slowly through your nose' },
      { name: 'Hold', duration: 4, scale: 1.4, instruction: 'Gently suspend breath in your lungs' },
      { name: 'Exhale', duration: 4, scale: 0.85, instruction: 'Smoothly release all air through mouth' },
      { name: 'Hold Empty', duration: 4, scale: 0.85, instruction: 'Rest in the quiet stillness' },
    ]
  },
  '478': {
    name: '4-7-8 Relaxation',
    subtitle: 'Deep Sleep & Vagus Stimulator',
    description: 'Slows heart rate, activates parasympathetic brake, and prepares your mind for deep restorative sleep.',
    phases: [
      { name: 'Inhale', duration: 4, scale: 1.4, instruction: 'Quiet nasal inhale' },
      { name: 'Hold', duration: 7, scale: 1.4, instruction: 'Hold gently at peak' },
      { name: 'Exhale', duration: 8, scale: 0.8, instruction: 'Slow whoosh exhale through mouth' },
    ]
  },
  physio_sigh: {
    name: 'Physiological Sigh',
    subtitle: 'Double Inhale + Long Exhale',
    description: 'Stanford neurobiology fastest known physiological reset for anxiety and hyperarousal.',
    phases: [
      { name: 'Inhale Deep', duration: 3, scale: 1.3, instruction: 'Deep nasal inhale to fill 80% lungs' },
      { name: 'Top-Off Sniff', duration: 1.5, scale: 1.5, instruction: 'Quick second sniff to pop open alveoli' },
      { name: 'Extended Exhale', duration: 6, scale: 0.8, instruction: 'Long, slow sigh through open mouth' },
    ]
  }
};

const GROUNDING_STEPS = [
  {
    step: 5,
    title: '5 Things You Can SEE',
    description: 'Scan your physical surroundings. Notice 5 distinct colors, textures, or shapes.',
    icon: Eye,
    color: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
    prompt: 'Look at light patterns, a spot on the wall, an object on your desk...'
  },
  {
    step: 4,
    title: '4 Things You Can TOUCH',
    description: 'Feel the physical sensations right against your skin.',
    icon: Hand,
    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    prompt: 'Your feet grounded on the floor, texture of your fabric, temperature of your fingertips...'
  },
  {
    step: 3,
    title: '3 Things You Can HEAR',
    description: 'Tune your ears outward into the room or background.',
    icon: Ear,
    color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    prompt: 'Distant traffic, hum of electronics, your own quiet breathing...'
  },
  {
    step: 2,
    title: '2 Things You Can SMELL',
    description: 'Inhale gently and notice the scent of the air.',
    icon: Flower2,
    color: 'text-pink-400 bg-pink-500/10 border-pink-500/30',
    prompt: 'Fresh breeze, coffee aroma, soap on your hands, or fresh air...'
  },
  {
    step: 1,
    title: '1 Thing You Can TASTE or Affirm',
    description: 'Anchor yourself with a taste or internal self-compassion phrase.',
    icon: Coffee,
    color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
    prompt: 'A sip of water, or mentally saying: "I am safe in this physical moment."'
  }
];

export function BreathingStudio({ initialTechnique = 'box', initialMode = 'breathing', isLightMode }: BreathingStudioProps) {
  const { user, logAuditAction } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'breathing' | 'grounding'>(initialMode);
  const [technique, setTechnique] = useState<Technique>(initialTechnique);
  const [isActive, setIsActive] = useState(false);
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const [phaseSecondsRemaining, setPhaseSecondsRemaining] = useState(4);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);

  // Grounding mini-game state
  const [groundingStep, setGroundingStep] = useState(0);
  const [groundingInputs, setGroundingInputs] = useState<string[][]>([[], [], [], [], []]);
  const [currentGroundingText, setCurrentGroundingText] = useState('');
  const [isGroundingComplete, setIsGroundingComplete] = useState(false);

  const timerRef = useRef<number | null>(null);

  const currentTechniqueConfig = TECHNIQUES[technique];
  const currentPhase = currentTechniqueConfig.phases[currentPhaseIndex];

  // Breath pacing timer loop
  useEffect(() => {
    if (!isActive) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = window.setInterval(() => {
      setPhaseSecondsRemaining((prev) => {
        if (prev <= 1) {
          // Advance phase
          const nextIndex = (currentPhaseIndex + 1) % currentTechniqueConfig.phases.length;
          setCurrentPhaseIndex(nextIndex);
          
          if (nextIndex === 0) {
            setCompletedCycles((c) => c + 1);
            audioEngine.playChime(660);
          } else {
            audioEngine.playChime(528);
          }

          return currentTechniqueConfig.phases[nextIndex].duration;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, currentPhaseIndex, technique, currentTechniqueConfig]);

  const handleStart = () => {
    setIsActive(true);
    setCurrentPhaseIndex(0);
    setPhaseSecondsRemaining(currentTechniqueConfig.phases[0].duration);
    setSessionStartTime(Date.now());
    audioEngine.playChime(528);
    logAuditAction('start_breathwork', 'mood', { technique });
  };

  const handleStop = async () => {
    setIsActive(false);
    if (sessionStartTime && completedCycles > 0) {
      const durationSeconds = Math.round((Date.now() - sessionStartTime) / 1000);
      await saveBreathingSession({
        id: `breath_${Date.now()}`,
        userId: user?.uid || 'guest-user',
        technique,
        durationSeconds,
        completedCycles,
        timestamp: Date.now()
      }, user?.uid);
    }
  };

  const handleSelectTechnique = (t: Technique) => {
    if (isActive) handleStop();
    setTechnique(t);
    setCurrentPhaseIndex(0);
    setPhaseSecondsRemaining(TECHNIQUES[t].phases[0].duration);
  };

  // Grounding mini-game handler
  const handleAddGroundingItem = () => {
    if (!currentGroundingText.trim()) return;
    const updated = [...groundingInputs];
    updated[groundingStep] = [...(updated[groundingStep] || []), currentGroundingText.trim()];
    setGroundingInputs(updated);
    setCurrentGroundingText('');

    const neededCount = GROUNDING_STEPS[groundingStep].step;
    if (updated[groundingStep].length >= neededCount) {
      if (groundingStep < GROUNDING_STEPS.length - 1) {
        setGroundingStep(groundingStep + 1);
        audioEngine.playChime(660);
      } else {
        setIsGroundingComplete(true);
        audioEngine.strikeTibetanBowl(216);
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
        logAuditAction('complete_54321_grounding', 'mood');
      }
    }
  };

  const handleResetGrounding = () => {
    setGroundingStep(0);
    setGroundingInputs([[], [], [], [], []]);
    setCurrentGroundingText('');
    setIsGroundingComplete(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Studio Header & Tab Switcher */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 p-1 rounded-2xl border text-xs font-semibold bg-white/[0.03] border-white/10">
          <button
            onClick={() => setActiveTab('breathing')}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeTab === 'breathing'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Wind className="w-3.5 h-3.5" />
              <span>Somatic Breath Pacer</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('grounding')}
            className={`px-4 py-2 rounded-xl transition-all ${
              activeTab === 'grounding'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              <span>5-4-3-2-1 Grounding</span>
            </div>
          </button>
        </div>
      </div>

      {activeTab === 'breathing' ? (
        <div className="space-y-6">
          {/* Technique Selector Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(Object.keys(TECHNIQUES) as Technique[]).map((tKey) => {
              const tech = TECHNIQUES[tKey];
              const isSelected = technique === tKey;
              return (
                <button
                  key={tKey}
                  onClick={() => handleSelectTechnique(tKey)}
                  className={`p-4 rounded-3xl border text-left transition-all active:scale-[0.98] ${
                    isSelected
                      ? 'bg-emerald-600/15 border-emerald-500/40 text-emerald-300 shadow-lg shadow-emerald-950'
                      : isLightMode
                        ? 'bg-white border-stone-200 hover:bg-stone-50 text-stone-700'
                        : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06] text-neutral-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-bold text-sm">{tech.name}</h4>
                    {isSelected && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />}
                  </div>
                  <p className="text-xs text-neutral-400 font-mono mb-1">{tech.subtitle}</p>
                  <p className="text-[11px] text-neutral-400 line-clamp-2 leading-relaxed">
                    {tech.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Interactive Breath Circle Visualizer */}
          <div className={`p-8 sm:p-12 rounded-3xl border shadow-2xl flex flex-col items-center justify-center relative overflow-hidden transition-all ${
            isLightMode ? 'bg-white border-stone-200' : 'bg-[#12141e]/90 border-white/10'
          }`}>
            {/* Background Harmonic Ring Radiance */}
            <div className="absolute w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

            {/* Expanding / Contracting Organic Circle */}
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center my-4">
              {/* Outer Ripple Aura */}
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-emerald-500/20 bg-emerald-500/5"
                animate={{
                  scale: isActive ? currentPhase.scale * 1.15 : 1,
                  opacity: isActive ? [0.4, 0.8, 0.4] : 0.3,
                }}
                transition={{
                  duration: isActive ? currentPhase.duration : 2,
                  ease: 'easeInOut',
                }}
              />

              {/* Inner Glowing Core */}
              <motion.div
                className="w-44 h-44 sm:w-56 sm:h-56 rounded-full bg-gradient-to-tr from-emerald-600/30 via-teal-500/20 to-indigo-500/30 border border-emerald-400/40 backdrop-blur-md flex flex-col items-center justify-center text-center p-4 shadow-2xl"
                animate={{
                  scale: isActive ? currentPhase.scale : 1,
                }}
                transition={{
                  duration: isActive ? currentPhase.duration : 2,
                  ease: 'easeInOut',
                }}
              >
                {isActive ? (
                  <>
                    <span className="text-xl sm:text-2xl font-bold tracking-tight text-white mb-1">
                      {currentPhase.name}
                    </span>
                    <span className="text-4xl sm:text-5xl font-mono font-extrabold text-emerald-400">
                      {phaseSecondsRemaining}s
                    </span>
                    <p className="text-[11px] text-neutral-300 mt-2 max-w-[160px] leading-tight">
                      {currentPhase.instruction}
                    </p>
                  </>
                ) : (
                  <>
                    <Wind className="w-10 h-10 text-emerald-400 mb-2 animate-bounce" />
                    <span className="text-base font-bold text-neutral-200">Ready to begin</span>
                    <span className="text-xs text-neutral-400 mt-1">Tap start below</span>
                  </>
                )}
              </motion.div>
            </div>

            {/* Cycle Counter & Controls */}
            <div className="flex flex-col sm:flex-row items-center gap-4 mt-6 z-10">
              {isActive ? (
                <button
                  onClick={handleStop}
                  className="py-3 px-8 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow-lg shadow-rose-600/25 transition-all flex items-center gap-2"
                >
                  <Square className="w-4 h-4 fill-current" />
                  <span>Pause Practice</span>
                </button>
              ) : (
                <button
                  onClick={handleStart}
                  className="py-3.5 px-9 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white font-bold text-sm shadow-lg shadow-emerald-600/25 transition-all flex items-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Begin {currentTechniqueConfig.name}</span>
                </button>
              )}

              <div className="flex items-center gap-2 text-xs text-neutral-400 font-mono">
                <span className="px-3 py-1.5 rounded-xl border border-white/10 bg-white/[0.02]">
                  Cycles Completed: <strong className="text-emerald-400 font-bold">{completedCycles}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* 5-4-3-2-1 Sensory Grounding Game */
        <div className={`p-6 sm:p-8 rounded-3xl border shadow-xl ${
          isLightMode ? 'bg-white border-stone-200' : 'bg-[#12141e]/90 border-white/10'
        }`}>
          {!isGroundingComplete ? (
            <div className="space-y-6">
              {/* Step indicator bar */}
              <div className="flex items-center justify-between gap-2 pb-2">
                {GROUNDING_STEPS.map((s, idx) => (
                  <div
                    key={s.step}
                    className={`flex-1 h-2 rounded-full transition-all duration-300 ${
                      idx <= groundingStep ? 'bg-indigo-500' : 'bg-neutral-800'
                    }`}
                  />
                ))}
              </div>

              {/* Current Step Card */}
              {(() => {
                const current = GROUNDING_STEPS[groundingStep];
                const IconComponent = current.icon;
                const itemsLogged = groundingInputs[groundingStep] || [];
                const remaining = current.step - itemsLogged.length;

                return (
                  <div className="space-y-5">
                    <div className="flex items-start gap-4">
                      <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center shrink-0 ${current.color}`}>
                        <IconComponent className="w-7 h-7" />
                      </div>
                      <div>
                        <span className="text-xs uppercase tracking-widest font-bold text-indigo-400">
                          Step {5 - groundingStep} of 5
                        </span>
                        <h3 className="text-2xl font-extrabold tracking-tight mt-0.5">
                          {current.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-neutral-400 mt-1 leading-relaxed">
                          {current.description}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/5 text-xs font-serif-editorial italic text-indigo-300">
                      💡 {current.prompt}
                    </div>

                    {/* Logged tags */}
                    <div className="flex flex-wrap gap-2 min-h-[32px]">
                      {itemsLogged.map((item, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/20 flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{item}</span>
                        </span>
                      ))}
                    </div>

                    {/* Input field */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={currentGroundingText}
                        onChange={(e) => setCurrentGroundingText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddGroundingItem()}
                        placeholder={`Type an item you notice (${remaining} remaining)...`}
                        className={`flex-1 py-3 px-4 rounded-2xl text-xs sm:text-sm border outline-none transition-all ${
                          isLightMode
                            ? 'bg-stone-50 border-stone-300 focus:border-indigo-500'
                            : 'bg-white/[0.04] border-white/10 focus:border-indigo-500'
                        }`}
                      />
                      <button
                        onClick={handleAddGroundingItem}
                        disabled={!currentGroundingText.trim()}
                        className="py-3 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-bold transition-all"
                      >
                        Notice It
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : (
            /* Grounding Complete State */
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-3xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Heart className="w-8 h-8 animate-pulse" />
              </div>
              <h3 className="text-2xl font-extrabold text-white">You are anchored in physical reality</h3>
              <p className="text-sm text-neutral-400 max-w-md mx-auto">
                Notice how your heartbeat and shoulders feel right now. The acute panic wave has peaked and is dissolving. You are here, safe, and breathing.
              </p>
              <div className="pt-4">
                <button
                  onClick={handleResetGrounding}
                  className="py-3 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-2 mx-auto"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Start Another Grounding Session</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
