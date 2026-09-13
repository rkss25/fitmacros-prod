import { macroColorTokens } from '@/design/tokens';
import type { FitmacrosTheme } from '@/design/themeModel';
import type { ChartTone } from '@/lib/charts/chartPresentationModel';

export const nativeChartStaticColors = Object.freeze({
  consistency: '#6366F1',
  adherence: '#14B8A6',
  baseline: '#ff1744',
  sustainable: '#ffca28',
  adaptive: '#00e676',
  target: '#00d9ff',
});

export function resolveNativeChartTone(tone: ChartTone, theme: FitmacrosTheme) {
  switch (tone) {
    case 'calories': return macroColorTokens.kcal;
    case 'protein': return macroColorTokens.protein;
    case 'carbs': return macroColorTokens.carbs;
    case 'fat': return macroColorTokens.fat;
    case 'consistency': return nativeChartStaticColors.consistency;
    case 'adherence': return nativeChartStaticColors.adherence;
    case 'baseline': return nativeChartStaticColors.baseline;
    case 'sustainable': return nativeChartStaticColors.sustainable;
    case 'adaptive': return nativeChartStaticColors.adaptive;
    case 'target': return nativeChartStaticColors.target;
    case 'accent': return theme.colors.accent;
    case 'muted': return theme.colors.textMuted;
    default: return theme.colors.textMuted;
  }
}
