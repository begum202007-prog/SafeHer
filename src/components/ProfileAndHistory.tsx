import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  History,
  Info,
  Lock,
  LogIn,
  LogOut,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { LANGUAGE_OPTIONS, type TranslationBundle } from '../i18n/translations';
import {
  BLUEPRINT_CONSTRAINTS,
  type LanguageCode,
  type SosHistoryEntry,
  type UserProfile,
} from '../types';

interface ProfileAndHistoryProps {
  t: TranslationBundle;
  user: User | null;
  authLoading: boolean;
  profile: UserProfile;
  language: LanguageCode;
  history: SosHistoryEntry[];
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveProfile: (
    updates: Pick<
      UserProfile,
      'displayName' | 'email' | 'phone' | 'bloodGroup' | 'address' | 'medicalNotes' | 'preferredLanguage'
    >,
  ) => Promise<void>;
  onChangeLanguage: (lang: LanguageCode) => void;
  onResolveHistory: (id: string) => Promise<void>;
  onDeleteHistory: (id: string) => Promise<void>;
}

export const ProfileAndHistory: React.FC<ProfileAndHistoryProps> = ({
  t,
  user,
  authLoading,
  profile,
  language,
  history,
  onSignIn,
  onSignOut,
  onSaveProfile,
  onChangeLanguage,
  onResolveHistory,
  onDeleteHistory,
}) => {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [bloodGroup, setBloodGroup] = useState(profile.bloodGroup);
  const [address, setAddress] = useState(profile.address);
  const [medicalNotes, setMedicalNotes] = useState(profile.medicalNotes);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setEmail(profile.email);
    setPhone(profile.phone);
    setBloodGroup(profile.bloodGroup);
    setAddress(profile.address);
    setMedicalNotes(profile.medicalNotes);
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await onSaveProfile({
        displayName: displayName.trim() || 'WomenSafe User',
        email: email.trim(),
        phone: phone.trim(),
        bloodGroup: bloodGroup.trim(),
        address: address.trim(),
        medicalNotes: medicalNotes.trim(),
        preferredLanguage: language,
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await onSignIn();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed');
    }
  };

  return (
    <div className="space-y-10">
      {/* Account & Profile Header */}
      <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {t.profile.title}
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">{t.profile.subtitle}</p>
          </div>

          {user ? (
            <div className="flex flex-wrap items-center gap-3">
              <div className="text-xs text-slate-600">
                <span>{t.profile.signedInAs}: </span>
                <span className="font-bold text-slate-900">{user.email}</span>
              </div>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.profile.signOut}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void handleSignIn()}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 disabled:opacity-70 transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4 text-pink-400" />
              <span>{t.profile.signInGoogle}</span>
            </button>
          )}
        </div>

        {authError && (
          <div className="rounded-xl bg-pink-50 border border-pink-200 p-3.5 text-sm text-pink-900">
            {authError}
          </div>
        )}

        {!user && (
          <div className="rounded-2xl bg-purple-50 border border-purple-200 p-4 text-xs sm:text-sm text-purple-950">
            {t.profile.guestBanner}
          </div>
        )}

        {/* Profile Form */}
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.profile.fullName}
              </label>
              <input
                type="text"
                required
                maxLength={BLUEPRINT_CONSTRAINTS.DISPLAY_NAME_MAX}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.profile.email}
              </label>
              <input
                type="email"
                dir="ltr"
                maxLength={BLUEPRINT_CONSTRAINTS.EMAIL_MAX}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.profile.phone}
              </label>
              <input
                type="tel"
                dir="ltr"
                maxLength={BLUEPRINT_CONSTRAINTS.PHONE_MAX}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.profile.bloodGroup}
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-purple-600"
              >
                <option value="">--</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.profile.address}
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_CONSTRAINTS.ADDRESS_MAX}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.profile.preferredLang}
              </label>
              <select
                value={language}
                onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-purple-600"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeLabel} ({opt.label})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.profile.medicalNotes}
            </label>
            <textarea
              rows={2}
              maxLength={BLUEPRINT_CONSTRAINTS.MEDICAL_NOTES_MAX}
              value={medicalNotes}
              onChange={(e) => setMedicalNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-pink-600 text-white text-sm font-bold hover:bg-pink-700 disabled:opacity-70 transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{t.profile.saveProfile}</span>
            </button>

            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-700">
                <CheckCircle2 className="w-4 h-4" />
                <span>{t.profile.profileSaved}</span>
              </span>
            )}
          </div>
        </form>
      </section>

      {/* SOS History Section */}
      <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <History className="w-6 h-6 text-pink-600 shrink-0" />
            <span>{t.history.title}</span>
          </h2>
          <p className="text-sm text-slate-600 mt-1">{t.history.subtitle}</p>
        </div>

        {history.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 border border-slate-100 p-5 text-sm text-slate-600">
            {t.dashboard.noHistory}
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((entry) => (
              <div
                key={entry.id}
                className="rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-slate-900">
                    <span>{t.history.triggerLabels[entry.triggerType]}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        entry.status === 'resolved'
                          ? 'text-slate-600'
                          : entry.status === 'dispatched'
                            ? 'text-purple-700'
                            : 'text-pink-600'
                      }
                    >
                      {t.history.statusLabels[entry.status]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-xs font-medium text-slate-500 tabular-nums">
                      {entry.contactCount} {t.history.contactsNotified}
                    </span>
                  </div>

                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2 tabular-nums">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{new Date(entry.createdAtMs).toLocaleString()}</span>
                    <span aria-hidden="true">·</span>
                    <span dir="ltr">
                      {entry.hasGps
                        ? `${entry.latitude.toFixed(5)}, ${entry.longitude.toFixed(5)} (±${Math.round(entry.accuracy)}m)`
                        : t.history.gpsUnavailable}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 line-clamp-2">{entry.message}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {entry.mapsUrl && (
                    <a
                      href={entry.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <span>{t.history.openMap}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}

                  {entry.status !== 'resolved' && (
                    <button
                      type="button"
                      onClick={() => void onResolveHistory(entry.id)}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-purple-700 text-white text-xs font-semibold hover:bg-purple-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{t.history.markResolved}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void onDeleteHistory(entry.id)}
                    aria-label={t.history.deleteEntry}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:text-pink-700 hover:border-pink-200 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Privacy & Browser Limitations */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-slate-950 text-white p-6 sm:p-7 space-y-3 border border-slate-800">
          <div className="flex items-center gap-2.5 text-pink-400 font-bold text-base">
            <Lock className="w-5 h-5 shrink-0" />
            <h2>{t.profile.privacyTitle}</h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{t.profile.privacyDesc}</p>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-7 space-y-3">
          <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base">
            <Info className="w-5 h-5 text-purple-700 shrink-0" />
            <h2>{t.profile.limitationsTitle}</h2>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
            {t.profile.limitationsList.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-bold text-purple-700 tabular-nums shrink-0">0{idx + 1}.</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};
