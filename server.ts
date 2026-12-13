import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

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

const ALLOWED_MEDIA_PREFIXES = ['image/jpeg', 'image/png', 'image/webp', 'audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/mpeg'];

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
const reverseCache = new Map<string, { formatted: string; shortName: string; city?: string; state?: string; postcode?: string; latitude: number; longitude: number }>();
let lastNominatimCallAt = 0;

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
) {
  const roadPart = [addr?.house_number, addr?.road || addr?.pedestrian].filter(Boolean).join(' ');
  const areaPart = addr?.neighbourhood || addr?.suburb || addr?.city_district;
  const cityPart = addr?.city || addr?.town || addr?.village || addr?.county || addr?.state_district;
  const statePart = addr?.state;
  const postcode = addr?.postcode;

  const cleanParts = [roadPart, areaPart, cityPart, statePart, postcode].filter(Boolean);
  const formatted =
    cleanParts.length > 0
      ? cleanParts.join(', ')
      : displayName || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
  const shortParts = [roadPart || areaPart, cityPart].filter(Boolean);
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, aiConfigured: Boolean(getGeminiClient()) });
  });

  app.get('/api/geocode', async (req: Request, res: Response) => {
    const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 200) : '';
    const nearLat = req.query.lat !== undefined ? Number(req.query.lat) : NaN;
    const nearLng = req.query.lng !== undefined ? Number(req.query.lng) : NaN;

    if (!query) {
      res.status(400).json({ error: 'Search query is required.' });
      return;
    }

    const places: Array<{ name: string; latitude: number; longitude: number }> = [];

    // 1. Try Nominatim with proper User-Agent
    try {
      await paceNominatim();
      let viewboxParam = '';
      if (Number.isFinite(nearLat) && Number.isFinite(nearLng)) {
        const left = (nearLng - 0.35).toFixed(4);
        const right = (nearLng + 0.35).toFixed(4);
        const top = (nearLat + 0.35).toFixed(4);
        const bottom = (nearLat - 0.35).toFixed(4);
        viewboxParam = `&viewbox=${left},${top},${right},${bottom}`;
      }
      const nomUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query)}${viewboxParam}&addressdetails=1&limit=5`;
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
          if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
          const addr = formatAddrParts(item.address, item.display_name, lat, lng);
          places.push({
            name: item.name ? `${item.name} — ${addr.shortName}` : addr.formatted,
            latitude: lat,
            longitude: lng,
          });
        }
      }
    } catch {
      // Fall through to Photon
    }

    // 2. Fallback to Photon (Komoot OpenStreetMap geocoder)
    if (places.length === 0) {
      try {
        const bias =
          Number.isFinite(nearLat) && Number.isFinite(nearLng)
            ? `&lat=${nearLat.toFixed(5)}&lon=${nearLng.toFixed(5)}`
            : '';
        const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}${bias}&limit=5`;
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
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
            const p = feat.properties || {};
            const label = [p.name, p.street, p.city || p.district || p.county, p.state]
              .filter(Boolean)
              .join(', ');
            places.push({
              name: label || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
              latitude: lat,
              longitude: lng,
            });
          }
        }
      } catch {
        // Ignore Photon failure if returning empty
      }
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

    try {
      await paceNominatim();
      const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`;
      const nomRes = await fetchWithTimeout(nomUrl, {
        headers: { Accept: 'application/json', 'User-Agent': OSM_USER_AGENT },
      }, 8000);
      if (nomRes.ok) {
        const data = (await nomRes.json()) as {
          display_name?: string;
          address?: Record<string, string | undefined>;
        };
        const formatted = formatAddrParts(data.address, data.display_name, lat, lng);
        reverseCache.set(cacheKey, formatted);
        res.json(formatted);
        return;
      }
    } catch {
      // Fallback to Photon reverse
    }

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
          const text = [p.name, p.street, p.city || p.district || p.county, p.state, p.postcode]
            .filter(Boolean)
            .join(', ');
          if (text) {
            const formatted = {
              formatted: text,
              shortName: [p.name || p.street, p.city || p.county].filter(Boolean).join(', ') || text,
              city: p.city || p.county,
              state: p.state,
              postcode: p.postcode,
              latitude: lat,
              longitude: lng,
            };
            reverseCache.set(cacheKey, formatted);
            res.json(formatted);
            return;
          }
        }
      }
    } catch {
      // Fall through
    }

    res.status(502).json({ error: 'Unable to reverse-geocode location.' });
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
          res.json({ routes: json.routes });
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

    const mediaMime = typeof body.media?.mimeType === 'string' ? body.media.mimeType.split(';')[0].trim().toLowerCase() : '';
    const mediaData = typeof body.media?.dataBase64 === 'string' ? body.media.dataBase64.trim() : '';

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
      if (typeof latitude === 'number' && typeof longitude === 'number') {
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

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [{ role: 'user', parts }],
        config: {
          systemInstruction:
            'You are a women-safety triage engine for India. Output concise, accurate danger assessments and actionable real-world steps. Never invent emergency numbers—use 112 (National Emergency), 100 (Police Control Room), or 181 (Women Helpline) when police intervention is warranted.',
          responseMimeType: 'application/json',
          responseSchema: {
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
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'AI model returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to analyze situation with AI.';
      console.error('Gemini analyze-danger error:', err);
      res.status(502).json({ error: message });
    }
  });

  const httpServer = http.createServer(app);

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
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
