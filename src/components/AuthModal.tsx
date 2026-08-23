import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Mail, 
  Lock, 
  User, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  ArrowRight, 
  KeyRound, 
  Eye, 
  EyeOff,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLightMode: boolean;
}

export function AuthModal({ isOpen, onClose, isLightMode }: AuthModalProps) {
  const { 
    signInWithGoogle, 
    signUpWithEmail, 
    signInWithEmail, 
    sendResetPassword,
    sendVerificationEmail,
    enterGuestMode,
    user
  } = useAuth();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'verify_notice'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Password strength calculation
  const hasMinLength = password.length >= 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const strengthScore = [hasMinLength, hasUpperCase, hasLowerCase, hasNumber, hasSpecial].filter(Boolean).length;
  
  const getStrengthLabel = () => {
    if (!password) return { label: 'Enter a password', color: 'bg-neutral-600', textCol: 'text-neutral-400' };
    if (strengthScore <= 2) return { label: 'Weak password', color: 'bg-rose-500', textCol: 'text-rose-400' };
    if (strengthScore <= 4) return { label: 'Moderate password', color: 'bg-amber-500', textCol: 'text-amber-400' };
    return { label: 'Strong & Secure', color: 'bg-emerald-500', textCol: 'text-emerald-400' };
  };

  const handleGoogleSignIn = async () => {
    try {
      setIsSubmitting(true);
      setStatusMessage(null);
      await signInWithGoogle();
      onClose();
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Google sign-in failed. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (mode === 'register') {
      if (strengthScore < 3) {
        setStatusMessage({ type: 'error', text: 'Please choose a stronger password matching the criteria below.' });
        return;
      }
      setIsSubmitting(true);
      const res = await signUpWithEmail(email.trim(), password, displayName.trim() || 'Friend');
      setIsSubmitting(false);
      if (res.success) {
        setStatusMessage({ type: 'success', text: res.message || 'Account created! Verification link sent to your email.' });
        setMode('verify_notice');
      } else {
        setStatusMessage({ type: 'error', text: res.message || 'Registration failed.' });
      }
    } else if (mode === 'login') {
      setIsSubmitting(true);
      const res = await signInWithEmail(email.trim(), password);
      setIsSubmitting(false);
      if (res.success) {
        onClose();
      } else {
        setStatusMessage({ type: 'error', text: res.message || 'Invalid email or password.' });
      }
    } else if (mode === 'forgot') {
      if (!email.trim()) {
        setStatusMessage({ type: 'error', text: 'Please enter your email address.' });
        return;
      }
      setIsSubmitting(true);
      const res = await sendResetPassword(email.trim());
      setIsSubmitting(false);
      if (res.success) {
        setStatusMessage({ type: 'success', text: res.message || 'Password reset link sent!' });
      } else {
        setStatusMessage({ type: 'error', text: res.message || 'Failed to send reset email.' });
      }
    }
  };

  const handleResendVerification = async () => {
    setIsSubmitting(true);
    const res = await sendVerificationEmail();
    setIsSubmitting(false);
    setStatusMessage({ type: res.success ? 'success' : 'error', text: res.message || 'Resent verification.' });
  };

  const handleGuestContinue = () => {
    enterGuestMode();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/75 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.94, opacity: 0, y: 14 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 14 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className={`relative w-full max-w-md rounded-3xl p-6 sm:p-7 shadow-2xl overflow-hidden ${
            isLightMode 
              ? 'bg-[#fcfaf7] text-stone-900 border border-stone-200' 
              : 'bg-[#12141e] text-neutral-100 border border-white/10'
          }`}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className={`absolute top-5 right-5 p-2 rounded-xl transition-colors ${
              isLightMode ? 'hover:bg-stone-200 text-stone-600' : 'hover:bg-white/10 text-neutral-400'
            }`}
          >
            <X className="w-5 h-5" />
          </button>

          {/* Modal Header */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
              <span className="text-xs uppercase tracking-widest font-bold text-indigo-400">
                Aura Sanctuary
              </span>
            </div>
            <h3 className="text-2xl font-bold tracking-tight">
              {mode === 'register' && 'Create your sanctuary'}
              {mode === 'login' && 'Welcome back, friend'}
              {mode === 'forgot' && 'Reset your password'}
              {mode === 'verify_notice' && 'Verify your email'}
            </h3>
            <p className={`text-xs mt-1 ${isLightMode ? 'text-stone-500' : 'text-neutral-400'}`}>
              {mode === 'register' && 'Safe, private, and synced across all your devices.'}
              {mode === 'login' && 'Pick up right where you left off in your reflections.'}
              {mode === 'forgot' && "Enter your email and we'll send you a recovery link."}
              {mode === 'verify_notice' && 'One last step to secure your reflections.'}
            </p>
          </div>

          {/* Status Alert */}
          {statusMessage && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3 rounded-2xl mb-4 text-xs flex items-center gap-2.5 border ${
                statusMessage.type === 'error'
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              }`}
            >
              {statusMessage.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              )}
              <span>{statusMessage.text}</span>
            </motion.div>
          )}

          {/* Mode: Email Verification Notice */}
          {mode === 'verify_notice' ? (
            <div className="space-y-4 text-center py-2">
              <div className="w-14 h-14 mx-auto rounded-3xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Mail className="w-7 h-7" />
              </div>
              <p className="text-sm font-medium">
                We sent a verification link to <strong className="text-indigo-400">{email}</strong>.
              </p>
              <p className="text-xs text-neutral-400">
                Please check your inbox or spam folder to confirm your email. You can still continue exploring right now.
              </p>
              <div className="flex flex-col gap-2 pt-3">
                <button
                  onClick={handleResendVerification}
                  disabled={isSubmitting}
                  className={`py-2.5 px-4 rounded-xl border text-xs font-semibold transition-all ${
                    isLightMode ? 'border-stone-300 hover:bg-stone-100' : 'border-white/10 hover:bg-white/5'
                  }`}
                >
                  Resend Verification Email
                </button>
                <button
                  onClick={onClose}
                  className="py-3 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all shadow-md shadow-indigo-600/20"
                >
                  Continue to Sanctuary
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Google OAuth button */}
              {mode !== 'forgot' && (
                <div className="mb-4">
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={isSubmitting}
                    className={`w-full py-3 px-4 rounded-2xl border font-semibold text-xs transition-all flex items-center justify-center gap-3 active:scale-[0.98] ${
                      isLightMode
                        ? 'bg-white border-stone-300 hover:bg-stone-50 shadow-sm text-stone-800'
                        : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08] text-neutral-100'
                    }`}
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </button>

                  <div className="flex items-center gap-3 my-4">
                    <div className={`flex-1 h-[1px] ${isLightMode ? 'bg-stone-200' : 'bg-white/10'}`} />
                    <span className="text-[11px] uppercase tracking-wider text-neutral-400 font-medium">
                      or use email
                    </span>
                    <div className={`flex-1 h-[1px] ${isLightMode ? 'bg-stone-200' : 'bg-white/10'}`} />
                  </div>
                </div>
              )}

              {/* Email Form */}
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === 'register' && (
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 mb-1">
                      Preferred Name or Nickname
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                      <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="e.g. Alex"
                        className={`w-full py-2.5 pl-10 pr-3.5 rounded-xl text-xs font-medium border outline-none transition-all ${
                          isLightMode
                            ? 'bg-white border-stone-300 focus:border-indigo-500'
                            : 'bg-white/[0.04] border-white/10 focus:border-indigo-500'
                        }`}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={`w-full py-2.5 pl-10 pr-3.5 rounded-xl text-xs font-medium border outline-none transition-all ${
                        isLightMode
                          ? 'bg-white border-stone-300 focus:border-indigo-500'
                          : 'bg-white/[0.04] border-white/10 focus:border-indigo-500'
                      }`}
                    />
                  </div>
                </div>

                {mode !== 'forgot' && (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-neutral-400">
                        Password
                      </label>
                      {mode === 'login' && (
                        <button
                          type="button"
                          onClick={() => {
                            setStatusMessage(null);
                            setMode('forgot');
                          }}
                          className="text-[11px] text-indigo-400 hover:underline"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className={`w-full py-2.5 pl-10 pr-10 rounded-xl text-xs font-medium border outline-none transition-all ${
                          isLightMode
                            ? 'bg-white border-stone-300 focus:border-indigo-500'
                            : 'bg-white/[0.04] border-white/10 focus:border-indigo-500'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-200"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Live Password Strength Meter */}
                    {mode === 'register' && (
                      <div className="mt-2.5 p-2.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-neutral-400">Password Strength:</span>
                          <span className={`font-semibold ${getStrengthLabel().textCol}`}>
                            {getStrengthLabel().label}
                          </span>
                        </div>
                        {/* Progress Bar */}
                        <div className="w-full h-1.5 rounded-full bg-neutral-800 overflow-hidden flex gap-1">
                          {[1, 2, 3, 4, 5].map((level) => (
                            <div
                              key={level}
                              className={`h-full flex-1 rounded-full transition-all duration-300 ${
                                strengthScore >= level ? getStrengthLabel().color : 'bg-neutral-800'
                              }`}
                            />
                          ))}
                        </div>
                        {/* Checklist */}
                        <div className="grid grid-cols-2 gap-1 text-[10px] text-neutral-400 pt-1">
                          <span className={hasMinLength ? 'text-emerald-400' : ''}>
                            {hasMinLength ? '✓' : '○'} 8+ characters
                          </span>
                          <span className={hasUpperCase ? 'text-emerald-400' : ''}>
                            {hasUpperCase ? '✓' : '○'} Uppercase letter
                          </span>
                          <span className={hasNumber ? 'text-emerald-400' : ''}>
                            {hasNumber ? '✓' : '○'} Number (0-9)
                          </span>
                          <span className={hasSpecial ? 'text-emerald-400' : ''}>
                            {hasSpecial ? '✓' : '○'} Symbol (!@#$)
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 mt-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white font-semibold text-xs transition-all shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <span className="animate-pulse">Processing...</span>
                  ) : (
                    <>
                      <span>
                        {mode === 'register' && 'Create Account'}
                        {mode === 'login' && 'Sign In'}
                        {mode === 'forgot' && 'Send Reset Link'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>

              {/* Mode switch */}
              <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                {mode === 'login' && (
                  <p className="text-neutral-400">
                    New to Aura?{' '}
                    <button
                      onClick={() => {
                        setStatusMessage(null);
                        setMode('register');
                      }}
                      className="text-indigo-400 font-semibold hover:underline"
                    >
                      Create an account
                    </button>
                  </p>
                )}
                {mode === 'register' && (
                  <p className="text-neutral-400">
                    Already have an account?{' '}
                    <button
                      onClick={() => {
                        setStatusMessage(null);
                        setMode('login');
                      }}
                      className="text-indigo-400 font-semibold hover:underline"
                    >
                      Sign in
                    </button>
                  </p>
                )}
                {mode === 'forgot' && (
                  <button
                    onClick={() => {
                      setStatusMessage(null);
                      setMode('login');
                    }}
                    className="text-indigo-400 font-semibold hover:underline"
                  >
                    Back to sign in
                  </button>
                )}

                {/* Explore as guest */}
                <button
                  type="button"
                  onClick={handleGuestContinue}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors ${
                    isLightMode
                      ? 'border-stone-300 text-stone-600 hover:bg-stone-100'
                      : 'border-white/10 text-neutral-400 hover:bg-white/5'
                  }`}
                >
                  Explore as Guest
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
