import { beforeEach, describe, expect, it, vi } from 'vitest';

const prepareFoodImageForUploadMock = vi.fn();
const uploadBytesMock = vi.fn();
const refMock = vi.fn((storage, path) => ({ storage, path }));

vi.mock('../images/imageUtility', () => ({
  prepareFoodImageForUpload: (...args) => prepareFoodImageForUploadMock(...args),
}));

vi.mock('firebase/storage', () => ({
  deleteObject: vi.fn(),
  getDownloadURL: vi.fn(),
  ref: (...args) => refMock(...args),
  uploadBytes: (...args) => uploadBytesMock(...args),
}));

vi.mock('./client', () => ({
  storage: { app: { name: 'test' } },
}));

const { uploadFoodImage } = await import('./foodImageRepo');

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
    expect(saved).toEqual({
      source: 'uploaded',
      storagePath: 'meal_images/user-1/photo-1.webp',
      contentType: 'image/webp',
      width: 640,
      height: 480,
      sizeBytes: 9,
    });
  });
});
