import type { TextInputProps } from 'react-native';

import type { InputKeyboardIntent } from './Input.types';

export type NativeInputIntentDefaults = Pick<
  TextInputProps,
  | 'autoCapitalize'
  | 'autoComplete'
  | 'inputMode'
  | 'keyboardType'
  | 'returnKeyType'
  | 'secureTextEntry'
  | 'textContentType'
>;

const DEFAULTS: Record<InputKeyboardIntent, NativeInputIntentDefaults> = {
  text: {
    autoCapitalize: 'sentences',
    autoComplete: 'off',
    inputMode: 'text',
    keyboardType: 'default',
    returnKeyType: 'done',
  },
  name: {
    autoCapitalize: 'words',
    autoComplete: 'name',
    inputMode: 'text',
    keyboardType: 'default',
    returnKeyType: 'next',
    textContentType: 'name',
  },
  email: {
    autoCapitalize: 'none',
    autoComplete: 'email',
    inputMode: 'email',
    keyboardType: 'email-address',
    returnKeyType: 'next',
    textContentType: 'emailAddress',
  },
  password: {
    autoCapitalize: 'none',
    autoComplete: 'current-password',
    inputMode: 'text',
    keyboardType: 'default',
    returnKeyType: 'done',
    secureTextEntry: true,
    textContentType: 'password',
  },
  decimal: {
    autoCapitalize: 'none',
    autoComplete: 'off',
    inputMode: 'decimal',
    keyboardType: 'decimal-pad',
    returnKeyType: 'done',
  },
  integer: {
    autoCapitalize: 'none',
    autoComplete: 'off',
    inputMode: 'numeric',
    keyboardType: 'number-pad',
    returnKeyType: 'done',
  },
  search: {
    autoCapitalize: 'none',
    autoComplete: 'off',
    inputMode: 'search',
    keyboardType: 'default',
    returnKeyType: 'search',
  },
  url: {
    autoCapitalize: 'none',
    autoComplete: 'url',
    inputMode: 'url',
    keyboardType: 'url',
    returnKeyType: 'go',
    textContentType: 'URL',
  },
};

export function getNativeInputIntentDefaults(
  intent: InputKeyboardIntent = 'text',
): NativeInputIntentDefaults {
  return DEFAULTS[intent];
}
