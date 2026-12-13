export type LanguageCode = 'en' | 'hi' | 'kn' | 'ur';

export type ActiveTab = 'home' | 'track' | 'contacts' | 'safety' | 'profile';

export const BLUEPRINT_CONSTRAINTS = {
  UID_MAX: 128,
  DISPLAY_NAME_MAX: 100,
  EMAIL_MAX: 160,
  PHONE_MAX: 25,
  PHONE_MIN: 3,
  PHONE_REGEX: /^[+0-9\s\-()]{3,25}$/,
  BLOOD_GROUP_MAX: 10,
  ADDRESS_MAX: 250,
  MEDICAL_NOTES_MAX: 300,
  CONTACT_NAME_MAX: 80,
  CONTACT_RELATION_MAX: 50,
  MAPS_URL_MAX: 300,
  SOS_MESSAGE_MAX: 600,
} as const;

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  bloodGroup: string;
  address: string;
  medicalNotes: string;
  preferredLanguage: LanguageCode;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EmergencyContact {
  id: string;
  ownerId: string;
  name: string;
  phone: string;
  relation: string;
  isPrimary: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type SosTriggerType = 'sos_button' | 'siren' | 'quick_share';
export type SosStatus = 'prepared' | 'dispatched' | 'resolved';

export interface SosHistoryEntry {
  id: string;
  ownerId: string;
  hasGps: boolean;
  latitude: number;
  longitude: number;
  accuracy: number;
  mapsUrl: string;
  message: string;
  contactCount: number;
  triggerType: SosTriggerType;
  status: SosStatus;
  createdAtMs: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GpsPosition {
  latitude: number;
  longitude: number;
  accuracy: number;
  speed: number | null;
  heading: number | null;
  timestamp: number;
}

export interface LiveAddress {
  formatted: string;
  shortName: string;
  city?: string;
  state?: string;
  postcode?: string;
  latitude: number;
  longitude: number;
}

export interface PoliceStation {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distanceMeters: number;
  phone: string | null;
  phones: string[];
  directionsUrl: string;
}

export interface HelplineItem {
  number: string;
  key: 'national' | 'women' | 'police' | 'fire' | 'ambulance' | 'child' | 'cyber';
  accent: 'pink' | 'purple' | 'navy';
}

export interface SafeRouteOption {
  id: string;
  labelKey: 'safest' | 'alternate';
  isSafest: boolean;
  safetyScore: number;
  distanceMeters: number;
  durationSeconds: number;
  coordinates: [number, number][];
  policeCountNearRoute: number;
  safeSpotsCount: number;
  litRoadsCount: number;
  mainRoadRatio: number;
  destinationName: string;
  destinationLat: number;
  destinationLng: number;
  googleMapsUrl: string;
}

export type DangerRiskLevel = 'safe' | 'caution' | 'high' | 'critical';
export type DangerRecommendedAction = 'none' | 'safe_route' | 'fake_call' | 'police_100' | 'sos_siren';

export interface DangerAnalysisResult {
  riskLevel: DangerRiskLevel;
  riskScore: number;
  summary: string;
  immediateActions: string[];
  recommendedAction: DangerRecommendedAction;
}

