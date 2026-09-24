import { getFoodIconById } from '@/domain/foodIcons';
export function getFoodIconAsset(id) { const icon = getFoodIconById(id); return icon?.asset ? { uri: icon.asset } : null; }
