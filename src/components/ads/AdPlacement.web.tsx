import AdSlot from './AdSlot';

type AdPlacementProps = Readonly<{
  placementKey?: string;
}>;

export default function AdPlacement({ placementKey = '' }: AdPlacementProps) {
  return <AdSlot placementKey={placementKey} />;
}
