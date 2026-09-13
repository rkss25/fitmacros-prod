import { postNativeAuthenticatedFunction } from './nativeHttp.native';

type ScannerResponse = {
  ok: boolean;
  payload?: Record<string, unknown>;
  error?: string;
  code?: string;
  status?: number;
  retryAfterSeconds?: number;
  retryAfterMs?: number;
  result?: unknown;
};

async function postScannerFunction(
  functionName: string,
  body: Record<string, unknown> = {},
): Promise<ScannerResponse> {
  try {
    const payload = await postNativeAuthenticatedFunction(functionName, body);
    return { ok: true, payload };
  } catch (caught) {
    const error = caught as Error & {
      code?: string;
      status?: number;
      payload?: Record<string, unknown>;
      retryAfterSeconds?: number;
      retryAfterMs?: number;
    };
    return {
      ok: false,
      error: String(error?.message || 'Scanner is unavailable right now.'),
      code: String(error?.code || 'scanner_request_failed'),
      status: Number(error?.status || 0) || undefined,
      retryAfterSeconds: Number(error?.retryAfterSeconds || 0),
      retryAfterMs: Number(error?.retryAfterMs || 0),
      result: error?.payload?.result || null,
    };
  }
}

export function lookupBarcodeProduct(barcode: string) {
  return postScannerFunction('lookupBarcodeProduct', { barcode });
}

export function estimateFoodPhoto(payload: Record<string, unknown>) {
  return postScannerFunction('estimateFoodPhoto', payload);
}
