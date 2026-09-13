import type { SectionListProps } from 'react-native';

import { NATIVE_LIST_WORKLOAD_PROFILES } from './listPerformance';
import { VirtualizedSectionList } from './VirtualizedSectionList';

export type VirtualizedHistoryListProps<
  ItemT,
  SectionT = Record<string, unknown>,
> = Omit<
  SectionListProps<ItemT, SectionT>,
  | 'contentContainerStyle'
  | 'initialNumToRender'
  | 'maxToRenderPerBatch'
  | 'updateCellsBatchingPeriod'
  | 'windowSize'
> & {
  contentContainerStyle?: SectionListProps<ItemT, SectionT>['contentContainerStyle'];
};

/**
 * History uses one SectionList so day groups and their rows share one vertical
 * scroll owner. Day headers stay native-sticky; day cards must not create
 * nested independently scrolling entry lists.
 */
export function VirtualizedHistoryList<
  ItemT,
  SectionT = Record<string, unknown>,
>(props: VirtualizedHistoryListProps<ItemT, SectionT>) {
  return (
    <VirtualizedSectionList
      {...props}
      performanceProfile={NATIVE_LIST_WORKLOAD_PROFILES.historyDays}
      stickySectionHeadersEnabled
    />
  );
}
