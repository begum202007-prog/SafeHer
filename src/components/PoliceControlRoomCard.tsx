import React from 'react';
import {
  MessageSquare,
  Navigation,
  PhoneCall,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type { GpsPosition, LiveAddress, PoliceStation } from '../types';
import {
  buildGoogleMapsLink,
  buildSmsUri,
  buildTelUri,
  formatDistance,
} from '../utils/location';

interface PoliceControlRoomCardProps {
  t: TranslationBundle['policeConnect'];
  userName: string;
  gps: GpsPosition | null;
  liveAddress: LiveAddress | null;
  nearestStation: PoliceStation | null;
  onActionTaken?: () => void;
  onNavigateToSafeRoute?: () => void;
  compact?: boolean;
}

export const PoliceControlRoomCard: React.FC<PoliceControlRoomCardProps> = ({
  t,
  userName,
  gps,
  liveAddress,
  nearestStation,
  onActionTaken,
  onNavigateToSafeRoute,
  compact = false,
}) => {
  const sender = userName || 'WomenSafe User';
  const mapsUrl = gps ? buildGoogleMapsLink(gps.latitude, gps.longitude) : '';
  const addrPart = liveAddress ? ` Address: ${liveAddress.formatted}.` : '';
  const policeSmsBody = gps
    ? `EMERGENCY HELP NEEDED! ${sender} requires immediate Police assistance.${addrPart} Live GPS: ${mapsUrl} (${gps.latitude.toFixed(5)}, ${gps.longitude.toFixed(5)})`
    : `EMERGENCY HELP NEEDED! ${sender} requires immediate Police assistance. Please call me urgently.`;

  const sms112Href = buildSmsUri(['112'], policeSmsBody);

  return (
    <section
      aria-label={t.title}
      className={`rounded-3xl bg-slate-950 text-white border border-slate-800 shadow-sm ${
        compact ? 'p-5 space-y-4' : 'p-6 sm:p-7 space-y-5'
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-pink-600 text-white flex items-center justify-center shrink-0">
            <Radio className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white">{t.title}</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              {t.subtitle}
            </p>
          </div>
        </div>

        <a
          href={sms112Href}
          onClick={onActionTaken}
          className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-pink-600 hover:bg-pink-500 text-white text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          <MessageSquare className="w-4 h-4 shrink-0" />
          <span>{t.sms112}</span>
        </a>
      </div>

      {/* Primary Control Room Numbers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <a
          href="tel:100"
          onClick={onActionTaken}
          className="min-h-[54px] px-4 py-3 rounded-2xl bg-white text-slate-950 hover:bg-pink-50 transition-colors flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <PhoneCall className="w-5 h-5 text-pink-600 shrink-0" />
            <span className="font-extrabold text-sm truncate">{t.callControl100}</span>
          </div>
          <span className="font-mono font-extrabold text-base text-pink-700 tabular-nums shrink-0" dir="ltr">
            100
          </span>
        </a>

        <a
          href="tel:112"
          onClick={onActionTaken}
          className="min-h-[54px] px-4 py-3 rounded-2xl bg-purple-700 text-white hover:bg-purple-600 transition-colors flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldAlert className="w-5 h-5 text-pink-200 shrink-0" />
            <span className="font-extrabold text-sm truncate">{t.callNational112}</span>
          </div>
          <span className="font-mono font-extrabold text-base text-white tabular-nums shrink-0" dir="ltr">
            112
          </span>
        </a>

        <a
          href="tel:1091"
          onClick={onActionTaken}
          className="min-h-[54px] px-4 py-3 rounded-2xl bg-slate-900 border border-slate-700 text-white hover:border-pink-400 transition-colors flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <PhoneCall className="w-4 h-4 text-pink-400 shrink-0" />
            <span className="font-bold text-sm truncate">{t.callWomenPolice1091}</span>
          </div>
          <span className="font-mono font-bold text-sm text-pink-300 tabular-nums shrink-0" dir="ltr">
            1091
          </span>
        </a>

        <a
          href="tel:181"
          onClick={onActionTaken}
          className="min-h-[54px] px-4 py-3 rounded-2xl bg-slate-900 border border-slate-700 text-white hover:border-purple-400 transition-colors flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <PhoneCall className="w-4 h-4 text-purple-300 shrink-0" />
            <span className="font-bold text-sm truncate">{t.callWomen181}</span>
          </div>
          <span className="font-mono font-bold text-sm text-purple-300 tabular-nums shrink-0" dir="ltr">
            181
          </span>
        </a>
      </div>

      {/* Nearest Police Station Direct Line / Safe Route Bar */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {nearestStation ? (
          <>
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs font-semibold text-pink-300">
                {t.nearestPrefix} · {formatDistance(nearestStation.distanceMeters)}
              </div>
              <div className="text-sm font-bold text-white truncate">{nearestStation.name}</div>
              {nearestStation.address && (
                <div className="text-xs text-slate-400 truncate">{nearestStation.address}</div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {nearestStation.phone && (
                <a
                  href={buildTelUri(nearestStation.phone)}
                  onClick={onActionTaken}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-white text-slate-950 text-xs font-bold hover:bg-pink-50 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-pink-600" />
                  <span>
                    {t.callNearestStation} ({nearestStation.phone})
                  </span>
                </a>
              )}
              {onNavigateToSafeRoute && (
                <button
                  type="button"
                  onClick={onNavigateToSafeRoute}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-500 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{t.routeNearestStation}</span>
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 w-full">
            <span className="text-xs text-slate-300">{t.noNearestYet}</span>
            {onNavigateToSafeRoute && (
              <button
                type="button"
                onClick={onNavigateToSafeRoute}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-500 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>{t.routeNearestStation}</span>
              </button>
            )}
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400">{t.browserNote}</p>
    </section>
  );
};
