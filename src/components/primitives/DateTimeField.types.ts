export type DateTimeFieldMode = 'date' | 'time';

export type DateTimeFieldProps = {
  label?: string;
  value: Date;
  onValueChange: (value: Date) => void;
  mode?: DateTimeFieldMode;
  disabled?: boolean;
  helperText?: string;
  error?: string;
  minimumDate?: Date;
  maximumDate?: Date;
  is24Hour?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
};
