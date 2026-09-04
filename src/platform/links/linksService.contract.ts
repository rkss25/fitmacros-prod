import type { PlatformServiceAdapter } from '../serviceAdapter';

export type LinkSubscription = Readonly<{
  remove(): void;
}>;

export type LinksServiceImplementation = Readonly<{
  getInitialUrl(): Promise<string | null>;
  openUrl(url: string): Promise<void>;
  subscribe(listener: (url: string) => void): LinkSubscription;
}>;

export type LinksService = PlatformServiceAdapter<LinksServiceImplementation>;
