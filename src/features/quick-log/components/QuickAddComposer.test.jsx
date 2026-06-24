import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const mockResolveFoodImageForSave = vi.fn();

vi.mock('../../../lib/firebase/foodImageRepo', () => ({
  createFoodImagePersistenceError: () => new Error('Couldn’t save food photo. Please try adding the photo again.'),
  deleteFoodImage: vi.fn(),
  recordHasPersistedFoodImage: (record, expected) => !expected || record?.foodImage === expected || record?.templateSnapshot?.foodImage === expected,
  getFoodImageDownloadUrl: vi.fn().mockResolvedValue('https://storage.example/photo.webp'),
  resolveFoodImageForSave: (...args) => mockResolveFoodImageForSave(...args),
}));

import QuickAddComposer from './QuickAddComposer';

const baseProps = {
  open: true,
  onClose: vi.fn(),
  userId: 'user-1',
  isBusy: false,
  templatesCount: 0,
  templateLimit: 10,
  atTemplateLimit: false,
  addTemplate: vi.fn(),
  logFromTemplate: vi.fn(),
  logCustomEntry: vi.fn(),
  resolveFeedback: vi.fn(),
  openPremiumPrompt: vi.fn(),
};

describe('QuickAddComposer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockResolveFoodImageForSave.mockResolvedValue({ foodImage: null, uploaded: false });
  });

  it('preserves scanned calories from the initial form when opening from barcode scan', async () => {
    render(
      <QuickAddComposer
        {...baseProps}
        initialFormKey="scanner-result-1"
        composerTitle="Barcode Scanner"
        initialForm={{
          category: 'breakfast',
          name: 'Caldereta',
          description: 'Caldereta — per 100g\n90 kcal • 8g protein • 10g carbs • 2.5g fat',
          servings: '1',
          proteinG: '8',
          carbsG: '10',
          fatG: '2.5',
          kcal: '90',
          foodIconId: '',
          foodImage: null,
          pendingFoodImage: null,
          saveAsTemplate: false,
        }}
      />
    );

    expect(screen.getByText('Barcode Scanner')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('spinbutton', { name: 'Calories' })).toHaveValue(90);
    });

    expect(screen.getByText('Recommended: 94.5kcal')).toBeInTheDocument();
  });

  it('passes uploaded food image metadata into direct quick add logs', async () => {
    const uploadedFoodImage = {
      source: 'uploaded',
      storagePath: 'meal_images/user-1/photo-1.webp',
      contentType: 'image/webp',
      width: 640,
      height: 480,
      sizeBytes: 9000,
    };
    const logCustomEntry = vi.fn().mockResolvedValue({ id: 'entry-1', foodImage: uploadedFoodImage });
    mockResolveFoodImageForSave.mockResolvedValue({ foodImage: uploadedFoodImage, uploaded: true });

    render(
      <QuickAddComposer
        {...baseProps}
        logCustomEntry={logCustomEntry}
        initialFormKey="scanner-result-with-photo"
        composerTitle="Barcode Scanner"
        initialForm={{
          category: 'breakfast',
          name: 'Century Tuna Flakes In Oil',
          description: 'Scanned barcode: 0748485100081',
          servings: '1',
          proteinG: '7',
          carbsG: '2',
          fatG: '7',
          kcal: '60',
          foodIconId: '',
          foodImage: {
            source: 'pending_upload',
            previewUrl: 'blob:preview',
            contentType: 'image/webp',
            width: 640,
            height: 480,
            sizeBytes: 9000,
          },
          pendingFoodImage: {
            blob: new Blob(['optimized'], { type: 'image/webp' }),
            contentType: 'image/webp',
            width: 640,
            height: 480,
            sizeBytes: 9000,
          },
          saveAsTemplate: false,
        }}
      />
    );

    fireEvent.click(screen.getAllByRole('button', { name: 'Log food' }).at(-1));

    await waitFor(() => {
      expect(logCustomEntry).toHaveBeenCalledWith(
        'user-1',
        expect.objectContaining({
          foodIconId: '',
          foodImage: uploadedFoodImage,
          templateName: 'Century Tuna Flakes In Oil',
        }),
        expect.any(String),
      );
    });

    expect(mockResolveFoodImageForSave).toHaveBeenCalledWith({
      uid: 'user-1',
      foodImage: expect.objectContaining({ source: 'pending_upload' }),
      pendingFoodImage: expect.objectContaining({ blob: expect.any(Blob) }),
      uploadOptions: {
        purpose: 'meal_image',
        source: 'quick_add',
      },
    });
  });

  it('passes uploaded food image metadata when saving a quick add meal as a template', async () => {
    const uploadedFoodImage = {
      source: 'uploaded',
      storagePath: 'meal_images/user-1/template-photo-1.webp',
      contentType: 'image/webp',
      width: 640,
      height: 480,
      sizeBytes: 9000,
    };
    const addTemplate = vi.fn().mockResolvedValue({
      id: 'template-1',
      name: 'Adobo',
      defaultServings: 1,
      foodImage: uploadedFoodImage,
    });
    const logFromTemplate = vi.fn().mockResolvedValue({ id: 'entry-1', foodImage: uploadedFoodImage });
    mockResolveFoodImageForSave.mockResolvedValue({ foodImage: uploadedFoodImage, uploaded: true });

    render(
      <QuickAddComposer
        {...baseProps}
        addTemplate={addTemplate}
        logFromTemplate={logFromTemplate}
        initialFormKey="template-save-with-photo"
        composerTitle="Barcode Scanner"
        initialForm={{
          category: 'breakfast',
          name: 'Adobo',
          description: 'Homemade adobo',
          servings: '1',
          proteinG: '30',
          carbsG: '30',
          fatG: '10',
          kcal: '330',
          foodIconId: '',
          foodImage: {
            source: 'pending_upload',
            previewUrl: 'blob:preview',
            contentType: 'image/webp',
            width: 640,
            height: 480,
            sizeBytes: 9000,
          },
          pendingFoodImage: {
            blob: new Blob(['optimized'], { type: 'image/webp' }),
            contentType: 'image/webp',
            width: 640,
            height: 480,
            sizeBytes: 9000,
          },
          saveAsTemplate: true,
        }}
      />
    );

    fireEvent.click(screen.getAllByRole('button', { name: 'Log food' }).at(-1));

    await waitFor(() => {
      expect(addTemplate).toHaveBeenCalledWith(
        'user-1',
        expect.objectContaining({
          foodIconId: '',
          foodImage: uploadedFoodImage,
          name: 'Adobo',
        }),
      );
    });
    expect(logFromTemplate).toHaveBeenCalledWith(
      'user-1',
      expect.objectContaining({ foodImage: uploadedFoodImage }),
      1,
      expect.any(String),
      { source: 'quick_add' },
    );
  });

});
