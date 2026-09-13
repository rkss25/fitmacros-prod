import type { FlatListProps } from 'react-native';

import { NATIVE_LIST_WORKLOAD_PROFILES } from './listPerformance';
import { VirtualizedScreenList } from './VirtualizedScreenList';

export type VirtualizedLogListProps<ItemT> = Omit<
  FlatListProps<ItemT>,
  | 'contentContainerStyle'
  | 'initialNumToRender'
  | 'maxToRenderPerBatch'
  | 'updateCellsBatchingPeriod'
  | 'windowSize'
> & {
  contentContainerStyle?: FlatListProps<ItemT>['contentContainerStyle'];
};

/**
 * Shared virtualized owner for food/log-style native rows.
 * Row rendering and mutations stay feature/domain owned; this component only
 * owns the list mechanics and bounded rendering profile.
 */
export function VirtualizedLogList<ItemT>(props: VirtualizedLogListProps<ItemT>) {
  return (
    <VirtualizedScreenList
      {...props}
      performanceProfile={NATIVE_LIST_WORKLOAD_PROFILES.todayEntries}
    />
  );
}
