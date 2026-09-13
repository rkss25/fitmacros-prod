import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export type ComposerPresentation = 'sheet' | 'centered';

export type ComposerShellProps = {
  open: boolean;
  onClose?: () => void;
  children: ReactNode;
  title?: string;
  accessibilityLabel?: string;
  presentation?: ComposerPresentation;
  panelStyle?: StyleProp<ViewStyle>;
  dismissOnBackdropPress?: boolean;
  dragToDismiss?: boolean;
  showCloseAction?: boolean;
};
