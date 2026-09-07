import type { ComponentType, MouseEventHandler, ReactNode } from 'react';

export type TapFeedbackButtonProps = {
  children?: ReactNode;
  className?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  noPressEffect?: boolean;
  type?: 'button' | 'submit' | 'reset';
  [key: string]: unknown;
};

declare const TapFeedbackButton: ComponentType<TapFeedbackButtonProps>;

export default TapFeedbackButton;
