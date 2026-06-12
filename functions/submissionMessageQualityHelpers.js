const PUBLIC_SUBMISSION_MESSAGE_MIN_LENGTH = 20;
const PUBLIC_SUBMISSION_MESSAGE_MAX_LENGTH = 3000;
const PUBLIC_SUBMISSION_CLEAR_MESSAGE_ERROR = 'Please enter a clear message so we can understand your request.';

function normalizeMessage(value = '') {
  return String(value || '').trim().replace(/\s+/g, ' ');
}

function getWordLikeChunks(value = '') {
  return normalizeMessage(value).match(/[\p{L}\p{N}][\p{L}\p{N}'’-]{1,}/gu) || [];
}

function hasExcessiveRepeatedCharacters(value = '') {
  const compact = normalizeMessage(value).replace(/\s+/g, '');
  if (compact.length < PUBLIC_SUBMISSION_MESSAGE_MIN_LENGTH) return false;

  if (/(.)\1{7,}/u.test(compact)) return true;
  if (/(.{2,4})\1{4,}/u.test(compact)) return true;

  const counts = new Map();
  for (const char of compact.toLowerCase()) {
    counts.set(char, (counts.get(char) || 0) + 1);
  }

  const highestCount = Math.max(0, ...counts.values());
  return highestCount / compact.length >= 0.5;
}

function looksLikeSingleUnreadableChunk(value = '', chunks = getWordLikeChunks(value)) {
  if (chunks.length >= 3) return false;
  const compact = normalizeMessage(value).replace(/[^\p{L}\p{N}]+/gu, '');
  if (compact.length < PUBLIC_SUBMISSION_MESSAGE_MIN_LENGTH) return false;

  const longestChunk = chunks.reduce((longest, chunk) => Math.max(longest, chunk.length), 0);
  return longestChunk >= 18;
}

function validatePublicSubmissionMessageQuality(value = '') {
  const message = normalizeMessage(value);

  if (message.length < PUBLIC_SUBMISSION_MESSAGE_MIN_LENGTH) {
    return 'Please add a little more detail.';
  }

  if (message.length > PUBLIC_SUBMISSION_MESSAGE_MAX_LENGTH) {
    return 'Please keep the message under 3000 characters.';
  }

  const chunks = getWordLikeChunks(message);
  if (chunks.length < 3 || hasExcessiveRepeatedCharacters(message) || looksLikeSingleUnreadableChunk(message, chunks)) {
    return PUBLIC_SUBMISSION_CLEAR_MESSAGE_ERROR;
  }

  return '';
}

module.exports = {
  PUBLIC_SUBMISSION_MESSAGE_MIN_LENGTH,
  PUBLIC_SUBMISSION_MESSAGE_MAX_LENGTH,
  PUBLIC_SUBMISSION_CLEAR_MESSAGE_ERROR,
  validatePublicSubmissionMessageQuality,
};
