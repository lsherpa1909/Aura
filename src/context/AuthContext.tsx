import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  fbSignOut, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  fbSendEmailVerification, 
  fbSendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  db,
  doc,
  setDoc,
  getDoc,
  type User
} from '../lib/firebase';
import type { UserProfile, ThemeMode } from '../types';

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isGuest: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signUpWithEmail: (email: string, pass: string, displayName: string) => Promise<{ success: boolean; message?: string }>;
  signInWithEmail: (email: string, pass: string) => Promise<{ success: boolean; message?: string }>;
  sendVerificationEmail: () => Promise<{ success: boolean; message?: string }>;
  sendResetPassword: (email: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  enterGuestMode: () => void;
  updateThemePreference: (theme: ThemeMode) => Promise<void>;
  logAuditAction: (action: string, category: 'auth' | 'mood' | 'safety_helpline' | 'ai_chat' | 'admin', details?: Record<string, any>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isGuest, setIsGuest] = useState<boolean>(() => {
    return localStorage.getItem('aura_is_guest') === 'true';
  });

  const ADMIN_EMAILS = ['lsherpa1909@gmail.com'];

  const logAuditAction = async (action: string, category: 'auth' | 'mood' | 'safety_helpline' | 'ai_chat' | 'admin', details?: Record<string, any>) => {
    try {
      const payload = {
        userId: user ? user.uid : 'guest-user',
        userEmail: user?.email || (isGuest ? 'guest@aura.local' : 'anonymous'),
        action,
        category,
        details: details || {},
        timestamp: Date.now()
      };

      // Also send to backend /api/logs
      fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).catch(() => {});

      if (user && db) {
        const logRef = doc(db, 'audit_logs', `${Date.now()}_${Math.random().toString(36).substring(2, 7)}`);
        await setDoc(logRef, payload).catch(() => {});
      }
    } catch (e) {
      console.warn('Audit log dispatch error', e);
    }
  };

  const syncUserProfile = async (firebaseUser: User) => {
    try {
      const userRef = doc(db, 'users', firebaseUser.uid);
      const snap = await getDoc(userRef);
      const isUserAdmin = ADMIN_EMAILS.includes(firebaseUser.email || '');

      let profileData: UserProfile;
      if (snap.exists()) {
        const data = snap.data() as Partial<UserProfile>;
        profileData = {
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || data.displayName || 'Friend',
          photoURL: firebaseUser.photoURL || undefined,
          emailVerified: firebaseUser.emailVerified,
          role: isUserAdmin ? 'admin' : (data.role || 'user'),
          createdAt: data.createdAt || Date.now(),
          themePreference: data.themePreference || 'dark',
          audioSettings: data.audioSettings,
        };
        // Update verification or admin status if changed
        await setDoc(userRef, profileData, { merge: true });
      } else {
        profileData = {
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || 'Friend',
          photoURL: firebaseUser.photoURL || undefined,
          emailVerified: firebaseUser.emailVerified,
          role: isUserAdmin ? 'admin' : 'user',
          createdAt: Date.now(),
          themePreference: 'dark',
        };
        await setDoc(userRef, profileData);
      }
      setUserProfile(profileData);
      localStorage.setItem('aura_user_theme', profileData.themePreference);
    } catch (err) {
      console.error('Error syncing user profile:', err);
      // Fallback local representation
      const isUserAdmin = ADMIN_EMAILS.includes(firebaseUser.email || '');
      setUserProfile({
        uid: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: firebaseUser.displayName || 'Friend',
        emailVerified: firebaseUser.emailVerified,
        role: isUserAdmin ? 'admin' : 'user',
        createdAt: Date.now(),
        themePreference: 'dark',
      });
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setIsGuest(false);
        localStorage.removeItem('aura_is_guest');
        await syncUserProfile(currentUser);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, googleProvider);
      await logAuditAction('user_login_google', 'auth', { email: result.user.email });
      setIsGuest(false);
      localStorage.removeItem('aura_is_guest');
    } catch (error: any) {
      console.error('Google Sign In Error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signUpWithEmail = async (email: string, pass: string, displayName: string) => {
    try {
      setLoading(true);
      const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
      await updateProfile(userCredential.user, { displayName });
      
      // Send email verification
      try {
        await fbSendEmailVerification(userCredential.user);
      } catch (e) {
        console.warn('Email verification send issue:', e);
      }

      await syncUserProfile(userCredential.user);
      await logAuditAction('user_registered_email', 'auth', { email });
      return { success: true, message: 'Account created! Verification link sent to your email.' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Registration failed.' };
    } finally {
      setLoading(false);
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    try {
      setLoading(true);
      const userCredential = await signInWithEmailAndPassword(auth, email, pass);
      await logAuditAction('user_login_email', 'auth', { email });
      setIsGuest(false);
      localStorage.removeItem('aura_is_guest');
      return { success: true };
    } catch (err: any) {
      return { success: false, message: err.message || 'Invalid credentials.' };
    } finally {
      setLoading(false);
    }
  };

  const sendVerificationEmail = async () => {
    if (!auth.currentUser) return { success: false, message: 'No user signed in.' };
    try {
      await fbSendEmailVerification(auth.currentUser);
      await logAuditAction('resend_verification_email', 'auth');
      return { success: true, message: 'Verification link resent to your email!' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Failed to send verification email.' };
    }
  };

  const sendResetPassword = async (email: string) => {
    try {
      await fbSendPasswordResetEmail(auth, email);
      await logAuditAction('request_password_reset', 'auth', { email });
      return { success: true, message: 'Password reset link sent to your inbox!' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Could not send reset email.' };
    }
  };

  const logout = async () => {
    await logAuditAction('user_logout', 'auth');
    await fbSignOut(auth);
    setIsGuest(false);
    localStorage.removeItem('aura_is_guest');
    setUser(null);
    setUserProfile(null);
  };

  const enterGuestMode = () => {
    setIsGuest(true);
    localStorage.setItem('aura_is_guest', 'true');
    setUserProfile({
      uid: 'guest_' + Math.random().toString(36).substring(2, 9),
      email: 'guest@aura.local',
      displayName: 'Guest Friend',
      emailVerified: false,
      role: 'user',
      createdAt: Date.now(),
      themePreference: 'dark',
    });
    logAuditAction('enter_guest_mode', 'auth');
  };

  const updateThemePreference = async (theme: ThemeMode) => {
    if (userProfile) {
      setUserProfile({ ...userProfile, themePreference: theme });
    }
    localStorage.setItem('aura_user_theme', theme);
    if (user && db) {
      try {
        const userRef = doc(db, 'users', user.uid);
        await setDoc(userRef, { themePreference: theme }, { merge: true });
      } catch (e) {
        console.warn('Failed to persist theme in Firestore', e);
      }
    }
  };

  const isAdmin = Boolean(
    userProfile?.role === 'admin' || 
    (user?.email && ADMIN_EMAILS.includes(user.email))
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        isGuest,
        isAdmin,
        signInWithGoogle,
        signUpWithEmail,
        signInWithEmail,
        sendVerificationEmail,
        sendResetPassword,
        logout,
        enterGuestMode,
        updateThemePreference,
        logAuditAction
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
