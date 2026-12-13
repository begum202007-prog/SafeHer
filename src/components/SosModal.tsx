import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  MapPin,
  MessageSquare,
  PhoneCall,
  Share2,
  ShieldAlert,
  UserPlus,
  X,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type { EmergencyContact, GpsPosition, LiveAddress, PoliceStation } from '../types';
import { buildSmsUri, buildTelUri, buildWhatsAppUri } from '../utils/location';

interface SosModalProps {
  isOpen: boolean;
  t: TranslationBundle['sosModal'];
  policeConnectT: TranslationBundle['policeConnect'];
  userName: string;
  gps: GpsPosition | null;
  liveAddress: LiveAddress | null;
  gpsError: string | null;
  mapsUrl: string;
  message: string;
  contacts: EmergencyContact[];
  nearestStation: PoliceStation | null;
  alertId: string | null;
  onClose: () => void;
  onMarkDispatched: (alertId: string | null) => void;
  onGoToContacts: () => void;
}

export const SosModal: React.FC<SosModalProps> = ({
  isOpen,
  t,
  policeConnectT,
  userName,
  gps,
  liveAddress,
  gpsError,
  mapsUrl,
  message,
  contacts,
  nearestStation,
  alertId,
  onClose,
  onMarkDispatched,
  onGoToContacts,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const primaryContact = contacts.find((c) => c.isPrimary) || contacts[0] || null;
  const allPhones = contacts.map((c) => c.phone);
  const smsAllHref = allPhones.length > 0 ? buildSmsUri(allPhones, message) : '';
  const sms112Href = buildSmsUri(
    ['112'],
    `${userName || 'WomenSafe User'} — ${message}`,
  );
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      onMarkDispatched(alertId);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title: 'SOS Emergency Alert — WomenSafe',
        text: message,
        url: mapsUrl || undefined,
      });
      onMarkDispatched(alertId);
    } catch {
      // User dismissed native share sheet
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white border border-slate-200 shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-slate-950 text-white px-6 py-5 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-pink-600 text-white flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h2 id="sos-modal-title" className="text-lg sm:text-xl font-bold text-white">
                {t.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">{t.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* GPS Status Strip */}
          <div
            className={`rounded-2xl p-4 border ${
              gps
                ? 'bg-purple-50/70 border-purple-200 text-slate-900'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MapPin className={`w-4 h-4 ${gps ? 'text-purple-700' : 'text-amber-700'}`} />
                <span>{gps ? t.gpsSuccess : t.gpsUnavailable}</span>
              </div>
              {gps && (
                <span className="text-xs text-slate-600 tabular-nums" dir="ltr">
                  {t.accuracyLabel}: ±{Math.round(gps.accuracy)} m
                </span>
              )}
            </div>

            {liveAddress && (
              <div className="mt-2.5 text-sm font-bold text-slate-900">
                {t.addressLabel}: {liveAddress.formatted}
              </div>
            )}

            {gps ? (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="font-mono tabular-nums text-slate-700" dir="ltr">
                  {t.coordinatesLabel}: {gps.latitude.toFixed(6)}, {gps.longitude.toFixed(6)}
                </div>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-pink-700 hover:text-pink-800 underline underline-offset-2 whitespace-nowrap shrink-0"
                >
                  <span>{t.mapsLinkLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ) : (
              gpsError && <p className="mt-2 text-xs text-amber-900">{gpsError}</p>
            )}
          </div>

          {/* Prepared Emergency Message */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label className="text-xs font-semibold text-slate-600">{t.messageLabel}</label>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 hover:text-purple-900 min-h-[36px] px-2.5 rounded-lg hover:bg-purple-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? t.copied : t.copyMessage}</span>
              </button>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
              {message}
            </div>
          </div>

          {/* Primary SMS & Call Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {contacts.length > 0 ? (
              <a
                href={smsAllHref}
                onClick={() => onMarkDispatched(alertId)}
                className="min-h-[52px] px-5 py-3 rounded-2xl bg-pink-600 text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-pink-700 active:scale-[0.99] transition-all shadow-sm"
              >
                <MessageSquare className="w-5 h-5 shrink-0" />
                <span className="truncate">{t.sendSmsAll} ({contacts.length})</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToContacts();
                }}
                className="min-h-[52px] px-5 py-3 rounded-2xl bg-pink-600 text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-pink-700 transition-colors cursor-pointer"
              >
                <UserPlus className="w-5 h-5 shrink-0" />
                <span>{t.addContactsNow}</span>
              </button>
            )}

            {primaryContact ? (
              <a
                href={buildTelUri(primaryContact.phone)}
                onClick={() => onMarkDispatched(alertId)}
                className="min-h-[52px] px-5 py-3 rounded-2xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
              >
                <PhoneCall className="w-5 h-5 shrink-0 text-pink-400" />
                <span className="truncate">{t.callPrimary}: {primaryContact.name}</span>
              </a>
            ) : (
              <a
                href="tel:112"
                onClick={() => onMarkDispatched(alertId)}
                className="min-h-[52px] px-5 py-3 rounded-2xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
              >
                <PhoneCall className="w-5 h-5 shrink-0 text-pink-400" />
                <span>112</span>
              </a>
            )}
          </div>

          {/* Direct Police Control Room & Helplines */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <a
              href="tel:100"
              onClick={() => onMarkDispatched(alertId)}
              className="min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4 text-pink-600 shrink-0" />
              <span>{t.callPolice100}</span>
            </a>

            <a
              href="tel:1091"
              onClick={() => onMarkDispatched(alertId)}
              className="min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4 text-purple-700 shrink-0" />
              <span>{policeConnectT.callWomenPolice1091}</span>
            </a>

            <a
              href={sms112Href}
              onClick={() => onMarkDispatched(alertId)}
              className="min-h-[46px] px-3.5 py-2.5 rounded-xl border border-purple-200 bg-purple-50 text-purple-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:bg-purple-100 transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-4 h-4 text-purple-700 shrink-0" />
              <span>{policeConnectT.sms112}</span>
            </a>

            {canNativeShare ? (
              <button
                type="button"
                onClick={() => void handleNativeShare()}
                className="min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Share2 className="w-4 h-4 text-pink-600 shrink-0" />
                <span>{t.shareNative}</span>
              </button>
            ) : (
              <a
                href="tel:181"
                onClick={() => onMarkDispatched(alertId)}
                className="min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <PhoneCall className="w-4 h-4 text-purple-700 shrink-0" />
                <span>{t.callWomen181}</span>
              </a>
            )}
          </div>

          {nearestStation && nearestStation.phone && (
            <div className="rounded-xl bg-slate-900 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 text-xs">
                <span className="text-pink-300 font-semibold">{policeConnectT.nearestPrefix}: </span>
                <span className="font-bold">{nearestStation.name}</span>
              </div>
              <a
                href={buildTelUri(nearestStation.phone)}
                onClick={() => onMarkDispatched(alertId)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>{nearestStation.phone}</span>
              </a>
            </div>
          )}

          {/* Individual Contacts Quick Dispatch List */}
          {contacts.length > 0 ? (
            <div className="border-t border-slate-200 pt-4 space-y-2.5">
              {contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3 bg-white"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-slate-900 truncate">{contact.name}</div>
                    <div className="text-xs text-slate-500 tabular-nums flex items-center gap-2">
                      <span dir="ltr">{contact.phone}</span>
                      {contact.relation && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{contact.relation}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={buildTelUri(contact.phone)}
                      onClick={() => onMarkDispatched(alertId)}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-800 whitespace-nowrap"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Call</span>
                    </a>
                    <a
                      href={buildSmsUri([contact.phone], message)}
                      onClick={() => onMarkDispatched(alertId)}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg bg-pink-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-pink-700 whitespace-nowrap"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>SMS</span>
                    </a>
                    <a
                      href={buildWhatsAppUri(contact.phone, message)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onMarkDispatched(alertId)}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 whitespace-nowrap"
                    >
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              {t.noContactsWarning}
            </p>
          )}

          <p className="text-xs text-slate-500 leading-relaxed">{t.browserNote}</p>
        </div>
      </div>
    </div>
  );
};
