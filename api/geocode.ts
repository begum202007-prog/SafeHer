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

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const query = getQueryParam(req, 'q').trim().slice(0, 200);
  const latRaw = getQueryParam(req, 'lat');
  const lngRaw = getQueryParam(req, 'lng');
  const nearLat = latRaw ? Number(latRaw) : NaN;
  const nearLng = lngRaw ? Number(lngRaw) : NaN;
  const hasNear = Number.isFinite(nearLat) && Number.isFinite(nearLng);

  if (!query) {
    sendJson(res, 400, { error: 'Search query is required.' });
    return;
  }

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
          displayName?: { text?: string };
          formattedAddress?: string;
          location?: { latitude?: number; longitude?: number };
        }>;
      };

      if (isGmpQuotaPayload(gRes.status, gPayload)) {
        sendJson(res, 429, { error: 'Google Maps Platform quota reached.', quotaExceeded: true });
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
          sendJson(res, 200, { places: googlePlaces, provider: 'google_places' });
          return;
        }
      }
    } catch {
      // Fall through to ArcGIS/Photon
    }
  }

  try {
    const locParam = hasNear ? `&location=${nearLng.toFixed(5)},${nearLat.toFixed(5)}&distance=35000` : '';
    const arcRes = await fetchWithTimeout(
      `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?f=json&SingleLine=${encodeURIComponent(query)}${locParam}&outFields=PlaceName,Place_addr&maxLocations=6`,
      { headers: { Accept: 'application/json' } },
      7000,
    );
    if (arcRes.ok) {
      const aData = (await arcRes.json()) as {
        candidates?: Array<{
          address?: string;
          location?: { x?: number; y?: number };
          attributes?: { PlaceName?: string; Place_addr?: string };
        }>;
      };
      const places = (aData.candidates || [])
        .map((c) => {
          const lat = Number(c.location?.y);
          const lng = Number(c.location?.x);
          const name = Array.from(
            new Set([c.attributes?.PlaceName, c.attributes?.Place_addr || c.address].filter(Boolean) as string[]),
          ).join(', ');
          return Number.isFinite(lat) && Number.isFinite(lng) && name ? { name, latitude: lat, longitude: lng } : null;
        })
        .filter((x): x is { name: string; latitude: number; longitude: number } => x !== null);
      if (places.length > 0) {
        sendJson(res, 200, { places });
        return;
      }
    }
  } catch {
    // Ignore ArcGIS fallback failure
  }

  sendJson(res, 200, { places: [] });
}
