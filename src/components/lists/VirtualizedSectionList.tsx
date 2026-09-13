import {
  SectionList,
  StyleSheet,
  type SectionListProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import {
  getNativeListPerformanceProfile,
  type NativeListPerformanceProfile,
  type NativeListPerformanceProfileName,
} from './listPerformance';

type ManagedSectionListPerformanceProps =
  | 'initialNumToRender'
  | 'maxToRenderPerBatch'
  | 'updateCellsBatchingPeriod'
  | 'windowSize';

export type VirtualizedSectionListProps<
  ItemT,
  SectionT = Record<string, unknown>,
> = Omit<
  SectionListProps<ItemT, SectionT>,
  ManagedSectionListPerformanceProps | 'contentContainerStyle'
> & {
  contentContainerStyle?: StyleProp<ViewStyle>;
  performanceProfile?: NativeListPerformanceProfileName;
  performanceOverrides?: Partial<NativeListPerformanceProfile>;
};

/**
 * One-scroll-owner SectionList for grouped native workloads such as History.
 * Sticky section headers are handled by the native list itself instead of
 * fixed-position browser shells or independently scrolling day cards.
 */
export function VirtualizedSectionList<
  ItemT,
  SectionT = Record<string, unknown>,
>({
  contentContainerStyle,
  keyboardDismissMode = 'on-drag',
  keyboardShouldPersistTaps = 'handled',
  performanceProfile = 'history',
  performanceOverrides,
  stickySectionHeadersEnabled = true,
  style,
  ...props
}: VirtualizedSectionListProps<ItemT, SectionT>) {
  const performance = getNativeListPerformanceProfile(
    performanceProfile,
    performanceOverrides,
  );

  return (
    <SectionList
      {...props}
      {...performance}
      contentContainerStyle={[styles.content, contentContainerStyle]}
      contentInsetAdjustmentBehavior="never"
      keyboardDismissMode={keyboardDismissMode}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      stickySectionHeadersEnabled={stickySectionHeadersEnabled}
      style={[styles.root, style]}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
  },
  root: {
    flex: 1,
  },
});
