import type { ComponentType } from 'react';

export type AccountDeletionRestorePromptProps = {
  expiresAtMs?: number | null;
  error?: string;
  restoring?: boolean;
  onRestore?: (() => unknown | Promise<unknown>) | null;
  onLogout?: (() => unknown | Promise<unknown>) | null;
};

declare const AccountDeletionRestorePrompt: ComponentType<AccountDeletionRestorePromptProps>;

export default AccountDeletionRestorePrompt;
