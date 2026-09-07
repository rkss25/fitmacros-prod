import type { StyleProp, ViewStyle } from 'react-native';

export type SelectOption = {
  label: string;
  value: string;
  disabled?: boolean;
};

export type SelectProps = {
  label?: string;
  value?: string;
  options: readonly SelectOption[];
  onValueChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  helperText?: string;
  error?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  containerStyle?: StyleProp<ViewStyle>;
  testID?: string;
};
