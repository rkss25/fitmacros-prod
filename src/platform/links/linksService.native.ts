import * as Linking from 'expo-linking';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { LinksService, LinksServiceImplementation } from './linksService.contract';

const implementation: LinksServiceImplementation = Object.freeze({
  getInitialUrl: () => Linking.getInitialURL(),
  openUrl: async (url) => {
    await Linking.openURL(url);
  },
  subscribe(listener) {
    const subscription = Linking.addEventListener('url', ({ url }) => listener(url));
    return Object.freeze({
      remove() {
        subscription.remove();
      },
    });
  },
});

const linksService: LinksService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'links',
    provider: 'expo-linking',
    mode: 'active',
    available: true,
  }),
  implementation,
});

export default linksService;
