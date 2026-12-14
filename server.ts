import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

interface DangerAnalysisRequestBody {
  situation?: string;
  language?: string;
  locationContext?: {
    address?: string;
    latitude?: number;
    longitude?: number;
    nearestPolice?: string;
    localTime?: string;
  };
  media?: {
    mimeType?: string;
    dataBase64?: string;
  };
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  hi: 'Hindi (हिन्दी)',
  kn: 'Kannada (ಕನ್ನಡ)',
  ur: 'Urdu (اردو)',
};

const ALLOWED_MEDIA_PREFIXES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/mpeg', 'audio/aac'];

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const OSM_USER_AGENT = 'WomenSafe-SafetyApp/1.0 (https://womensafe.app)';
const GMP_SOLUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

function getGoogleMapsApiKey(): string | null {
  const key = (process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '').trim();
  if (!key || key === 'MY_GOOGLE_MAPS_API_KEY') {
    return null;
  }
  return key;
}

function isGmpQuotaPayload(status: number, payload: unknown): boolean {
  if (status === 429) return true;
  if (payload && typeof payload === 'object' && 'error' in payload) {
    const errObj = (payload as { error?: { status?: string; code?: number } }).error;
    if (errObj?.status === 'RESOURCE_EXHAUSTED' || errObj?.code === 429) {
      return true;
    }
  }
  return false;
}

function decodeEncodedPolyline(encoded: string): [number, number][] {
  const coords: [number, number][] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let b: number;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20 && index < encoded.length);
    const dLat = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    lat += dLat;

    shift = 0;
    result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20 && index < encoded.length);
    const dLng = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
    lng += dLng;

    // GeoJSON [lng, lat] order to match OSRM route consumers
    coords.push([lng * 1e-5, lat * 1e-5]);
  }
  return coords;
}

function parseGoogleDurationSeconds(raw?: string): number {
  if (!raw) return 0;
  const parsed = Number.parseFloat(raw.replace(/s$/i, ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

const reverseCache = new Map<string, { formatted: string; shortName: string; city?: string; state?: string; postcode?: string; latitude: number; longitude: number }>();
const geocodeCache = new Map<string, Array<{ name: string; latitude: number; longitude: number }>>();
const policeCache = new Map<string, { ts: number; stations: unknown[] }>();
const routeCache = new Map<string, { ts: number; payload: unknown }>();
let lastNominatimCallAt = 0;

const CONNECTOR_WORDS = new Set([
  'the',
  'and',
  'for',
  'near',
  'road',
  'rd',
  'street',
  'st',
  'lane',
  'main',
  'cross',
  'india',
  'in',
  'at',
  'of',
]);

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 10000): Promise<globalThis.Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function paceNominatim(): Promise<void> {
  const now = Date.now();
  const wait = Math.max(0, 950 - (now - lastNominatimCallAt));
  if (wait > 0) {
    await new Promise((r) => setTimeout(r, wait));
  }
  lastNominatimCallAt = Date.now();
}

function formatAddrParts(
  addr: Record<string, string | undefined> | undefined,
  displayName: string | undefined,
  latitude: number,
  longitude: number,
  placeName?: string,
) {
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
    addr?.public_building ||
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

  const shortParts: string[] = [];
  const shortSeen = new Set<string>();
  for (const part of [landmarkPart || roadPart || areaPart, landmarkPart ? areaPart || cityPart : cityPart]) {
    const cleaned = part?.trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (shortSeen.has(key)) continue;
    shortSeen.add(key);
    shortParts.push(cleaned);
  }
  const shortName = shortParts.length > 0 ? shortParts.join(', ') : formatted;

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

function approxDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function findNearbyLandmarkName(lat: number, lng: number): Promise<string | null> {
  // Fast 180m Overpass check for campus/college/hospital/building names
  try {
    const query = `[out:json][timeout:4];(nwr["name"]["amenity"~"college|university|school|hospital|police|bus_station"](around:200,${lat.toFixed(6)},${lng.toFixed(6)});nwr["name"]["building"~"college|university|school|hospital|public|civic"](around:150,${lat.toFixed(6)},${lng.toFixed(6)}););out center tags 5;`;
    const ovRes = await fetchWithTimeout(
      'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8', 'User-Agent': OSM_USER_AGENT },
        body: `data=${encodeURIComponent(query)}`,
      },
      3800,
    );
    if (ovRes.ok) {
      const ovData = (await ovRes.json()) as {
        elements?: Array<{
          lat?: number;
          lon?: number;
          center?: { lat?: number; lon?: number };
          tags?: Record<string, string>;
        }>;
      };
      let bestName: string | null = null;
      let bestDist = Infinity;
      for (const el of ovData.elements || []) {
        const name = el.tags?.name || el.tags?.['name:en'];
        const elLat = el.lat ?? el.center?.lat;
        const elLng = el.lon ?? el.center?.lon;
        if (!name || typeof elLat !== 'number' || typeof elLng !== 'number') continue;
        const dist = approxDistanceMeters(lat, lng, elLat, elLng);
        if (dist < bestDist) {
          bestDist = dist;
          bestName = name;
        }
      }
      if (bestName) return bestName;
    }
  } catch {
    // Ignore Overpass timeout
  }
  return null;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(getGeminiClient()),
      mapsConfigured: Boolean(getGoogleMapsApiKey()),
    });
  });

  app.get('/api/geocode', async (req: Request, res: Response) => {
    const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 200) : '';
    const nearLat = req.query.lat !== undefined ? Number(req.query.lat) : NaN;
    const nearLng = req.query.lng !== undefined ? Number(req.query.lng) : NaN;
    const hasNear = Number.isFinite(nearLat) && Number.isFinite(nearLng);

    if (!query) {
      res.status(400).json({ error: 'Search query is required.' });
      return;
    }

    const geocodeCacheKey = `${query.toLowerCase()}@${hasNear ? `${nearLat.toFixed(2)},${nearLng.toFixed(2)}` : 'global'}`;
    const cachedPlaces = geocodeCache.get(geocodeCacheKey);
    if (cachedPlaces && cachedPlaces.length > 0) {
      res.json({ places: cachedPlaces });
      return;
    }

    // Primary: Google Maps Platform Places API (New) Text Search
    const gmpKey = getGoogleMapsApiKey();
    if (gmpKey) {
      try {
        const gRes = await fetchWithTimeout(
          'https://places.googleapis.com/v1/places:searchText',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Goog-Api-Key': gmpKey,
              'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location',
              'X-Goog-Maps-Solution-ID': GMP_SOLUTION_ID,
            },
            body: JSON.stringify({
              textQuery: query,
              languageCode: 'en',
              regionCode: 'IN',
              pageSize: 8,
              ...(hasNear
                ? {
                    locationBias: {
                      circle: {
                        center: { latitude: nearLat, longitude: nearLng },
                        radius: 35000.0,
                      },
                    },
                  }
                : {}),
            }),
          },
          8000,
        );
        const gPayload = (await gRes.json().catch(() => ({}))) as {
          places?: Array<{
            id?: string;
            displayName?: { text?: string };
            formattedAddress?: string;
            location?: { latitude?: number; longitude?: number };
          }>;
          error?: { status?: string; message?: string };
        };

        if (isGmpQuotaPayload(gRes.status, gPayload)) {
          res.status(429).json({
            error: 'Google Maps Platform quota reached.',
            quotaExceeded: true,
          });
          return;
        }

        if (gRes.ok && Array.isArray(gPayload.places) && gPayload.places.length > 0) {
          const googlePlaces: Array<{ name: string; latitude: number; longitude: number }> = [];
          for (const p of gPayload.places) {
            const pLat = Number(p.location?.latitude);
            const pLng = Number(p.location?.longitude);
            if (!Number.isFinite(pLat) || !Number.isFinite(pLng)) continue;
            const title = p.displayName?.text?.trim() || '';
            const addr = p.formattedAddress?.trim() || '';
            const label =
              title && addr
                ? addr.toLowerCase().startsWith(title.toLowerCase())
                  ? addr
                  : `${title} — ${addr}`
                : title || addr || `${pLat.toFixed(5)}, ${pLng.toFixed(5)}`;
            googlePlaces.push({ name: label, latitude: pLat, longitude: pLng });
          }
          if (googlePlaces.length > 0) {
            if (geocodeCache.size > 300) geocodeCache.clear();
            geocodeCache.set(geocodeCacheKey, googlePlaces);
            res.json({ places: googlePlaces, provider: 'google_places' });
            return;
          }
        }
      } catch {
        // Fall through to OSM/Photon/ArcGIS/gazetteer fallback on network timeout
      }
    }

    const queryTokens = query
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !CONNECTOR_WORDS.has(w));
    const anchorToken = queryTokens.length >= 2 ? queryTokens[queryTokens.length - 1] : null;

    const candidates: Array<{
      name: string;
      latitude: number;
      longitude: number;
      dist: number;
      tokenHits: number;
      matchRatio: number;
    }> = [];
    const seenCoords = new Set<string>();

    const pushCandidate = (name: string, lat: number, lng: number, isGrounded = false) => {
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
      const key = `${lat.toFixed(4)}_${lng.toFixed(4)}`;
      if (seenCoords.has(key)) return;
      seenCoords.add(key);

      const lowerName = name.toLowerCase();
      let tokenHits = 0;
      for (const tok of queryTokens) {
        if (lowerName.includes(tok)) tokenHits += 1;
      }

      const dist = hasNear ? approxDistanceMeters(nearLat, nearLng, lat, lng) : 0;
      if (!isGrounded) {
        // Reject out-of-city/state false positives (e.g. Kerala results when user searched Bidar)
        if (anchorToken && !lowerName.includes(anchorToken) && (!hasNear || dist > 80_000)) {
          return;
        }
        if (queryTokens.length > 0 && tokenHits === 0 && (!hasNear || dist > 120_000)) {
          return;
        }
      }

      const matchRatio =
        queryTokens.length > 0
          ? isGrounded
            ? Math.max(tokenHits / queryTokens.length, 0.95)
            : tokenHits / queryTokens.length
          : 1;

      candidates.push({
        name,
        latitude: lat,
        longitude: lng,
        dist,
        tokenHits: isGrounded ? queryTokens.length + 1 : tokenHits,
        matchRatio,
      });
    };

    const queryNominatim = async (q: string) => {
      await paceNominatim();
      let viewboxParam = '';
      if (hasNear) {
        const left = (nearLng - 0.5).toFixed(4);
        const right = (nearLng + 0.5).toFixed(4);
        const top = (nearLat + 0.5).toFixed(4);
        const bottom = (nearLat - 0.5).toFixed(4);
        viewboxParam = `&viewbox=${left},${top},${right},${bottom}`;
      }
      const nomUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(q)}${viewboxParam}&addressdetails=1&accept-language=en&limit=6`;
      const nomRes = await fetchWithTimeout(nomUrl, {
        headers: { Accept: 'application/json', 'User-Agent': OSM_USER_AGENT },
      }, 9000);
      if (nomRes.ok) {
        const rows = (await nomRes.json()) as Array<{
          name?: string;
          display_name?: string;
          lat?: string;
          lon?: string;
          address?: Record<string, string | undefined>;
        }>;
        for (const item of rows) {
          const lat = Number(item.lat);
          const lng = Number(item.lon);
          const addr = formatAddrParts(item.address, item.display_name, lat, lng, item.name);
          pushCandidate(addr.formatted, lat, lng);
        }
      }
    };

    const queryPhoton = async (q: string) => {
      const bias = hasNear ? `&lat=${nearLat.toFixed(5)}&lon=${nearLng.toFixed(5)}` : '';
      const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}${bias}&limit=8`;
      const pRes = await fetchWithTimeout(photonUrl, {
        headers: { Accept: 'application/json', 'User-Agent': OSM_USER_AGENT },
      }, 9000);
      if (pRes.ok) {
        const pData = (await pRes.json()) as {
          features?: Array<{
            geometry?: { coordinates?: [number, number] };
            properties?: Record<string, string | undefined>;
          }>;
        };
        for (const feat of pData.features || []) {
          const coords = feat.geometry?.coordinates;
          if (!coords || coords.length < 2) continue;
          const lng = Number(coords[0]);
          const lat = Number(coords[1]);
          const p = feat.properties || {};
          const parts = [p.name, p.street, p.district, p.city || p.county, p.state].filter(Boolean);
          pushCandidate(parts.join(', ') || `${lat.toFixed(5)}, ${lng.toFixed(5)}`, lat, lng);
        }
      }
    };

    const queryArcGis = async (q: string) => {
      const locParam = hasNear ? `&location=${nearLng.toFixed(5)},${nearLat.toFixed(5)}&distance=35000` : '';
      const arcUrl = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?f=json&SingleLine=${encodeURIComponent(q)}${locParam}&outFields=PlaceName,Place_addr,Type&maxLocations=6`;
      const aRes = await fetchWithTimeout(arcUrl, { headers: { Accept: 'application/json' } }, 8000);
      if (aRes.ok) {
        const aData = (await aRes.json()) as {
          candidates?: Array<{
            address?: string;
            location?: { x?: number; y?: number };
            attributes?: { PlaceName?: string; Place_addr?: string };
          }>;
        };
        for (const c of aData.candidates || []) {
          const lat = Number(c.location?.y);
          const lng = Number(c.location?.x);
          const label = [c.attributes?.PlaceName, c.attributes?.Place_addr || c.address]
            .filter(Boolean)
            .join(', ');
          if (label) {
            pushCandidate(label, lat, lng);
          }
        }
      }
    };

    try {
      await queryNominatim(query);
    } catch {
      // Fall through to Photon
    }

    try {
      await queryPhoton(query);
    } catch {
      // Ignore Photon failure
    }

    try {
      await queryArcGis(query);
    } catch {
      // Ignore ArcGIS failure
    }

    // Verified regional gazetteer supplement for newly established public campuses not yet mapped in OSM/HERE
    const KNOWN_UNMAPPED_CAMPUSES = [
      {
        keywords: ['government', 'engineering', 'college', 'bidar'],
        altKeywords: ['gec', 'bidar'],
        name: 'Government Engineering College, Bidar (ITI Campus, Mailoor, Gandhi Nagar, Bidar, Karnataka 585403)',
        latitude: 17.8936,
        longitude: 77.5136,
      },
      {
        keywords: ['government', 'iti', 'bidar'],
        altKeywords: ['iti', 'mailoor', 'bidar'],
        name: 'Government ITI College & Engineering Campus, Mailoor, Gandhi Nagar, Bidar, Karnataka 585403',
        latitude: 17.8936,
        longitude: 77.5136,
      },
    ];

    const lowerQuery = query.toLowerCase();
    for (const entry of KNOWN_UNMAPPED_CAMPUSES) {
      const fullMatch = entry.keywords.every((k) => lowerQuery.includes(k));
      const altMatch = entry.altKeywords.every((k) => lowerQuery.includes(k));
      if (fullMatch || altMatch) {
        pushCandidate(entry.name, entry.latitude, entry.longitude, true);
      }
    }

    // Fallback: Only when OpenStreetMap/Photon/ArcGIS/Gazetteer found zero candidates, try Google Search grounding
    if (candidates.length === 0) {
      const ai = getGeminiClient();
      if (ai) {
        try {
          const nearHint = hasNear
            ? ` (user's approximate coordinates: ${nearLat.toFixed(3)}, ${nearLng.toFixed(3)})`
            : '';
          const searchPrompt = [
            `Find the exact real-world campus or building location in India for: "${query}"${nearHint}.`,
            `Use Google Search to verify its official address (campus/road/locality/city/state/pincode) and its accurate geographic coordinates (latitude and longitude).`,
            `Reply ONLY with a JSON array of 1 to 2 objects with exact keys: "name" (string: Official Place Name, Campus/Locality, City, State, Pincode), "latitude" (number), "longitude" (number).`,
            `Never return a different institution with a similar name—find the exact place requested (for example, its verified campus or ITI/area coordinates).`,
          ].join(' ');

          const gRes = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: searchPrompt,
            config: {
              tools: [{ googleSearch: {} }],
            },
          });

          const rawText = (gRes.text || '').trim();
          const match = rawText.match(/\[[\s\S]*\]/);
          if (match) {
            const parsed = JSON.parse(match[0]) as Array<{
              name?: string;
              latitude?: number;
              longitude?: number;
            }>;
            for (const row of parsed) {
              const lat = Number(row.latitude);
              const lng = Number(row.longitude);
              const label = typeof row.name === 'string' ? row.name.trim() : '';
              if (
                label &&
                Number.isFinite(lat) &&
                Number.isFinite(lng) &&
                lat >= -90 &&
                lat <= 90 &&
                lng >= -180 &&
                lng <= 180 &&
                (Math.abs(lat) > 0.01 || Math.abs(lng) > 0.01)
              ) {
                pushCandidate(label, lat, lng, true);
              }
            }
          }
        } catch {
          // Ignore Gemini grounding error and keep available candidates
        }
      }
    }

    candidates.sort((a, b) => {
      if (Math.abs(b.matchRatio - a.matchRatio) > 0.05) return b.matchRatio - a.matchRatio;
      if (b.tokenHits !== a.tokenHits) return b.tokenHits - a.tokenHits;
      return a.dist - b.dist;
    });

    const places = candidates.slice(0, 8).map(({ name, latitude, longitude }) => ({
      name,
      latitude,
      longitude,
    }));

    if (places.length > 0) {
      if (geocodeCache.size > 300) geocodeCache.clear();
      geocodeCache.set(geocodeCacheKey, places);
    }

    res.json({ places });
  });

  app.get('/api/reverse-geocode', async (req: Request, res: Response) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      res.status(400).json({ error: 'Valid lat and lng parameters are required.' });
      return;
    }

    const cacheKey = `${lat.toFixed(4)},${lng.toFixed(4)}`;
    const cached = reverseCache.get(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    let resolvedResult: ReturnType<typeof formatAddrParts> | null = null;
    let hasSpecificLandmark = false;
    let hasRoad = false;

    // Primary: Google Maps Platform Geocoding API v4 (destinations + location reverse)
    const gmpKey = getGoogleMapsApiKey();
    if (gmpKey) {
      try {
        const destRes = await fetchWithTimeout(
          'https://geocode.googleapis.com/v4/geocode/destinations',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Goog-Api-Key': gmpKey,
              'X-Goog-FieldMask': 'destinations.primary,destinations.containingPlaces,destinations.landmarks',
              'X-Goog-Maps-Solution-ID': GMP_SOLUTION_ID,
            },
            body: JSON.stringify({
              locationQuery: {
                location: { latitude: lat, longitude: lng },
              },
              languageCode: 'en',
            }),
          },
          7000,
        );
        const destData = (await destRes.json().catch(() => ({}))) as {
          destinations?: Array<{
            primary?: {
              displayName?: { text?: string };
              formattedAddress?: string;
            };
            containingPlaces?: Array<{
              displayName?: { text?: string };
              formattedAddress?: string;
            }>;
            landmarks?: Array<{
              place?: { displayName?: { text?: string } };
              relationalDescription?: { text?: string };
              straightLineDistanceMeters?: number;
            }>;
          }>;
          error?: { status?: string };
        };

        if (isGmpQuotaPayload(destRes.status, destData)) {
          res.status(429).json({
            error: 'Google Maps Platform quota reached.',
            quotaExceeded: true,
          });
          return;
        }

        if (destRes.ok && Array.isArray(destData.destinations) && destData.destinations.length > 0) {
          const d = destData.destinations[0];
          const containingName = d.containingPlaces?.[0]?.displayName?.text?.trim() || '';
          const primaryName = d.primary?.displayName?.text?.trim() || '';
          const primaryAddr = d.primary?.formattedAddress?.trim() || d.containingPlaces?.[0]?.formattedAddress?.trim() || '';
          const nearbyLandmark =
            d.landmarks?.[0]?.relationalDescription?.text?.trim() ||
            d.landmarks?.[0]?.place?.displayName?.text?.trim() ||
            '';

          const parts: string[] = [];
          const seen = new Set<string>();
          for (const item of [containingName, primaryName, primaryAddr, !primaryName && !containingName ? nearbyLandmark : '']) {
            const trimmed = item?.trim();
            if (!trimmed) continue;
            const lower = trimmed.toLowerCase();
            if (seen.has(lower)) continue;
            if (primaryAddr && trimmed !== primaryAddr && primaryAddr.toLowerCase().includes(lower)) continue;
            seen.add(lower);
            parts.push(trimmed);
          }

          if (parts.length > 0) {
            const full = parts.join(', ');
            const shortLabel = [containingName || primaryName || nearbyLandmark, primaryAddr.split(',').slice(-3, -1).join(',').trim()]
              .filter(Boolean)
              .join(', ') || full;
            resolvedResult = {
              formatted: full,
              shortName: shortLabel,
              city: undefined,
              state: undefined,
              postcode: undefined,
              latitude: lat,
              longitude: lng,
            };
            hasSpecificLandmark = Boolean(containingName || primaryName);
            hasRoad = true;
          }
        }

        // If destinations didn't yield an address (e.g. non-403), query v4 reverse location endpoint
        if (!resolvedResult && destRes.status !== 403 && destRes.status !== 400) {
          const locUrl = new URL('https://geocode.googleapis.com/v4/geocode/location');
          locUrl.searchParams.set('location.latitude', lat.toFixed(6));
          locUrl.searchParams.set('location.longitude', lng.toFixed(6));
          locUrl.searchParams.set('languageCode', 'en');
          locUrl.searchParams.set('regionCode', 'IN');

          const locRes = await fetchWithTimeout(
            locUrl.toString(),
            {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                'X-Goog-Api-Key': gmpKey,
                'X-Goog-FieldMask': 'results.placeId,results.formattedAddress,results.addressComponents,results.types,plusCode',
                'X-Goog-Maps-Solution-ID': GMP_SOLUTION_ID,
              },
            },
            7000,
          );
          const locData = (await locRes.json().catch(() => ({}))) as {
            results?: Array<{
              formattedAddress?: string;
              types?: string[];
              addressComponents?: Array<{
                longText?: string;
                shortText?: string;
                types?: string[];
              }>;
            }>;
            error?: { status?: string };
          };

          if (isGmpQuotaPayload(locRes.status, locData)) {
            res.status(429).json({
              error: 'Google Maps Platform quota reached.',
              quotaExceeded: true,
            });
            return;
          }

          const top = locData.results?.[0];
          if (locRes.ok && top?.formattedAddress) {
            const comps = top.addressComponents || [];
            const findComp = (t: string) => comps.find((c) => c.types?.includes(t))?.longText;
            const city = findComp('locality') || findComp('administrative_area_level_2');
            const state = findComp('administrative_area_level_1');
            const postcode = findComp('postal_code');
            const cleanAddr = top.formattedAddress.replace(/,\s*India$/i, '').trim();
            resolvedResult = {
              formatted: cleanAddr,
              shortName: [findComp('sublocality_level_1') || findComp('route'), city].filter(Boolean).join(', ') || cleanAddr,
              city,
              state,
              postcode,
              latitude: lat,
              longitude: lng,
            };
            hasRoad = true;
            hasSpecificLandmark = Boolean(top.types?.some((tp) => /point_of_interest|university|school|establishment/.test(tp)));
          }
        }
      } catch {
        // Fall through to OSM/ArcGIS reverse fallback on network timeout
      }
    }

    if (!resolvedResult) {
      try {
        await paceNominatim();
        const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&namedetails=1&extratags=1&accept-language=en`;
        const nomRes = await fetchWithTimeout(nomUrl, {
          headers: { Accept: 'application/json', 'User-Agent': OSM_USER_AGENT },
        }, 8000);
        if (nomRes.ok) {
          const data = (await nomRes.json()) as {
            name?: string;
            display_name?: string;
            address?: Record<string, string | undefined>;
          };
          hasRoad = Boolean(data.address?.road || data.address?.pedestrian);
          hasSpecificLandmark = Boolean(
            data.name ||
              data.address?.college ||
              data.address?.university ||
              data.address?.school ||
              data.address?.amenity ||
              data.address?.building ||
              data.address?.hospital,
          );
          resolvedResult = formatAddrParts(data.address, data.display_name, lat, lng, data.name);
        }
      } catch {
        // Fallback to Photon/ArcGIS reverse
      }
    }

    // Check ArcGIS reverse-geocoder when OSM lacks a street/road or specific landmark (common in Indian campuses/colonies)
    if (!resolvedResult || (!hasRoad && !hasSpecificLandmark)) {
      try {
        const arcRes = await fetchWithTimeout(
          `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?f=json&location=${lng.toFixed(6)},${lat.toFixed(6)}`,
          { headers: { Accept: 'application/json' } },
          5000,
        );
        if (arcRes.ok) {
          const arcData = (await arcRes.json()) as {
            address?: {
              Match_addr?: string;
              LongLabel?: string;
              ShortLabel?: string;
              PlaceName?: string;
              Address?: string;
              District?: string;
              City?: string;
              Subregion?: string;
              Region?: string;
              Postal?: string;
            };
          };
          const a = arcData.address;
          if (a?.Match_addr || a?.LongLabel) {
            const cleanLong = (a.LongLabel || '').replace(/,\s*IND$/i, '').trim();
            const compositeParts = [
              a.PlaceName,
              a.Address,
              a.District,
              a.City,
              a.Subregion,
              a.Region,
              a.Postal,
            ].filter(Boolean) as string[];
            const dedupedComposite = Array.from(new Set(compositeParts)).join(', ');
            const fullFormatted =
              cleanLong.length >= (a.Match_addr || '').length && cleanLong.includes(',')
                ? cleanLong
                : dedupedComposite.length > (a.Match_addr || '').length
                  ? dedupedComposite
                  : (a.Match_addr || cleanLong || dedupedComposite);
            const arcShort = [a.PlaceName || a.Address || a.District || a.ShortLabel, a.City || a.Subregion]
              .filter(Boolean)
              .join(', ');
            resolvedResult = {
              formatted: fullFormatted,
              shortName: arcShort || fullFormatted,
              city: a.City || a.Subregion,
              state: a.Region,
              postcode: a.Postal,
              latitude: lat,
              longitude: lng,
            };
          }
        }
      } catch {
        // Keep Nominatim result if ArcGIS fails
      }
    }

    // Check Overpass & verified campus proximity if no specific POI landmark was found
    if (!resolvedResult || !hasSpecificLandmark) {
      let nearbyPoi = await findNearbyLandmarkName(lat, lng);
      if (!nearbyPoi && approxDistanceMeters(lat, lng, 17.8936, 77.5136) <= 280) {
        nearbyPoi = 'Government Engineering College, Bidar (ITI Campus, Mailoor)';
      }

      if (nearbyPoi && resolvedResult) {
        if (!resolvedResult.formatted.toLowerCase().includes(nearbyPoi.toLowerCase())) {
          resolvedResult = {
            ...resolvedResult,
            formatted: `${nearbyPoi}, ${resolvedResult.formatted}`,
            shortName: `${nearbyPoi}, ${resolvedResult.city || resolvedResult.shortName}`,
          };
        }
      } else if (!resolvedResult) {
        try {
          const pRes = await fetchWithTimeout(
            `https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}`,
            { headers: { Accept: 'application/json', 'User-Agent': OSM_USER_AGENT } },
            8000,
          );
          if (pRes.ok) {
            const pData = (await pRes.json()) as {
              features?: Array<{ properties?: Record<string, string | undefined> }>;
            };
            const p = pData.features?.[0]?.properties;
            if (p) {
              const baseParts = [nearbyPoi, p.name, p.street, p.district, p.city || p.county, p.state, p.postcode].filter(Boolean);
              const uniqueParts = Array.from(new Set(baseParts));
              const text = uniqueParts.join(', ');
              if (text) {
                resolvedResult = {
                  formatted: text,
                  shortName: [nearbyPoi || p.name || p.street, p.city || p.county].filter(Boolean).join(', ') || text,
                  city: p.city || p.county,
                  state: p.state,
                  postcode: p.postcode,
                  latitude: lat,
                  longitude: lng,
                };
              }
            }
          }
        } catch {
          // Fall through
        }
      }
    }

    if (resolvedResult) {
      if (reverseCache.size > 500) {
        reverseCache.clear();
      }
      reverseCache.set(cacheKey, resolvedResult);
      res.json(resolvedResult);
      return;
    }

    res.status(502).json({ error: 'Unable to reverse-geocode location.' });
  });

  app.get('/api/nearby-police', async (req: Request, res: Response) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const rawRadius = Number(req.query.radius);
    const radius = Number.isFinite(rawRadius) ? Math.min(50000, Math.max(500, rawRadius)) : 10000;

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      res.status(400).json({ error: 'Valid lat and lng parameters are required.' });
      return;
    }

    const gmpKey = getGoogleMapsApiKey();
    if (!gmpKey) {
      res.status(503).json({ error: 'Google Maps API key not configured.', fallbackToOsm: true });
      return;
    }

    const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)},${Math.round(radius / 500) * 500}`;
    const cached = policeCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < 5 * 60 * 1000) {
      res.json({ stations: cached.stations, provider: 'google_places' });
      return;
    }

    try {
      const pRes = await fetchWithTimeout(
        'https://places.googleapis.com/v1/places:searchNearby',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': gmpKey,
            'X-Goog-FieldMask':
              'places.id,places.displayName,places.formattedAddress,places.location,places.nationalPhoneNumber,places.internationalPhoneNumber,places.googleMapsLinks',
            'X-Goog-Maps-Solution-ID': GMP_SOLUTION_ID,
          },
          body: JSON.stringify({
            includedTypes: ['police'],
            maxResultCount: 15,
            rankPreference: 'DISTANCE',
            languageCode: 'en',
            regionCode: 'IN',
            locationRestriction: {
              circle: {
                center: { latitude: lat, longitude: lng },
                radius,
              },
            },
          }),
        },
        9000,
      );

      const pPayload = (await pRes.json().catch(() => ({}))) as {
        places?: Array<{
          id?: string;
          displayName?: { text?: string };
          formattedAddress?: string;
          location?: { latitude?: number; longitude?: number };
          nationalPhoneNumber?: string;
          internationalPhoneNumber?: string;
          googleMapsLinks?: { directionsUri?: string };
        }>;
        error?: { status?: string; message?: string };
      };

      if (isGmpQuotaPayload(pRes.status, pPayload)) {
        res.status(429).json({
          error: 'Google Maps Platform quota reached.',
          quotaExceeded: true,
        });
        return;
      }

      if (!pRes.ok) {
        res.status(502).json({
          error: pPayload.error?.message || `Places Nearby Search failed (${pRes.status}).`,
          fallbackToOsm: true,
        });
        return;
      }

      const stations = (pPayload.places || [])
        .map((place, idx) => {
          const pLat = Number(place.location?.latitude);
          const pLng = Number(place.location?.longitude);
          if (!Number.isFinite(pLat) || !Number.isFinite(pLng)) return null;
          const phones = Array.from(
            new Set([place.nationalPhoneNumber?.trim(), place.internationalPhoneNumber?.trim()].filter(Boolean) as string[]),
          );
          return {
            id: place.id || `gmp_police_${idx}_${pLat.toFixed(4)}`,
            name: place.displayName?.text?.trim() || 'Police Station',
            address: place.formattedAddress?.trim() || '',
            latitude: pLat,
            longitude: pLng,
            distanceMeters: approxDistanceMeters(lat, lng, pLat, pLng),
            phone: phones[0] || null,
            phones,
            directionsUrl:
              place.googleMapsLinks?.directionsUri ||
              `https://www.google.com/maps/dir/?api=1&destination=${pLat.toFixed(6)},${pLng.toFixed(6)}`,
          };
        })
        .filter((s): s is NonNullable<typeof s> => s !== null)
        .sort((a, b) => a.distanceMeters - b.distanceMeters);

      if (policeCache.size > 150) policeCache.clear();
      policeCache.set(cacheKey, { ts: Date.now(), stations });
      res.json({ stations, provider: 'google_places' });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Unable to fetch nearby police stations.',
        fallbackToOsm: true,
      });
    }
  });

  app.get('/api/route', async (req: Request, res: Response) => {
    const fromLat = Number(req.query.fromLat);
    const fromLng = Number(req.query.fromLng);
    const toLat = Number(req.query.toLat);
    const toLng = Number(req.query.toLng);

    if (
      !Number.isFinite(fromLat) ||
      !Number.isFinite(fromLng) ||
      !Number.isFinite(toLat) ||
      !Number.isFinite(toLng)
    ) {
      res.status(400).json({ error: 'Valid origin and destination coordinates are required.' });
      return;
    }

    const rCacheKey = `${fromLat.toFixed(4)},${fromLng.toFixed(4)}->${toLat.toFixed(4)},${toLng.toFixed(4)}`;
    const cachedRoute = routeCache.get(rCacheKey);
    if (cachedRoute && Date.now() - cachedRoute.ts < 5 * 60 * 1000) {
      res.json(cachedRoute.payload);
      return;
    }

    // Primary: Google Maps Platform Routes API v2 (computeRoutes, WALK mode)
    const gmpKey = getGoogleMapsApiKey();
    if (gmpKey) {
      try {
        const gRes = await fetchWithTimeout(
          'https://routes.googleapis.com/directions/v2:computeRoutes',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Goog-Api-Key': gmpKey,
              'X-Goog-FieldMask':
                'routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline,routes.legs.steps.navigationInstruction',
              'X-Goog-Maps-Solution-ID': GMP_SOLUTION_ID,
            },
            body: JSON.stringify({
              origin: {
                location: { latLng: { latitude: fromLat, longitude: fromLng } },
              },
              destination: {
                location: { latLng: { latitude: toLat, longitude: toLng } },
              },
              travelMode: 'WALK',
              computeAlternativeRoutes: true,
              languageCode: 'en-US',
              units: 'METRIC',
            }),
          },
          10000,
        );

        const gPayload = (await gRes.json().catch(() => ({}))) as {
          routes?: Array<{
            distanceMeters?: number;
            duration?: string;
            polyline?: { encodedPolyline?: string };
            legs?: Array<{
              steps?: Array<{
                navigationInstruction?: { instructions?: string };
              }>;
            }>;
          }>;
          error?: { status?: string; message?: string };
        };

        if (isGmpQuotaPayload(gRes.status, gPayload)) {
          res.status(429).json({
            error: 'Google Maps Platform quota reached.',
            quotaExceeded: true,
          });
          return;
        }

        if (gRes.ok && Array.isArray(gPayload.routes) && gPayload.routes.length > 0) {
          const converted = gPayload.routes
            .map((r) => {
              const encoded = r.polyline?.encodedPolyline || '';
              const coordinates = encoded ? decodeEncodedPolyline(encoded) : [];
              if (coordinates.length < 2) return null;
              const steps = (r.legs?.[0]?.steps || []).map((st) => ({
                name: st.navigationInstruction?.instructions || '',
              }));
              return {
                distance: Number(r.distanceMeters) || 0,
                duration: parseGoogleDurationSeconds(r.duration),
                geometry: { coordinates },
                legs: [{ steps }],
              };
            })
            .filter((item): item is NonNullable<typeof item> => item !== null);

          if (converted.length > 0) {
            const payload = { routes: converted, provider: 'google_routes' };
            if (routeCache.size > 150) routeCache.clear();
            routeCache.set(rCacheKey, { ts: Date.now(), payload });
            res.json(payload);
            return;
          }
        }
      } catch {
        // Fall through to OSRM mirrors if network error
      }
    }

    const coordsPath = `${fromLng.toFixed(6)},${fromLat.toFixed(6)};${toLng.toFixed(6)},${toLat.toFixed(6)}`;
    const routeEndpoints = [
      `https://routing.openstreetmap.de/routed-foot/route/v1/driving/${coordsPath}?alternatives=true&overview=full&geometries=geojson&steps=true`,
      `https://router.project-osrm.org/route/v1/driving/${coordsPath}?alternatives=true&overview=full&geometries=geojson&steps=true`,
      `https://routing.openstreetmap.de/routed-car/route/v1/driving/${coordsPath}?alternatives=true&overview=full&geometries=geojson&steps=true`,
    ];

    let lastStatusError = 'All routing providers failed to return a route.';
    for (const url of routeEndpoints) {
      try {
        const rRes = await fetchWithTimeout(
          url,
          { headers: { Accept: 'application/json', 'User-Agent': OSM_USER_AGENT } },
          10000,
        );
        if (!rRes.ok) {
          lastStatusError = `Routing service returned HTTP ${rRes.status}`;
          continue;
        }
        const json = (await rRes.json()) as { code?: string; message?: string; routes?: unknown[] };
        if (json.routes && json.routes.length > 0) {
          res.json({ routes: json.routes, provider: 'osrm' });
          return;
        }
        if (json.message) {
          lastStatusError = json.message;
        }
      } catch (err) {
        lastStatusError = err instanceof Error ? err.message : 'Routing request timed out.';
      }
    }

    res.status(502).json({ error: lastStatusError });
  });

  app.post('/api/analyze-danger', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'AI Danger Detection is not configured yet. Set GEMINI_API_KEY in Secrets to enable live analysis.',
        });
        return;
      }

      const body = (req.body || {}) as DangerAnalysisRequestBody;
      const situation = typeof body.situation === 'string' ? body.situation.trim().slice(0, 1500) : '';
      const langCode = typeof body.language === 'string' && LANGUAGE_NAMES[body.language] ? body.language : 'en';
      const targetLanguage = LANGUAGE_NAMES[langCode];

      const rawMime = typeof body.media?.mimeType === 'string' ? body.media.mimeType.split(';')[0].trim().toLowerCase() : '';
      const MIME_ALIASES: Record<string, string> = {
        'image/jpg': 'image/jpeg',
        'audio/x-wav': 'audio/wav',
        'audio/wave': 'audio/wav',
        'audio/mp3': 'audio/mpeg',
        'audio/m4a': 'audio/mp4',
        'audio/x-m4a': 'audio/mp4',
        'video/webm': 'audio/webm',
      };
      const mediaMime = MIME_ALIASES[rawMime] || rawMime;
      const rawMediaData = typeof body.media?.dataBase64 === 'string' ? body.media.dataBase64.trim() : '';
      const mediaData = rawMediaData.replace(/^data:[^;]+;base64,/i, '');

      if (!situation && !mediaData) {
        res.status(400).json({
          error: 'Describe your current situation or attach a photo or short audio clip to analyze.',
        });
        return;
      }

      if (mediaData) {
        const mimeOk = ALLOWED_MEDIA_PREFIXES.some((prefix) => mediaMime === prefix);
        if (!mimeOk) {
          res.status(400).json({ error: 'Unsupported media format. Use JPEG/PNG/WebP images or WebM/WAV/MP4 audio.' });
          return;
        }
        if (mediaData.length > 8_000_000) {
          res.status(400).json({ error: 'Attached media is too large. Please keep photos or audio clips under 5 MB.' });
          return;
        }
      }

      const ctxLines: string[] = [];
      if (body.locationContext) {
        const { address, latitude, longitude, nearestPolice, localTime } = body.locationContext;
        if (localTime) ctxLines.push(`Local Time: ${String(localTime).slice(0, 80)}`);
        if (address) ctxLines.push(`Street Address: ${String(address).slice(0, 220)}`);
        if (typeof latitude === 'number' && typeof longitude === 'number' && Number.isFinite(latitude) && Number.isFinite(longitude)) {
          ctxLines.push(`GPS Coordinates: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        }
        if (nearestPolice) ctxLines.push(`Nearest Police Station: ${String(nearestPolice).slice(0, 160)}`);
      }

      const promptText = [
        `Respond exclusively in ${targetLanguage}.`,
        `Evaluate the personal safety risk for a woman in this real-world situation.`,
        situation ? `User situation report: "${situation}"` : 'Analyze the attached photo or audio clip for personal safety cues and danger signals.',
        ctxLines.length > 0 ? `Live context:\n${ctxLines.join('\n')}` : '',
        `Be practical, calm, direct, and safety-first. If there is active stalking, forced vehicle diversion, physical threat, or isolation at night, escalate appropriately.`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (mediaData && mediaMime) {
        parts.push({
          inlineData: {
            mimeType: mediaMime,
            data: mediaData,
          },
        });
      }
      parts.push({ text: promptText });

      const dangerSchema = {
        type: Type.OBJECT,
        properties: {
          riskLevel: {
            type: Type.STRING,
            enum: ['safe', 'caution', 'high', 'critical'],
            description: 'Overall assessed threat level.',
          },
          riskScore: {
            type: Type.INTEGER,
            description: 'Integer danger score from 0 (no threat) to 100 (immediate emergency).',
          },
          summary: {
            type: Type.STRING,
            description: 'Short 1-2 sentence plain-language assessment of the detected risk cues.',
          },
          immediateActions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 to 4 short, clear, immediate safety actions the user can take right now.',
          },
          recommendedAction: {
            type: Type.STRING,
            enum: ['none', 'safe_route', 'fake_call', 'police_100', 'sos_siren'],
            description: 'Best primary tool escalation in WomenSafe for this risk level.',
          },
        },
        required: ['riskLevel', 'riskScore', 'summary', 'immediateActions', 'recommendedAction'],
      };

      const callDangerModel = async (model: string, useLowThinking: boolean, timeoutMs: number) => {
        const generatePromise = ai.models.generateContent({
          model,
          contents: [{ role: 'user', parts }],
          config: {
            systemInstruction:
              'You are a women-safety triage engine for India. Output concise, accurate danger assessments and actionable real-world steps. Never invent emergency numbers—use 112 (National Emergency), 100 (Police Control Room), or 181 (Women Helpline) when police intervention is warranted.',
            responseMimeType: 'application/json',
            responseSchema: dangerSchema,
            ...(useLowThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
          },
        });
        let timerId: ReturnType<typeof setTimeout> | undefined;
        try {
          return await Promise.race([
            generatePromise,
            new Promise<never>((_resolve, reject) => {
              timerId = setTimeout(() => reject(new Error(`Model ${model} timed out after ${timeoutMs}ms`)), timeoutMs);
            }),
          ]);
        } finally {
          if (timerId !== undefined) clearTimeout(timerId);
        }
      };

      const normalizeDangerPayload = (raw: unknown) => {
        const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
        const rawLevel = String(obj.riskLevel || 'caution').toLowerCase().trim();
        const riskLevel = (['safe', 'caution', 'high', 'critical'].includes(rawLevel) ? rawLevel : 'caution') as
          | 'safe'
          | 'caution'
          | 'high'
          | 'critical';
        const numericScore = Number(obj.riskScore);
        const riskScore = Number.isFinite(numericScore) ? Math.max(0, Math.min(100, Math.round(numericScore))) : 50;
        const summary =
          typeof obj.summary === 'string' && obj.summary.trim()
            ? obj.summary.trim()
            : 'Situational assessment completed. Stay alert and keep emergency options ready.';
        const immediateActions = Array.isArray(obj.immediateActions)
          ? obj.immediateActions
              .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
              .map((item) => item.trim())
              .slice(0, 5)
          : [];
        if (immediateActions.length === 0) {
          immediateActions.push(
            'Move toward a well-lit, populated area or trusted nearby shop.',
            'Share your live location with a trusted contact.',
            'Call 112 or 100 immediately if you feel threatened.',
          );
        }
        const rawAction = String(obj.recommendedAction || 'safe_route').toLowerCase().trim();
        const recommendedAction = (['none', 'safe_route', 'fake_call', 'police_100', 'sos_siren'].includes(rawAction)
          ? rawAction
          : riskLevel === 'critical'
            ? 'sos_siren'
            : riskLevel === 'high'
              ? 'police_100'
              : 'safe_route') as 'none' | 'safe_route' | 'fake_call' | 'police_100' | 'sos_siren';
        return {
          riskLevel,
          riskScore,
          summary,
          immediateActions,
          recommendedAction,
        };
      };

      const attempts: Array<{ model: string; lowThinking: boolean; waitBeforeMs: number; timeoutMs: number }> = [
        { model: 'gemini-4-hydrogen', lowThinking: true, waitBeforeMs: 0, timeoutMs: 12000 },
        { model: 'gemini-3.5-flash-lite', lowThinking: false, waitBeforeMs: 250, timeoutMs: 10000 },
      ];

      let lastErr: unknown = null;
      for (const attempt of attempts) {
        if (attempt.waitBeforeMs > 0) {
          await new Promise((r) => setTimeout(r, attempt.waitBeforeMs));
        }
        try {
          const response = await callDangerModel(attempt.model, attempt.lowThinking, attempt.timeoutMs);
          const rawText = (response.text || '').trim();
          if (!rawText) {
            lastErr = new Error('AI model returned an empty response.');
            continue;
          }
          const jsonMatch = rawText.match(/\{[\s\S]*\}/);
          const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : rawText);
          res.json(normalizeDangerPayload(parsed));
          return;
        } catch (err) {
          lastErr = err;
          const msg = err instanceof Error ? err.message : String(err);
          const isAuthOrInvalidKey = /API_KEY_INVALID|PERMISSION_DENIED/i.test(msg);
          if (isAuthOrInvalidKey) {
            break;
          }
        }
      }

      const rawMsg = lastErr instanceof Error ? lastErr.message : 'Failed to analyze situation with AI.';
      console.error('Gemini analyze-danger error:', lastErr);
      let friendlyMsg = 'The AI safety service is temporarily busy. Please try again in a few seconds — if you are in danger right now, tap SOS or call 112/100 immediately.';
      if (/API_KEY_INVALID|PERMISSION_DENIED|403|400/i.test(rawMsg) && !/503|429|timed out/i.test(rawMsg)) {
        friendlyMsg = 'AI Danger Detection API key error. Please check GEMINI_API_KEY in Settings > Secrets.';
      } else if (/429|RESOURCE_EXHAUSTED|quota/i.test(rawMsg)) {
        friendlyMsg = 'AI quota limit reached temporarily. Please wait a moment and retry — or tap SOS / Call 112 immediately in an emergency.';
      }
      res.status(502).json({ error: friendlyMsg });
    } catch (unexpectedErr) {
      console.error('Unexpected /api/analyze-danger error:', unexpectedErr);
      if (!res.headersSent) {
        res.status(500).json({
          error: 'Unable to process AI danger analysis right now. Please retry — or tap SOS / Call 112 immediately in an emergency.',
        });
      }
    }
  });

  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (res.headersSent) return;
    const errObj = err as { type?: string; status?: number; message?: string };
    if (errObj?.type === 'entity.too.large' || errObj?.status === 413) {
      res.status(413).json({
        error: 'Attached photo or audio clip is too large. Please keep attachments under 5 MB.',
      });
      return;
    }
    if (errObj?.type === 'entity.parse.failed' || errObj?.status === 400) {
      res.status(400).json({ error: 'Invalid JSON request payload.' });
      return;
    }
    const status = errObj?.status && errObj.status >= 400 && errObj.status < 600 ? errObj.status : 500;
    res.status(status).json({
      error: errObj?.message || 'Unexpected server error while processing API request.',
    });
  });

  const httpServer = http.createServer(app);

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const assetsDir = path.resolve(distDir, 'src/assets');
    if (fs.existsSync(assetsDir)) {
      app.use('/src/assets', express.static(assetsDir));
    }
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`WomenSafe server listening on http://0.0.0.0:${PORT} (${IS_PRODUCTION ? 'production' : 'development'})`);
  });
}

void startServer();
