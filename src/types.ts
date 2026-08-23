export type ThemeMode = 'dark' | 'light';

export type MoodQuadrant = 'energized_positive' | 'energized_negative' | 'calm_negative' | 'calm_positive';

export interface MoodEntry {
  id: string;
  userId: string;
  valence: number; // -1 to 1 (negative to positive)
  energy: number;  // -1 to 1 (low energy to high energy)
  primaryMood: string;
  emoji: string;
  intensity: number; // 0 - 100
  tags: string[];
  notes?: string;
  timestamp: number;
}

export interface MicroWin {
  id: string;
  userId: string;
  title: string;
  category: 'self-care' | 'productivity' | 'courage' | 'health' | 'mindfulness';
  color: string;
  timestamp: number;
}

export interface DetangledThought {
  id: string;
  userId: string;
  rawThought: string;
  action: 'reframed' | 'dissolved';
  reframedThought?: string;
  distortionIdentified?: string;
  timestamp: number;
}

export interface BreathingSession {
  id: string;
  userId: string;
  technique: 'box' | '478' | 'physio_sigh';
  durationSeconds: number;
  completedCycles: number;
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: number;
  distortionInsight?: string;
  suggestedReframe?: string;
  tags?: string[];
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  emailVerified: boolean;
  role: 'admin' | 'user';
  createdAt: number;
  themePreference: ThemeMode;
  audioSettings?: {
    rainVolume: number;
    forestVolume: number;
    pinkNoiseVolume: number;
    bowlVolume: number;
    masterVolume: number;
  };
}

export interface AuditLog {
  id: string;
  userId: string;
  userEmail: string;
  action: string;
  category: 'auth' | 'mood' | 'safety_helpline' | 'ai_chat' | 'admin';
  details?: Record<string, any>;
  timestamp: number;
  ipAddress?: string;
}

export interface SystemMetrics {
  totalUsers: number;
  totalMoodEntries: number;
  totalMicroWins: number;
  totalBreathingCycles: number;
  totalDetangledThoughts: number;
  totalChatMessages: number;
  safetyHelplineClicks: number;
  recentErrorsCount: number;
  systemStatus: 'healthy' | 'degraded' | 'maintenance';
}
