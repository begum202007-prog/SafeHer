import { getGoogleMapsApiKey, sendJson, type ApiRequest, type ApiResponse } from './_utils.js';

export default function handler(_req: ApiRequest, res: ApiResponse): void {
  sendJson(res, 200, {
    apiKey: getGoogleMapsApiKey() || '',
  });
}
