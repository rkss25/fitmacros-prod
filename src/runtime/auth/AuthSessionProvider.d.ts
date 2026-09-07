import type { ComponentType, ReactNode } from 'react';

export type AuthSessionProviderProps = {
  children?: ReactNode;
};

declare const AuthSessionProvider: ComponentType<AuthSessionProviderProps>;

export default AuthSessionProvider;
