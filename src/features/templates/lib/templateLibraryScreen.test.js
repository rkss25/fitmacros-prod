import { describe, expect, it } from 'vitest';

import {
  getTemplateSaveSuccessMessage,
  shouldAllowTemplateLogNow,
  shouldLogTemplateAfterSave,
} from './templateLibraryScreen';

describe('templateLibraryScreen template save behavior', () => {
  it('keeps Log this now limited to create flow only', () => {
    expect(shouldAllowTemplateLogNow({ isEditing: false })).toBe(true);
    expect(shouldAllowTemplateLogNow({ isEditing: true })).toBe(false);
    expect(shouldLogTemplateAfterSave({ isEditing: false, logNowChecked: true })).toBe(true);
    expect(shouldLogTemplateAfterSave({ isEditing: true, logNowChecked: true })).toBe(false);
  });

  it('does not report edited templates as logged from stale log-now state', () => {
    expect(getTemplateSaveSuccessMessage({ isEditing: true, logNowChecked: true })).toBe('Template updated.');
    expect(getTemplateSaveSuccessMessage({ isEditing: false, logNowChecked: true })).toBe('Template saved and logged.');
  });
});
