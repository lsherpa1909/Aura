import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CloudRain, Trees, Radio, Bell, Volume2, Sparkles, Play, Square } from 'lucide-react';
import { audioEngine } from '../lib/audioSynthesizer';

interface SoundMixerModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAudioPlaying: boolean;
  setIsAudioPlaying: (playing: boolean) => void;
  isLightMode: boolean;
}

export function SoundMixerModal({
  isOpen,
  onClose,
  isAudioPlaying,
  setIsAudioPlaying,
  isLightMode,
}: SoundMixerModalProps) {
  const [volumes, setVolumes] = useState(audioEngine.getVolumes());

  if (!isOpen) return null;

  const handleVolumeChange = (channel: 'rain' | 'forest' | 'pinkNoise' | 'bowl' | 'master', val: number) => {
    audioEngine.setChannelVolume(channel, val);
    setVolumes({ ...volumes, [channel]: val });
  };

  const handleTogglePlay = () => {
    const next = audioEngine.togglePlayback();
    setIsAudioPlaying(next);
  };

  const applyPreset = (preset: 'focus' | 'sleep' | 'rain' | 'zen') => {
    if (preset === 'focus') {
      handleVolumeChange('pinkNoise', 0.45);
      handleVolumeChange('rain', 0.2);
      handleVolumeChange('forest', 0.15);
      handleVolumeChange('bowl', 0.1);
    } else if (preset === 'sleep') {
      handleVolumeChange('rain', 0.4);
      handleVolumeChange('forest', 0.3);
      handleVolumeChange('pinkNoise', 0.25);
      handleVolumeChange('bowl', 0.35);
    } else if (preset === 'rain') {
      handleVolumeChange('rain', 0.6);
      handleVolumeChange('forest', 0.1);
      handleVolumeChange('pinkNoise', 0.05);
      handleVolumeChange('bowl', 0.1);
    } else if (preset === 'zen') {
      handleVolumeChange('bowl', 0.6);
      handleVolumeChange('forest', 0.3);
      handleVolumeChange('rain', 0.1);
      handleVolumeChange('pinkNoise', 0.0);
    }
    if (!isAudioPlaying) {
      audioEngine.startPlayback();
      setIsAudioPlaying(true);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/70 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          initial={{ scale: 0.93, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          className={`relative w-full max-w-lg rounded-3xl p-6 sm:p-7 shadow-2xl overflow-hidden border ${
            isLightMode
              ? 'bg-[#fcfaf7] text-stone-900 border-stone-200'
              : 'bg-[#12141e] text-neutral-100 border-white/10'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Volume2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Ambient Sound Sanctuary</h3>
                <p className={`text-xs ${isLightMode ? 'text-stone-500' : 'text-neutral-400'}`}>
                  Real-time procedural audio synthesis
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className={`p-2 rounded-xl transition-colors ${
                isLightMode ? 'hover:bg-stone-200 text-stone-600' : 'hover:bg-white/10 text-neutral-400'
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Master Play/Pause & Presets */}
          <div className="mb-6 space-y-3">
            <div className="flex items-center justify-between">
              <button
                onClick={handleTogglePlay}
                className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shadow-md ${
                  isAudioPlaying
                    ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/20'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20'
                }`}
              >
                {isAudioPlaying ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>Pause Soundscape</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Start Soundscape</span>
                  </>
                )}
              </button>

              <button
                onClick={() => audioEngine.strikeTibetanBowl(216)}
                className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition-all ${
                  isLightMode ? 'border-stone-300 hover:bg-stone-100 text-stone-700' : 'border-white/10 hover:bg-white/5 text-neutral-300'
                }`}
              >
                <Bell className="w-3.5 h-3.5 text-amber-400" />
                <span>Strike Bowl</span>
              </button>
            </div>

            {/* Presets Chips */}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="text-[11px] font-semibold text-neutral-400 self-center mr-1">
                Presets:
              </span>
              {[
                { id: 'focus', label: 'Deep Focus' },
                { id: 'sleep', label: 'Sleep Wind-Down' },
                { id: 'rain', label: 'Cozy Rain' },
                { id: 'zen', label: 'Tibetan Zen' },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => applyPreset(p.id as any)}
                  className={`text-[11px] px-3 py-1 rounded-full border transition-colors ${
                    isLightMode
                      ? 'border-stone-300 hover:bg-stone-200 text-stone-700'
                      : 'border-white/10 hover:bg-white/10 text-neutral-300'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sound Channels Sliders */}
          <div className="space-y-4">
            {/* Channel: Lo-Fi Rain */}
            <div className={`p-3.5 rounded-2xl border ${
              isLightMode ? 'bg-white border-stone-200' : 'bg-white/[0.02] border-white/5'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <CloudRain className="w-4 h-4 text-blue-400" />
                  <span className="text-xs font-bold">Gentle Rain</span>
                </div>
                <span className="text-xs font-mono text-neutral-400">
                  {Math.round(volumes.rain * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volumes.rain}
                onChange={(e) => handleVolumeChange('rain', parseFloat(e.target.value))}
                className="w-full accent-blue-500 h-1.5 rounded-lg cursor-pointer bg-neutral-700"
              />
            </div>

            {/* Channel: Forest Wind */}
            <div className={`p-3.5 rounded-2xl border ${
              isLightMode ? 'bg-white border-stone-200' : 'bg-white/[0.02] border-white/5'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Trees className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold">Forest Whispers & Wind</span>
                </div>
                <span className="text-xs font-mono text-neutral-400">
                  {Math.round(volumes.forest * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volumes.forest}
                onChange={(e) => handleVolumeChange('forest', parseFloat(e.target.value))}
                className="w-full accent-emerald-500 h-1.5 rounded-lg cursor-pointer bg-neutral-700"
              />
            </div>

            {/* Channel: Pink Noise */}
            <div className={`p-3.5 rounded-2xl border ${
              isLightMode ? 'bg-white border-stone-200' : 'bg-white/[0.02] border-white/5'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-pink-400" />
                  <span className="text-xs font-bold">1/f Pink Noise (Calm)</span>
                </div>
                <span className="text-xs font-mono text-neutral-400">
                  {Math.round(volumes.pinkNoise * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volumes.pinkNoise}
                onChange={(e) => handleVolumeChange('pinkNoise', parseFloat(e.target.value))}
                className="w-full accent-pink-500 h-1.5 rounded-lg cursor-pointer bg-neutral-700"
              />
            </div>

            {/* Channel: Tibetan Bowl */}
            <div className={`p-3.5 rounded-2xl border ${
              isLightMode ? 'bg-white border-stone-200' : 'bg-white/[0.02] border-white/5'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold">Tibetan Singing Bowl Resonance</span>
                </div>
                <span className="text-xs font-mono text-neutral-400">
                  {Math.round(volumes.bowl * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volumes.bowl}
                onChange={(e) => handleVolumeChange('bowl', parseFloat(e.target.value))}
                className="w-full accent-amber-500 h-1.5 rounded-lg cursor-pointer bg-neutral-700"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
