import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  Sparkles, 
  Mic, 
  MicOff, 
  Tag, 
  Check, 
  TrendingUp, 
  Calendar, 
  Smile, 
  Meh, 
  Frown, 
  Flame, 
  Feather,
  Info,
  Clock
} from 'lucide-react';
import type { MoodEntry, MoodQuadrant } from '../types';
import { saveMoodEntry, fetchMoodEntries } from '../lib/storage';
import { useAuth } from '../context/AuthContext';
import { audioEngine } from '../lib/audioSynthesizer';

interface ThePulseProps {
  isLightMode: boolean;
  onNavigateToListening: () => void;
}

const DEFAULT_TAGS = [
  'Academic Pressure',
  'Friendships & Social',
  'Career Anxiety',
  'Sleep & Fatigue',
  'Identity & Self-Worth',
  'Burnout & Overload',
  'Family Dynamics',
  'Physical Health',
  'Social Media Comparison',
  'Creative Block',
];

export function ThePulse({ isLightMode, onNavigateToListening }: ThePulseProps) {
  const { user, userProfile, logAuditAction } = useAuth();

  // 2D Valence (-1 to 1) and Energy (-1 to 1)
  const [valence, setValence] = useState<number>(0.2);
  const [energy, setEnergy] = useState<number>(0.3);
  const [selectedTags, setSelectedTags] = useState<string[]>(['Academic Pressure']);
  const [customTag, setCustomTag] = useState('');
  const [journalNote, setJournalNote] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [pastEntries, setPastEntries] = useState<MoodEntry[]>([]);

  const canvasRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Load entries
  useEffect(() => {
    fetchMoodEntries(user?.uid).then(entries => {
      setPastEntries(entries);
    });
  }, [user?.uid]);

  // Compute emotion label & emoji dynamically from Russell's Circumplex Model
  const getCircumplexData = (v: number, e: number) => {
    let primaryMood = 'Balanced';
    let emoji = '🌱';
    let quadrant: MoodQuadrant = 'calm_positive';
    let description = 'Centered & Grounded';
    let accentColor = 'from-indigo-500 to-purple-500';

    if (v >= 0 && e >= 0) {
      quadrant = 'energized_positive';
      accentColor = 'from-amber-400 to-pink-500';
      if (v > 0.5 && e > 0.5) {
        primaryMood = 'Euphoric & Inspired';
        emoji = '✨';
        description = 'High drive, joy, and deep creative flow.';
      } else if (v > 0.3) {
        primaryMood = 'Energized & Joyful';
        emoji = '☀️';
        description = 'Bright, engaged, ready to take on the day.';
      } else {
        primaryMood = 'Alert & Motivated';
        emoji = '⚡';
        description = 'Active, focused, and steady.';
      }
    } else if (v < 0 && e >= 0) {
      quadrant = 'energized_negative';
      accentColor = 'from-rose-500 to-orange-500';
      if (v < -0.5 && e > 0.5) {
        primaryMood = 'Overwhelmed / Panicked';
        emoji = '🌊';
        description = 'Racing thoughts, sensory overload, acute tension.';
      } else if (v < -0.3) {
        primaryMood = 'Anxious & Agitated';
        emoji = '🌪️';
        description = 'Restless energy, worry, or frustration.';
      } else {
        primaryMood = 'Tense & Stressed';
        emoji = '⚡';
        description = 'Under pressure, needing an exhale.';
      }
    } else if (v < 0 && e < 0) {
      quadrant = 'calm_negative';
      accentColor = 'from-indigo-900 to-slate-700';
      if (v < -0.5 && e < -0.5) {
        primaryMood = 'Exhausted & Numb';
        emoji = '🌑';
        description = 'Deep burnout, low reserve, needing complete rest.';
      } else if (v < -0.3) {
        primaryMood = 'Melancholy & Heavy';
        emoji = '🌧️';
        description = 'Carrying quiet sadness or loneliness.';
      } else {
        primaryMood = 'Drained & Lethargic';
        emoji = '🍂';
        description = 'Low battery, gentle recovery needed.';
      }
    } else {
      quadrant = 'calm_positive';
      accentColor = 'from-emerald-400 to-teal-500';
      if (v > 0.5 && e < -0.5) {
        primaryMood = 'Serene & Blissful';
        emoji = '🌸';
        description = 'Deep inner peace, quiet gratitude, stillness.';
      } else if (v > 0.3) {
        primaryMood = 'Peaceful & Content';
        emoji = '🌿';
        description = 'Relaxed, settled, harmonious.';
      } else {
        primaryMood = 'Reflective & Calm';
        emoji = '🍃';
        description = 'Quietly observing, safe, and soft.';
      }
    }

    const intensity = Math.round(Math.min(100, Math.sqrt(v * v + e * e) * 70.7));

    return { primaryMood, emoji, quadrant, description, intensity, accentColor };
  };

  const currentMood = getCircumplexData(valence, energy);

  // Canvas Drag / Click Handler
  const handlePointerInteraction = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Normalize from center: -1 to +1
    const normX = Math.max(-1, Math.min(1, ((x / rect.width) * 2) - 1));
    // Invert Y so top is +1 (high energy) and bottom is -1 (low energy)
    const normY = Math.max(-1, Math.min(1, -(((y / rect.height) * 2) - 1)));

    setValence(parseFloat(normX.toFixed(2)));
    setEnergy(parseFloat(normY.toFixed(2)));
  };

  // Toggle Smart Tag
  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleAddCustomTag = () => {
    if (customTag.trim() && !selectedTags.includes(customTag.trim())) {
      setSelectedTags([...selectedTags, customTag.trim()]);
      setCustomTag('');
    }
  };

  // Speech to text voice journal
  const toggleVoiceRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please type your reflection.');
      return;
    }

    try {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event: any) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript + ' ';
        }
        setJournalNote((prev) => (prev ? prev + ' ' + transcript.trim() : transcript.trim()));
      };

      rec.onerror = (e: any) => {
        console.warn('Speech recognition error:', e);
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      rec.start();
      recognitionRef.current = rec;
      setIsRecording(true);
    } catch (e) {
      console.warn('Speech recognition start failed', e);
    }
  };

  // Save Mood Pulse Entry
  const handleSavePulse = async () => {
    setIsSaving(true);
    const newEntry: MoodEntry = {
      id: `mood_${Date.now()}`,
      userId: user?.uid || 'guest-user',
      valence,
      energy,
      primaryMood: currentMood.primaryMood,
      emoji: currentMood.emoji,
      intensity: currentMood.intensity,
      tags: selectedTags,
      notes: journalNote.trim() || undefined,
      timestamp: Date.now(),
    };

    await saveMoodEntry(newEntry, user?.uid);
    await logAuditAction('log_mood_pulse', 'mood', { 
      primaryMood: currentMood.primaryMood, 
      tags: selectedTags 
    });

    audioEngine.playChime(660);

    setPastEntries([newEntry, ...pastEntries]);
    setIsSaving(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">
      {/* Header Banner */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-1">
          <Activity className="w-3.5 h-3.5" />
          <span>The Pulse • Daily Circumplex Mind Check-In</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          How is your internal weather today?
        </h1>
        <p className={`text-sm ${isLightMode ? 'text-stone-600' : 'text-neutral-400'}`}>
          Touch and drag anywhere on the valence-energy canvas to tune your emotional frequency.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive 2D Russell Circumplex Canvas (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className={`p-5 rounded-3xl border shadow-xl relative overflow-hidden transition-all ${
            isLightMode ? 'bg-white border-stone-200' : 'bg-[#12141e]/90 border-white/10'
          }`}>
            {/* Real-time Indicator Pill */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{currentMood.emoji}</span>
                <div>
                  <h3 className="font-bold text-lg leading-snug">{currentMood.primaryMood}</h3>
                  <p className={`text-xs ${isLightMode ? 'text-stone-500' : 'text-neutral-400'}`}>
                    {currentMood.description}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono font-bold text-indigo-400">
                  {currentMood.intensity}%
                </span>
                <p className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold">
                  Intensity
                </p>
              </div>
            </div>

            {/* 2D Interactive Touch/Drag Canvas */}
            <div
              ref={canvasRef}
              onPointerDown={handlePointerInteraction}
              onPointerMove={(e) => e.buttons === 1 && handlePointerInteraction(e)}
              className="relative w-full aspect-square max-h-[380px] rounded-2xl cursor-crosshair select-none touch-none overflow-hidden border border-white/10 shadow-inner bg-gradient-to-br from-indigo-950/20 via-neutral-950/40 to-emerald-950/20"
            >
              {/* Quadrant Soft Glow Backgrounds */}
              {/* Top-Right: Energized Positive (Yellow-Pink) */}
              <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-amber-500/10 rounded-full blur-2xl" />
              {/* Top-Left: Energized Negative (Rose-Orange) */}
              <div className="absolute top-0 left-0 w-1/2 h-1/2 bg-rose-500/10 rounded-full blur-2xl" />
              {/* Bottom-Left: Calm Negative (Slate-Blue) */}
              <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-indigo-900/15 rounded-full blur-2xl" />
              {/* Bottom-Right: Calm Positive (Emerald-Teal) */}
              <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-emerald-500/10 rounded-full blur-2xl" />

              {/* Grid Lines */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-full h-[1px] bg-white/10" />
                <div className="absolute h-full w-[1px] bg-white/10" />
                <div className="absolute w-3/4 h-3/4 rounded-full border border-white/5" />
                <div className="absolute w-1/2 h-1/2 rounded-full border border-white/5" />
              </div>

              {/* Quadrant Micro Labels */}
              <div className="absolute top-3 right-3 text-[10px] uppercase font-bold tracking-wider text-amber-400/80 pointer-events-none">
                High Energy • Joy
              </div>
              <div className="absolute top-3 left-3 text-[10px] uppercase font-bold tracking-wider text-rose-400/80 pointer-events-none">
                High Energy • Stress
              </div>
              <div className="absolute bottom-3 left-3 text-[10px] uppercase font-bold tracking-wider text-slate-400/80 pointer-events-none">
                Low Energy • Melancholy
              </div>
              <div className="absolute bottom-3 right-3 text-[10px] uppercase font-bold tracking-wider text-emerald-400/80 pointer-events-none">
                Low Energy • Serenity
              </div>

              {/* Center Rest Label */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[9px] uppercase tracking-widest text-neutral-400 pointer-events-none">
                Neutral
              </div>

              {/* Interactive Reticle Cursor */}
              <motion.div
                className="absolute w-10 h-10 -ml-5 -mt-5 rounded-full border-2 border-white shadow-xl flex items-center justify-center bg-indigo-600/80 backdrop-blur-sm pointer-events-none z-20"
                style={{
                  left: `${((valence + 1) / 2) * 100}%`,
                  top: `${(( -energy + 1) / 2) * 100}%`,
                }}
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <span className="text-sm select-none">{currentMood.emoji}</span>
              </motion.div>
            </div>

            {/* Slider Micro Coordinates */}
            <div className="flex items-center justify-between text-xs text-neutral-400 mt-3 px-1">
              <span>Pleasantness (Valence): <strong className="text-neutral-200">{valence > 0 ? `+${valence}` : valence}</strong></span>
              <span>Activation (Energy): <strong className="text-neutral-200">{energy > 0 ? `+${energy}` : energy}</strong></span>
            </div>
          </div>

          {/* Quick Trigger Tag Selector */}
          <div className={`p-5 rounded-3xl border shadow-xl transition-all ${
            isLightMode ? 'bg-white border-stone-200' : 'bg-[#12141e]/90 border-white/10'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-indigo-400" />
                <h4 className="text-xs uppercase tracking-wider font-bold text-neutral-400">
                  Focus Triggers & Influences
                </h4>
              </div>
              <span className="text-[11px] text-neutral-400">
                {selectedTags.length} selected
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {DEFAULT_TAGS.map((tag) => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all active:scale-95 flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 font-semibold'
                        : isLightMode
                          ? 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                          : 'bg-white/[0.04] hover:bg-white/[0.08] text-neutral-300'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3" />}
                    <span>{tag}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Tag input */}
            <div className="flex gap-2 mt-3 pt-3 border-t border-white/5">
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddCustomTag()}
                placeholder="Add custom trigger (e.g. Midterm Exams)..."
                className={`flex-1 py-1.5 px-3 rounded-xl text-xs border outline-none ${
                  isLightMode
                    ? 'bg-stone-50 border-stone-300 focus:border-indigo-500'
                    : 'bg-white/[0.03] border-white/10 focus:border-indigo-500'
                }`}
              />
              <button
                onClick={handleAddCustomTag}
                className="px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-xs font-semibold transition-colors"
              >
                Add Tag
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Freeform Journal Note & Save (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className={`p-5 rounded-3xl border shadow-xl flex flex-col h-full justify-between ${
            isLightMode ? 'bg-white border-stone-200' : 'bg-[#12141e]/90 border-white/10'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase tracking-wider font-bold text-neutral-400">
                  Mind Scratchpad & Journal
                </span>
                <button
                  onClick={toggleVoiceRecording}
                  title="Voice to text reflection"
                  className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    isRecording
                      ? 'bg-rose-600 text-white animate-pulse'
                      : isLightMode
                        ? 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                        : 'bg-white/[0.04] hover:bg-white/[0.08] text-neutral-300'
                  }`}
                >
                  {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{isRecording ? 'Listening...' : 'Voice Dictate'}</span>
                </button>
              </div>

              {/* Prompt Starters */}
              <div className="mb-3">
                <p className="font-serif-editorial italic text-sm text-indigo-300">
                  “What's occupying the most space in your head today?”
                </p>
              </div>

              <textarea
                value={journalNote}
                onChange={(e) => setJournalNote(e.target.value)}
                placeholder="Let your thoughts flow freely. No judgments, no editing needed..."
                rows={7}
                className={`w-full p-3.5 rounded-2xl text-xs sm:text-sm font-normal leading-relaxed border outline-none resize-none transition-all ${
                  isLightMode
                    ? 'bg-stone-50 border-stone-200 focus:border-indigo-500 text-stone-800'
                    : 'bg-white/[0.03] border-white/10 focus:border-indigo-500 text-neutral-200'
                }`}
              />
            </div>

            <div className="pt-4 space-y-2.5">
              <button
                onClick={handleSavePulse}
                disabled={isSaving}
                className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 active:scale-[0.98] text-white font-bold text-sm transition-all shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2"
              >
                {isSaving ? (
                  <span className="animate-pulse">Locking into sanctuary...</span>
                ) : saveSuccess ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>Check-in Saved!</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Save Today's Vibe Pulse</span>
                  </>
                )}
              </button>

              <button
                onClick={onNavigateToListening}
                className={`w-full py-2.5 px-4 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                  isLightMode
                    ? 'border-stone-300 hover:bg-stone-100 text-stone-700'
                    : 'border-white/10 hover:bg-white/5 text-neutral-300'
                }`}
              >
                <span>Talk with AI CBT Companion</span>
                <span className="text-indigo-400">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Pulse Timeline */}
      {pastEntries.length > 0 && (
        <div className={`p-6 rounded-3xl border shadow-xl ${
          isLightMode ? 'bg-white border-stone-200' : 'bg-[#12141e]/90 border-white/10'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-400">
                Recent Check-In History
              </h3>
            </div>
            <span className="text-xs text-neutral-400">
              {pastEntries.length} reflections recorded
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {pastEntries.slice(0, 6).map((entry) => (
              <div
                key={entry.id}
                className={`p-3.5 rounded-2xl border transition-all ${
                  isLightMode ? 'bg-stone-50 border-stone-200' : 'bg-white/[0.02] border-white/5'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{entry.emoji}</span>
                    <span className="text-xs font-bold">{entry.primaryMood}</span>
                  </div>
                  <span className="text-[10px] text-neutral-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(entry.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                {entry.notes && (
                  <p className="text-xs text-neutral-400 line-clamp-2 italic mb-2">
                    "{entry.notes}"
                  </p>
                )}
                <div className="flex flex-wrap gap-1">
                  {entry.tags.slice(0, 2).map((t, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md text-[10px] bg-indigo-500/10 text-indigo-400"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
