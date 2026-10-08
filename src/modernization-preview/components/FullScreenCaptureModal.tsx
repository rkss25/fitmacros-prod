import { useState, type ReactNode } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { usePreviewViewport } from '../interaction/viewport/PreviewViewportProvider';

/**
 * Canonical edge-to-edge camera presentation for Preview Photo and Barcode.
 * The rendered modal root owns capture geometry only. Focused-control
 * visibility is delegated to the shared focus interaction layer.
 */
export function FullScreenCaptureModal({
  onClose,
  children,
}: {
  onClose: () => void;
  children: (frame: { height: number }) => ReactNode;
}) {
  const viewport = usePreviewViewport();
  const [rootHeight, setRootHeight] = useState(0);
  const height = rootHeight || viewport.layout.height;

  return (
    <Modal
      visible
      transparent={false}
      animationType="none"
      presentationStyle="fullScreen"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View
        style={styles.root}
        onLayout={(event) => {
          const next = Math.round(event.nativeEvent.layout.height);
          if (next > 0) setRootHeight((previous) => previous === next ? previous : next);
        }}
      >
        {children({ height })}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B0D0C', overflow: 'hidden' },
});
