import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  AlertOctagon,
  Home,
  MapPin,
  Shield,
  User as UserIcon,
  Users,
  VolumeX,
  X,
} from 'lucide-react';
import { ContactsManager } from './components/ContactsManager';
import { FakeCallOverlay, fakeRingtoneEngine } from './components/FakeCallSystem';
import { HomeDashboard } from './components/HomeDashboard';
import { LiveTrackAndPolice } from './components/LiveTrackAndPolice';
import { ProfileAndHistory } from './components/ProfileAndHistory';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { SafetyAndHelplines } from './components/SafetyAndHelplines';
import { SosModal } from './components/SosModal';
import {
  auth,
  createSosHistoryInFirestore,
  deleteContactInFirestore,
  deleteSosHistoryInFirestore,
  ensureUserProfile,
  logoutUser,
  saveUserProfile,
  signInWithGoogle,
  subscribeSosHistory,
  subscribeUserContacts,
  updateSosHistoryStatusInFirestore,
  upsertContactInFirestore,
} from './firebase';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from './i18n/translations';
import {
  BLUEPRINT_CONSTRAINTS,
  type ActiveTab,
  type EmergencyContact,
  type GpsPosition,
  type LanguageCode,
  type LiveAddress,
  type PoliceStation,
  type SosHistoryEntry,
  type SosTriggerType,
  type UserProfile,
} from './types';
import {
  buildGoogleMapsLink,
  fetchNearbyPoliceStations,
  getCurrentGpsPosition,
  getFreshHighAccuracyPosition,
  haversineDistanceMeters,
  refineGpsInBackground,
  reverseGeocodeLocation,
} from './utils/location';
import { sirenEngine } from './utils/siren';

interface SavedLandmark {
  label: string;
  latitude: number;
  longitude: number;
}

const STORAGE_KEYS = {
  lang: 'womensafe_lang',
  profile: 'womensafe_guest_profile',
  contacts: 'womensafe_guest_contacts',
  history: 'womensafe_guest_history',
  landmarks: 'womensafe_saved_landmarks',
} as const;

const DEFAULT_PROFILE: UserProfile = {
  uid: 'guest',
  displayName: 'WomenSafe User',
  email: '',
  phone: '',
  bloodGroup: '',
  address: '',
  medicalNotes: '',
  preferredLanguage: 'en',
};

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>(() =>
    loadLocal<LanguageCode>(STORAGE_KEYS.lang, 'en'),
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [autoSearchPolice, setAutoSearchPolice] = useState(false);
  const [autoSafeRouteNearest, setAutoSafeRouteNearest] = useState(false);
  const [safetyFocus, setSafetyFocus] = useState<'ai-danger' | 'fake-call' | null>(null);

  // Firebase Auth & Data State
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  const [profile, setProfile] = useState<UserProfile>(() =>
    loadLocal<UserProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE),
  );
  const [contacts, setContacts] = useState<EmergencyContact[]>(() =>
    loadLocal<EmergencyContact[]>(STORAGE_KEYS.contacts, []),
  );
  const [history, setHistory] = useState<SosHistoryEntry[]>(() =>
    loadLocal<SosHistoryEntry[]>(STORAGE_KEYS.history, []),
  );

  // GPS, Street Address, Police & Live Tracking State
  const [gps, setGps] = useState<GpsPosition | null>(null);
  const [liveAddress, setLiveAddress] = useState<LiveAddress | null>(null);
  const [resolvingAddress, setResolvingAddress] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [isManualLocation, setIsManualLocation] = useState(false);
  const [refreshingGps, setRefreshingGps] = useState(false);
  const [trail, setTrail] = useState<[number, number][]>([]);
  const [nearbyStations, setNearbyStations] = useState<PoliceStation[]>([]);
  const watchIdRef = useRef<number | null>(null);
  const manualOverrideRef = useRef(false);
  const manualLabelRef = useRef<string | null>(null);
  const lastGeocodedAccuracyRef = useRef<number>(Infinity);

  // SOS, Countdown & Siren State
  const [sosCountdown, setSosCountdown] = useState<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const [isAcquiringSos, setIsAcquiringSos] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [sosMapsUrl, setSosMapsUrl] = useState('');
  const [sosMessage, setSosMessage] = useState('');
  const [activeAlertId, setActiveAlertId] = useState<string | null>(null);
  const [sirenActive, setSirenActive] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  // Fake Call Simulator State
  const [fakePresetIdx, setFakePresetIdx] = useState(0);
  const [fakeCallerName, setFakeCallerName] = useState(TRANSLATIONS.en.fakeCall.presets[0].name);
  const [fakeCallerPhone, setFakeCallerPhone] = useState(TRANSLATIONS.en.fakeCall.presets[0].phone);
  const [fakeCallDelay, setFakeCallDelay] = useState(5);
  const [fakeCallCountdown, setFakeCallCountdown] = useState<number | null>(null);
  const [fakeCallMode, setFakeCallMode] = useState<'incoming' | 'active' | null>(null);
  const fakeCallTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[language];
  const isRtl = language === 'ur';

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  // Persist language choice
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(language));
    document.documentElement.lang = language;
  }, [language]);

  // Google Maps Platform Demo Key Quota Listener
  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
    };
  }, []);

  // Auth Readiness Gate
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load Firestore profile & attach scoped listeners when signed in
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setProfile(loadLocal<UserProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE));
      setContacts(loadLocal<EmergencyContact[]>(STORAGE_KEYS.contacts, []));
      setHistory(loadLocal<SosHistoryEntry[]>(STORAGE_KEYS.history, []));
      return;
    }

    let unsubContacts: (() => void) | undefined;
    let unsubHistory: (() => void) | undefined;
    let cancelled = false;

    void (async () => {
      const ensured = await ensureUserProfile(user, language);
      if (cancelled) return;
      setProfile(ensured);
      if (ensured.preferredLanguage && ensured.preferredLanguage !== language) {
        setLanguage(ensured.preferredLanguage);
      }

      const localContacts = loadLocal<EmergencyContact[]>(STORAGE_KEYS.contacts, []);
      if (localContacts.length > 0) {
        for (const c of localContacts) {
          await upsertContactInFirestore(user.uid, null, {
            name: c.name,
            phone: c.phone,
            relation: c.relation,
            isPrimary: c.isPrimary,
          });
        }
        localStorage.removeItem(STORAGE_KEYS.contacts);
      }

      unsubContacts = subscribeUserContacts(user.uid, (cloudContacts) => {
        setContacts(cloudContacts);
      });
      unsubHistory = subscribeSosHistory(user.uid, (cloudHistory) => {
        setHistory(cloudHistory);
      });
    })();

    return () => {
      cancelled = true;
      unsubContacts?.();
      unsubHistory?.();
    };
  }, [authReady, user?.uid]);

  // Acquire initial GPS lock silently if permission was previously granted or on mount
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        if ('permissions' in navigator && navigator.permissions?.query) {
          const perm = await navigator.permissions.query({ name: 'geolocation' });
          if (perm.state === 'granted' && !manualOverrideRef.current) {
            const pos = await getCurrentGpsPosition();
            if (active && !manualOverrideRef.current) {
              updateGpsPoint(pos);
            }
          }
        }
      } catch {
        // Ignore silent permission check errors
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const findSavedLandmarkLabel = (latitude: number, longitude: number): string | null => {
    const saved = loadLocal<SavedLandmark[]>(STORAGE_KEYS.landmarks, []);
    let bestLabel: string | null = null;
    let bestDist = Infinity;
    for (const item of saved) {
      const dist = haversineDistanceMeters(latitude, longitude, item.latitude, item.longitude);
      if (dist <= 250 && dist < bestDist) {
        bestDist = dist;
        bestLabel = item.label;
      }
    }
    return bestLabel;
  };

  const mergeLandmarkIntoAddress = (
    addr: LiveAddress | null,
    latitude: number,
    longitude: number,
    explicitLabel?: string | null,
  ): LiveAddress | null => {
    const landmarkLabel = explicitLabel || findSavedLandmarkLabel(latitude, longitude);
    if (!landmarkLabel) return addr;
    if (!addr) {
      return {
        formatted: landmarkLabel,
        shortName: landmarkLabel,
        latitude,
        longitude,
      };
    }
    const primaryToken = landmarkLabel.split(',')[0].trim().toLowerCase();
    if (primaryToken && addr.formatted.toLowerCase().includes(primaryToken)) {
      return addr;
    }
    return {
      ...addr,
      formatted: `${landmarkLabel} (${addr.formatted})`,
      shortName: landmarkLabel.split(',')[0].trim() || landmarkLabel,
    };
  };

  // Reverse geocode coordinates to human-readable street/landmark address whenever GPS moves or accuracy improves
  useEffect(() => {
    if (!gps) return;
    let cancelled = false;
    const accuracyImproved =
      Number.isFinite(gps.accuracy) && gps.accuracy < lastGeocodedAccuracyRef.current * 0.7;
    const explicitLabel = isManualLocation ? manualLabelRef.current : null;
    if (explicitLabel) {
      setLiveAddress((prev) => mergeLandmarkIntoAddress(prev, gps.latitude, gps.longitude, explicitLabel));
    }
    setResolvingAddress(true);
    void reverseGeocodeLocation(gps.latitude, gps.longitude, accuracyImproved || isManualLocation).then((addr) => {
      if (!cancelled) {
        const merged = mergeLandmarkIntoAddress(addr, gps.latitude, gps.longitude, explicitLabel);
        if (merged) {
          setLiveAddress(merged);
          lastGeocodedAccuracyRef.current = gps.accuracy;
        }
        setResolvingAddress(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [gps?.latitude, gps?.longitude, gps?.accuracy, isManualLocation]);

  // Preload nearest police station silently once GPS locks if user hasn't loaded any or location shifted meaningfully
  useEffect(() => {
    if (!gps) return;
    let cancelled = false;
    void fetchNearbyPoliceStations(gps.latitude, gps.longitude, 10000)
      .then((list) => {
        if (!cancelled && list.length > 0) {
          setNearbyStations(list);
        }
      })
      .catch(() => {
        // Silently ignore background police preload failures; Live Map handles explicit UI errors
      });
    return () => {
      cancelled = true;
    };
  }, [gps?.latitude, gps?.longitude]);

  // Automatically refine coarse network/Wi-Fi fixes in the background until real satellite GPS locks (<45m)
  useEffect(() => {
    if (!gps || isManualLocation || isTracking || gps.accuracy <= 65) return;
    const stopRefine = refineGpsInBackground((betterPos) => {
      if (!manualOverrideRef.current) {
        updateGpsPoint(betterPos);
      }
    }, gps.accuracy, 45, 25000);
    return stopRefine;
  }, [gps?.timestamp, gps?.accuracy, isManualLocation, isTracking]);

  // Clean up GPS watch, countdowns, siren, and fake ringtone on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (countdownTimerRef.current !== null) {
        window.clearInterval(countdownTimerRef.current);
      }
      if (fakeCallTimerRef.current !== null) {
        window.clearInterval(fakeCallTimerRef.current);
      }
      sirenEngine.stop();
      fakeRingtoneEngine.stop();
    };
  }, []);

  const updateGpsPoint = (pos: GpsPosition) => {
    setGps((prev) => {
      // Prevent noisy cell-tower readings from overwriting a sharp satellite lock
      if (
        prev &&
        !manualOverrideRef.current &&
        prev.accuracy <= 90 &&
        pos.accuracy > Math.max(250, prev.accuracy * 4) &&
        pos.timestamp - prev.timestamp < 180000
      ) {
        return prev;
      }
      return pos;
    });
    setGpsError(null);
    setTrail((prev) => {
      const last = prev[prev.length - 1];
      if (
        last &&
        Math.abs(last[0] - pos.latitude) < 0.00003 &&
        Math.abs(last[1] - pos.longitude) < 0.00003
      ) {
        return prev;
      }
      return [...prev.slice(-120), [pos.latitude, pos.longitude]];
    });
  };

  const handleRefreshPreciseGps = async () => {
    manualOverrideRef.current = false;
    manualLabelRef.current = null;
    setIsManualLocation(false);
    setRefreshingGps(true);
    setGpsError(null);
    try {
      const fresh = await getFreshHighAccuracyPosition();
      lastGeocodedAccuracyRef.current = Infinity;
      setGps(fresh);
      setTrail((prev) => [...prev.slice(-120), [fresh.latitude, fresh.longitude]]);
      const freshAddr = await reverseGeocodeLocation(fresh.latitude, fresh.longitude, true);
      const merged = mergeLandmarkIntoAddress(freshAddr, fresh.latitude, fresh.longitude, null);
      if (merged) setLiveAddress(merged);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to refresh GPS location.';
      setGpsError(msg);
      showToast(msg);
    } finally {
      setRefreshingGps(false);
    }
  };

  const handleSetManualLocation = async (
    latitude: number,
    longitude: number,
    customLabel?: string,
  ) => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
      setIsTracking(false);
    }
    manualOverrideRef.current = true;
    manualLabelRef.current = customLabel ?? null;
    setIsManualLocation(true);
    setGpsError(null);
    lastGeocodedAccuracyRef.current = Infinity;

    if (customLabel) {
      const saved = loadLocal<SavedLandmark[]>(STORAGE_KEYS.landmarks, []);
      const filtered = saved.filter(
        (item) => haversineDistanceMeters(latitude, longitude, item.latitude, item.longitude) > 150,
      );
      const updated: SavedLandmark[] = [{ label: customLabel, latitude, longitude }, ...filtered].slice(0, 12);
      localStorage.setItem(STORAGE_KEYS.landmarks, JSON.stringify(updated));
    }

    const calibratedPos: GpsPosition = {
      latitude,
      longitude,
      accuracy: 10,
      speed: null,
      heading: null,
      timestamp: Date.now(),
    };
    setGps(calibratedPos);
    setTrail([[latitude, longitude]]);
  };

  const handleStartTracking = () => {
    if (!('geolocation' in navigator)) {
      setGpsError('Geolocation is not supported by this browser.');
      return;
    }
    manualOverrideRef.current = false;
    setIsManualLocation(false);
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    setIsTracking(true);
    setGpsError(null);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        updateGpsPoint({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          speed: pos.coords.speed,
          heading: pos.coords.heading,
          timestamp: pos.timestamp,
        });
      },
      (err) => {
        setGpsError(err.message || 'Location permission denied or unavailable.');
        setIsTracking(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  };

  const handleStopTracking = () => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
  };

  const buildEmergencyMessage = (
    pos: GpsPosition | null,
    addr: LiveAddress | null,
  ): { text: string; url: string } => {
    const sender = profile.displayName || user?.displayName || 'WomenSafe User';
    const medicalPart = profile.bloodGroup ? ` | Blood Group: ${profile.bloodGroup}` : '';
    const mapsUrl = pos ? buildGoogleMapsLink(pos.latitude, pos.longitude) : '';
    const addressPart = addr ? ` Location: ${addr.formatted}.` : '';

    const raw = pos
      ? `SOS EMERGENCY! ${sender} needs immediate help${medicalPart}.${addressPart} Map: ${mapsUrl} (${pos.latitude.toFixed(5)}, ${pos.longitude.toFixed(5)})`
      : `SOS EMERGENCY! ${sender} needs immediate help${medicalPart}. GPS signal unavailable—please call right away.`;

    return {
      text: raw.slice(0, BLUEPRINT_CONSTRAINTS.SOS_MESSAGE_MAX),
      url: mapsUrl.slice(0, BLUEPRINT_CONSTRAINTS.MAPS_URL_MAX),
    };
  };

  const logSosActivation = async (
    triggerType: SosTriggerType,
    pos: GpsPosition | null,
    msg: string,
    mapsUrl: string,
    status: 'prepared' | 'dispatched' = 'prepared',
  ): Promise<string> => {
    if (user) {
      return createSosHistoryInFirestore(user.uid, {
        hasGps: Boolean(pos),
        latitude: pos ? pos.latitude : 0,
        longitude: pos ? pos.longitude : 0,
        accuracy: pos ? pos.accuracy : 0,
        mapsUrl,
        message: msg,
        contactCount: contacts.length,
        triggerType,
        status,
      });
    }

    const localEntry: SosHistoryEntry = {
      id: `local_${Date.now()}`,
      ownerId: 'guest',
      hasGps: Boolean(pos),
      latitude: pos ? pos.latitude : 0,
      longitude: pos ? pos.longitude : 0,
      accuracy: pos ? pos.accuracy : 0,
      mapsUrl,
      message: msg,
      contactCount: contacts.length,
      triggerType,
      status,
      createdAtMs: Date.now(),
    };
    const next = [localEntry, ...history].slice(0, 50);
    setHistory(next);
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(next));
    return localEntry.id;
  };

  const executeSosAndAutoSiren = async () => {
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setSosCountdown(null);

    // Start loud emergency siren automatically
    const sirenStarted = sirenEngine.start();
    if (sirenStarted) {
      setSirenActive(true);
    }

    setIsAcquiringSos(true);
    let currentPos: GpsPosition | null = gps;
    let resolvedAddr: LiveAddress | null = liveAddress;

    if (!manualOverrideRef.current) {
      try {
        currentPos = await getCurrentGpsPosition();
        updateGpsPoint(currentPos);
        const freshAddr = await reverseGeocodeLocation(currentPos.latitude, currentPos.longitude, true);
        if (freshAddr) {
          resolvedAddr = freshAddr;
          setLiveAddress(freshAddr);
        }
      } catch (err) {
        const errText = err instanceof Error ? err.message : 'Unable to obtain GPS coordinates.';
        setGpsError(errText);
      }
    }

    const { text, url } = buildEmergencyMessage(currentPos, resolvedAddr);
    setSosMessage(text);
    setSosMapsUrl(url);

    try {
      const id = await logSosActivation('sos_button', currentPos, text, url, 'prepared');
      setActiveAlertId(id);
    } catch {
      setActiveAlertId(null);
    }

    setIsAcquiringSos(false);
    setSosModalOpen(true);
  };

  const handleStartSosCountdown = () => {
    if (sosCountdown !== null || isAcquiringSos) return;

    // Prime Web Audio during user tap gesture so automatic siren plays reliably at 0
    sirenEngine.prime();
    sirenEngine.playCountdownTick(5);
    setSosCountdown(5);

    let remaining = 5;
    countdownTimerRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        void executeSosAndAutoSiren();
      } else {
        sirenEngine.playCountdownTick(remaining);
        setSosCountdown(remaining);
      }
    }, 1000);
  };

  const handleCancelSosCountdown = () => {
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setSosCountdown(null);
  };

  const handleQuickShareLocation = async (explicitPos?: GpsPosition | null) => {
    let currentPos = explicitPos ?? gps;
    let addr = liveAddress;
    if (!currentPos) {
      try {
        currentPos = await getCurrentGpsPosition();
        updateGpsPoint(currentPos);
        addr = await reverseGeocodeLocation(currentPos.latitude, currentPos.longitude, true);
        if (addr) setLiveAddress(addr);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'GPS permission required to share location.';
        setGpsError(msg);
        showToast(msg);
        return;
      }
    }

    const { text, url } = buildEmergencyMessage(currentPos, addr);
    void logSosActivation('quick_share', currentPos, text, url, 'dispatched');

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Live Location — WomenSafe',
          text,
          url,
        });
        return;
      } catch {
        // Fall through to clipboard/modal
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      showToast(t.sosModal.copied);
    } catch {
      setSosMessage(text);
      setSosMapsUrl(url);
      setSosModalOpen(true);
    }
  };

  const handleToggleSiren = () => {
    if (sirenActive) {
      sirenEngine.stop();
      setSirenActive(false);
      return;
    }
    sirenEngine.prime();
    const started = sirenEngine.start();
    if (started) {
      setSirenActive(true);
      const { text, url } = buildEmergencyMessage(gps, liveAddress);
      void logSosActivation('siren', gps, `Emergency Siren Activated. ${text}`, url, 'dispatched');
    } else {
      showToast('Web Audio API is blocked or unavailable in this browser.');
    }
  };

  const handleMarkDispatched = async (alertId: string | null) => {
    if (!alertId) return;
    if (user) {
      await updateSosHistoryStatusInFirestore(user.uid, alertId, 'dispatched', contacts.length);
    } else {
      const next = history.map((h) =>
        h.id === alertId && h.status !== 'resolved' ? { ...h, status: 'dispatched' as const } : h,
      );
      setHistory(next);
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(next));
    }
  };

  const handleResolveHistory = async (alertId: string) => {
    if (user) {
      await updateSosHistoryStatusInFirestore(user.uid, alertId, 'resolved', contacts.length);
    } else {
      const next = history.map((h) =>
        h.id === alertId ? { ...h, status: 'resolved' as const } : h,
      );
      setHistory(next);
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(next));
    }
  };

  const handleDeleteHistory = async (alertId: string) => {
    if (user) {
      await deleteSosHistoryInFirestore(user.uid, alertId);
    } else {
      const next = history.filter((h) => h.id !== alertId);
      setHistory(next);
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(next));
    }
  };

  const handleSaveContact = async (
    contactId: string | null,
    data: { name: string; phone: string; relation: string; isPrimary: boolean },
  ) => {
    if (user) {
      await upsertContactInFirestore(user.uid, contactId, data);
      return;
    }

    let next: EmergencyContact[];
    if (contactId) {
      next = contacts.map((c) =>
        c.id === contactId
          ? { ...c, ...data }
          : data.isPrimary
            ? { ...c, isPrimary: false }
            : c,
      );
    } else {
      const created: EmergencyContact = {
        id: `local_${Date.now()}`,
        ownerId: 'guest',
        ...data,
      };
      next = data.isPrimary
        ? [created, ...contacts.map((c) => ({ ...c, isPrimary: false }))]
        : [...contacts, created];
    }
    setContacts(next);
    localStorage.setItem(STORAGE_KEYS.contacts, JSON.stringify(next));
  };

  const handleDeleteContact = async (contactId: string) => {
    if (user) {
      await deleteContactInFirestore(user.uid, contactId);
      return;
    }
    const next = contacts.filter((c) => c.id !== contactId);
    setContacts(next);
    localStorage.setItem(STORAGE_KEYS.contacts, JSON.stringify(next));
  };

  const handleSignIn = async () => {
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await logoutUser();
  };

  const handleSaveProfile = async (
    updates: Pick<
      UserProfile,
      'displayName' | 'email' | 'phone' | 'bloodGroup' | 'address' | 'medicalNotes' | 'preferredLanguage'
    >,
  ) => {
    if (user) {
      await saveUserProfile(user.uid, updates);
      setProfile((prev) => ({ ...prev, ...updates }));
    } else {
      const next: UserProfile = { ...profile, ...updates };
      setProfile(next);
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(next));
    }
  };

  const handleNavigate = (
    tab: ActiveTab,
    openPolice = false,
    focusSection?: 'ai-danger' | 'fake-call',
  ) => {
    setActiveTab(tab);
    if (openPolice) {
      setAutoSearchPolice(true);
    }
    if (focusSection) {
      setSafetyFocus(focusSection);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSafeRouteNearest = () => {
    setActiveTab('track');
    setAutoSafeRouteNearest(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectFakePreset = (idx: number) => {
    const preset = t.fakeCall.presets[idx];
    if (!preset) return;
    setFakePresetIdx(idx);
    setFakeCallerName(preset.name);
    setFakeCallerPhone(preset.phone);
  };

  const triggerFakeCallNow = () => {
    if (fakeCallTimerRef.current !== null) {
      window.clearInterval(fakeCallTimerRef.current);
      fakeCallTimerRef.current = null;
    }
    setFakeCallCountdown(null);
    setFakeCallMode('incoming');
    fakeRingtoneEngine.start();
  };

  const handleCancelFakeCallCountdown = () => {
    if (fakeCallTimerRef.current !== null) {
      window.clearInterval(fakeCallTimerRef.current);
      fakeCallTimerRef.current = null;
    }
    setFakeCallCountdown(null);
  };

  const handleStartFakeCall = (overrideDelay?: number) => {
    fakeRingtoneEngine.prime();
    const delay = overrideDelay ?? fakeCallDelay;
    if (delay <= 0) {
      triggerFakeCallNow();
      return;
    }

    if (fakeCallTimerRef.current !== null) {
      window.clearInterval(fakeCallTimerRef.current);
    }
    setFakeCallCountdown(delay);
    let remaining = delay;
    fakeCallTimerRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        triggerFakeCallNow();
      } else {
        setFakeCallCountdown(remaining);
      }
    }, 1000);
  };

  const navItems: { id: ActiveTab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'track', label: t.nav.track, icon: MapPin },
    { id: 'contacts', label: t.nav.contacts, icon: Users },
    { id: 'safety', label: t.nav.safety, icon: Shield },
    { id: 'profile', label: t.nav.profile, icon: UserIcon },
  ];

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <OfflineIndicator message={t.pwa.offlineNotice} />

      {/* Active SOS Countdown Floating Bar when user is on a tab other than Home */}
      {sosCountdown !== null && activeTab !== 'home' && (
        <div className="bg-amber-400 text-slate-950 px-4 py-2.5 border-b border-amber-500">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-extrabold tabular-nums">
              {t.hero.sosCountdownLabel}: {sosCountdown}s
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void executeSosAndAutoSiren()}
                className="min-h-[36px] px-3.5 py-1 rounded-xl bg-pink-600 text-white text-xs font-bold cursor-pointer"
              >
                {t.hero.triggerNow}
              </button>
              <button
                type="button"
                onClick={handleCancelSosCountdown}
                className="min-h-[36px] px-3.5 py-1 rounded-xl bg-slate-950 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>{t.hero.cancelSos}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Siren Banner */}
      {sirenActive && (
        <div className="bg-amber-400 text-slate-950 px-4 py-2.5 border-b border-amber-500">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <span className="text-xs sm:text-sm font-extrabold">{t.hero.sirenActiveBanner}</span>
            <button
              type="button"
              onClick={handleToggleSiren}
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-slate-950 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <VolumeX className="w-4 h-4 text-amber-400" />
              <span>{t.hero.sirenStop}</span>
            </button>
          </div>
        </div>
      )}

      {/* Top Navigation Bar (Strict 3-zone contract) */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('home');
            }}
            className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            {t.brandName}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-pink-600 border-pink-600'
                      : 'text-slate-600 border-transparent hover:text-slate-950'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={
                sosCountdown !== null ? handleCancelSosCountdown : handleStartSosCountdown
              }
              disabled={isAcquiringSos}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold active:scale-[0.98] transition-all inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                sosCountdown !== null
                  ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  : 'bg-pink-600 text-white hover:bg-pink-700'
              }`}
            >
              <AlertOctagon className="w-4 h-4 shrink-0" />
              <span>
                {sosCountdown !== null
                  ? `${t.hero.cancelSos} (${sosCountdown}s)`
                  : t.hero.sosButton}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-200/80">
          <div
            role="group"
            aria-label="Language Selector"
            className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  language === opt.code
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {opt.nativeLabel}
              </button>
            ))}
          </div>

          <PWAInstallButton t={t.pwa} />
        </div>

        {/* Scheduled Fake Call Banner */}
        {fakeCallCountdown !== null && (
          <div className="rounded-xl bg-purple-900 text-white px-4 py-3 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-3">
            <span className="tabular-nums">
              {t.fakeCall.scheduledIn} {fakeCallCountdown}s ({fakeCallerName})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={triggerFakeCallNow}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold cursor-pointer"
              >
                {t.fakeCall.nowLabel}
              </button>
              <button
                type="button"
                onClick={handleCancelFakeCallCountdown}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-white text-slate-950 text-xs font-bold cursor-pointer"
              >
                {t.fakeCall.cancelCountdown}
              </button>
            </div>
          </div>
        )}

        {toastMessage && (
          <div
            role="status"
            className="rounded-xl bg-slate-900 text-white px-4 py-3 text-xs sm:text-sm font-medium flex items-center justify-between gap-4"
          >
            <span>{toastMessage}</span>
          </div>
        )}

        {activeTab === 'home' && (
          <HomeDashboard
            t={t}
            userName={profile.displayName}
            gps={gps}
            liveAddress={liveAddress}
            resolvingAddress={resolvingAddress}
            gpsError={gpsError}
            refreshingGps={refreshingGps}
            isManualLocation={isManualLocation}
            isAcquiringSos={isAcquiringSos}
            sosCountdown={sosCountdown}
            sirenActive={sirenActive}
            contacts={contacts}
            history={history}
            nearestStation={nearbyStations[0] || null}
            onStartSosCountdown={handleStartSosCountdown}
            onCancelSosCountdown={handleCancelSosCountdown}
            onTriggerSosImmediately={() => void executeSosAndAutoSiren()}
            onToggleSiren={handleToggleSiren}
            onQuickShareLocation={() => void handleQuickShareLocation()}
            onRefreshGps={() => void handleRefreshPreciseGps()}
            onStartQuickFakeCall={() => handleNavigate('safety', false, 'fake-call')}
            onOpenSafeRouteNearest={handleOpenSafeRouteNearest}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === 'track' && (
          <LiveTrackAndPolice
            t={t.track}
            safeRouteT={t.safeRoute}
            policeConnectT={t.policeConnect}
            userName={profile.displayName}
            gps={gps}
            liveAddress={liveAddress}
            resolvingAddress={resolvingAddress}
            gpsError={gpsError}
            isTracking={isTracking}
            isManualLocation={isManualLocation}
            refreshingGps={refreshingGps}
            trail={trail}
            autoSearchPolice={autoSearchPolice}
            autoSafeRouteNearest={autoSafeRouteNearest}
            onAutoSearchHandled={() => setAutoSearchPolice(false)}
            onAutoSafeRouteHandled={() => setAutoSafeRouteNearest(false)}
            onStationsUpdated={setNearbyStations}
            onStartTracking={handleStartTracking}
            onStopTracking={handleStopTracking}
            onGpsAcquired={updateGpsPoint}
            onRefreshGps={() => void handleRefreshPreciseGps()}
            onSetManualLocation={(lat, lng, label) => void handleSetManualLocation(lat, lng, label)}
            onShareCurrentLocation={(pos) => void handleQuickShareLocation(pos)}
          />
        )}

        {activeTab === 'contacts' && (
          <ContactsManager
            t={t.contacts}
            contacts={contacts}
            isSignedIn={Boolean(user)}
            gps={gps}
            liveAddress={liveAddress}
            userName={profile.displayName}
            onSaveContact={handleSaveContact}
            onDeleteContact={handleDeleteContact}
          />
        )}

        {activeTab === 'safety' && (
          <SafetyAndHelplines
            helplinesT={t.helplines}
            tipsT={t.safetyTips}
            aiDangerT={t.aiDanger}
            fakeCallT={t.fakeCall}
            language={language}
            gps={gps}
            liveAddress={liveAddress}
            nearestStation={nearbyStations[0] || null}
            focusSection={safetyFocus}
            onFocusHandled={() => setSafetyFocus(null)}
            onEscalateSos={() => void executeSosAndAutoSiren()}
            onEscalateSafeRoute={handleOpenSafeRouteNearest}
            selectedPresetIdx={fakePresetIdx}
            callerName={fakeCallerName}
            callerPhone={fakeCallerPhone}
            delaySeconds={fakeCallDelay}
            fakeCallCountdown={fakeCallCountdown}
            onSelectPreset={handleSelectFakePreset}
            onChangeCallerName={setFakeCallerName}
            onChangeCallerPhone={setFakeCallerPhone}
            onChangeDelay={setFakeCallDelay}
            onStartFakeCall={() => handleStartFakeCall()}
            onCancelFakeCallCountdown={handleCancelFakeCallCountdown}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileAndHistory
            t={t}
            user={user}
            authLoading={authLoading}
            profile={profile}
            language={language}
            history={history}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onSaveProfile={handleSaveProfile}
            onChangeLanguage={setLanguage}
            onResolveHistory={handleResolveHistory}
            onDeleteHistory={handleDeleteHistory}
          />
        )}
      </main>

      <footer className="hidden md:block bg-slate-950 text-slate-400 border-t border-slate-800 py-6 px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs">
          <span>
            {t.brandName} · {t.brandSubtitle}
          </span>
          <div className="flex items-center gap-4 tabular-nums">
            <a href="tel:112" className="hover:text-white transition-colors">
              112
            </a>
            <span aria-hidden="true">·</span>
            <a href="tel:181" className="hover:text-white transition-colors">
              181
            </a>
            <span aria-hidden="true">·</span>
            <a href="tel:100" className="hover:text-white transition-colors">
              100
            </a>
            <span aria-hidden="true">·</span>
            <a href="tel:1930" className="hover:text-white transition-colors">
              1930
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer ${
                  active ? 'text-pink-600' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="text-[10px] font-bold tracking-tight truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* SOS Emergency Dispatch Modal */}
      <SosModal
        isOpen={sosModalOpen}
        t={t.sosModal}
        policeConnectT={t.policeConnect}
        userName={profile.displayName}
        gps={gps}
        liveAddress={liveAddress}
        gpsError={gpsError}
        mapsUrl={sosMapsUrl}
        message={sosMessage}
        contacts={contacts}
        nearestStation={nearbyStations[0] || null}
        alertId={activeAlertId}
        onClose={() => setSosModalOpen(false)}
        onMarkDispatched={(id) => void handleMarkDispatched(id)}
        onGoToContacts={() => handleNavigate('contacts')}
      />

      {/* Full-Screen Realistic Fake Call Overlay */}
      {fakeCallMode && (
        <FakeCallOverlay
          mode={fakeCallMode}
          config={{
            callerName: fakeCallerName || t.fakeCall.presets[0].name,
            callerPhone: fakeCallerPhone || t.fakeCall.presets[0].phone,
            script:
              t.fakeCall.presets[fakePresetIdx]?.script || t.fakeCall.presets[0].script,
          }}
          language={language}
          t={t.fakeCall}
          onAccept={() => setFakeCallMode('active')}
          onEnd={() => setFakeCallMode(null)}
          onTriggerSos={() => void executeSosAndAutoSiren()}
        />
      )}
    </div>
  );
}
