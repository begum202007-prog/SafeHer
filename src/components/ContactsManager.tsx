import React, { useState } from 'react';
import {
  MessageSquare,
  Pencil,
  PhoneCall,
  Plus,
  Star,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import {
  BLUEPRINT_CONSTRAINTS,
  type EmergencyContact,
  type GpsPosition,
  type LiveAddress,
} from '../types';
import { buildGoogleMapsLink, buildSmsUri, buildTelUri, buildWhatsAppUri } from '../utils/location';

interface ContactsManagerProps {
  t: TranslationBundle['contacts'];
  contacts: EmergencyContact[];
  isSignedIn: boolean;
  gps: GpsPosition | null;
  liveAddress: LiveAddress | null;
  userName: string;
  onSaveContact: (
    contactId: string | null,
    data: { name: string; phone: string; relation: string; isPrimary: boolean },
  ) => Promise<void>;
  onDeleteContact: (contactId: string) => Promise<void>;
}

export const ContactsManager: React.FC<ContactsManagerProps> = ({
  t,
  contacts,
  isSignedIn,
  gps,
  liveAddress,
  userName,
  onSaveContact,
  onDeleteContact,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relation, setRelation] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const openAddForm = () => {
    setEditingId(null);
    setName('');
    setPhone('');
    setRelation('');
    setIsPrimary(contacts.length === 0);
    setError(null);
    setShowForm(true);
  };

  const openEditForm = (contact: EmergencyContact) => {
    setEditingId(contact.id);
    setName(contact.name);
    setPhone(contact.phone);
    setRelation(contact.relation);
    setIsPrimary(contact.isPrimary);
    setError(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    if (!cleanName || !BLUEPRINT_CONSTRAINTS.PHONE_REGEX.test(cleanPhone)) {
      setError(t.invalidError);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSaveContact(editingId, {
        name: cleanName.slice(0, BLUEPRINT_CONSTRAINTS.CONTACT_NAME_MAX),
        phone: cleanPhone.slice(0, BLUEPRINT_CONSTRAINTS.PHONE_MAX),
        relation: relation.trim().slice(0, BLUEPRINT_CONSTRAINTS.CONTACT_RELATION_MAX),
        isPrimary,
      });
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.invalidError);
    } finally {
      setSaving(false);
    }
  };

  const buildDirectSmsBody = () => {
    const sender = userName ? `${userName}` : 'WomenSafe user';
    if (gps) {
      const addrPart = liveAddress ? ` Near ${liveAddress.formatted}.` : '';
      return `EMERGENCY ALERT from ${sender}. Please check on me immediately.${addrPart} Live location: ${buildGoogleMapsLink(gps.latitude, gps.longitude)}`;
    }
    return `EMERGENCY ALERT from ${sender}. Please call or reach out to me immediately.`;
  };

  const smsBody = buildDirectSmsBody();

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{t.title}</h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">{t.subtitle}</p>
          <p className="text-xs text-purple-700 font-medium mt-2">
            {isSignedIn ? t.cloudSyncNote : t.localModeNote}
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="min-h-[48px] px-5 py-2.5 rounded-xl bg-pink-600 text-white text-sm font-bold hover:bg-pink-700 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-5 h-5" />
          <span>{t.addContact}</span>
        </button>
      </div>

      {/* Add/Edit Contact Form */}
      {showForm && (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="rounded-2xl bg-white border border-purple-200 p-6 shadow-sm space-y-5"
        >
          <h2 className="text-lg font-bold text-slate-900">
            {editingId ? t.editContact : t.addContact}
          </h2>

          {error && (
            <div className="rounded-xl bg-pink-50 border border-pink-200 p-3 text-xs sm:text-sm text-pink-900 font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.nameLabel}
              </label>
              <input
                type="text"
                required
                maxLength={BLUEPRINT_CONSTRAINTS.CONTACT_NAME_MAX}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.namePlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.phoneLabel}
              </label>
              <input
                type="tel"
                required
                dir="ltr"
                maxLength={BLUEPRINT_CONSTRAINTS.PHONE_MAX}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.phonePlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.relationLabel}
              </label>
              <input
                type="text"
                maxLength={BLUEPRINT_CONSTRAINTS.CONTACT_RELATION_MAX}
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                placeholder={t.relationPlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-800 cursor-pointer min-h-[40px]">
            <input
              type="checkbox"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="w-4 h-4 accent-pink-600 rounded"
            />
            <span>{t.primaryToggle}</span>
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 disabled:opacity-70 transition-colors cursor-pointer"
            >
              {t.saveBtn}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {t.cancelBtn}
            </button>
          </div>
        </form>
      )}

      {/* Contacts List */}
      {contacts.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-4">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center">
            <Users className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">{t.emptyTitle}</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">{t.emptyDesc}</p>
          <button
            type="button"
            onClick={openAddForm}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-pink-600 text-white text-sm font-bold hover:bg-pink-700 transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t.addContact}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contacts.map((contact) => (
            <div
              key={contact.id}
              className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-slate-900 truncate">{contact.name}</h3>
                    {contact.isPrimary && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-pink-700">
                        <Star className="w-3.5 h-3.5 fill-pink-600 text-pink-600" />
                        <span>{t.primaryTag}</span>
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-slate-600 tabular-nums flex items-center gap-2 flex-wrap">
                    <span dir="ltr">{contact.phone}</span>
                    {contact.relation && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{contact.relation}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditForm(contact)}
                    aria-label={`${t.editBtn} ${contact.name}`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-purple-700 hover:bg-purple-50 transition-colors cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteContact(contact.id)}
                    aria-label={`${t.deleteBtn} ${contact.name}`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-pink-700 hover:bg-pink-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-100">
                <a
                  href={buildTelUri(contact.phone)}
                  className="min-h-[44px] flex-1 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-bold hover:bg-slate-800 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <PhoneCall className="w-4 h-4 text-pink-400" />
                  <span>{t.callBtn}</span>
                </a>

                <a
                  href={buildSmsUri([contact.phone], smsBody)}
                  className="min-h-[44px] flex-1 px-4 py-2 rounded-xl bg-pink-600 text-white text-xs sm:text-sm font-bold hover:bg-pink-700 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{t.smsBtn}</span>
                </a>

                <a
                  href={buildWhatsAppUri(contact.phone, smsBody)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-slate-800 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors inline-flex items-center justify-center whitespace-nowrap"
                >
                  <span>{t.whatsappBtn}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
