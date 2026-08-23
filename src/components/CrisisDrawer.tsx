import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Phone, 
  ShieldAlert, 
  Heart, 
  Wind, 
  Compass, 
  Building2, 
  PhoneCall, 
  MapPin, 
  AlertCircle,
  HelpCircle,
  Activity
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface CrisisDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBreathing: (technique?: 'physio_sigh') => void;
  onSelectGrounding: () => void;
  isLightMode: boolean;
}

const SIKKIM_DISTRICT_CONTACTS = [
  { district: 'Gangtok (East Sikkim)', phone: '03592-202022', raw: '03592202022' },
  { district: 'Namchi (South Sikkim)', phone: '03595-253303', raw: '03595253303' },
  { district: 'Geyzing (West Sikkim)', phone: '03595-250763', raw: '03595250763' },
  { district: 'Mangan (North Sikkim)', phone: '03592-234244', raw: '03592234244' },
  { district: 'Pakyong District', phone: '03592-257778', raw: '03592257778' },
  { district: 'Soreng District', phone: '03595-256222', raw: '03595256222' },
];

export function CrisisDrawer({
  isOpen,
  onClose,
  onSelectBreathing,
  onSelectGrounding,
  isLightMode,
}: CrisisDrawerProps) {
  const { logAuditAction } = useAuth();
  const [showDistricts, setShowDistricts] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      logAuditAction('open_sos_helpline', 'safety_helpline');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Drawer Panel */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          className={`relative z-10 w-full max-w-lg h-full overflow-y-auto shadow-2xl flex flex-col p-6 border-l ${
            isLightMode
              ? 'bg-[#fcfaf7] text-stone-900 border-stone-200'
              : 'bg-[#0f111a] text-neutral-100 border-white/10'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-rose-500/20 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 animate-pulse">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-rose-400">Sikkim Crisis & Helpline</h2>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Sikkim / India
                  </span>
                </div>
                <p className={`text-xs ${isLightMode ? 'text-stone-500' : 'text-neutral-400'}`}>
                  Confidential, toll-free, 24/7 local support in Sikkim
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

          {/* Immediate Grounding Shortcuts */}
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2.5">
              Immediate Nervous System Relief
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => {
                  onClose();
                  onSelectBreathing('physio_sigh');
                }}
                className={`p-3 rounded-2xl border text-left transition-all active:scale-[0.98] ${
                  isLightMode
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900 hover:bg-emerald-100'
                    : 'bg-emerald-950/30 border-emerald-500/20 text-emerald-300 hover:bg-emerald-900/40'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Wind className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold">Physiological Sigh</span>
                </div>
                <p className="text-[11px] opacity-80">Instant parasympathetic reset in 60s</p>
              </button>

              <button
                onClick={() => {
                  onClose();
                  onSelectGrounding();
                }}
                className={`p-3 rounded-2xl border text-left transition-all active:scale-[0.98] ${
                  isLightMode
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-900 hover:bg-indigo-100'
                    : 'bg-indigo-950/30 border-indigo-500/20 text-indigo-300 hover:bg-indigo-900/40'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Compass className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-bold">5-4-3-2-1 Sensory</span>
                </div>
                <p className="text-[11px] opacity-80">Ground out of acute panic/racing</p>
              </button>
            </div>
          </div>

          {/* Local Helplines List */}
          <div className="space-y-4 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Sikkim & National 24/7 Mental Health Helplines
            </p>

            {/* 1. Tele-MANAS (Sikkim Cell & National Helpline) */}
            <div className={`p-4 rounded-2xl border transition-all ${
              isLightMode ? 'bg-white border-stone-200 shadow-sm' : 'bg-white/[0.03] border-white/10'
            }`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-emerald-400">Tele-MANAS Sikkim</h4>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                      Toll-Free 24/7
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 mt-1">
                    National Tele Mental Health Programme • Sikkim Cell at STNM Hospital Gangtok
                  </p>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    Spoken languages: <strong className="text-neutral-200">Nepali, Hindi, English, Bhutia, Lepcha</strong>
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-3.5">
                <a
                  href="tel:14416"
                  className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-md shadow-emerald-600/20"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Dial 14416
                </a>
                <a
                  href="tel:18008914416"
                  className={`py-2.5 px-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-1.5 transition-colors ${
                    isLightMode ? 'border-stone-300 hover:bg-stone-100 text-stone-800' : 'border-white/20 hover:bg-white/10 text-white'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  1800-891-4416
                </a>
              </div>
            </div>

            {/* 2. STNM Hospital Psychiatry & Suicide Prevention */}
            <div className={`p-4 rounded-2xl border ${
              isLightMode ? 'bg-white border-stone-200 shadow-sm' : 'bg-white/[0.03] border-white/10'
            }`}>
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-bold">STNM Hospital Psychiatric Helpline</h4>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Sochyagang, Gangtok • Dept. of Psychiatry & Emergency Care
                  </p>
                </div>
                <Building2 className="w-4 h-4 text-pink-400" />
              </div>
              <div className="grid grid-cols-2 gap-2 mt-3">
                <a
                  href="tel:03592202022"
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    isLightMode ? 'border-stone-300 hover:bg-stone-100 text-stone-800' : 'border-white/20 hover:bg-white/10 text-white'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5 text-pink-400" />
                  03592-202022
                </a>
                <a
                  href="tel:03592202944"
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    isLightMode ? 'border-stone-300 hover:bg-stone-100 text-stone-800' : 'border-white/20 hover:bg-white/10 text-white'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5 text-pink-400" />
                  STNM Emergency
                </a>
              </div>
            </div>

            {/* 3. National Suicide Prevention Helplines (India) */}
            <div className={`p-4 rounded-2xl border ${
              isLightMode ? 'bg-white border-stone-200 shadow-sm' : 'bg-white/[0.03] border-white/10'
            }`}>
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-bold">KIRAN & AASRA Suicide Prevention</h4>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    24/7 Free Crisis Counseling & Suicide Support across India
                  </p>
                </div>
                <Heart className="w-4 h-4 text-rose-400" />
              </div>
              <div className="grid grid-cols-2 gap-2 mt-3">
                <a
                  href="tel:18005990019"
                  className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  KIRAN (1800-599-0019)
                </a>
                <a
                  href="tel:919820466726"
                  className={`py-2 px-3 rounded-xl border font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors ${
                    isLightMode ? 'border-stone-300 hover:bg-stone-100 text-stone-800' : 'border-white/20 hover:bg-white/10 text-white'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  AASRA (9820466726)
                </a>
              </div>
              <div className="mt-2 text-center">
                <a
                  href="tel:919999666555"
                  className="text-[11px] text-neutral-400 hover:text-indigo-400 transition-colors inline-flex items-center gap-1"
                >
                  <Phone className="w-3 h-3 text-indigo-400" />
                  Vandrevala Foundation 24x7 Helpline: <strong className="text-neutral-200">+91 9999 666 555</strong>
                </a>
              </div>
            </div>

            {/* 4. Sikkim Police & Emergency Services */}
            <div className={`p-4 rounded-2xl border ${
              isLightMode ? 'bg-white border-stone-200 shadow-sm' : 'bg-white/[0.03] border-white/10'
            }`}>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="text-sm font-bold text-rose-400">Sikkim Police & Emergency Contacts</h4>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Police Control Room, Women's Safety & Ambulance
                  </p>
                </div>
                <ShieldAlert className="w-4 h-4 text-rose-400" />
              </div>

              <div className="grid grid-cols-2 gap-2 mt-3">
                <a
                  href="tel:112"
                  className="py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Sikkim ERSS: 112
                </a>
                <a
                  href="tel:108"
                  className="py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                >
                  <Activity className="w-3.5 h-3.5" />
                  Ambulance: 108
                </a>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-2">
                <a
                  href="tel:181"
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    isLightMode ? 'border-stone-300 hover:bg-stone-100 text-stone-800' : 'border-white/20 hover:bg-white/10 text-white'
                  }`}
                >
                  <PhoneCall className="w-3.5 h-3.5 text-pink-400" />
                  Women Helpline: 181
                </a>
                <a
                  href="tel:1098"
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    isLightMode ? 'border-stone-300 hover:bg-stone-100 text-stone-800' : 'border-white/20 hover:bg-white/10 text-white'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5 text-blue-400" />
                  Childline: 1098
                </a>
              </div>

              {/* District Police Contact Toggle */}
              <div className="mt-3 pt-3 border-t border-white/10">
                <button
                  onClick={() => setShowDistricts(!showDistricts)}
                  className="w-full text-xs font-semibold flex items-center justify-between text-indigo-400 hover:text-indigo-300"
                >
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Sikkim District Police Control Rooms</span>
                  </span>
                  <span>{showDistricts ? '▲ Hide' : '▼ View'}</span>
                </button>

                {showDistricts && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-2.5 space-y-1.5"
                  >
                    {SIKKIM_DISTRICT_CONTACTS.map((dc) => (
                      <div
                        key={dc.district}
                        className={`flex items-center justify-between p-2 rounded-xl text-xs border ${
                          isLightMode ? 'bg-stone-50 border-stone-200' : 'bg-white/[0.02] border-white/5'
                        }`}
                      >
                        <span className="text-neutral-300 font-medium">{dc.district}</span>
                        <a
                          href={`tel:${dc.raw}`}
                          className="font-mono text-emerald-400 font-semibold hover:underline flex items-center gap-1"
                        >
                          <Phone className="w-3 h-3" />
                          {dc.phone}
                        </a>
                      </div>
                    ))}
                  </motion.div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 mt-auto border-t border-white/10 text-center">
            <p className="text-[11px] text-neutral-400">
              For immediate physical danger or medical crises in Sikkim, dial <strong className="text-neutral-200 font-semibold">112</strong> (Police/Emergency) or <strong className="text-neutral-200 font-semibold">108</strong> (Ambulance).
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

