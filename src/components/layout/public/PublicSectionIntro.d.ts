import type { ComponentType, ReactNode } from 'react';

export type PublicSectionIntroProps = {
  eyebrow?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center' | string;
};

declare const PublicSectionIntro: ComponentType<PublicSectionIntroProps>;

export default PublicSectionIntro;
