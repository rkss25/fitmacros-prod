import { getInputLimit } from '../../domain/inputLimits';

export function limitTextInput(value, limitKey) {
  const { maxLength } = getInputLimit(limitKey);
  const normalized = String(value ?? '');
  if (!Number.isInteger(maxLength) || maxLength <= 0) return normalized;
  return normalized.slice(0, maxLength);
}

export function clampNumber(value, limitKey) {
  const { min = -Infinity, max = Infinity } = getInputLimit(limitKey);
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue)) return Number.isFinite(min) ? min : 0;
  return Math.min(Math.max(numberValue, min), max);
}

export function limitNumericInput(value, limitKey, options = {}) {
  const { allowBlank = true, integer = false } = options;
  const raw = String(value ?? '').trim();

  if (allowBlank && raw === '') return '';
  if (raw === '-' || raw === '+') return allowBlank ? '' : '0';

  const numericValue = Number(raw);
  if (!Number.isFinite(numericValue)) {
    return allowBlank ? '' : '0';
  }

  const clampedValue = clampNumber(numericValue, limitKey);
  const normalizedValue = integer ? Math.round(clampedValue) : clampedValue;

  return String(normalizedValue);
}

export function parseBoundedOptionalNumber(value, limitKey, options = {}) {
  const limited = limitNumericInput(value, limitKey, options);
  return limited === '' ? '' : Number(limited);
}

export function getInputLimitAttributes(limitKey) {
  const { min, max, step, maxLength } = getInputLimit(limitKey);
  return {
    ...(Number.isFinite(min) ? { min } : {}),
    ...(Number.isFinite(max) ? { max } : {}),
    ...(step != null ? { step } : {}),
    ...(Number.isInteger(maxLength) ? { maxLength } : {}),
  };
}
