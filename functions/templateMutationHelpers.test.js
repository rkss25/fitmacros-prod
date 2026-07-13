const assert = require('node:assert/strict');
const test = require('node:test');

const {
  FREE_TEMPLATE_LIMIT,
  buildTemplateCreateDocumentId,
  normalizeTemplateMutationInput,
} = require('./templateMutationHelpers');

test('uses the same free template limit expected by the client plan', () => {
  assert.equal(FREE_TEMPLATE_LIMIT, 10);
});

test('normalizes server template input into Firestore-safe payload shape', () => {
  const payload = normalizeTemplateMutationInput({
    name: '  Protein bowl  ',
    category: 'Lunch',
    foodIconId: 'bowl',
    defaultServings: '2.555',
    proteinG: '45.129',
    carbsG: '70',
    fatG: '10',
    kcal: '550.1',
    recurringLog: { enabled: true, startDate: '2026-07-13', daysOfWeek: [1, 1, 3], timingMode: 'custom_time', scheduledMinuteOfDay: 720 },
  }, 'uid_123');

  assert.equal(payload.name, 'Protein bowl');
  assert.equal(payload.defaultServings, 2.56);
  assert.equal(payload.proteinG, 45.13);
  assert.deepEqual(payload.recurringLog.daysOfWeek, [1, 3]);
  assert.equal(payload.writeScope, 'template_library');
});

test('builds stable template id from client action id', () => {
  assert.equal(buildTemplateCreateDocumentId('abc 123'), 'fm_template_abc_123');
});
