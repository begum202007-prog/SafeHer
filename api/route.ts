import {
  GMP_SOLUTION_ID,
  fetchWithTimeout,
  getGoogleMapsApiKey,
  getQueryParam,
  isGmpQuotaPayload,
  sendJson,
  type ApiRequest,
  type ApiResponse,
} from './_utils.js';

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

    coords.push([lng * 1e-5, lat * 1e-5]);
  }
  return coords;
}

function parseGoogleDurationSeconds(raw?: string): number {
  if (!raw) return 0;
  const parsed = Number.parseFloat(raw.replace(/s$/i, ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const fromLat = Number(getQueryParam(req, 'fromLat'));
  const fromLng = Number(getQueryParam(req, 'fromLng'));
  const toLat = Number(getQueryParam(req, 'toLat'));
  const toLng = Number(getQueryParam(req, 'toLng'));

  if (!Number.isFinite(fromLat) || !Number.isFinite(fromLng) || !Number.isFinite(toLat) || !Number.isFinite(toLng)) {
    sendJson(res, 400, { error: 'Valid origin and destination coordinates are required.' });
    return;
  }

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
            origin: { location: { latLng: { latitude: fromLat, longitude: fromLng } } },
            destination: { location: { latLng: { latitude: toLat, longitude: toLng } } },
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
          legs?: Array<{ steps?: Array<{ navigationInstruction?: { instructions?: string } }> }>;
        }>;
      };

      if (isGmpQuotaPayload(gRes.status, gPayload)) {
        sendJson(res, 429, { error: 'Google Maps Platform quota reached.', quotaExceeded: true });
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
          sendJson(res, 200, { routes: converted, provider: 'google_routes' });
          return;
        }
      }
    } catch {
      // Fall through to OSRM
    }
  }

  const coordsPath = `${fromLng.toFixed(6)},${fromLat.toFixed(6)};${toLng.toFixed(6)},${toLat.toFixed(6)}`;
  const routeEndpoints = [
    `https://routing.openstreetmap.de/routed-foot/route/v1/driving/${coordsPath}?alternatives=true&overview=full&geometries=geojson&steps=true`,
    `https://router.project-osrm.org/route/v1/driving/${coordsPath}?alternatives=true&overview=full&geometries=geojson&steps=true`,
  ];

  for (const url of routeEndpoints) {
    try {
      const rRes = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } }, 10000);
      if (!rRes.ok) continue;
      const json = (await rRes.json()) as { routes?: unknown[] };
      if (json.routes && json.routes.length > 0) {
        sendJson(res, 200, { routes: json.routes, provider: 'osrm' });
        return;
      }
    } catch {
      // Try next mirror
    }
  }

  sendJson(res, 502, { error: 'All routing providers failed to return a route.' });
}
