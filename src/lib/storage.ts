import { 
  db, 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit, 
  deleteDoc, 
  onSnapshot 
} from './firebase';
import type { MoodEntry, MicroWin, DetangledThought, BreathingSession } from '../types';

const LOCAL_STORAGE_KEYS = {
  MOOD: 'aura_local_mood_entries',
  WINS: 'aura_local_micro_wins',
  THOUGHTS: 'aura_local_detangled_thoughts',
  BREATHING: 'aura_local_breathing_sessions',
};

// Local storage helpers
function getLocal<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function setLocal<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn('LocalStorage save issue', e);
  }
}

// 1. Mood Entries
export async function saveMoodEntry(entry: MoodEntry, userId?: string | null): Promise<void> {
  const currentLocal = getLocal<MoodEntry>(LOCAL_STORAGE_KEYS.MOOD);
  const updatedLocal = [entry, ...currentLocal.filter(e => e.id !== entry.id)];
  setLocal(LOCAL_STORAGE_KEYS.MOOD, updatedLocal);

  if (userId && userId !== 'guest-user' && !userId.startsWith('guest_') && db) {
    try {
      const docRef = doc(db, 'mood_entries', entry.id);
      await setDoc(docRef, { ...entry, userId });
    } catch (err) {
      console.warn('Firestore save mood error (saved locally):', err);
    }
  }
}

export async function fetchMoodEntries(userId?: string | null): Promise<MoodEntry[]> {
  const local = getLocal<MoodEntry>(LOCAL_STORAGE_KEYS.MOOD);
  if (!userId || userId.startsWith('guest_') || !db) {
    return local;
  }
  try {
    const q = query(
      collection(db, 'mood_entries'),
      where('userId', '==', userId),
      orderBy('timestamp', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    const cloudEntries: MoodEntry[] = [];
    snap.forEach((d) => cloudEntries.push(d.data() as MoodEntry));

    // Merge without duplicates
    const combined = [...cloudEntries];
    local.forEach(loc => {
      if (!combined.some(c => c.id === loc.id)) {
        combined.push(loc);
      }
    });
    combined.sort((a, b) => b.timestamp - a.timestamp);
    setLocal(LOCAL_STORAGE_KEYS.MOOD, combined);
    return combined;
  } catch (err) {
    console.warn('Could not query Firestore mood entries, using local cache:', err);
    return local;
  }
}

// 2. Micro Wins
export async function saveMicroWin(win: MicroWin, userId?: string | null): Promise<void> {
  const currentLocal = getLocal<MicroWin>(LOCAL_STORAGE_KEYS.WINS);
  const updated = [win, ...currentLocal];
  setLocal(LOCAL_STORAGE_KEYS.WINS, updated);

  if (userId && !userId.startsWith('guest_') && db) {
    try {
      const docRef = doc(db, 'micro_wins', win.id);
      await setDoc(docRef, { ...win, userId });
    } catch (err) {
      console.warn('Firestore save win error:', err);
    }
  }
}

export async function fetchMicroWins(userId?: string | null): Promise<MicroWin[]> {
  const local = getLocal<MicroWin>(LOCAL_STORAGE_KEYS.WINS);
  if (!userId || userId.startsWith('guest_') || !db) {
    return local;
  }
  try {
    const q = query(
      collection(db, 'micro_wins'),
      where('userId', '==', userId),
      orderBy('timestamp', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    const cloudWins: MicroWin[] = [];
    snap.forEach(d => cloudWins.push(d.data() as MicroWin));

    const combined = [...cloudWins];
    local.forEach(l => {
      if (!combined.some(c => c.id === l.id)) combined.push(l);
    });
    combined.sort((a, b) => b.timestamp - a.timestamp);
    setLocal(LOCAL_STORAGE_KEYS.WINS, combined);
    return combined;
  } catch (err) {
    return local;
  }
}

// 3. Detangled Thoughts
export async function saveDetangledThought(thought: DetangledThought, userId?: string | null): Promise<void> {
  const current = getLocal<DetangledThought>(LOCAL_STORAGE_KEYS.THOUGHTS);
  setLocal(LOCAL_STORAGE_KEYS.THOUGHTS, [thought, ...current]);

  if (userId && !userId.startsWith('guest_') && db) {
    try {
      const docRef = doc(db, 'thoughts', thought.id);
      await setDoc(docRef, { ...thought, userId });
    } catch (err) {
      console.warn('Firestore save thought error:', err);
    }
  }
}

export async function fetchDetangledThoughts(userId?: string | null): Promise<DetangledThought[]> {
  const local = getLocal<DetangledThought>(LOCAL_STORAGE_KEYS.THOUGHTS);
  if (!userId || userId.startsWith('guest_') || !db) {
    return local;
  }
  try {
    const q = query(
      collection(db, 'thoughts'),
      where('userId', '==', userId),
      orderBy('timestamp', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    const cloud: DetangledThought[] = [];
    snap.forEach(d => cloud.push(d.data() as DetangledThought));
    return cloud.length > 0 ? cloud : local;
  } catch (err) {
    return local;
  }
}

// 4. Breathing Sessions
export async function saveBreathingSession(session: BreathingSession, userId?: string | null): Promise<void> {
  const current = getLocal<BreathingSession>(LOCAL_STORAGE_KEYS.BREATHING);
  setLocal(LOCAL_STORAGE_KEYS.BREATHING, [session, ...current]);

  if (userId && !userId.startsWith('guest_') && db) {
    try {
      const docRef = doc(db, 'breathing_sessions', session.id);
      await setDoc(docRef, { ...session, userId });
    } catch (err) {
      console.warn('Firestore breathing session save issue:', err);
    }
  }
}

export async function fetchBreathingSessions(userId?: string | null): Promise<BreathingSession[]> {
  const local = getLocal<BreathingSession>(LOCAL_STORAGE_KEYS.BREATHING);
  if (!userId || userId.startsWith('guest_') || !db) {
    return local;
  }
  try {
    const q = query(
      collection(db, 'breathing_sessions'),
      where('userId', '==', userId),
      orderBy('timestamp', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    const cloud: BreathingSession[] = [];
    snap.forEach(d => cloud.push(d.data() as BreathingSession));
    return cloud.length > 0 ? cloud : local;
  } catch (err) {
    return local;
  }
}
