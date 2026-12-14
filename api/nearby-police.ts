import {
  GMP_SOLUTION_ID,
  approxDistanceMeters,
  fetchWithTimeout,
  getGoogleMapsApiKey,
  getQueryParam,
  isGmpQuotaPayload,
  sendJson,
  type ApiRequest,
  type ApiResponse,
} from './_utils.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const lat = Number(getQueryParam(req, 'lat'));
  const lng = Number(getQueryParam(req, 'lng'));
  const rawRadius = Number(getQueryParam(req, 'radius') || '10000');
  const radius = Number.isFinite(rawRadius) ? Math.min(50000, Math.max(500, rawRadius)) : 10000;

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    sendJson(res, 400, { error: 'Valid lat and lng parameters are required.' });
    return;
  }

  const gmpKey = getGoogleMapsApiKey();
  if (!gmpKey) {
    sendJson(res, 503, { error: 'Google Maps API key not configured.', fallbackToOsm: true });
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
      error?: { message?: string };
    };

    if (isGmpQuotaPayload(pRes.status, pPayload)) {
      sendJson(res, 429, { error: 'Google Maps Platform quota reached.', quotaExceeded: true });
      return;
    }

    if (!pRes.ok) {
      sendJson(res, 502, { error: pPayload.error?.message || `Places Nearby Search failed (${pRes.status}).`, fallbackToOsm: true });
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

    sendJson(res, 200, { stations, provider: 'google_places' });
  } catch (err) {
    sendJson(res, 502, {
      error: err instanceof Error ? err.message : 'Unable to fetch nearby police stations.',
      fallbackToOsm: true,
    });
  }
}
