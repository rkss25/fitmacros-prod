import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const mockUpdateTemplate = vi.fn();
const mockAddTemplate = vi.fn();
const mockRemoveTemplate = vi.fn();
const mockLogFromTemplate = vi.fn();
const mockResolveFeedback = vi.fn();
const mockShowFeedbackToast = vi.fn();
const mockClearFeedback = vi.fn();
const mockClearTemplateError = vi.fn();
const mockOpenPremiumPrompt = vi.fn();
const mockResolveFoodImageForSave = vi.fn();

const templateFixture = {
  id: 'template-coffee',
  name: 'Coffee',
  category: 'breakfast',
  foodIconId: 'coffee',
  description: 'Morning coffee',
  defaultServings: 1,
  proteinG: 1,
  carbsG: 2,
  fatG: 0,
  kcal: 12,
  createdAt: '2026-06-23T08:00:00.000Z',
  updatedAt: '2026-06-23T08:00:00.000Z',
};

vi.mock('../../components/ads/AdSlot', () => ({
  default: () => null,
}));

vi.mock('../../components/ui/SearchFilterQuickAddHeader', () => ({
  default: () => <div data-testid="template-search-header" />,
}));

vi.mock('../../components/ui/BottomComposer', () => ({
  default: ({ open, title, subtitle, footer, children }) =>
    open ? (
      <section aria-label={title}>
        <h2>{title}</h2>
        {subtitle ? <p>{subtitle}</p> : null}
        <div>{children}</div>
        <footer>{footer}</footer>
      </section>
    ) : null,
}));

vi.mock('../../components/ui/ComposerActionBar', () => ({
  default: ({ onConfirm, confirmTitle, disabled }) => (
    <button type="button" onClick={onConfirm} disabled={disabled}>
      {confirmTitle}
    </button>
  ),
}));

vi.mock('../../components/ui/MealComposerForm', () => ({
  default: ({ showLogNow, logNowChecked, onToggleLogNow, onSave, saveTitle }) => (
    <div>
      {showLogNow ? (
        <label>
          <input
            type="checkbox"
            checked={logNowChecked}
            onChange={(event) => onToggleLogNow(event.target.checked)}
          />
          Log this now
        </label>
      ) : null}
      <button type="button" onClick={onSave}>{saveTitle}</button>
    </div>
  ),
}));

vi.mock('./components/TemplateLibraryOverviewCard', () => ({
  default: () => <div data-testid="template-overview" />,
}));

vi.mock('./components/TemplateLibrarySection', () => ({
  default: ({ templates, onEdit, onDelete }) => (
    <div>
      {templates.map((template, index) => (
        <div key={template.id}>
          <button
            type="button"
            onClick={() => onEdit(template)}
          >
            Edit {template.name}
          </button>
          <button
            type="button"
            onClick={() => onDelete(template.id, index)}
          >
            Delete {template.name}
          </button>
        </div>
      ))}
    </div>
  ),
}));

vi.mock('./components/RecurringTemplateSettingsCard', () => ({
  default: () => <div data-testid="recurring-settings" />,
}));

vi.mock('../assisted-entry/BarcodeScannerComposer', () => ({
  default: () => null,
}));

vi.mock('../assisted-entry/MealScannerComposer', () => ({
  default: () => null,
}));

vi.mock('../assisted-entry/VoiceLogPlaceholderComposer', () => ({
  default: () => null,
}));

vi.mock('../assisted-entry/scannerCaptureProcessors', () => ({
  processScannerCapture: vi.fn(),
}));

vi.mock('../../components/premium/usePremiumPrompt', () => ({
  default: () => ({
    openPremiumPrompt: mockOpenPremiumPrompt,
    premiumPromptModal: null,
  }),
}));

vi.mock('../../stores/authStore.selectors', () => ({
  useAuthUser: () => ({ uid: 'user-1' }),
}));

vi.mock('../../stores/billingStore.selectors', () => ({
  useFeatureAccess: () => ({ allowed: false }),
  useFeatureAllowed: () => true,
  useUsageState: () => ({ limit: 5, hasCapacity: true }),
}));

vi.mock('../../stores/templateStore.selectors', () => ({
  selectTemplateError: () => '',
  useAddTemplateAction: () => mockAddTemplate,
  useClearTemplateErrorAction: () => mockClearTemplateError,
  useRemoveTemplateAction: () => mockRemoveTemplate,
  useSetTemplateFavoriteAction: () => vi.fn(),
  useTemplateDeleting: () => false,
  useTemplateSaving: () => false,
  useTemplates: () => [templateFixture],
  useTemplatesLoading: () => false,
  useUpdateTemplateAction: () => mockUpdateTemplate,
}));

vi.mock('../../stores/dailyLogStore.selectors', () => ({
  useEntryLogging: () => false,
  useLogFromTemplateAction: () => mockLogFromTemplate,
}));

vi.mock('../../stores/uiStore.selectors', () => ({
  useClearFeedbackAction: () => mockClearFeedback,
  useResolveFeedbackAction: () => mockResolveFeedback,
  useShowFeedbackToastAction: () => mockShowFeedbackToast,
}));

vi.mock('../../lib/firebase/usageQuotaApi', () => ({
  checkUsageQuota: vi.fn().mockResolvedValue({ allowed: true }),
  reserveUsageQuota: vi.fn().mockResolvedValue({ allowed: true }),
  usageQuotaTypes: {
    mealPhotoEditChange: 'meal_photo_edit_change',
    templateManagement: 'template_management',
  },
}));

vi.mock('../../lib/firebase/foodImageRepo', () => ({
  createFoodImagePersistenceError: () => new Error('Couldn’t save food photo. Please try adding the photo again.'),
  deleteFoodImage: vi.fn(),
  recordHasPersistedFoodImage: (record, expected) => !expected || record?.foodImage === expected || record?.templateSnapshot?.foodImage === expected,
  hasFoodImageUploadBlob: vi.fn(() => false),
  resolveFoodImageForSave: (...args) => mockResolveFoodImageForSave(...args),
}));

import {
  consumeTemplateManagementUsage,
  getTemplateManagementUsageState,
} from '../../domain/templateUsageLimits';
import FoodLibraryScreen from './FoodLibraryScreen';

describe('FoodLibraryScreen template edit flow', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    mockUpdateTemplate.mockResolvedValue({ ...templateFixture, name: 'Coffee' });
    mockAddTemplate.mockResolvedValue({ ...templateFixture, id: 'new-template' });
    mockRemoveTemplate.mockResolvedValue(templateFixture.id);
    mockLogFromTemplate.mockResolvedValue({ id: 'entry-1' });
    mockResolveFoodImageForSave.mockResolvedValue({ foodImage: null, uploaded: false });
  });

  it('saves template edits without exposing or executing Log this now', async () => {
    render(<FoodLibraryScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Edit Coffee' }));

    expect(screen.getByRole('heading', { name: 'Edit template' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Log this now')).not.toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'Save changes' }).at(-1));

    await waitFor(() => {
      expect(mockUpdateTemplate).toHaveBeenCalledTimes(1);
    });

    expect(mockLogFromTemplate).not.toHaveBeenCalled();

    await waitFor(() => {
      expect(mockResolveFeedback).toHaveBeenCalledWith({
        variant: 'success',
        message: 'Template updated.',
      });
    });
  });

  it('passes uploaded food image metadata into template edits', async () => {
    const uploadedFoodImage = {
      source: 'uploaded',
      storagePath: 'meal_images/user-1/template-edit-photo.webp',
      contentType: 'image/webp',
      width: 640,
      height: 480,
      sizeBytes: 9000,
    };

    mockResolveFoodImageForSave.mockResolvedValue({ foodImage: uploadedFoodImage, uploaded: true });
    mockUpdateTemplate.mockResolvedValue({
      ...templateFixture,
      foodIconId: '',
      foodImage: uploadedFoodImage,
    });

    render(<FoodLibraryScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Edit Coffee' }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Save changes' }).at(-1));

    await waitFor(() => {
      expect(mockUpdateTemplate).toHaveBeenCalledWith(
        'user-1',
        'template-coffee',
        expect.objectContaining({
          foodIconId: '',
          foodImage: uploadedFoodImage,
          name: 'Coffee',
        })
      );
    });
  });

  it('consumes weekly management usage after successful free-plan edits and deletes', async () => {
    render(<FoodLibraryScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Edit Coffee' }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Save changes' }).at(-1));

    await waitFor(() => {
      expect(mockUpdateTemplate).toHaveBeenCalledTimes(1);
    });
    expect(getTemplateManagementUsageState().count).toBe(1);

    fireEvent.click(screen.getByRole('button', { name: 'Delete Coffee' }));

    await waitFor(() => {
      expect(mockRemoveTemplate).toHaveBeenCalledWith('user-1', 'template-coffee');
    });
    expect(getTemplateManagementUsageState().count).toBe(2);
  });

  it('blocks free-plan edit entry when weekly management usage is exhausted', () => {
    const initialState = getTemplateManagementUsageState();

    for (let index = initialState.count; index < initialState.limit; index += 1) {
      consumeTemplateManagementUsage();
    }

    render(<FoodLibraryScreen />);

    fireEvent.click(screen.getByRole('button', { name: 'Edit Coffee' }));

    expect(mockOpenPremiumPrompt).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('heading', { name: 'Edit template' })).not.toBeInTheDocument();
    expect(mockUpdateTemplate).not.toHaveBeenCalled();
  });
});
