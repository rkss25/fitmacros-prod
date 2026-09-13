import type { ComponentType } from 'react';

export type AdPlacementProps = Readonly<{
  placementKey?: string;
}>;

declare const AdPlacement: ComponentType<AdPlacementProps>;

export default AdPlacement;
