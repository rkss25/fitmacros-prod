const test = require('node:test');
const assert = require('node:assert/strict');

const {
  PUBLIC_SUBMISSION_CLEAR_MESSAGE_ERROR,
  validatePublicSubmissionMessageQuality,
} = require('./submissionMessageQualityHelpers');

test('validatePublicSubmissionMessageQuality rejects obvious random messages', () => {
  assert.equal(
    validatePublicSubmissionMessageQuality('shahahhsbdbdbbdbddbbdbddbdbbd'),
    PUBLIC_SUBMISSION_CLEAR_MESSAGE_ERROR
  );
});

test('validatePublicSubmissionMessageQuality rejects repeated characters', () => {
  assert.equal(
    validatePublicSubmissionMessageQuality('bbbbbbbbbbbbbbbbbbbbbbbbbbbb'),
    PUBLIC_SUBMISSION_CLEAR_MESSAGE_ERROR
  );
});

test('validatePublicSubmissionMessageQuality accepts readable messages', () => {
  assert.equal(
    validatePublicSubmissionMessageQuality('I need help checking my billing account status.'),
    ''
  );
});
