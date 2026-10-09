import { useId, useState, type ReactNode } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';

import { resolvePreviewCaptureHostGeometry } from '../foundation/modalGeometry';
import { usePreviewModalAccessibilityScope } from '../interaction/modal/usePreviewModalAccessibilityScope';
import { usePreviewViewport } from '../interaction/viewport/PreviewViewportProvider';

type CaptureFrame = Readonly<{ height: number; contained: boolean }>;

type CaptureModalProps = {
  onClose: () => void;
  children: (frame: CaptureFrame) => ReactNode;
};

/**
 * Web capture is hosted inside PreviewRoot, not a second full-window RNW Modal
 * portal. The overlay always has a concrete coordinate system relative to
 * that root; the capture content remains the same Photo/Barcode composition.
 */
function WebCaptureOverlay({
  contained,
  onClose,
  children,
}: {
  contained: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const id = useId();
  const scopeId = `fitmacros-preview-modal-capture-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  usePreviewModalAccessibilityScope({
    scopeId,
    accessibilityLabel: 'Camera capture',
    initialFocus: 'first',
  });

  return (
    <View
      nativeID={scopeId}
      style={[styles.webOverlay, !contained && styles.webImmersiveOverlay]}
    >
      {contained ? (
        <Pressable
          accessible={false}
          accessibilityLabel="Dismiss camera"
          onPress={onClose}
          style={styles.backdrop}
          {...({ tabIndex: -1 } as any)}
        />
      ) : null}
      {children}
    </View>
  );
}

/**
 * One capture presentation owner for Photo and Barcode.
 * Web: bounded workspace overlay (desktop) or immersive root overlay (mobile).
 * iOS/Android: retain the existing native fullscreen Modal presentation.
 */
export function FullScreenCaptureModal({ onClose, children }: CaptureModalProps) {
  const viewport = usePreviewViewport();
  const [rootHeight, setRootHeight] = useState(0);
  const web = Platform.OS === 'web';

  const geometry = resolvePreviewCaptureHostGeometry(
    viewport.layout.width,
    viewport.baseline.width,
    viewport.baseline.height,
    web,
  );
  const contained = geometry.contained;

  const frame = (
    <View
      style={[
        styles.captureFrame,
        web
          ? (contained ? styles.containedFrame : styles.webImmersiveFrame)
          : styles.nativeImmersiveFrame,
        contained && { width: geometry.width, height: geometry.height },
      ]}
      onLayout={(event) => {
        const next = Math.round(event.nativeEvent.layout.height);
        if (next > 0) setRootHeight((previous) => previous === next ? previous : next);
      }}
    >
      {children({
        height: contained ? geometry.height : (rootHeight || geometry.height || viewport.layout.height),
        contained,
      })}
    </View>
  );

  if (web) {
    return (
      <WebCaptureOverlay contained={contained} onClose={onClose}>
        {frame}
      </WebCaptureOverlay>
    );
  }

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
      <View style={styles.nativeOverlay}>
        {frame}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  webOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 6500,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  webImmersiveOverlay: {
    backgroundColor: '#0B0D0C',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(7, 9, 8, 0.76)',
    zIndex: 0,
  },
  nativeOverlay: {
    flex: 1,
    backgroundColor: '#0B0D0C',
  },
  captureFrame: {
    position: 'relative',
    backgroundColor: '#0B0D0C',
    overflow: 'hidden',
    zIndex: 1,
  },
  containedFrame: {
    flexGrow: 0,
    flexShrink: 0,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  webImmersiveFrame: {
    width: '100%',
    height: '100%',
  },
  nativeImmersiveFrame: {
    flex: 1,
    width: '100%',
  },
});
