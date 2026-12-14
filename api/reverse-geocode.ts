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

const OSM_USER_AGENT = 'WomenSafe-SafetyApp/1.0 (https://womensafe.app)';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const lat = Number(getQueryParam(req, 'lat'));
  const lng = Number(getQueryParam(req, 'lng'));
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    sendJson(res, 400, { error: 'Valid lat and lng parameters are required.' });
    return;
  }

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
            locationQuery: { location: { latitude: lat, longitude: lng } },
            languageCode: 'en',
          }),
        },
        7000,
      );
      const destData = (await destRes.json().catch(() => ({}))) as {
        destinations?: Array<{
          primary?: { displayName?: { text?: string }; formattedAddress?: string };
          containingPlaces?: Array<{ displayName?: { text?: string }; formattedAddress?: string }>;
          landmarks?: Array<{
            place?: { displayName?: { text?: string } };
            relationalDescription?: { text?: string };
          }>;
        }>;
      };

      if (isGmpQuotaPayload(destRes.status, destData)) {
        sendJson(res, 429, { error: 'Google Maps Platform quota reached.', quotaExceeded: true });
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
          const shortLabel =
            [containingName || primaryName || nearbyLandmark, primaryAddr.split(',').slice(-3, -1).join(',').trim()]
              .filter(Boolean)
              .join(', ') || full;
          sendJson(res, 200, { formatted: full, shortName: shortLabel, latitude: lat, longitude: lng });
          return;
        }
      }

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
            'X-Goog-FieldMask': 'results.placeId,results.formattedAddress,results.addressComponents',
            'X-Goog-Maps-Solution-ID': GMP_SOLUTION_ID,
          },
        },
        7000,
      );
      const locData = (await locRes.json().catch(() => ({}))) as {
        results?: Array<{
          formattedAddress?: string;
          addressComponents?: Array<{ longText?: string; types?: string[] }>;
        }>;
      };
      if (isGmpQuotaPayload(locRes.status, locData)) {
        sendJson(res, 429, { error: 'Google Maps Platform quota reached.', quotaExceeded: true });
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
        sendJson(res, 200, {
          formatted: cleanAddr,
          shortName: [findComp('sublocality_level_1') || findComp('route'), city].filter(Boolean).join(', ') || cleanAddr,
          city,
          state,
          postcode,
          latitude: lat,
          longitude: lng,
        });
        return;
      }
    } catch {
      // Fall through to ArcGIS/Photon
    }
  }

  try {
    const arcRes = await fetchWithTimeout(
      `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/reverseGeocode?f=json&location=${lng.toFixed(6)},${lat.toFixed(6)}&langCode=en`,
      { headers: { Accept: 'application/json' } },
      6000,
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
        const city = a.City && !/^ward\s+\d+$/i.test(a.City.trim()) ? a.City : a.Subregion || a.City;
        const parts = Array.from(
          new Set([a.PlaceName, a.Address, a.District, city, a.Region, a.Postal].filter(Boolean) as string[]),
        );
        const formatted = parts.join(', ') || (a.LongLabel || a.Match_addr || '').replace(/,\s*(IND|India)$/i, '').trim();
        if (formatted) {
          sendJson(res, 200, {
            formatted,
            shortName: [a.PlaceName || a.Address || a.District || a.ShortLabel, city].filter(Boolean).join(', ') || formatted,
            city,
            state: a.Region,
            postcode: a.Postal,
            latitude: lat,
            longitude: lng,
          });
          return;
        }
      }
    }
  } catch {
    // Fall through to Photon
  }

  try {
    const pRes = await fetchWithTimeout(
      `https://photon.komoot.io/reverse?lat=${lat.toFixed(6)}&lon=${lng.toFixed(6)}`,
      { headers: { Accept: 'application/json', 'User-Agent': OSM_USER_AGENT } },
      6000,
    );
    if (pRes.ok) {
      const pData = (await pRes.json()) as {
        features?: Array<{ properties?: Record<string, string | undefined> }>;
      };
      const p = pData.features?.[0]?.properties;
      if (p) {
        const namePart = p.name && p.name !== p.postcode ? p.name : undefined;
        const city = p.city || p.county;
        const parts = Array.from(
          new Set([namePart, p.street, p.locality, p.district, city, p.state, p.postcode].filter(Boolean) as string[]),
        );
        const formatted = parts.join(', ');
        if (formatted) {
          sendJson(res, 200, {
            formatted,
            shortName: [namePart || p.street || p.district, city].filter(Boolean).join(', ') || formatted,
            city,
            state: p.state,
            postcode: p.postcode,
            latitude: lat,
            longitude: lng,
          });
          return;
        }
      }
    }
  } catch {
    // Fall through
  }

  sendJson(res, 502, { error: 'Unable to reverse-geocode location.' });
}
