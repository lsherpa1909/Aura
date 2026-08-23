import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Sparkles, 
  MessageSquare, 
  RotateCcw, 
  BookOpen, 
  HelpCircle, 
  Heart, 
  Moon, 
  Flame, 
  Check, 
  User, 
  AlertCircle,
  Lightbulb
} from 'lucide-react';
import type { ChatMessage, MoodEntry, MicroWin, DetangledThought } from '../types';
import { useAuth } from '../context/AuthContext';
import { fetchMoodEntries, fetchMicroWins, fetchDetangledThoughts, saveMoodEntry } from '../lib/storage';
import { audioEngine } from '../lib/audioSynthesizer';

interface ListeningRoomProps {
  isLightMode: boolean;
}

const QUICK_PROMPTS = [
  { id: 'overthinking', label: '🌪️ Help me stop overthinking', prompt: "My brain is running in overdrive and I can't stop replaying scenarios. Can you help me ground and slow down?", mode: 'overthinking' },
  { id: 'imposter', label: '🎭 I feel imposter syndrome', prompt: "I keep feeling like I don't belong and that I'm fooling everyone around me. How do I reframe this?", mode: 'imposter' },
  { id: 'sleep', label: '🌙 I can\'t fall asleep', prompt: "I'm lying in bed with restless thoughts keeping me awake. Can you guide me through a gentle wind-down?", mode: 'sleep' },
  { id: 'vent', label: '🛋️ Vent mode (just listen)', prompt: "I just need to vent without anyone offering quick solutions or telling me to look on the bright side. Can you just hold space for me?", mode: 'vent' },
  { id: 'reframer', label: '🔍 Unpack cognitive distortion', prompt: "I caught myself having an intense black-and-white thought. Can we look at it through a gentle CBT lens?", mode: 'reframer' }
];

export function ListeningRoom({ isLightMode }: ListeningRoomProps) {
  const { user, userProfile, logAuditAction } = useAuth();
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init_msg',
      sender: 'ai',
      text: `Hey ${userProfile?.displayName || 'friend'}. I'm right here with you. Whatever is on your mind—big, small, messy, or quiet—this is your judgment-free space to unpack it. How are you holding up in this exact moment?`,
      timestamp: Date.now(),
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [selectedMode, setSelectedMode] = useState<string>('listening');
  const [isLoading, setIsLoading] = useState(false);
  const [savedMessageId, setSavedMessageId] = useState<string | null>(null);

  // User context records
  const [recentMoods, setRecentMoods] = useState<MoodEntry[]>([]);
  const [recentWins, setRecentWins] = useState<MicroWin[]>([]);
  const [recentThoughts, setRecentThoughts] = useState<DetangledThought[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchMoodEntries(user?.uid).then(setRecentMoods);
    fetchMicroWins(user?.uid).then(setRecentWins);
    fetchDetangledThoughts(user?.uid).then(setRecentThoughts);
  }, [user?.uid]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string, overrideMode?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    const currentMode = overrideMode || selectedMode;

    const userMsg: ChatMessage = {
      id: `msg_u_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      // Build personalized context payload
      const userContext = {
        userName: userProfile?.displayName || 'Friend',
        recentMood: recentMoods[0] || null,
        recentTags: recentMoods[0]?.tags || [],
        recentWins: recentWins.slice(0, 3),
        recentDetangled: recentThoughts.slice(0, 2),
      };

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages.map(m => ({ sender: m.sender, text: m.text })),
          userContext,
          mode: currentMode,
        })
      });

      const data = await res.json();
      
      const aiReply: ChatMessage = {
        id: `msg_ai_${Date.now()}`,
        sender: 'ai',
        text: data.reply || "I'm right here with you. Take a slow breath.",
        timestamp: Date.now(),
        distortionInsight: data.distortionInsight,
        suggestedReframe: data.suggestedReframe,
      };

      setMessages(prev => [...prev, aiReply]);
      audioEngine.playChime(528);
      logAuditAction('send_ai_chat', 'ai_chat', { mode: currentMode });
    } catch (err) {
      console.error('Chat error:', err);
      const fallbackReply: ChatMessage = {
        id: `msg_ai_fallback_${Date.now()}`,
        sender: 'ai',
        text: "I hear you, and your feelings are completely valid. Take a gentle breath. Let's explore what part of this feels heaviest right now.",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, fallbackReply]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPromptClick = (p: typeof QUICK_PROMPTS[0]) => {
    setSelectedMode(p.mode);
    handleSendMessage(p.prompt, p.mode);
  };

  const handleSaveToJournal = async (msg: ChatMessage) => {
    const journalEntry: MoodEntry = {
      id: `journal_${Date.now()}`,
      userId: user?.uid || 'guest-user',
      valence: recentMoods[0]?.valence || 0,
      energy: recentMoods[0]?.energy || 0,
      primaryMood: 'AI Reflection Insight',
      emoji: '💡',
      intensity: 60,
      tags: ['Listening Room Reflection', selectedMode],
      notes: `Reflection insight:\n\n${msg.text}`,
      timestamp: Date.now()
    };
    await saveMoodEntry(journalEntry, user?.uid);
    setSavedMessageId(msg.id);
    setTimeout(() => setSavedMessageId(null), 2500);
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: `init_msg_${Date.now()}`,
        sender: 'ai',
        text: `Starting a fresh, clean slate. What's on your mind right now?`,
        timestamp: Date.now(),
      }
    ]);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col h-[calc(100vh-140px)] min-h-[580px]">
      {/* Top Header Card */}
      <div className={`p-4 rounded-3xl border mb-4 shadow-md flex items-center justify-between gap-3 ${
        isLightMode ? 'bg-white border-stone-200' : 'bg-[#12141e]/90 border-white/10'
      }`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-base">The Listening Room</h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-pink-500/15 text-pink-400 border border-pink-500/20">
                CBT Attuned
              </span>
            </div>
            <p className={`text-xs ${isLightMode ? 'text-stone-500' : 'text-neutral-400'}`}>
              {recentMoods[0] 
                ? `Attuned to your current mood: ${recentMoods[0].primaryMood} ${recentMoods[0].emoji}`
                : 'Empathetic reframing & cognitive unpacking'}
            </p>
          </div>
        </div>

        <button
          onClick={handleResetChat}
          title="Clear & restart conversation"
          className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
            isLightMode ? 'border-stone-300 hover:bg-stone-100 text-stone-600' : 'border-white/10 hover:bg-white/5 text-neutral-400'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">New Session</span>
        </button>
      </div>

      {/* Quick Prompts Chips Carousel */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-2 no-scrollbar">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp.id}
            onClick={() => handleQuickPromptClick(qp)}
            className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all active:scale-95 shrink-0 ${
              selectedMode === qp.mode
                ? 'bg-pink-600 text-white border-pink-500 shadow-sm shadow-pink-600/20'
                : isLightMode
                  ? 'bg-white border-stone-200 hover:bg-stone-100 text-stone-700'
                  : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08] text-neutral-300'
            }`}
          >
            {qp.label}
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className={`flex-1 overflow-y-auto p-4 sm:p-6 rounded-3xl border shadow-inner space-y-4 ${
        isLightMode ? 'bg-[#fcfaf7] border-stone-200' : 'bg-[#0e1017]/80 border-white/5'
      }`}>
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-pink-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400 shrink-0 mt-1">
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}

                <div className={`max-w-[85%] sm:max-w-[75%] rounded-3xl p-4 sm:p-5 shadow-sm text-xs sm:text-sm leading-relaxed ${
                  isUser
                    ? 'bg-indigo-600 text-white rounded-br-sm'
                    : isLightMode
                      ? 'bg-white text-stone-900 border border-stone-200/80 rounded-bl-sm'
                      : 'bg-[#161824] text-neutral-100 border border-white/10 rounded-bl-sm'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {/* If message has distortion insight */}
                  {msg.distortionInsight && (
                    <div className="mt-3 p-2.5 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-300 text-xs">
                      <div className="flex items-center gap-1.5 font-bold mb-1">
                        <Lightbulb className="w-3.5 h-3.5" />
                        <span>Cognitive Reframe Insight:</span>
                      </div>
                      <p>{msg.distortionInsight}</p>
                    </div>
                  )}

                  {/* Actions on AI message */}
                  {!isUser && (
                    <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
                      <span className="text-neutral-400">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <button
                        onClick={() => handleSaveToJournal(msg)}
                        className={`flex items-center gap-1 font-semibold transition-colors ${
                          savedMessageId === msg.id
                            ? 'text-emerald-400'
                            : 'text-neutral-400 hover:text-indigo-400'
                        }`}
                      >
                        {savedMessageId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Saved to Journal</span>
                          </>
                        ) : (
                          <>
                            <BookOpen className="w-3 h-3" />
                            <span>Save Insight</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3 justify-start"
          >
            <div className="w-8 h-8 rounded-xl bg-pink-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400 shrink-0">
              <Sparkles className="w-4 h-4 animate-spin" />
            </div>
            <div className={`p-4 rounded-3xl text-xs rounded-bl-sm flex items-center gap-2 border ${
              isLightMode ? 'bg-white border-stone-200 text-stone-500' : 'bg-[#161824] border-white/10 text-neutral-400'
            }`}>
              <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-bounce [animation-delay:0.4s]" />
              <span className="ml-1 font-serif-editorial italic">Aura is reflecting with you...</span>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Bottom Message Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="mt-3 relative"
      >
        <div className={`flex items-center gap-2 p-2 rounded-2xl border shadow-lg transition-all ${
          isLightMode
            ? 'bg-white border-stone-300 focus-within:border-pink-500'
            : 'bg-[#12141e] border-white/10 focus-within:border-pink-500'
        }`}>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Share whatever is on your mind..."
            className="flex-1 px-3 py-1.5 bg-transparent text-xs sm:text-sm outline-none font-normal"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className={`p-2.5 rounded-xl text-white font-semibold transition-all active:scale-95 shadow-md flex items-center justify-center ${
              inputText.trim() && !isLoading
                ? 'bg-pink-600 hover:bg-pink-500 shadow-pink-600/25'
                : 'bg-neutral-700 opacity-40 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
