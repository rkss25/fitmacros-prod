import type { ScrollView } from 'react-native';

export type PreviewFocusScrollViewRef = ScrollView & Readonly<{
  assureFocusedInputVisible?: () => void;
}>;
