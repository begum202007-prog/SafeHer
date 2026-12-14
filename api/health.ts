import { getGoogleMapsApiKey, sendJson, type ApiRequest, type ApiResponse } from './_utils.js';

export default function handler(_req: ApiRequest, res: ApiResponse): void {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  sendJson(res, 200, {
    ok: true,
    aiConfigured: Boolean(geminiKey && geminiKey !== 'MY_GEMINI_API_KEY'),
    mapsConfigured: Boolean(getGoogleMapsApiKey()),
  });
}
