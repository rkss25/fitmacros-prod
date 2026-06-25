import { beforeEach, describe, expect, it, vi } from 'vitest';

const prepareFoodImageVariantsForUploadMock = vi.fn();
const getIdTokenMock = vi.fn();

vi.mock('../images/imageUtility', () => ({
  prepareFoodImageVariantsForUpload: (...args) => prepareFoodImageVariantsForUploadMock(...args),
}));

vi.mock('./client', () => ({
  appRuntimeConfig: {
    firebase: {
      config: { projectId: 'fitmacros-test' },
      functionsRegion: 'us-central1',
      useEmulators: false,
      logLevel: 'silent',
    },
  },
  auth: {
    currentUser: {
      uid: 'user-1',
      getIdToken: (...args) => getIdTokenMock(...args),
    },
  },
}));

const {
  getFoodImageDownloadUrl,
  resolveFoodImageForSave,
  uploadFoodImage,
} = await import('./foodImageRepo');

describe('foodImageRepo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getIdTokenMock.mockResolvedValue('token-1');
    prepareFoodImageVariantsForUploadMock.mockResolvedValue({
      display: {
        blob: new Blob(['optimized'], { type: 'image/webp' }),
        contentType: 'image/webp',
        width: 520,
        height: 520,
        sizeBytes: 24,
      },
      thumbnail: {
        blob: new Blob(['thumb'], { type: 'image/webp' }),
        contentType: 'image/webp',
        width: 160,
        height: 160,
        sizeBytes: 8,
      },
    });
    globalThis.fetch = vi.fn(async (url, request) => {
      const body = JSON.parse(String(request?.body || '{}'));
      if (String(url).includes('getMealImageDataUrl')) {
        return {
          ok: true,
          json: async () => ({ ok: true, dataUrl: 'data:image/webp;base64,preview' }),
        };
      }

      return {
        ok: true,
        json: async () => ({
          ok: true,
          foodImage: {
            source: 'uploaded',
            storagePath: `meal_images/user-1/${body.imageId}.webp`,
            contentType: body.contentType,
            width: body.width,
            height: body.height,
            sizeBytes: 9,
          },
          dataUrl: 'data:image/webp;base64,uploaded',
          thumbnailDataUrl: 'data:image/webp;base64,thumb',
        }),
      };
    });
  });

  it('routes every uploaded food image through the shared image utility before backend Storage upload', async () => {
    const rawFile = new File(['raw'], 'raw-camera.jpg', { type: 'image/jpeg' });

    const saved = await uploadFoodImage('user-1', rawFile, {
      imageId: 'photo-1',
      purpose: 'meal_image',
      source: 'quick_add',
    });

    expect(prepareFoodImageVariantsForUploadMock).toHaveBeenCalledWith(rawFile);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'https://us-central1-fitmacros-test.cloudfunctions.net/uploadMealImage',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer token-1' }),
      }),
    );
    expect(JSON.parse(globalThis.fetch.mock.calls[0][1].body)).toEqual(expect.objectContaining({
      contentType: 'image/webp',
      imageId: 'photo-1',
      purpose: 'meal_image',
      source: 'quick_add',
      width: 520,
      height: 520,
      thumbnailContentType: 'image/webp',
      thumbnailWidth: 160,
      thumbnailHeight: 160,
    }));
    expect(saved).toEqual({
      source: 'uploaded',
      storagePath: 'meal_images/user-1/photo-1.webp',
      contentType: 'image/webp',
      width: 520,
      height: 520,
      sizeBytes: 9,
    });
  });

  it('caches the returned data URL after upload so the just-saved entry can render its photo immediately', async () => {
    const saved = await uploadFoodImage('user-1', new File(['raw'], 'raw.jpg', { type: 'image/jpeg' }), {
      imageId: 'photo-2',
      purpose: 'meal_image',
      source: 'quick_add',
    });

    const url = await getFoodImageDownloadUrl(saved);

    expect(url).toBe('data:image/webp;base64,uploaded');
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });


  it('uses the tiny thumbnail data URL for food row thumbnail requests after upload', async () => {
    const saved = await uploadFoodImage('user-1', new File(['raw'], 'raw.jpg', { type: 'image/jpeg' }), {
      imageId: 'photo-5',
      purpose: 'meal_image',
      source: 'quick_add',
    });

    const url = await getFoodImageDownloadUrl(saved, { variant: 'thumbnail' });

    expect(url).toBe('data:image/webp;base64,thumb');
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  it('preserves backend Storage error details when upload fails fast', async () => {
    globalThis.fetch = vi.fn(async () => ({
      ok: false,
      status: 502,
      json: async () => ({
        code: 'meal_image_storage_unavailable',
        error: 'Couldn’t reach food photo storage. Check your connection and try again.',
      }),
    }));

    await expect(uploadFoodImage('user-1', new File(['raw'], 'raw.jpg', { type: 'image/jpeg' }), {
      imageId: 'photo-3',
      purpose: 'meal_image',
      source: 'quick_add',
    })).rejects.toMatchObject({
      message: 'Couldn’t reach food photo storage. Check your connection and try again.',
      code: 'meal_image_storage_unavailable',
      reasonCode: 'meal_image_storage_unavailable',
      context: expect.objectContaining({
        storagePath: 'meal_images/user-1/photo-3.webp',
        contentType: 'image/webp',
        sizeBytes: 9,
        purpose: 'meal_image',
        source: 'quick_add',
      }),
    });
  });

  it('does not silently drop a pending preview image when the upload blob is missing', async () => {
    await expect(resolveFoodImageForSave({
      uid: 'user-1',
      foodImage: {
        source: 'pending_upload',
        previewUrl: 'blob:preview',
        contentType: 'image/webp',
        width: 640,
        height: 480,
        sizeBytes: 100,
      },
      pendingFoodImage: null,
      uploadOptions: {
        purpose: 'meal_image',
        source: 'quick_add',
      },
    })).rejects.toMatchObject({
      message: 'Couldn’t save food photo. Please choose the photo again.',
      code: 'food_image_pending_blob_missing',
    });
  });

  it('uploads pending image blobs and returns persisted metadata for composer save flows', async () => {
    const resolved = await resolveFoodImageForSave({
      uid: 'user-1',
      foodImage: {
        source: 'pending_upload',
        previewUrl: 'blob:preview',
        contentType: 'image/webp',
        width: 640,
        height: 480,
        sizeBytes: 100,
      },
      pendingFoodImage: {
        blob: new Blob(['optimized'], { type: 'image/webp' }),
        contentType: 'image/webp',
        width: 640,
        height: 480,
        sizeBytes: 9,
      },
      uploadOptions: {
        imageId: 'photo-4',
        purpose: 'meal_image',
        source: 'quick_add',
      },
    });

    expect(resolved).toEqual({
      uploaded: true,
      foodImage: {
        source: 'uploaded',
        storagePath: 'meal_images/user-1/photo-4.webp',
        contentType: 'image/webp',
        width: 520,
        height: 520,
        sizeBytes: 9,
      },
    });
  });
});
