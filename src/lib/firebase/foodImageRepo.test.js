import { beforeEach, describe, expect, it, vi } from 'vitest';

const prepareFoodImageForUploadMock = vi.fn();
const uploadBytesMock = vi.fn();
const getDownloadURLMock = vi.fn();
const refMock = vi.fn((storage, path) => ({ storage, path }));

vi.mock('../images/imageUtility', () => ({
  prepareFoodImageForUpload: (...args) => prepareFoodImageForUploadMock(...args),
}));

vi.mock('firebase/storage', () => ({
  deleteObject: vi.fn(),
  getDownloadURL: (...args) => getDownloadURLMock(...args),
  ref: (...args) => refMock(...args),
  uploadBytes: (...args) => uploadBytesMock(...args),
}));

vi.mock('./client', () => ({
  storage: { app: { name: 'test' } },
}));

const {
  getFoodImageDownloadUrl,
  resolveFoodImageForSave,
  uploadFoodImage,
} = await import('./foodImageRepo');

describe('foodImageRepo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prepareFoodImageForUploadMock.mockResolvedValue({
      blob: new Blob(['optimized'], { type: 'image/webp' }),
      contentType: 'image/webp',
      width: 640,
      height: 480,
      sizeBytes: 24,
    });
    uploadBytesMock.mockResolvedValue({});
    getDownloadURLMock.mockResolvedValue('https://storage.example/meal-photo.webp');
  });

  it('routes every uploaded food image through the shared image utility before Storage upload', async () => {
    const rawFile = new File(['raw'], 'raw-camera.jpg', { type: 'image/jpeg' });

    const saved = await uploadFoodImage('user-1', rawFile, {
      imageId: 'photo-1',
      purpose: 'meal_image',
      source: 'quick_add',
    });

    expect(prepareFoodImageForUploadMock).toHaveBeenCalledWith(rawFile);
    expect(refMock).toHaveBeenCalledWith(expect.anything(), 'meal_images/user-1/photo-1.webp');
    expect(uploadBytesMock).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'meal_images/user-1/photo-1.webp' }),
      expect.any(Blob),
      expect.objectContaining({ contentType: 'image/webp' }),
    );
    expect(getDownloadURLMock).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'meal_images/user-1/photo-1.webp' }),
    );
    expect(saved).toEqual({
      source: 'uploaded',
      storagePath: 'meal_images/user-1/photo-1.webp',
      contentType: 'image/webp',
      width: 640,
      height: 480,
      sizeBytes: 9,
    });
  });

  it('caches the download URL after upload so the just-saved entry can render its photo immediately', async () => {
    const saved = await uploadFoodImage('user-1', new File(['raw'], 'raw.jpg', { type: 'image/jpeg' }), {
      imageId: 'photo-2',
      purpose: 'meal_image',
      source: 'quick_add',
    });

    const url = await getFoodImageDownloadUrl(saved);

    expect(url).toBe('https://storage.example/meal-photo.webp');
    expect(getDownloadURLMock).toHaveBeenCalledTimes(1);
  });

  it('preserves Firebase Storage error details when upload fails', async () => {
    const storageError = Object.assign(new Error('Bucket not found'), {
      code: 'storage/bucket-not-found',
    });
    uploadBytesMock.mockRejectedValue(storageError);

    await expect(uploadFoodImage('user-1', new File(['raw'], 'raw.jpg', { type: 'image/jpeg' }), {
      imageId: 'photo-3',
      purpose: 'meal_image',
      source: 'quick_add',
    })).rejects.toMatchObject({
      message: 'Couldn’t save food photo.',
      code: 'storage/bucket-not-found',
      reasonCode: 'storage/bucket-not-found',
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
        width: 640,
        height: 480,
        sizeBytes: 9,
      },
    });
  });
});
