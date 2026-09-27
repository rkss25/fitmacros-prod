import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { WithSkiaWeb } from '@shopify/react-native-skia/lib/module/web';

export default function ModernizationPreviewWebRoute() {
  return (
    <WithSkiaWeb
      getComponent={() => import('@/modernization-preview/PreviewRouteEntry')}
      fallback={<View style={styles.loading}><ActivityIndicator size="large" /></View>}
      opts={{ locateFile: (file) => `/${file}` }}
    />
  );
}

const styles = StyleSheet.create({ loading: { flex: 1, alignItems: 'center', justifyContent: 'center' } });
