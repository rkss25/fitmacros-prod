import type { ReactNode } from 'react';

export type NativeInteractionProviderProps = {
  children: ReactNode;
};

/**
 * Web/fallback boundary for native interaction infrastructure.
 * Native builds resolve NativeInteractionProvider.native.tsx instead.
 */
export default function NativeInteractionProvider({ children }: NativeInteractionProviderProps) {
  return <>{children}</>;
}
