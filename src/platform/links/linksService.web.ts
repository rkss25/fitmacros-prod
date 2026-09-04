import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { LinksService, LinksServiceImplementation } from './linksService.contract';

const implementation: LinksServiceImplementation = Object.freeze({
  async getInitialUrl() {
    return typeof globalThis.location?.href === 'string' ? globalThis.location.href : null;
  },
  async openUrl(url) {
    if (typeof globalThis.location?.assign === 'function') {
      globalThis.location.assign(url);
    }
  },
  subscribe(listener) {
    if (typeof globalThis.addEventListener !== 'function') {
      return Object.freeze({ remove() {} });
    }

    const handlePopState = () => {
      const url = typeof globalThis.location?.href === 'string' ? globalThis.location.href : '';
      if (url) listener(url);
    };

    globalThis.addEventListener('popstate', handlePopState);
    return Object.freeze({
      remove() {
        globalThis.removeEventListener?.('popstate', handlePopState);
      },
    });
  },
});

const linksService: LinksService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'links',
    provider: 'browser-url',
    mode: 'active',
    available: typeof globalThis.location !== 'undefined',
    reason: typeof globalThis.location === 'undefined' ? 'Browser URL APIs are unavailable in this runtime.' : '',
  }),
  implementation,
});

export default linksService;
