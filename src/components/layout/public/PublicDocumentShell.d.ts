import type { ComponentType, ReactNode } from 'react';

export type PublicDocumentSection = {
  title: string;
  body?: ReactNode;
  bullets?: readonly ReactNode[];
};

export type PublicDocumentShellProps = {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  sections?: readonly PublicDocumentSection[];
  footer?: ReactNode;
  utility?: ReactNode;
};

declare const PublicDocumentShell: ComponentType<PublicDocumentShellProps>;

export default PublicDocumentShell;
