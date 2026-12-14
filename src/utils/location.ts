import type { GpsPosition, LiveAddress, PoliceStation } from '../types';

export function buildGoogleMapsLink(lat: number, lng: number): string {
  return `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

export function buildDirectionsLink(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

function checkAndNotifyQuotaExceeded(status: number, payload?: unknown): boolean {
  const errStatus =
    payload && typeof payload === 'object' && 'error' in payload
      ? (payload as { error?: { status?: string } }).error?.status
      : undefined;
  const flagged =
    payload && typeof payload === 'object' && 'quotaExceeded' in payload
      ? Boolean((payload as { quotaExceeded?: boolean }).quotaExceeded)
      : false;
  if (status === 429 || flagged || errStatus === 'RESOURCE_EXHAUSTED') {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
    return true;
  }
  return false;
}

async function safeParseJson<T>(res: Response): Promise<T | null> {
  try {
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

function isCoordinateOnlyText(text: string | undefined | null): boolean {
  if (!text) return true;
  return /^\s*-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?\s*$/.test(text);
}

function requestPosition(options: PositionOptions): Promise<GpsPosition> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          speed: pos.coords.speed,
          heading: pos.coords.heading,
          timestamp: pos.timestamp,
        });
      },
      (err) => {
        reject(err);
      },
      options,
    );
  });
}

function acquireBestGpsPosition(
  maxWaitMs = 8500,
  targetAccuracyMeters = 40,
): Promise<GpsPosition> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }

    let settled = false;
    let bestPos: GpsPosition | null = null;
    let lastError: GeolocationPositionError | null = null;
    let watchId: number | null = null;
    let waitTimer: number | null = null;

    const cleanup = () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
      if (waitTimer !== null) {
        window.clearTimeout(waitTimer);
        waitTimer = null;
      }
    };

    const finishSuccess = (pos: GpsPosition) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(pos);
    };

    const finishTimeoutOrError = () => {
      if (settled) return;
      settled = true;
      cleanup();
      if (bestPos) {
        resolve(bestPos);
        return;
      }
      if (lastError && lastError.code === 1) {
        reject(new Error('Location permission denied. Please allow Location access in your browser.'));
        return;
      }
      // Last-resort network/Wi-Fi fallback only if high-accuracy yielded zero samples
      requestPosition({
        enableHighAccuracy: false,
        timeout: 7000,
        maximumAge: 60000,
      })
        .then(resolve)
        .catch((fallbackErr) => {
          const msg =
            fallbackErr instanceof Error
              ? fallbackErr.message
              : lastError?.message || 'Unable to retrieve GPS coordinates.';
          reject(new Error(msg));
        });
    };

    waitTimer = window.setTimeout(finishTimeoutOrError, maxWaitMs);

    watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const candidate: GpsPosition = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          speed: pos.coords.speed,
          heading: pos.coords.heading,
          timestamp: pos.timestamp,
        };
        if (!bestPos || candidate.accuracy < bestPos.accuracy) {
          bestPos = candidate;
        }
        if (candidate.accuracy <= targetAccuracyMeters) {
          finishSuccess(candidate);
        }
      },
      (err) => {
        lastError = err;
        if (err.code === 1) {
          finishTimeoutOrError();
        }
      },
      {
        enableHighAccuracy: true,
        timeout: maxWaitMs,
        maximumAge: 0,
      },
    );
  });
}

export async function getCurrentGpsPosition(): Promise<GpsPosition> {
  return acquireBestGpsPosition(9000, 45);
}

export async function getFreshHighAccuracyPosition(): Promise<GpsPosition> {
  return acquireBestGpsPosition(15000, 25);
}

/**
 * Keeps watching high-accuracy GPS in the background when the initial fix is coarse (>65m),
 * delivering progressively sharper real satellite coordinates until target accuracy is reached.
 * Returns a stop function.
 */
export function refineGpsInBackground(
  onImprovedPosition: (pos: GpsPosition) => void,
  initialAccuracyMeters: number,
  targetAccuracyMeters = 45,
  maxWaitMs = 25000,
): () => void {
  if (!('geolocation' in navigator)) return () => {};

  let bestAccuracy = initialAccuracyMeters;
  let stopped = false;
  let watchId: number | null = null;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      watchId = null;
    }
    window.clearTimeout(timer);
  };

  const timer = window.setTimeout(stop, maxWaitMs);

  watchId = navigator.geolocation.watchPosition(
    (pos) => {
      if (stopped) return;
      const candidate: GpsPosition = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
        speed: pos.coords.speed,
        heading: pos.coords.heading,
        timestamp: pos.timestamp,
      };
      if (candidate.accuracy < bestAccuracy * 0.85 || candidate.accuracy <= targetAccuracyMeters) {
        bestAccuracy = candidate.accuracy;
        onImprovedPosition(candidate);
        if (candidate.accuracy <= targetAccuracyMeters) {
          stop();
        }
      }
    },
    () => {
      // Silently stop background refinement on watch error; primary fix remains active
    },
    {
      enableHighAccuracy: true,
      timeout: maxWaitMs,
      maximumAge: 0,
    },
  );

  return stop;
}

export function buildSmsUri(phoneNumbers: string[], body: string): string {
  const cleaned = phoneNumbers
    .map((p) => p.replace(/[^\d+]/g, ''))
    .filter(Boolean);
  const target = cleaned.join(',');
  const encodedBody = encodeURIComponent(body);
  const isApple = /iphone|ipad|ipod/i.test(navigator.userAgent);
  return isApple ? `sms:${target}&body=${encodedBody}` : `sms:${target}?body=${encodedBody}`;
}

export function buildTelUri(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

export function buildWhatsAppUri(phone: string, body: string): string {
  const digits = phone.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(body)}`;
}

export function haversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(2)} km`;
}

let cachedUserAddress: LiveAddress | null = null;
let lastUserGeocodeTimestamp = 0;
const pointAddressCache = new Map<string, LiveAddress>();

interface NominatimAddress {
  house_number?: string;
  road?: string;
  pedestrian?: string;
  college?: string;
  university?: string;
  school?: string;
  campus?: string;
  amenity?: string;
  building?: string;
  hospital?: string;
  office?: string;
  tourism?: string;
  neighbourhood?: string;
  suburb?: string;
  city_district?: string;
  city?: string;
  town?: string;
  village?: string;
  county?: string;
  state_district?: string;
  state?: string;
  postcode?: string;
  country?: string;
}

interface NominatimResponse {
  display_name?: string;
  name?: string;
  lat?: string;
  lon?: string;
  address?: NominatimAddress;
  extratags?: Record<string, string>;
}

function formatNominatimParts(
  addr: NominatimAddress | undefined,
  displayName: string | undefined,
  latitude: number,
  longitude: number,
  placeName?: string,
): LiveAddress {
  const roadPart = [addr?.house_number, addr?.road || addr?.pedestrian].filter(Boolean).join(' ');
  const areaPart = addr?.neighbourhood || addr?.suburb || addr?.city_district;
  const cityPart = addr?.city || addr?.town || addr?.village || addr?.county || addr?.state_district;
  const statePart = addr?.state;
  const postcode = addr?.postcode;

  const rawLandmark =
    addr?.college ||
    addr?.university ||
    addr?.school ||
    addr?.campus ||
    addr?.hospital ||
    addr?.amenity ||
    addr?.building ||
    addr?.office ||
    addr?.tourism ||
    placeName ||
    '';

  const landmarkPart =
    rawLandmark &&
    rawLandmark.toLowerCase() !== roadPart.toLowerCase() &&
    rawLandmark.toLowerCase() !== (areaPart || '').toLowerCase() &&
    rawLandmark.toLowerCase() !== (cityPart || '').toLowerCase()
      ? rawLandmark.trim()
      : '';

  const deduped: string[] = [];
  const seen = new Set<string>();
  for (const part of [landmarkPart, roadPart, areaPart, cityPart, statePart, postcode]) {
    const cleaned = part?.trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(cleaned);
  }

  const formatted =
    deduped.length > 0
      ? deduped.join(', ')
      : displayName || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

  const shortParts = [landmarkPart || roadPart || areaPart, landmarkPart ? areaPart || cityPart : cityPart].filter(
    Boolean,
  );
  const shortName = Array.from(new Set(shortParts)).join(', ') || formatted;

  return {
    formatted,
    shortName,
    city: cityPart,
    state: statePart,
    postcode,
    latitude,
    longitude,
  };
}

function dedupeAddressParts(parts: Array<string | undefined | null>): string[] {
  const result: string[] = [];
  const seen = new Set<string>();
  for (const raw of parts) {
    const cleaned = raw?.trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
  }
  return result;
}

async function reverseGeocodeViaArcGis(
  latitude: number,
  longitude: number,
): Promise<LiveAddress | null> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7000);
    const url = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?f=json&location=${longitude.toFixed(6)},${latitude.toFixed(6)}&langCode=en`;
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (!response.ok) return null;

    const data = await safeParseJson<{
      address?: {
        Match_addr?: string;
        LongLabel?: string;
        ShortLabel?: string;
        PlaceName?: string;
        Address?: string;
        Neighborhood?: string;
        District?: string;
        City?: string;
        Subregion?: string;
        Region?: string;
        Postal?: string;
      };
    }>(response);
    const a = data?.address;
    if (!a) return null;

    const cityCandidate =
      a.City && !/^ward\s+\d+$/i.test(a.City.trim())
        ? a.City
        : a.Subregion || a.City;

    const parts = dedupeAddressParts([
      a.PlaceName,
      a.Address,
      a.Neighborhood,
      a.District,
      cityCandidate,
      a.Subregion && cityCandidate !== a.Subregion ? a.Subregion : undefined,
      a.Region,
      a.Postal,
    ]);

    const cleanLong = (a.LongLabel || '').replace(/,\s*(IND|India)$/i, '').trim();
    const formatted =
      parts.length >= 2
        ? parts.join(', ')
        : !isCoordinateOnlyText(cleanLong)
          ? cleanLong
          : a.Match_addr || '';

    if (!formatted || isCoordinateOnlyText(formatted)) return null;

    const shortParts = dedupeAddressParts([
      a.PlaceName || a.Address || a.District || a.Neighborhood || a.ShortLabel,
      cityCandidate || a.Subregion || a.Region,
    ]);

    return {
      formatted,
      shortName: shortParts.join(', ') || formatted,
      city: cityCandidate || a.Subregion,
      state: a.Region,
      postcode: a.Postal,
      latitude,
      longitude,
    };
  } catch {
    return null;
  }
}

async function reverseGeocodeViaPhoton(
  latitude: number,
  longitude: number,
): Promise<LiveAddress | null> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7000);
    const url = `https://photon.komoot.io/reverse?lat=${latitude.toFixed(6)}&lon=${longitude.toFixed(6)}`;
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (!response.ok) return null;

    const data = await safeParseJson<{
      features?: Array<{ properties?: Record<string, string | undefined> }>;
    }>(response);
    const p = data?.features?.[0]?.properties;
    if (!p) return null;

    const namePart = p.name && p.name !== p.postcode ? p.name : undefined;
    const cityPart = p.city || p.county;
    const parts = dedupeAddressParts([
      namePart,
      p.street,
      p.locality,
      p.district,
      cityPart,
      p.state,
      p.postcode,
    ]);

    const formatted = parts.join(', ');
    if (!formatted || isCoordinateOnlyText(formatted)) return null;

    const shortParts = dedupeAddressParts([
      namePart || p.street || p.locality || p.district,
      cityPart || p.state,
    ]);

    return {
      formatted,
      shortName: shortParts.join(', ') || formatted,
      city: cityPart,
      state: p.state,
      postcode: p.postcode,
      latitude,
      longitude,
    };
  } catch {
    return null;
  }
}

async function reverseGeocodeViaBigDataCloud(
  latitude: number,
  longitude: number,
): Promise<LiveAddress | null> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7000);
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude.toFixed(6)}&longitude=${longitude.toFixed(6)}&localityLanguage=en`;
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (!response.ok) return null;

    const data = await safeParseJson<{
      locality?: string;
      city?: string;
      principalSubdivision?: string;
      postcode?: string;
      countryName?: string;
      localityInfo?: {
        administrative?: Array<{ name?: string; order?: number }>;
      };
    }>(response);
    if (!data) return null;

    const adminParts = (data.localityInfo?.administrative || [])
      .slice()
      .sort((a, b) => (b.order || 0) - (a.order || 0))
      .map((item) => item.name)
      .filter((name): name is string => Boolean(name && !/^india$/i.test(name.trim())))
      .slice(0, 3);

    const parts = dedupeAddressParts([
      data.locality,
      data.city,
      ...adminParts,
      data.principalSubdivision,
      data.postcode,
    ]);
    const formatted = parts.join(', ');
    if (!formatted || isCoordinateOnlyText(formatted)) return null;

    const shortParts = dedupeAddressParts([
      data.locality || adminParts[0],
      data.city || data.principalSubdivision,
    ]);

    return {
      formatted,
      shortName: shortParts.join(', ') || formatted,
      city: data.city || data.locality,
      state: data.principalSubdivision,
      postcode: data.postcode,
      latitude,
      longitude,
    };
  } catch {
    return null;
  }
}

export async function reverseGeocodePoint(
  latitude: number,
  longitude: number,
): Promise<LiveAddress | null> {
  const cacheKey = `${latitude.toFixed(4)},${longitude.toFixed(4)}`;
  const cached = pointAddressCache.get(cacheKey);
  if (cached && !isCoordinateOnlyText(cached.formatted)) return cached;

  // 1. Try server-side cached reverse geocoder first when backend API is present
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7000);
    const apiRes = await fetch(
      `/api/reverse-geocode?lat=${latitude.toFixed(6)}&lng=${longitude.toFixed(6)}`,
      { signal: controller.signal },
    );
    window.clearTimeout(timer);
    const payload = await safeParseJson<LiveAddress & { error?: { status?: string } }>(apiRes);
    if (apiRes.ok && payload?.formatted && !isCoordinateOnlyText(payload.formatted)) {
      pointAddressCache.set(cacheKey, payload);
      return payload;
    }
    checkAndNotifyQuotaExceeded(apiRes.status, payload);
  } catch {
    // Fall through to direct CORS-enabled reverse geocoders below
  }

  // 2. Direct ArcGIS World GeocodeServer (CORS-enabled, rich street/landmark/colony details)
  const arcResult = await reverseGeocodeViaArcGis(latitude, longitude);
  if (arcResult) {
    pointAddressCache.set(cacheKey, arcResult);
    return arcResult;
  }

  // 3. Direct Photon (Komoot OpenStreetMap reverse geocoder, CORS-enabled)
  const photonResult = await reverseGeocodeViaPhoton(latitude, longitude);
  if (photonResult) {
    pointAddressCache.set(cacheKey, photonResult);
    return photonResult;
  }

  // 4. Direct BigDataCloud browser reverse geocoder (CORS-enabled)
  const bdcResult = await reverseGeocodeViaBigDataCloud(latitude, longitude);
  if (bdcResult) {
    pointAddressCache.set(cacheKey, bdcResult);
    return bdcResult;
  }

  // 5. Last-resort Nominatim attempt
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7000);
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1&namedetails=1`;
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (!response.ok) return null;
    const data = await safeParseJson<NominatimResponse>(response);
    if (!data) return null;
    const resolved = formatNominatimParts(data.address, data.display_name, latitude, longitude, data.name);
    if (isCoordinateOnlyText(resolved.formatted)) return null;
    pointAddressCache.set(cacheKey, resolved);
    return resolved;
  } catch {
    return null;
  }
}

export async function reverseGeocodeLocation(
  latitude: number,
  longitude: number,
  force = false,
): Promise<LiveAddress | null> {
  const now = Date.now();
  if (
    !force &&
    cachedUserAddress &&
    haversineDistanceMeters(cachedUserAddress.latitude, cachedUserAddress.longitude, latitude, longitude) < 35 &&
    now - lastUserGeocodeTimestamp < 15000
  ) {
    return cachedUserAddress;
  }

  const resolved = await reverseGeocodePoint(latitude, longitude);
  if (resolved) {
    cachedUserAddress = resolved;
    lastUserGeocodeTimestamp = now;
    return resolved;
  }
  if (
    cachedUserAddress &&
    haversineDistanceMeters(cachedUserAddress.latitude, cachedUserAddress.longitude, latitude, longitude) < 250
  ) {
    return cachedUserAddress;
  }
  return null;
}

interface OverpassElement {
  id: number;
  type: string;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

function extractOsmAddress(tags: Record<string, string> | undefined): string | null {
  if (!tags) return null;
  if (tags['addr:full']) return tags['addr:full'];
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'] || tags['addr:road'],
    tags['addr:place'] || tags['addr:locality'] || tags['addr:suburb'] || tags['addr:neighbourhood'],
    tags['addr:village'] || tags['addr:town'] || tags['addr:city'] || tags['addr:district'],
    tags['addr:state'],
    tags['addr:postcode'],
  ].filter(Boolean);
  if (parts.length > 0) return parts.join(', ');
  if (tags['is_in']) return tags['is_in'];
  return null;
}

function extractStationPhones(tags: Record<string, string> | undefined): string[] {
  if (!tags) return [];
  const candidateKeys = [
    'phone',
    'contact:phone',
    'phone:IN',
    'emergency:phone',
    'phone:emergency',
    'contact:mobile',
    'mobile',
    'telephone',
  ];

  const found = new Set<string>();
  for (const key of candidateKeys) {
    const raw = tags[key];
    if (!raw) continue;
    const segments = raw.split(/[;,/]+/);
    for (const seg of segments) {
      const cleaned = seg.trim();
      if (cleaned && /\d{3,}/.test(cleaned)) {
        found.add(cleaned);
      }
    }
  }
  return Array.from(found);
}

async function searchPoliceViaNominatim(
  latitude: number,
  longitude: number,
  radiusMeters: number,
): Promise<PoliceStation[]> {
  const latDelta = radiusMeters / 111000;
  const cosLat = Math.max(0.2, Math.cos((latitude * Math.PI) / 180));
  const lonDelta = radiusMeters / (111000 * cosLat);

  const left = (longitude - lonDelta).toFixed(6);
  const right = (longitude + lonDelta).toFixed(6);
  const top = (latitude + latDelta).toFixed(6);
  const bottom = (latitude - latDelta).toFixed(6);

  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=police+station&viewbox=${left},${top},${right},${bottom}&bounded=1&addressdetails=1&extratags=1&limit=40`;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 12000);
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: controller.signal,
  });
  window.clearTimeout(timer);

  if (!response.ok) {
    throw new Error(`Nominatim search returned ${response.status}`);
  }

  const results = (await response.json()) as NominatimResponse[];
  const seen = new Set<string>();
  const stations: PoliceStation[] = [];

  for (let i = 0; i < results.length; i++) {
    const item = results[i];
    const lat = Number(item.lat);
    const lng = Number(item.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    const dist = haversineDistanceMeters(latitude, longitude, lat, lng);
    if (dist > radiusMeters * 1.25) continue;

    const name = item.name || item.display_name?.split(',')[0] || 'Police Station';
    const key = `${name.toLowerCase()}_${lat.toFixed(4)}_${lng.toFixed(4)}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const addr = formatNominatimParts(item.address, item.display_name, lat, lng);
    const phones = extractStationPhones(item.extratags);

    stations.push({
      id: `nom_${i}_${lat.toFixed(4)}_${lng.toFixed(4)}`,
      name,
      address: addr.formatted,
      latitude: lat,
      longitude: lng,
      distanceMeters: dist,
      phone: phones[0] || null,
      phones,
      directionsUrl: buildDirectionsLink(lat, lng),
    });
  }

  stations.sort((a, b) => a.distanceMeters - b.distanceMeters);
  return stations;
}

export async function fetchNearbyPoliceStations(
  latitude: number,
  longitude: number,
  radiusMeters = 5000,
): Promise<PoliceStation[]> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 9000);
    const apiRes = await fetch(
      `/api/nearby-police?lat=${latitude.toFixed(6)}&lng=${longitude.toFixed(6)}&radius=${Math.round(radiusMeters)}`,
      { signal: controller.signal },
    );
    window.clearTimeout(timer);
    const payload = await safeParseJson<{
      stations?: PoliceStation[];
      provider?: string;
      quotaExceeded?: boolean;
      fallbackToOsm?: boolean;
    }>(apiRes);
    checkAndNotifyQuotaExceeded(apiRes.status, payload);
    if (apiRes.ok && Array.isArray(payload?.stations)) {
      if (payload.stations.length > 0 || payload.provider === 'google_places') {
        return payload.stations;
      }
    }
  } catch {
    // Fall through to Overpass/ArcGIS/Nominatim backup
  }

  const query = `
[out:json][timeout:20];
(
  node["amenity"="police"](around:${radiusMeters},${latitude},${longitude});
  way["amenity"="police"](around:${radiusMeters},${latitude},${longitude});
  relation["amenity"="police"](around:${radiusMeters},${latitude},${longitude});
);
out center tags;
`.trim();

  let overpassStations: PoliceStation[] | null = null;
  let lastError: Error | null = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 14000);
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });
      window.clearTimeout(timer);

      if (!response.ok) {
        throw new Error(`Overpass API returned ${response.status}`);
      }

      const data = (await safeParseJson<{ elements?: OverpassElement[] }>(response)) || {};
      const elements = data.elements || [];

      const seen = new Set<string>();
      const stations: PoliceStation[] = [];

      for (const el of elements) {
        const lat = el.lat ?? el.center?.lat;
        const lng = el.lon ?? el.center?.lon;
        if (typeof lat !== 'number' || typeof lng !== 'number') continue;

        const name =
          el.tags?.name ||
          el.tags?.['name:en'] ||
          el.tags?.operator ||
          'Police Station';
        const key = `${name.toLowerCase()}_${lat.toFixed(4)}_${lng.toFixed(4)}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const phones = extractStationPhones(el.tags);
        const dist = haversineDistanceMeters(latitude, longitude, lat, lng);
        const osmAddr = extractOsmAddress(el.tags);
        const cachedPoint = pointAddressCache.get(`${lat.toFixed(4)},${lng.toFixed(4)}`);

        stations.push({
          id: `${el.type}_${el.id}`,
          name,
          address: osmAddr || cachedPoint?.formatted || '',
          latitude: lat,
          longitude: lng,
          distanceMeters: dist,
          phone: phones[0] || null,
          phones,
          directionsUrl: buildDirectionsLink(lat, lng),
        });
      }

      stations.sort((a, b) => a.distanceMeters - b.distanceMeters);
      overpassStations = stations;
      break;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  if (overpassStations && overpassStations.length > 0) {
    return overpassStations;
  }

  // Fallback to ArcGIS Police Station POI search (CORS-friendly)
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 9000);
    const arcUrl = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?f=json&category=${encodeURIComponent('Police Station')}&location=${longitude.toFixed(6)},${latitude.toFixed(6)}&distance=${Math.round(radiusMeters)}&outFields=PlaceName,Place_addr,Phone&maxLocations=15`;
    const arcRes = await fetch(arcUrl, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (arcRes.ok) {
      const arcData = await safeParseJson<{
        candidates?: Array<{
          address?: string;
          location?: { x?: number; y?: number };
          attributes?: { PlaceName?: string; Place_addr?: string; Phone?: string };
        }>;
      }>(arcRes);
      const arcStations: PoliceStation[] = [];
      const seen = new Set<string>();
      for (let i = 0; i < (arcData?.candidates?.length || 0); i++) {
        const c = arcData!.candidates![i];
        const lat = Number(c.location?.y);
        const lng = Number(c.location?.x);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
        const dist = haversineDistanceMeters(latitude, longitude, lat, lng);
        if (dist > radiusMeters * 1.35) continue;
        const name = c.attributes?.PlaceName?.trim() || 'Police Station';
        const key = `${name.toLowerCase()}_${lat.toFixed(4)}_${lng.toFixed(4)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const rawPhone = c.attributes?.Phone?.trim();
        const phones = rawPhone ? [rawPhone] : [];
        arcStations.push({
          id: `arc_${i}_${lat.toFixed(4)}_${lng.toFixed(4)}`,
          name,
          address: (c.attributes?.Place_addr || c.address || '').replace(/,\s*(IND|India)$/i, '').trim(),
          latitude: lat,
          longitude: lng,
          distanceMeters: dist,
          phone: phones[0] || null,
          phones,
          directionsUrl: buildDirectionsLink(lat, lng),
        });
      }
      arcStations.sort((a, b) => a.distanceMeters - b.distanceMeters);
      if (arcStations.length > 0) {
        return arcStations;
      }
    }
  } catch {
    // Try Nominatim fallback below
  }

  // Fallback to Nominatim bounded search if Overpass/ArcGIS yielded 0 stations
  try {
    const nominatimStations = await searchPoliceViaNominatim(latitude, longitude, radiusMeters);
    if (nominatimStations.length > 0 || overpassStations) {
      return nominatimStations;
    }
  } catch (nomErr) {
    if (!overpassStations) {
      throw lastError || (nomErr instanceof Error ? nomErr : new Error('Could not find nearby police stations.'));
    }
  }

  return overpassStations || [];
}

/**
 * Resolves real street addresses for police stations that lacked OSM addr:* tags.
 * Calls onStationUpdated progressively so the UI displays real street addresses as they arrive.
 */
export async function resolveMissingStationAddresses(
  stations: PoliceStation[],
  onStationAddressResolved: (stationId: string, address: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const missing = stations.filter((s) => !s.address);
  for (let i = 0; i < missing.length; i++) {
    if (signal?.aborted) return;
    const station = missing[i];
    const resolved = await reverseGeocodePoint(station.latitude, station.longitude);
    if (signal?.aborted) return;
    onStationAddressResolved(
      station.id,
      resolved?.formatted || `${station.latitude.toFixed(4)}, ${station.longitude.toFixed(4)}`,
    );
    // Respect rate limit between consecutive lookups
    if (i < missing.length - 1) {
      await new Promise((r) => window.setTimeout(r, 950));
    }
  }
}

export interface GeocodedPlace {
  name: string;
  latitude: number;
  longitude: number;
}

export async function geocodeDestination(
  query: string,
  nearLat?: number,
  nearLng?: number,
): Promise<GeocodedPlace[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  // 1. Try server-side geocoder first when backend API is present
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 14000);
    const nearParams =
      typeof nearLat === 'number' && typeof nearLng === 'number'
        ? `&lat=${nearLat.toFixed(5)}&lng=${nearLng.toFixed(5)}`
        : '';
    const apiRes = await fetch(
      `/api/geocode?q=${encodeURIComponent(trimmed)}${nearParams}`,
      { signal: controller.signal },
    );
    window.clearTimeout(timer);
    const payload = await safeParseJson<{ places?: GeocodedPlace[] }>(apiRes);
    if (apiRes.ok && Array.isArray(payload?.places)) {
      return payload.places;
    }
    checkAndNotifyQuotaExceeded(apiRes.status, payload);
  } catch {
    // Fall back to direct Photon / ArcGIS below if server endpoint unreachable
  }

  // 2. Direct Photon fallback (CORS-enabled)
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    const bias =
      typeof nearLat === 'number' && typeof nearLng === 'number'
        ? `&lat=${nearLat.toFixed(5)}&lon=${nearLng.toFixed(5)}`
        : '';
    const pRes = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(trimmed)}${bias}&limit=5`,
      { signal: controller.signal },
    );
    window.clearTimeout(timer);
    if (pRes.ok) {
      const pData = await safeParseJson<{
        features?: Array<{
          geometry?: { coordinates?: [number, number] };
          properties?: Record<string, string | undefined>;
        }>;
      }>(pRes);
      const photonPlaces: GeocodedPlace[] = [];
      for (const feat of pData?.features || []) {
        const coords = feat.geometry?.coordinates;
        if (!coords || coords.length < 2) continue;
        const lng = Number(coords[0]);
        const lat = Number(coords[1]);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
        const p = feat.properties || {};
        const label = dedupeAddressParts([p.name, p.street, p.city || p.district || p.county, p.state]).join(', ');
        photonPlaces.push({
          name: label || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          latitude: lat,
          longitude: lng,
        });
      }
      if (photonPlaces.length > 0) return photonPlaces;
    }
  } catch {
    // Try ArcGIS fallback below
  }

  // 3. Direct ArcGIS World GeocodeServer fallback (CORS-enabled)
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    const locParam =
      typeof nearLat === 'number' && typeof nearLng === 'number'
        ? `&location=${nearLng.toFixed(5)},${nearLat.toFixed(5)}&distance=35000`
        : '';
    const arcRes = await fetch(
      `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?f=json&SingleLine=${encodeURIComponent(trimmed)}${locParam}&outFields=PlaceName,Place_addr,Type&maxLocations=6`,
      { headers: { Accept: 'application/json' }, signal: controller.signal },
    );
    window.clearTimeout(timer);
    if (arcRes.ok) {
      const arcData = await safeParseJson<{
        candidates?: Array<{
          address?: string;
          location?: { x?: number; y?: number };
          attributes?: { PlaceName?: string; Place_addr?: string };
        }>;
      }>(arcRes);
      const arcPlaces: GeocodedPlace[] = [];
      for (const c of arcData?.candidates || []) {
        const lat = Number(c.location?.y);
        const lng = Number(c.location?.x);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
        const label = dedupeAddressParts([c.attributes?.PlaceName, c.attributes?.Place_addr || c.address]).join(', ');
        if (label) {
          arcPlaces.push({ name: label, latitude: lat, longitude: lng });
        }
      }
      if (arcPlaces.length > 0) return arcPlaces;
    }
  } catch {
    // Try Nominatim fallback below
  }

  // 4. Last-resort Nominatim search
  try {
    let viewboxParam = '';
    if (typeof nearLat === 'number' && typeof nearLng === 'number') {
      const left = (nearLng - 0.35).toFixed(4);
      const right = (nearLng + 0.35).toFixed(4);
      const top = (nearLat + 0.35).toFixed(4);
      const bottom = (nearLat - 0.35).toFixed(4);
      viewboxParam = `&viewbox=${left},${top},${right},${bottom}`;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(trimmed)}${viewboxParam}&addressdetails=1&limit=5`;

    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (!response.ok) return [];

    const data = (await safeParseJson<NominatimResponse[]>(response)) || [];
    const places: GeocodedPlace[] = [];

    for (const item of data) {
      const lat = Number(item.lat);
      const lng = Number(item.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
      const addr = formatNominatimParts(item.address, item.display_name, lat, lng);
      places.push({
        name: item.name ? `${item.name} — ${addr.shortName}` : addr.formatted,
        latitude: lat,
        longitude: lng,
      });
    }
    return places;
  } catch {
    return [];
  }
}

interface OsrmRouteStep {
  name?: string;
  ref?: string;
}

interface OsrmRoute {
  distance: number;
  duration: number;
  geometry: {
    coordinates: [number, number][];
  };
  legs?: Array<{
    steps?: OsrmRouteStep[];
  }>;
}

async function fetchOsrmRoutes(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
): Promise<OsrmRoute[]> {
  // 1. Try server-side multi-mirror routing proxy first
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 14000);
    const apiRes = await fetch(
      `/api/route?fromLat=${fromLat.toFixed(6)}&fromLng=${fromLng.toFixed(6)}&toLat=${toLat.toFixed(6)}&toLng=${toLng.toFixed(6)}`,
      { signal: controller.signal },
    );
    window.clearTimeout(timer);
    const json = await safeParseJson<{ routes?: OsrmRoute[] }>(apiRes);
    if (apiRes.ok && json?.routes && json.routes.length > 0) {
      return json.routes;
    }
    checkAndNotifyQuotaExceeded(apiRes.status, json);
  } catch {
    // Fall back to direct public OSRM endpoints below
  }

  // 2. Direct browser fallback across OSRM mirrors
  const coordsPath = `${fromLng.toFixed(6)},${fromLat.toFixed(6)};${toLng.toFixed(6)},${toLat.toFixed(6)}`;
  const directUrls = [
    `https://routing.openstreetmap.de/routed-foot/route/v1/driving/${coordsPath}?alternatives=true&overview=full&geometries=geojson&steps=true`,
    `https://router.project-osrm.org/route/v1/driving/${coordsPath}?alternatives=true&overview=full&geometries=geojson&steps=true`,
  ];

  for (const url of directUrls) {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 10000);
      const response = await fetch(url, { signal: controller.signal });
      window.clearTimeout(timer);
      if (!response.ok) continue;
      const json = (await response.json()) as { code?: string; routes?: OsrmRoute[] };
      if (json.routes && json.routes.length > 0) {
        return json.routes;
      }
    } catch {
      // Try next mirror
    }
  }
  throw new Error('Could not calculate route between your current location and destination.');
}

interface RouteSafetyPoi {
  lat: number;
  lng: number;
  kind: 'police' | 'safeSpot' | 'litRoad';
}

async function fetchRouteSafetyContext(
  minLat: number,
  minLng: number,
  maxLat: number,
  maxLng: number,
): Promise<RouteSafetyPoi[]> {
  const pad = 0.007;
  const s = (minLat - pad).toFixed(5);
  const w = (minLng - pad).toFixed(5);
  const n = (maxLat + pad).toFixed(5);
  const e = (maxLng + pad).toFixed(5);

  const query = `
[out:json][timeout:14];
(
  node["amenity"="police"](${s},${w},${n},${e});
  way["amenity"="police"](${s},${w},${n},${e});
  node["amenity"~"^(hospital|clinic|pharmacy|fuel)$"](${s},${w},${n},${e});
  way["highway"~"^(primary|secondary|tertiary|trunk)$"]["lit"="yes"](${s},${w},${n},${e});
);
out center qt 300;
`.trim();

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 10000);
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      if (!response.ok) continue;
      const data = (await response.json()) as { elements?: OverpassElement[] };
      const pois: RouteSafetyPoi[] = [];
      for (const el of data.elements || []) {
        const lat = el.lat ?? el.center?.lat;
        const lng = el.lon ?? el.center?.lon;
        if (typeof lat !== 'number' || typeof lng !== 'number') continue;
        const amenity = el.tags?.amenity;
        if (amenity === 'police') {
          pois.push({ lat, lng, kind: 'police' });
        } else if (amenity) {
          pois.push({ lat, lng, kind: 'safeSpot' });
        } else if (el.tags?.highway) {
          pois.push({ lat, lng, kind: 'litRoad' });
        }
      }
      return pois;
    } catch {
      // Try fallback endpoint
    }
  }
  return [];
}

function sampleRoutePoints(coords: [number, number][], maxSamples = 32): [number, number][] {
  if (coords.length <= maxSamples) return coords;
  const step = Math.max(1, Math.floor(coords.length / maxSamples));
  const sampled: [number, number][] = [];
  for (let i = 0; i < coords.length; i += step) {
    sampled.push(coords[i]);
  }
  if (sampled[sampled.length - 1] !== coords[coords.length - 1]) {
    sampled.push(coords[coords.length - 1]);
  }
  return sampled;
}

export async function fetchSafeRoutes(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
  destinationName: string,
): Promise<import('../types').SafeRouteOption[]> {
  const routes = await fetchOsrmRoutes(fromLat, fromLng, toLat, toLng);

  let minLat = Math.min(fromLat, toLat);
  let maxLat = Math.max(fromLat, toLat);
  let minLng = Math.min(fromLng, toLng);
  let maxLng = Math.max(fromLng, toLng);

  const convertedRoutes = routes.map((route) => {
    const latLngs: [number, number][] = route.geometry.coordinates.map(([lng, lat]) => {
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
      return [lat, lng];
    });
    return { route, latLngs };
  });

  const pois = await fetchRouteSafetyContext(minLat, minLng, maxLat, maxLng);

  const scored = convertedRoutes.map(({ route, latLngs }, idx) => {
    const samples = sampleRoutePoints(latLngs);
    let policeCount = 0;
    let safeSpotCount = 0;
    let litRoadCount = 0;

    for (const poi of pois) {
      let minDist = Infinity;
      for (const [sLat, sLng] of samples) {
        const d = haversineDistanceMeters(sLat, sLng, poi.lat, poi.lng);
        if (d < minDist) minDist = d;
      }
      if (poi.kind === 'police' && minDist <= 550) {
        policeCount += 1;
      } else if (poi.kind === 'safeSpot' && minDist <= 380) {
        safeSpotCount += 1;
      } else if (poi.kind === 'litRoad' && minDist <= 280) {
        litRoadCount += 1;
      }
    }

    const steps = route.legs?.[0]?.steps || [];
    const namedSteps = steps.filter((s) => Boolean(s.name || s.ref)).length;
    const mainRoadRatio = steps.length > 0 ? namedSteps / steps.length : 0.5;

    // Score out of 100 favoring nearby police, well-lit major roads, public safe spots, and shorter exposure
    const baseScore = 46;
    const policeBonus = Math.min(24, policeCount * 10);
    const safeSpotBonus = Math.min(14, safeSpotCount * 3);
    const litBonus = Math.min(12, litRoadCount * 2);
    const roadRatioBonus = Math.round(mainRoadRatio * 6);
    const rawScore = Math.min(98, Math.max(38, baseScore + policeBonus + safeSpotBonus + litBonus + roadRatioBonus));

    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${fromLat.toFixed(6)},${fromLng.toFixed(6)}&destination=${toLat.toFixed(6)},${toLng.toFixed(6)}&travelmode=walking`;

    return {
      id: `route_${idx}_${Math.round(route.distance)}`,
      labelKey: 'alternate' as 'safest' | 'alternate',
      isSafest: false,
      safetyScore: rawScore,
      distanceMeters: route.distance,
      durationSeconds: route.duration,
      coordinates: latLngs,
      policeCountNearRoute: policeCount,
      safeSpotsCount: safeSpotCount,
      litRoadsCount: litRoadCount,
      mainRoadRatio,
      destinationName,
      destinationLat: toLat,
      destinationLng: toLng,
      googleMapsUrl,
    };
  });

  scored.sort((a, b) => {
    if (b.safetyScore !== a.safetyScore) return b.safetyScore - a.safetyScore;
    return a.distanceMeters - b.distanceMeters;
  });

  return scored.map((r, index) => ({
    ...r,
    isSafest: index === 0,
    labelKey: index === 0 ? 'safest' : 'alternate',
  }));
}

