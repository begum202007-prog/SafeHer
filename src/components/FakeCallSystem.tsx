import React, { useEffect, useRef, useState } from 'react';
import {
  AlertOctagon,
  BookOpen,
  CheckCircle2,
  Clock,
  Mic,
  MicOff,
  Phone,
  PhoneIncoming,
  PhoneOff,
  User,
  Volume2,
  X,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type { LanguageCode } from '../types';

export interface FakeCallConfig {
  callerName: string;
  callerPhone: string;
  script: string;
}

class FakeRingtoneEngine {
  private ctx: AudioContext | null = null;
  private intervalId: number | null = null;
  private vibrateId: number | null = null;

  public prime() {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public start() {
    this.stop();
    this.prime();

    const ringOnce = () => {
      if (!this.ctx) return;
      try {
        if (this.ctx.state === 'suspended') {
          void this.ctx.resume();
        }
        const now = this.ctx.currentTime;
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(440, now);
        osc2.frequency.setValueAtTime(480, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.05);
        gain.gain.setValueAtTime(0.22, now + 1.15);
        gain.gain.linearRampToValueAtTime(0.001, now + 1.25);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 1.3);
        osc2.stop(now + 1.3);
      } catch {
        // Ignore audio errors when context blocked
      }
    };

    ringOnce();
    this.intervalId = window.setInterval(ringOnce, 2200);

    if ('vibrate' in navigator) {
      navigator.vibrate([500, 300, 500]);
      this.vibrateId = window.setInterval(() => {
        navigator.vibrate([500, 300, 500]);
      }, 2200);
    }
  }

  public stop() {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.vibrateId !== null) {
      window.clearInterval(this.vibrateId);
      this.vibrateId = null;
    }
    if ('vibrate' in navigator) {
      navigator.vibrate(0);
    }
  }
}

export const fakeRingtoneEngine = new FakeRingtoneEngine();

interface FakeCallPanelProps {
  t: TranslationBundle['fakeCall'];
  selectedPresetIdx: number;
  callerName: string;
  callerPhone: string;
  delaySeconds: number;
  countdownRemaining: number | null;
  onSelectPreset: (idx: number) => void;
  onChangeCallerName: (name: string) => void;
  onChangeCallerPhone: (phone: string) => void;
  onChangeDelay: (sec: number) => void;
  onStartFakeCall: () => void;
  onCancelCountdown: () => void;
}

export const FakeCallPanel: React.FC<FakeCallPanelProps> = ({
  t,
  selectedPresetIdx,
  callerName,
  callerPhone,
  delaySeconds,
  countdownRemaining,
  onSelectPreset,
  onChangeCallerName,
  onChangeCallerPhone,
  onChangeDelay,
  onStartFakeCall,
  onCancelCountdown,
}) => {
  const delays = [0, 5, 15, 30];

  return (
    <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
            <PhoneIncoming className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">{t.title}</h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">{t.subtitle}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Simulator Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* Caller Presets */}
          <div className="flex flex-wrap gap-2">
            {t.presets.map((preset, idx) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onSelectPreset(idx)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap border ${
                  selectedPresetIdx === idx
                    ? 'bg-purple-700 text-white border-purple-700'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-purple-50'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {t.callerLabel}
              </label>
              <input
                type="text"
                value={callerName}
                onChange={(e) => onChangeCallerName(e.target.value)}
                placeholder={t.callerPlaceholder}
                maxLength={60}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {t.phoneLabel}
              </label>
              <input
                type="text"
                value={callerPhone}
                onChange={(e) => onChangeCallerPhone(e.target.value)}
                placeholder={t.phonePlaceholder}
                maxLength={30}
                dir="ltr"
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>
          </div>

          {/* Delay Picker */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-600">{t.delayLabel}</label>
            <div className="flex flex-wrap gap-2">
              {delays.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => onChangeDelay(sec)}
                  className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap border tabular-nums ${
                    delaySeconds === sec
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {sec === 0 ? t.nowLabel : `${sec}s`}
                </button>
              ))}
            </div>
          </div>

          {countdownRemaining !== null ? (
            <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm font-extrabold text-amber-950 tabular-nums">
                <Clock className="w-5 h-5 text-amber-700 animate-pulse" />
                <span>
                  {t.scheduledIn} {countdownRemaining}s
                </span>
              </div>
              <button
                type="button"
                onClick={onCancelCountdown}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <X className="w-4 h-4" />
                <span>{t.cancelCountdown}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onStartFakeCall}
              className="w-full sm:w-auto min-h-[52px] px-7 py-3 rounded-2xl bg-pink-600 hover:bg-pink-700 text-white text-sm sm:text-base font-extrabold transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap shadow-sm"
            >
              <Phone className="w-5 h-5" />
              <span>{t.startBtn}</span>
            </button>
          )}

          <p className="text-xs text-slate-500">{t.browserNote}</p>
        </div>

        {/* How to Use Fake Call Guide */}
        <div className="lg:col-span-5 rounded-2xl bg-purple-50/70 border border-purple-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-700 text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                {t.howToUseTitle}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{t.howToUseSubtitle}</p>
            </div>
          </div>

          <ul className="space-y-3 text-xs sm:text-sm text-slate-800">
            {t.howToUseSteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-pink-600 shrink-0 mt-0.5" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

interface FakeCallOverlayProps {
  mode: 'incoming' | 'active';
  config: FakeCallConfig;
  language: LanguageCode;
  t: TranslationBundle['fakeCall'];
  onAccept: () => void;
  onEnd: () => void;
  onTriggerSos: () => void;
}

const SPEECH_LANG_MAP: Record<LanguageCode, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
  ur: 'ur-IN',
};

export const FakeCallOverlay: React.FC<FakeCallOverlayProps> = ({
  mode,
  config,
  language,
  t,
  onAccept,
  onEnd,
  onTriggerSos,
}) => {
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [muted, setMuted] = useState(false);
  const spokeRef = useRef(false);

  // Elapsed timer when call is active
  useEffect(() => {
    if (mode !== 'active') {
      setSecondsElapsed(0);
      spokeRef.current = false;
      return;
    }

    const timer = window.setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [mode]);

  // Speak realistic caller script aloud via browser SpeechSynthesis when accepted
  useEffect(() => {
    if (mode !== 'active' || spokeRef.current) return;
    spokeRef.current = true;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(config.script);
        utterance.lang = SPEECH_LANG_MAP[language] || 'en-IN';
        utterance.rate = 0.96;
        utterance.volume = speakerOn ? 1 : 0.35;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Ignore speechSynthesis failures on unsupported devices
      }
    }
  }, [mode, config.script, language, speakerOn]);

  const handleClose = () => {
    fakeRingtoneEngine.stop();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    onEnd();
  };

  const handleSosEscalation = () => {
    handleClose();
    onTriggerSos();
  };

  const mins = String(Math.floor(secondsElapsed / 60)).padStart(2, '0');
  const secs = String(secondsElapsed % 60).padStart(2, '0');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={config.callerName}
      className="fixed inset-0 z-[60] bg-gradient-to-b from-slate-950 via-purple-950 to-slate-950 text-white flex flex-col justify-between p-6 sm:p-10"
    >
      {/* Top Caller Info */}
      <div className="pt-8 sm:pt-12 flex flex-col items-center text-center space-y-4">
        <div className="text-xs font-semibold tracking-wider uppercase text-pink-300">
          {mode === 'incoming' ? t.incomingTitle : `${t.activeCallStatus} · ${mins}:${secs}`}
        </div>

        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/10 border-2 border-pink-400/50 flex items-center justify-center shadow-2xl">
          <User className="w-12 h-12 text-pink-200" />
        </div>

        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">{config.callerName}</h2>
          <p className="text-sm sm:text-base text-slate-300 font-mono tabular-nums" dir="ltr">
            {config.callerPhone}
          </p>
          <p className="text-xs text-slate-400">{t.mobileNetwork}</p>
        </div>

        {mode === 'active' && (
          <div className="max-w-md mt-4 rounded-2xl bg-white/10 border border-white/15 px-5 py-4 text-sm text-slate-100 leading-relaxed">
            “{config.script}”
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="pb-6 sm:pb-10 max-w-md w-full mx-auto space-y-8">
        {mode === 'incoming' ? (
          <div className="grid grid-cols-2 gap-6">
            <button
              type="button"
              onClick={handleClose}
              className="flex flex-col items-center gap-2.5 cursor-pointer group"
            >
              <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-rose-600 group-hover:bg-rose-500 text-white flex items-center justify-center shadow-xl transition-transform group-active:scale-95">
                <PhoneOff className="w-7 h-7" />
              </span>
              <span className="text-sm font-bold text-slate-200">{t.declineBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                fakeRingtoneEngine.stop();
                onAccept();
              }}
              className="flex flex-col items-center gap-2.5 cursor-pointer group"
            >
              <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-500 group-hover:bg-emerald-400 text-slate-950 flex items-center justify-center shadow-xl animate-pulse transition-transform group-active:scale-95">
                <Phone className="w-7 h-7" />
              </span>
              <span className="text-sm font-bold text-white">{t.acceptBtn}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-3 text-center">
              <button
                type="button"
                onClick={() => setMuted((prev) => !prev)}
                className={`min-h-[68px] rounded-2xl border flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  muted
                    ? 'bg-white text-slate-950 border-white'
                    : 'bg-white/10 text-white border-white/15 hover:bg-white/15'
                }`}
              >
                {muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                <span className="text-xs font-semibold">{t.muteBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => setSpeakerOn((prev) => !prev)}
                className={`min-h-[68px] rounded-2xl border flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  speakerOn
                    ? 'bg-white text-slate-950 border-white'
                    : 'bg-white/10 text-white border-white/15 hover:bg-white/15'
                }`}
              >
                <Volume2 className="w-5 h-5" />
                <span className="text-xs font-semibold">{t.speakerBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleSosEscalation}
                className="min-h-[68px] rounded-2xl bg-pink-600 hover:bg-pink-500 text-white border border-pink-400 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <AlertOctagon className="w-5 h-5" />
                <span className="text-xs font-extrabold">SOS</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-full min-h-[56px] rounded-full bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-base flex items-center justify-center gap-2.5 shadow-xl cursor-pointer"
            >
              <PhoneOff className="w-5 h-5" />
              <span>{t.endCallBtn}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
