import type {
  StyleProp,
  TextInputProps,
  TextStyle,
  ViewStyle,
} from 'react-native';

export type InputKeyboardIntent =
  | 'text'
  | 'name'
  | 'email'
  | 'password'
  | 'decimal'
  | 'integer'
  | 'search'
  | 'url';

export type InputProps = Omit<TextInputProps, 'style'> & {
  label?: string;
  helperText?: string;
  error?: string;
  keyboardIntent?: InputKeyboardIntent;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
};
