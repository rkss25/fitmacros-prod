import type { ImageSourcePropType } from 'react-native';

export type PreviewTodaySceneName = 'alpine-lake';
export type PreviewTodayPeriod = 'morning' | 'afternoon' | 'evening';

export type PreviewTodaySceneDefinition = {
  name: string;
  images: Record<PreviewTodayPeriod, ImageSourcePropType>;
};

export const previewTodayScenes: Record<PreviewTodaySceneName, PreviewTodaySceneDefinition> = {
  'alpine-lake': {
    name: 'Alpine Lake',
    images: {
      morning: require('../assets/today/alpine-lake/morning.webp'),
      afternoon: require('../assets/today/alpine-lake/afternoon.webp'),
      evening: require('../assets/today/alpine-lake/evening.webp'),
    },
  },
};

export function resolveTodayPeriod(date = new Date()): PreviewTodayPeriod {
  const hour = date.getHours();
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 17) return 'afternoon';
  return 'evening';
}

export function getTodayScene(name: PreviewTodaySceneName, date = new Date()) {
  const scene = previewTodayScenes[name] || previewTodayScenes['alpine-lake'];
  const period = resolveTodayPeriod(date);
  return {
    scene,
    period,
    image: scene.images[period],
  };
}
