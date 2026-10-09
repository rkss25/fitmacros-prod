import { useState, type ReactNode } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';

import { usePreviewViewport } from '../interaction/viewport/PreviewViewportProvider';

const DESKTOP_CAPTURE_BREAKPOINT = 768;
const DESKTOP_CAPTURE_MIN_HEIGHT = 500;
const DESKTOP_CAPTURE_MAX_WIDTH = 640;
const DESKTOP_CAPTURE_MAX_HEIGHT = 820;
const DESKTOP_CAPTURE_GUTTER = 24;

/**
 * Shared capture presentation: immersive on mobile/native; a contained dialog
 * within the web workspace on desktop. Camera controls stay in the caller.
 */
export function FullScreenCaptureModal({
  onClose,
  children,
}: {
  onClose: () => void;
  children: (frame: { height: number; contained: boolean }) => ReactNode;
}) {
  const viewport = usePreviewViewport();
  const [rootHeight, setRootHeight] = useState(0);
  // Width alone mistakes a landscape phone for desktop. Use the stable
  // viewport baseline so opening a software keyboard cannot switch modes.
  const contained = Platform.OS === 'web'
    && viewport.baseline.width >= DESKTOP_CAPTURE_BREAKPOINT
    && viewport.baseline.height >= DESKTOP_CAPTURE_MIN_HEIGHT;
  const frameWidth = Math.min(DESKTOP_CAPTURE_MAX_WIDTH, Math.max(0, viewport.layout.width - DESKTOP_CAPTURE_GUTTER * 2));
  const frameHeight = Math.min(DESKTOP_CAPTURE_MAX_HEIGHT, Math.max(0, viewport.baseline.height - DESKTOP_CAPTURE_GUTTER * 2));
  const height = contained ? frameHeight : (rootHeight || viewport.layout.height);

  return (
    <Modal
      visible
      transparent={contained}
      animationType="none"
      presentationStyle={contained ? 'overFullScreen' : 'fullScreen'}
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View style={contained ? styles.containedOverlay : styles.fullScreenOverlay}>
        {contained ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close camera"
            onPress={onClose}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        <View
          style={[
            styles.root,
            contained && styles.containedFrame,
            contained && { width: frameWidth, height: frameHeight },
          ]}
          onLayout={(event) => {
            const next = Math.round(event.nativeEvent.layout.height);
            if (next > 0) setRootHeight((previous) => previous === next ? previous : next);
          }}
        >
          {children({ height, contained })}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fullScreenOverlay: { flex: 1 },
  containedOverlay: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(7, 9, 8, 0.76)',
    padding: DESKTOP_CAPTURE_GUTTER,
  },
  root: { flex: 1, backgroundColor: '#0B0D0C', overflow: 'hidden' },
  containedFrame: {
    // A fixed-size modal frame must not depend on flex allocation from the
    // transparent React Native Web Modal portal.
    flexGrow: 0,
    flexShrink: 0,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.15)',
  },
});
