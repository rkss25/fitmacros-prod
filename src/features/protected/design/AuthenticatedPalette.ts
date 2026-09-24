import { useFitmacrosTheme } from '@/design/ThemeProvider';

// Scoped to the new authenticated surfaces. Public and existing screens keep
// their own theme until they are migrated with their feature contracts intact.
export const authenticatedPalettes = {
  light: { canvas: '#f5f6ef', surface: '#ffffff', ink: '#173e33', muted: '#627369', line: '#dce3d7', soft: '#eaf0e3', forest: '#123e31', lime: '#d9f279', onForest: '#ffffff', danger: '#b33d34' },
  dark: { canvas: '#10251e', surface: '#1b3329', ink: '#f1f6e9', muted: '#b2c3b7', line: '#385046', soft: '#294438', forest: '#123e31', lime: '#d9f279', onForest: '#ffffff', danger: '#ffb5a9' },
} as const;

export function useAuthenticatedPalette() {
  const theme = useFitmacrosTheme();
  const base = authenticatedPalettes[theme.mode];
  const accents = {
    green: { forest: '#123e31', lime: '#d9f279' },
    blue: { forest: '#173d62', lime: '#b8dfff' },
    pink: { forest: '#652e50', lime: '#ffd1eb' },
    breakfast: { forest: '#493467', lime: '#e2d2ff' },
    lunch: { forest: '#184b58', lime: '#b9ecf4' },
    dinner: { forest: '#653c23', lime: '#ffdcad' },
  };
  return { ...base, ...(accents[theme.accentName] || accents.green) };
}
