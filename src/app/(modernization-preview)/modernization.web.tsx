import { useEffect, useState, type ComponentType } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { PreviewText } from '@/modernization-preview/components/PreviewText';

type PreviewEntryComponent = ComponentType<Record<string, never>>;

export default function ModernizationPreviewWebRoute() {
  const [PreviewEntry, setPreviewEntry] = useState<PreviewEntryComponent | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function bootPreview() {
      try {
        // Expo static rendering evaluates route modules in Node. Import Skia only
        // after hydration so CanvasKit is never initialized by the build-time renderer.
        const { LoadSkiaWeb } = await import('@shopify/react-native-skia/lib/module/web');
        await LoadSkiaWeb({
          locateFile: (file) => new URL(`/${file}`, window.location.origin).toString(),
        });

        const module = await import('@/modernization-preview/PreviewRouteEntry');
        if (!cancelled) {
          setPreviewEntry(() => module.default as PreviewEntryComponent);
        }
      } catch (error) {
        if (!cancelled) {
          const message = error instanceof Error ? error.message : 'Unable to load the Modernization Preview.';
          setLoadError(message);
        }
      }
    }

    void bootPreview();
    return () => {
      cancelled = true;
    };
  }, []);

  if (PreviewEntry) {
    return <PreviewEntry />;
  }

  return (
    <View style={styles.loading} accessibilityRole="progressbar" accessibilityLabel="Loading Modernization Preview">
      {loadError ? (
        <PreviewText variant="body" style={styles.errorText}>{loadError}</PreviewText>
      ) : (
        <ActivityIndicator size="large" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, minHeight: '100vh', alignItems: 'center', justifyContent: 'center', padding: 24 },
  errorText: { maxWidth: 420, textAlign: 'center' },
});
