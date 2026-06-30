import { INPUT_LIMITS } from './inputLimits';

const DEFAULT_MAX_DESCRIPTION_LENGTH = INPUT_LIMITS.mealDescription.maxLength;
const HORIZONTAL_WHITESPACE_PATTERN = /[^\S\n]+/g;
const EXCESSIVE_BLANK_LINES_PATTERN = /\n{3,}/g;
const SPACE_BEFORE_PUNCTUATION_PATTERN = /\s+([,.;:!?])/g;
const FIRST_ASCII_LETTER_PATTERN = /^(\s*["'“‘([{<]*)([a-z])/;

function resolveMaxLength(maxLength) {
  const parsedLength = Number(maxLength);

  if (!Number.isFinite(parsedLength) || parsedLength <= 0) {
    return DEFAULT_MAX_DESCRIPTION_LENGTH;
  }

  return Math.floor(parsedLength);
}

function removeControlCharacters(value) {
  return Array.from(value)
    .filter((character) => {
      const codePoint = character.codePointAt(0);
      return codePoint === 10 || codePoint > 31 && codePoint !== 127;
    })
    .join('');
}

function capitalizeFirstLetter(value) {
  return value.replace(
    FIRST_ASCII_LETTER_PATTERN,
    (match, prefix, letter) => `${prefix}${letter.toUpperCase()}`
  );
}

export function cleanMealDescription(value = '', maxLength = DEFAULT_MAX_DESCRIPTION_LENGTH) {
  const limit = resolveMaxLength(maxLength);
  const normalizedDescription = removeControlCharacters(
    String(value ?? '')
      .normalize('NFKC')
      .replace(/\r\n?/g, '\n')
      .replace(/\t/g, ' ')
  )
    .replace(HORIZONTAL_WHITESPACE_PATTERN, ' ')
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .replace(SPACE_BEFORE_PUNCTUATION_PATTERN, '$1')
    .replace(EXCESSIVE_BLANK_LINES_PATTERN, '\n\n')
    .trim();

  if (!normalizedDescription) {
    return '';
  }

  return capitalizeFirstLetter(normalizedDescription.slice(0, limit).trim());
}
