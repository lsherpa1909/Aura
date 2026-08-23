import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar, type ActiveTab } from './components/Navbar';
import { ThePulse } from './components/ThePulse';
import { ListeningRoom } from './components/ListeningRoom';
import { BreathingStudio } from './components/BreathingStudio';
import { ThoughtDetangler } from './components/ThoughtDetangler';
import { MicroWinsJar } from './components/MicroWinsJar';
import { AdminDashboard } from './components/AdminDashboard';
import { DisclaimerModal } from './components/DisclaimerModal';
import { CrisisDrawer } from './components/CrisisDrawer';
import { AuthModal } from './components/AuthModal';
import { SoundMixerModal } from './components/SoundMixerModal';
import { GlobalFooter } from './components/GlobalFooter';
import type { ThemeMode } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { audioEngine } from './lib/audioSynthesizer';

function MainAppContent() {
  const { user, userProfile, isGuest, isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState<ActiveTab>('pulse');
  const [breathingInitialTechnique, setBreathingInitialTechnique] = useState<'box' | '478' | 'physio_sigh'>('box');
  const [theme, setTheme] = useState<ThemeMode>(() => {
    return (localStorage.getItem('aura_user_theme') as ThemeMode) || 'dark';
  });

  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState<boolean>(() => {
    return localStorage.getItem('aura_disclaimer_acknowledged') !== 'true';
  });
  const [isCrisisDrawerOpen, setIsCrisisDrawerOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isSoundMixerOpen, setIsSoundMixerOpen] = useState<boolean>(false);

  // Sync theme with html element
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
    localStorage.setItem('aura_user_theme', theme);
  }, [theme]);

  const handleCloseDisclaimer = () => {
    setIsDisclaimerOpen(false);
    localStorage.setItem('aura_disclaimer_acknowledged', 'true');
  };

  const handleOpenBreathingFromCrisis = (technique: 'physio_sigh' = 'physio_sigh') => {
    setBreathingInitialTechnique(technique);
    setActiveTab('breathing');
    setIsCrisisDrawerOpen(false);
  };

  const isLightMode = theme === 'light';

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${
      isLightMode
        ? 'bg-[#fbf9f5] text-stone-900'
        : 'bg-[#090a0f] text-neutral-100'
    }`}>
      {/* Ambient background blur circles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-pink-500/10 rounded-full blur-[120px]" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px]" />
      </div>

      {/* Main Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isAudioPlaying={isAudioPlaying}
        setIsAudioPlaying={setIsAudioPlaying}
        onOpenSoundMixer={() => setIsSoundMixerOpen(true)}
        onOpenSOS={() => setIsCrisisDrawerOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        theme={theme}
        setTheme={setTheme}
      />

      {/* Main View Port */}
      <main className="flex-1 relative z-10">
        <AnimatePresence mode="wait">
          {activeTab === 'pulse' && (
            <motion.div
              key="pulse"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ThePulse
                isLightMode={isLightMode}
                onNavigateToListening={() => setActiveTab('listening')}
              />
            </motion.div>
          )}

          {activeTab === 'listening' && (
            <motion.div
              key="listening"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ListeningRoom isLightMode={isLightMode} />
            </motion.div>
          )}

          {activeTab === 'breathing' && (
            <motion.div
              key="breathing"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <BreathingStudio
                initialTechnique={breathingInitialTechnique}
                isLightMode={isLightMode}
              />
            </motion.div>
          )}

          {activeTab === 'detangler' && (
            <motion.div
              key="detangler"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ThoughtDetangler isLightMode={isLightMode} />
            </motion.div>
          )}

          {activeTab === 'wins' && (
            <motion.div
              key="wins"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <MicroWinsJar isLightMode={isLightMode} />
            </motion.div>
          )}

          {activeTab === 'admin' && isAdmin && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <AdminDashboard isLightMode={isLightMode} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Global Footer strictly adhering to required format */}
      <GlobalFooter />

      {/* Mandatory Safety & Non-Medical Disclaimer Modal */}
      <DisclaimerModal
        isOpen={isDisclaimerOpen}
        onClose={handleCloseDisclaimer}
        onOpenSOS={() => {
          handleCloseDisclaimer();
          setIsCrisisDrawerOpen(true);
        }}
        isLightMode={isLightMode}
      />

      {/* Emergency Crisis Support Drawer */}
      <CrisisDrawer
        isOpen={isCrisisDrawerOpen}
        onClose={() => setIsCrisisDrawerOpen(false)}
        onSelectBreathing={(tech) => handleOpenBreathingFromCrisis(tech)}
        onSelectGrounding={() => {
          setActiveTab('breathing');
          setIsCrisisDrawerOpen(false);
        }}
        isLightMode={isLightMode}
      />

      {/* Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        isLightMode={isLightMode}
      />

      {/* Ambient Sound Mixer Modal */}
      <SoundMixerModal
        isOpen={isSoundMixerOpen}
        onClose={() => setIsSoundMixerOpen(false)}
        isAudioPlaying={isAudioPlaying}
        setIsAudioPlaying={setIsAudioPlaying}
        isLightMode={isLightMode}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
