import type { ComponentType, ReactNode } from 'react';

export type PublicPageHeaderProps = {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  utility?: ReactNode;
  banner?: ReactNode;
  divider?: boolean;
};

declare const PublicPageHeader: ComponentType<PublicPageHeaderProps>;

export default PublicPageHeader;
