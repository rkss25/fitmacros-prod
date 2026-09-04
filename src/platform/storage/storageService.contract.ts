import type { PlatformServiceAdapter } from '../serviceAdapter';

export type KeyValueStorageImplementation = Readonly<{
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}>;

export type StorageService = PlatformServiceAdapter<KeyValueStorageImplementation>;
