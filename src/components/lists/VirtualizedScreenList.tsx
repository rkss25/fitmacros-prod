import {
  FlatList,
  StyleSheet,
  type FlatListProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import {
  getNativeListPerformanceProfile,
  type NativeListPerformanceProfile,
  type NativeListPerformanceProfileName,
} from './listPerformance';

type ManagedFlatListPerformanceProps =
  | 'initialNumToRender'
  | 'maxToRenderPerBatch'
  | 'updateCellsBatchingPeriod'
  | 'windowSize';

export type VirtualizedScreenListProps<ItemT> = Omit<
  FlatListProps<ItemT>,
  ManagedFlatListPerformanceProps | 'contentContainerStyle'
> & {
  contentContainerStyle?: StyleProp<ViewStyle>;
  performanceProfile?: NativeListPerformanceProfileName;
  performanceOverrides?: Partial<NativeListPerformanceProfile>;
};

/**
 * Primary virtualized vertical-scroll owner for native-style screens.
 *
 * The list owns screen scrolling. Feature cards/rows rendered inside it should
 * not introduce their own vertical ScrollView. Runtime profile values are
 * conservative source defaults until real-device Phase 2E profiling is run.
 */
export function VirtualizedScreenList<ItemT>({
  contentContainerStyle,
  keyboardDismissMode = 'on-drag',
  keyboardShouldPersistTaps = 'handled',
  performanceProfile = 'screen',
  performanceOverrides,
  style,
  ...props
}: VirtualizedScreenListProps<ItemT>) {
  const performance = getNativeListPerformanceProfile(
    performanceProfile,
    performanceOverrides,
  );

  return (
    <FlatList
      {...props}
      {...performance}
      contentContainerStyle={[styles.content, contentContainerStyle]}
      contentInsetAdjustmentBehavior="never"
      keyboardDismissMode={keyboardDismissMode}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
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
