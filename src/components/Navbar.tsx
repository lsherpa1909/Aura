import React from 'react';
import { 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Sun, 
  Moon, 
  PhoneCall, 
  User, 
  LogOut, 
  ShieldAlert, 
  Sliders, 
  Activity, 
  MessageCircle, 
  Wind, 
  Flame, 
  Trophy,
  CheckCircle,
  LayoutDashboard
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { audioEngine } from '../lib/audioSynthesizer';
import type { ThemeMode } from '../types';

export type ActiveTab = 'pulse' | 'listening' | 'breathing' | 'detangler' | 'wins' | 'admin';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isAudioPlaying: boolean;
  setIsAudioPlaying: (playing: boolean) => void;
  onOpenSoundMixer: () => void;
  onOpenSOS: () => void;
  onOpenAuth: () => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
}

export function Navbar({
  activeTab,
  setActiveTab,
  isAudioPlaying,
  setIsAudioPlaying,
  onOpenSoundMixer,
  onOpenSOS,
  onOpenAuth,
  theme,
  setTheme,
}: NavbarProps) {
  const { user, userProfile, isGuest, isAdmin, logout } = useAuth();
  const isLightMode = theme === 'light';

  const toggleSound = () => {
    const nextState = audioEngine.togglePlayback();
    setIsAudioPlaying(nextState);
  };

  const toggleTheme = () => {
    const newTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
  };

  return (
    <header className={`sticky top-0 z-40 w-full transition-colors backdrop-blur-xl border-b ${
      isLightMode
        ? 'bg-stone-50/85 border-stone-200 text-stone-900'
        : 'bg-[#090a0f]/80 border-white/[0.08] text-neutral-100'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setActiveTab('pulse')}
            className="flex items-center gap-2.5 group text-left"
          >
            <div className="relative w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-500 to-pink-500 p-[1.5px] shadow-md group-hover:scale-105 transition-transform">
              <div className={`w-full h-full rounded-[10px] flex items-center justify-center ${
                isLightMode ? 'bg-stone-50' : 'bg-[#0b0d14]'
              }`}>
                <Sparkles className="w-4 h-4 text-indigo-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm tracking-tight">Aura</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">
                  Sanctuary
                </span>
              </div>
              <p className={`text-[10px] hidden sm:block ${isLightMode ? 'text-stone-500' : 'text-neutral-400'}`}>
                Tactile Mind & Vibe
              </p>
            </div>
          </button>
        </div>

        {/* Center Navigation Tabs */}
        <nav className={`hidden md:flex items-center p-1 rounded-2xl border text-xs font-medium ${
          isLightMode
            ? 'bg-stone-200/50 border-stone-300/60'
            : 'bg-white/[0.03] border-white/[0.08]'
        }`}>
          <button
            onClick={() => setActiveTab('pulse')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'pulse'
                ? isLightMode
                  ? 'bg-white text-stone-900 shadow-sm font-semibold'
                  : 'bg-white/15 text-white shadow-sm font-semibold'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-indigo-400" />
            <span>The Pulse</span>
          </button>

          <button
            onClick={() => setActiveTab('listening')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'listening'
                ? isLightMode
                  ? 'bg-white text-stone-900 shadow-sm font-semibold'
                  : 'bg-white/15 text-white shadow-sm font-semibold'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5 text-pink-400" />
            <span>Listening Room</span>
          </button>

          <button
            onClick={() => setActiveTab('breathing')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'breathing'
                ? isLightMode
                  ? 'bg-white text-stone-900 shadow-sm font-semibold'
                  : 'bg-white/15 text-white shadow-sm font-semibold'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Wind className="w-3.5 h-3.5 text-emerald-400" />
            <span>Breath Studio</span>
          </button>

          <button
            onClick={() => setActiveTab('detangler')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'detangler'
                ? isLightMode
                  ? 'bg-white text-stone-900 shadow-sm font-semibold'
                  : 'bg-white/15 text-white shadow-sm font-semibold'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>Thought Detangler</span>
          </button>

          <button
            onClick={() => setActiveTab('wins')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'wins'
                ? isLightMode
                  ? 'bg-white text-stone-900 shadow-sm font-semibold'
                  : 'bg-white/15 text-white shadow-sm font-semibold'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-yellow-400" />
            <span>Micro-Wins</span>
          </button>

          {isAdmin && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
                activeTab === 'admin'
                  ? isLightMode
                    ? 'bg-purple-100 text-purple-900 shadow-sm font-semibold'
                    : 'bg-purple-500/20 text-purple-200 shadow-sm font-semibold border border-purple-500/30'
                  : 'text-purple-400 hover:text-purple-300'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-purple-400" />
              <span>Admin</span>
            </button>
          )}
        </nav>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2">
          {/* Ambient Sound synth button */}
          <div className="flex items-center rounded-xl border border-white/10 overflow-hidden">
            <button
              onClick={toggleSound}
              title={isAudioPlaying ? 'Mute ambient soundscape' : 'Play ambient soundscape'}
              className={`p-2 transition-all flex items-center gap-1.5 text-xs font-medium ${
                isAudioPlaying
                  ? 'bg-indigo-600 text-white'
                  : isLightMode
                    ? 'bg-white hover:bg-stone-100 text-stone-700'
                    : 'bg-white/[0.04] hover:bg-white/[0.08] text-neutral-300'
              }`}
            >
              {isAudioPlaying ? (
                <>
                  <Volume2 className="w-4 h-4 animate-pulse" />
                  <span className="text-[11px] hidden sm:inline font-mono">Lo-Fi Live</span>
                </>
              ) : (
                <VolumeX className="w-4 h-4 text-neutral-400" />
              )}
            </button>
            <button
              onClick={onOpenSoundMixer}
              title="Sound Mixer & Equalizer"
              className={`p-2 border-l border-white/10 transition-colors ${
                isLightMode ? 'bg-stone-100 hover:bg-stone-200' : 'bg-white/[0.02] hover:bg-white/[0.06]'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 text-neutral-400" />
            </button>
          </div>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            title={isLightMode ? 'Switch to OLED Dark' : 'Switch to Warm Ivory Light'}
            className={`p-2 rounded-xl border transition-colors ${
              isLightMode
                ? 'bg-white border-stone-300 hover:bg-stone-100 text-stone-700'
                : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08] text-neutral-300'
            }`}
          >
            {isLightMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-300" />}
          </button>

          {/* SOS Floating Urgent Help Button */}
          <button
            onClick={onOpenSOS}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600/15 hover:bg-rose-600/25 border border-rose-500/30 text-rose-300 text-xs font-semibold active:scale-95 transition-all shadow-sm shadow-rose-950"
          >
            <PhoneCall className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            <span className="hidden sm:inline">SOS Help</span>
          </button>

          {/* User Profile / Auth button */}
          {user || isGuest ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={onOpenAuth}
                className={`flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border text-xs font-medium transition-colors ${
                  isLightMode
                    ? 'bg-white border-stone-300 hover:bg-stone-100'
                    : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08]'
                }`}
              >
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt="Avatar"
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-[10px] font-bold">
                    {user?.displayName?.[0] || 'U'}
                  </div>
                )}
                <span className="hidden lg:inline max-w-[90px] truncate">
                  {user?.displayName || (isGuest ? 'Guest' : 'Friend')}
                </span>
                {user?.emailVerified && (
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400 hidden sm:inline" />
                )}
              </button>
              <button
                onClick={logout}
                title="Sign out"
                className={`p-2 rounded-xl border transition-colors ${
                  isLightMode ? 'border-stone-300 hover:bg-stone-100 text-stone-500' : 'border-white/10 hover:bg-white/5 text-neutral-400'
                }`}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold active:scale-95 transition-all shadow-md shadow-indigo-600/20 flex items-center gap-1.5"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className={`md:hidden flex items-center justify-around px-2 py-2 border-t text-[11px] ${
        isLightMode ? 'bg-stone-100/90 border-stone-200' : 'bg-[#0c0e17]/90 border-white/5'
      }`}>
        <button
          onClick={() => setActiveTab('pulse')}
          className={`flex flex-col items-center gap-1 py-1 px-2 rounded-lg ${
            activeTab === 'pulse' ? 'text-indigo-400 font-bold' : 'text-neutral-400'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Pulse</span>
        </button>
        <button
          onClick={() => setActiveTab('listening')}
          className={`flex flex-col items-center gap-1 py-1 px-2 rounded-lg ${
            activeTab === 'listening' ? 'text-pink-400 font-bold' : 'text-neutral-400'
          }`}
        >
          <MessageCircle className="w-4 h-4" />
          <span>Listen</span>
        </button>
        <button
          onClick={() => setActiveTab('breathing')}
          className={`flex flex-col items-center gap-1 py-1 px-2 rounded-lg ${
            activeTab === 'breathing' ? 'text-emerald-400 font-bold' : 'text-neutral-400'
          }`}
        >
          <Wind className="w-4 h-4" />
          <span>Breathe</span>
        </button>
        <button
          onClick={() => setActiveTab('detangler')}
          className={`flex flex-col items-center gap-1 py-1 px-2 rounded-lg ${
            activeTab === 'detangler' ? 'text-amber-400 font-bold' : 'text-neutral-400'
          }`}
        >
          <Flame className="w-4 h-4" />
          <span>Detangle</span>
        </button>
        <button
          onClick={() => setActiveTab('wins')}
          className={`flex flex-col items-center gap-1 py-1 px-2 rounded-lg ${
            activeTab === 'wins' ? 'text-yellow-400 font-bold' : 'text-neutral-400'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>Wins</span>
        </button>
        {isAdmin && (
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex flex-col items-center gap-1 py-1 px-2 rounded-lg ${
              activeTab === 'admin' ? 'text-purple-400 font-bold' : 'text-purple-300'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Admin</span>
          </button>
        )}
      </div>
    </header>
  );
}
