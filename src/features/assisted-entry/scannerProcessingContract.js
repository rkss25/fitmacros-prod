const FOOD_PHOTO_ERROR_MESSAGES = Object.freeze({
  food_scan_rate_limited: 'Meal scan is rate-limited right now. Try again later or use Manual.',
  food_scan_daily_limit_reached: 'Meal Scan daily limit reached. Use Manual or try again tomorrow.',
  rate_limit_exceeded: 'Give Meal Scanner a moment, then try again or use Manual.',
  food_scan_not_configured: 'Meal scan is not configured yet. Use Manual for now.',
  food_scan_no_estimate: 'We couldn’t estimate this photo. Retake with the food clearly visible or use Manual.',
  food_scan_parse_failed: 'Meal scan returned an unreadable estimate. Try again or use Manual.',
  food_scan_unavailable: 'Meal scan is temporarily unavailable. Try again later or use Manual.',
  food_scan_provider_unavailable: 'Meal Scan is busy right now. Try again shortly.',
  scanner_transport_failed: 'Meal scan needs connection. Try again or use Manual.',
  scanner_auth_required: 'Sign in to use Meal Scanner.',
  native_function_auth_required: 'Sign in to use Meal Scanner.',
});

const BARCODE_ERROR_MESSAGES = Object.freeze({
  barcode_daily_limit_reached: 'Barcode Scan daily limit reached. Use Manual or try again tomorrow.',
  rate_limit_exceeded: 'Give Barcode Scanner a moment, then try again or use Manual.',
  scanner_transport_failed: 'Barcode scanner needs connection. Try again or use Manual.',
  scanner_auth_required: 'Sign in to use Barcode Scanner.',
  native_function_auth_required: 'Sign in to use Barcode Scanner.',
});

export function getScannerProcessingMessage(mode) {
  return mode === 'food_photo' ? 'Estimating meal…' : 'Reading barcode…';
}

export function getScannerErrorMessage(response = {}, mode = 'barcode') {
  const code = String(response?.code || '').trim();
  const fallback = mode === 'food_photo'
    ? 'Unable to estimate this meal photo. Try again or use Manual.'
    : 'Scanner could not read this item. Try again or use Manual.';
  const messageMap = mode === 'food_photo' ? FOOD_PHOTO_ERROR_MESSAGES : BARCODE_ERROR_MESSAGES;

  return messageMap[code] || response?.error || fallback;
}

export function normalizeScannerBarcode(value) {
  return String(value || '').replace(/[^0-9]/g, '').slice(0, 32);
}

export function buildScannerResultPayload(payload, type) {
  const result = payload?.result || payload?.product || payload?.estimate || null;
  return result ? { ...result, type } : null;
}
