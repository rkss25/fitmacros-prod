import type { ComponentType, ReactNode } from 'react';

export type PublicCardProps = {
  variant?: string;
  icon?: ReactNode;
  eyebrow?: ReactNode;
  title?: ReactNode;
  body?: ReactNode;
  bullets?: readonly ReactNode[];
  onClick?: ((event: unknown) => void) | null;
  children?: ReactNode;
};

declare const PublicCard: ComponentType<PublicCardProps>;

export default PublicCard;
