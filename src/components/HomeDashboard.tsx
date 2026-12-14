import React, { useState } from 'react';
import {
  AlertOctagon,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  PhoneCall,
  PhoneIncoming,
  RefreshCw,
  Route,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type {
  ActiveTab,
  EmergencyContact,
  GpsPosition,
  LiveAddress,
  PoliceStation,
  SosHistoryEntry,
} from '../types';
import { PoliceControlRoomCard } from './PoliceControlRoomCard';

interface HomeDashboardProps {
  t: TranslationBundle;
  userName: string;
  gps: GpsPosition | null;
  liveAddress: LiveAddress | null;
  resolvingAddress: boolean;
  gpsError: string | null;
  refreshingGps: boolean;
  isManualLocation: boolean;
  isAcquiringSos: boolean;
  sosCountdown: number | null;
  sirenActive: boolean;
  contacts: EmergencyContact[];
  history: SosHistoryEntry[];
  nearestStation: PoliceStation | null;
  onStartSosCountdown: () => void;
  onCancelSosCountdown: () => void;
  onTriggerSosImmediately: () => void;
  onToggleSiren: () => void;
  onQuickShareLocation: () => void;
  onRefreshGps: () => void;
  onStartQuickFakeCall: () => void;
  onOpenSafeRouteNearest: () => void;
  onNavigate: (tab: ActiveTab, openPolice?: boolean, focusSection?: 'ai-danger' | 'fake-call') => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  t,
  userName,
  gps,
  liveAddress,
  resolvingAddress,
  gpsError,
  refreshingGps,
  isManualLocation,
  isAcquiringSos,
  sosCountdown,
  sirenActive,
  contacts,
  history,
  nearestStation,
  onStartSosCountdown,
  onCancelSosCountdown,
  onTriggerSosImmediately,
  onToggleSiren,
  onQuickShareLocation,
  onRefreshGps,
  onStartQuickFakeCall,
  onOpenSafeRouteNearest,
  onNavigate,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const gpsStatusText = liveAddress
    ? liveAddress.shortName
    : gps
      ? `${gps.latitude.toFixed(4)}, ${gps.longitude.toFixed(4)}`
      : gpsError
        ? t.dashboard.gpsStatusError
        : t.dashboard.gpsStatusIdle;

  const isCountingDown = sosCountdown !== null;
  const countdownProgress = isCountingDown ? ((5 - sosCountdown) / 5) * 100 : 0;
  const circleRadius = 96;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const dashOffset = circleCircumference - (countdownProgress / 100) * circleCircumference;

  return (
    <div className="space-y-10">
      {/* Hero Split Section with Big Round SOS Button */}
      <section className="rounded-3xl bg-slate-950 text-white overflow-hidden border border-slate-800 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Action Column */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-7">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-pink-300 font-medium">
                <span>{t.brandSubtitle}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-full">{gpsStatusText}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white text-balance leading-[1.12]">
                {t.hero.title}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                {t.hero.subtitle}
              </p>
            </div>

            {/* Big Round SOS Button with Countdown Ring + Siren Control */}
            <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8 pt-1">
              <div className="relative flex items-center justify-center shrink-0">
                {/* Outer SVG Countdown Ring */}
                <svg
                  className="w-52 h-52 sm:w-56 sm:h-56 -rotate-90"
                  viewBox="0 0 220 220"
                  aria-hidden="true"
                >
                  <circle
                    cx="110"
                    cy="110"
                    r={circleRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="10"
                  />
                  {isCountingDown && (
                    <circle
                      cx="110"
                      cy="110"
                      r={circleRadius}
                      fill="none"
                      stroke="#F472B6"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={circleCircumference}
                      strokeDashoffset={dashOffset}
                      className="transition-[stroke-dashoffset] duration-300 ease-linear"
                    />
                  )}
                </svg>

                {/* Big Round Interactive SOS Button */}
                {!isCountingDown ? (
                  <button
                    type="button"
                    onClick={onStartSosCountdown}
                    disabled={isAcquiringSos}
                    aria-label={t.hero.sosButton}
                    className="absolute w-40 h-40 sm:w-44 sm:h-44 rounded-full bg-gradient-to-br from-pink-500 via-pink-600 to-rose-700 hover:from-pink-400 hover:to-pink-600 active:scale-[0.97] disabled:opacity-75 text-white shadow-2xl shadow-pink-950/80 ring-8 ring-pink-500/25 transition-all flex flex-col items-center justify-center gap-2 p-4 text-center cursor-pointer"
                  >
                    <AlertOctagon className="w-10 h-10 shrink-0" />
                    <span className="font-extrabold text-base sm:text-lg leading-tight tracking-wide">
                      {isAcquiringSos ? t.hero.gettingLocation : 'SOS'}
                    </span>
                    <span className="text-[11px] font-semibold text-pink-100 leading-tight max-w-[120px]">
                      {isAcquiringSos ? '...' : t.hero.sosButton}
                    </span>
                  </button>
                ) : (
                  <div className="absolute w-40 h-40 sm:w-44 sm:h-44 rounded-full bg-amber-400 text-slate-950 shadow-2xl ring-8 ring-amber-400/30 flex flex-col items-center justify-center p-4 text-center">
                    <span className="text-[11px] font-bold uppercase tracking-wider">
                      {t.hero.sosCountdownLabel}
                    </span>
                    <span className="text-5xl font-extrabold tabular-nums leading-none my-1">
                      {sosCountdown}
                    </span>
                    <button
                      type="button"
                      onClick={onTriggerSosImmediately}
                      className="mt-1 px-3 py-1 rounded-lg bg-slate-950 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
                    >
                      {t.hero.triggerNow}
                    </button>
                  </div>
                )}
              </div>

              {/* Controls beside the Big Round SOS Button */}
              <div className="flex-1 w-full space-y-3">
                {isCountingDown ? (
                  <button
                    type="button"
                    onClick={onCancelSosCountdown}
                    className="w-full min-h-[56px] px-6 py-3.5 rounded-2xl bg-white text-slate-950 font-extrabold text-base hover:bg-slate-100 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                    <span>{t.hero.cancelSos}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onToggleSiren}
                    className={`w-full min-h-[56px] px-6 py-3.5 rounded-2xl font-bold text-base transition-all flex items-center justify-center gap-2.5 cursor-pointer border whitespace-nowrap ${
                      sirenActive
                        ? 'bg-amber-400 text-slate-950 border-amber-300 hover:bg-amber-300'
                        : 'bg-purple-900/70 text-white border-purple-700 hover:bg-purple-800'
                    }`}
                  >
                    {sirenActive ? (
                      <VolumeX className="w-5 h-5 shrink-0" />
                    ) : (
                      <Volume2 className="w-5 h-5 shrink-0 text-pink-300" />
                    )}
                    <span>{sirenActive ? t.hero.sirenStop : t.hero.sirenStart}</span>
                  </button>
                )}

                <p className="text-xs text-slate-300 leading-relaxed">{t.hero.autoSirenHint}</p>
                <p className="text-xs text-slate-400 leading-relaxed">{t.hero.sosCaption}</p>
              </div>
            </div>
          </div>

          {/* Right Illustration Column */}
          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full bg-gradient-to-br from-purple-950 via-slate-900 to-pink-950">
            {!heroImgFailed ? (
              <img
                src="/src/assets/images/hero_safety_shield_1797002866383.jpg"
                alt="Woman walking safely with protective WomenSafe shield"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover lg:h-full"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                <ShieldCheck className="w-16 h-16 text-pink-400 mb-3" />
                <p className="text-sm font-semibold text-white">{t.brandName}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick Emergency Options Strip */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            {t.dashboard.quickActionsTitle}
          </h2>
          <p className="text-sm text-slate-600 mt-1">{t.dashboard.quickActionsDesc}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={onQuickShareLocation}
            className="min-h-[88px] text-left rounded-2xl bg-white border border-slate-200 p-5 hover:border-purple-300 hover:bg-purple-50/40 transition-colors flex items-center gap-4 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
              <Share2 className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-slate-900 text-base truncate">{t.hero.quickShare}</div>
              <div className="text-xs text-slate-500 mt-0.5 truncate">Google Maps GPS</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('track', true)}
            className="min-h-[88px] text-left rounded-2xl bg-white border border-slate-200 p-5 hover:border-pink-300 hover:bg-pink-50/40 transition-colors flex items-center gap-4 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center shrink-0">
              <Navigation className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-slate-900 text-base truncate">{t.hero.findPolice}</div>
              <div className="text-xs text-slate-500 mt-0.5 truncate">OpenStreetMap</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('track', false)}
            className="min-h-[88px] text-left rounded-2xl bg-white border border-slate-200 p-5 hover:border-emerald-300 hover:bg-emerald-50/40 transition-colors flex items-center gap-4 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Route className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-slate-900 text-base truncate">{t.safeRoute.title}</div>
              <div className="text-xs text-slate-500 mt-0.5 truncate">OpenStreetMap</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onStartQuickFakeCall}
            className="min-h-[88px] text-left rounded-2xl bg-white border border-slate-200 p-5 hover:border-purple-300 hover:bg-purple-50/40 transition-colors flex items-center gap-4 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
              <PhoneIncoming className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-slate-900 text-base truncate">{t.fakeCall.quickTriggerLabel}</div>
              <div className="text-xs text-slate-500 mt-0.5 truncate">{t.fakeCall.howToUseTitle}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('safety', false, 'ai-danger')}
            className="min-h-[88px] text-left rounded-2xl bg-white border border-slate-200 p-5 hover:border-pink-300 hover:bg-pink-50/40 transition-colors flex items-center gap-4 cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-slate-900 text-base truncate">{t.aiDanger.title}</div>
              <div className="text-xs text-slate-500 mt-0.5 truncate">Gemini AI</div>
            </div>
          </button>

          <a
            href="tel:112"
            className="min-h-[88px] rounded-2xl bg-white border border-slate-200 p-5 hover:border-slate-400 hover:bg-slate-50 transition-colors flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <PhoneCall className="w-6 h-6 text-pink-400" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-slate-900 text-base truncate">{t.hero.call112}</div>
              <div className="text-xs text-slate-500 mt-0.5 tabular-nums truncate">112 · India</div>
            </div>
          </a>

          <a
            href="tel:181"
            className="min-h-[88px] rounded-2xl bg-white border border-slate-200 p-5 hover:border-purple-300 hover:bg-purple-50/40 transition-colors flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-pink-600 text-white flex items-center justify-center shrink-0">
              <PhoneCall className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-slate-900 text-base truncate">{t.hero.call181}</div>
              <div className="text-xs text-slate-500 mt-0.5 tabular-nums truncate">181 · 24/7</div>
            </div>
          </a>
        </div>
      </section>

      {/* Direct Police Control Room Connect Card */}
      <PoliceControlRoomCard
        t={t.policeConnect}
        userName={userName}
        gps={gps}
        liveAddress={liveAddress}
        nearestStation={nearestStation}
        onNavigateToSafeRoute={onOpenSafeRouteNearest}
      />

      {/* Readiness Summary & Recent SOS Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between gap-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{t.dashboard.safetyOverviewTitle}</h2>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                  <Users className="w-4 h-4 text-purple-700" />
                  <span>{t.dashboard.contactsSaved}</span>
                </div>
                <div className="mt-2 text-3xl font-extrabold text-slate-900 tabular-nums">
                  {contacts.length}
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-pink-600" />
                      <span>{t.track.addressLabel}</span>
                    </span>
                    {gps && (
                      <span
                        className={`text-[11px] font-bold tabular-nums ${
                          isManualLocation
                            ? 'text-purple-700'
                            : gps.accuracy <= 60
                              ? 'text-emerald-700'
                              : 'text-amber-700'
                        }`}
                      >
                        {isManualLocation
                          ? t.track.manualGpsBadge
                          : gps.accuracy <= 60
                            ? `${t.track.preciseGpsBadge} (±${Math.round(gps.accuracy)}m)`
                            : `±${Math.round(gps.accuracy)}m`}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                    {liveAddress
                      ? liveAddress.formatted
                      : resolvingAddress
                        ? t.track.resolvingAddress
                        : gps
                          ? `${gps.latitude.toFixed(4)}, ${gps.longitude.toFixed(4)}`
                          : gpsStatusText}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onRefreshGps}
                    disabled={refreshingGps}
                    className="text-xs font-bold text-purple-700 hover:text-purple-900 inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${refreshingGps ? 'animate-spin' : ''}`} />
                    <span>{t.track.refreshGps}</span>
                  </button>
                  {gps && !isManualLocation && gps.accuracy > 100 && (
                    <button
                      type="button"
                      onClick={() => onNavigate('track')}
                      className="text-xs font-semibold text-pink-700 hover:text-pink-900 underline underline-offset-2 cursor-pointer"
                    >
                      {t.track.setExactBtn}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('contacts')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-purple-700 text-white text-sm font-semibold hover:bg-purple-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.contacts.title}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('safety')}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.safetyTips.title}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-900">{t.dashboard.recentSosTitle}</h2>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="text-xs sm:text-sm font-semibold text-purple-700 hover:text-purple-900 underline underline-offset-2 cursor-pointer whitespace-nowrap"
            >
              {t.dashboard.viewAllHistory}
            </button>
          </div>

          {history.length === 0 ? (
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-5 text-sm text-slate-600">
              {t.dashboard.noHistory}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {history.slice(0, 3).map((item) => (
                <div key={item.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="text-sm font-semibold text-slate-900 flex items-center gap-2 flex-wrap">
                      <span>{t.history.triggerLabels[item.triggerType]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-purple-700">{t.history.statusLabels[item.status]}</span>
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2 flex-wrap tabular-nums">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>{new Date(item.createdAtMs).toLocaleString()}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {item.hasGps
                          ? `${item.latitude.toFixed(4)}, ${item.longitude.toFixed(4)}`
                          : t.history.gpsUnavailable}
                      </span>
                    </div>
                  </div>

                  {item.mapsUrl && (
                    <a
                      href={item.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <span>{t.history.openMap}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
