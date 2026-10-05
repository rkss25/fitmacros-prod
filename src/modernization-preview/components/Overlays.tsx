import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Animated, BackHandler, Modal, PanResponder, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import Reanimated, { FadeIn } from 'react-native-reanimated';
import { CameraView, useCameraPermissions, type BarcodeScanningResult, type CameraType, type FlashMode } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { previewControlSizes, previewModalGeometry, previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewMotion } from '../foundation/motion';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewText } from './PreviewText';
import { DismissButton, IconButton } from './Button';
import { PreviewSurface } from './PreviewSurface';


function useOverlayDismiss(onDismiss: () => void) {
  useEffect(() => {
    if (Platform.OS === 'web') {
      if (typeof document === 'undefined') return undefined;
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') onDismiss();
      };
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onDismiss();
      return true;
    });
    return () => subscription.remove();
  }, [onDismiss]);
}

export function ConfirmationDialogShell({ title, children, onClose, actions }: { title: string; children: ReactNode; onClose: () => void; actions: ReactNode }) {
  const theme = usePreviewTheme();
  const Delete = previewIcons.delete;
  return (
    <ModalComposerShell
      variant="confirmation"
      title=""
      closeLabel="Close confirmation"
      onClose={onClose}
      maxWidth={440}
      footer={<View style={styles.dialogActions}>{actions}</View>}
    >
      <View style={styles.confirmationLead}>
        <View style={[styles.confirmationIcon, { backgroundColor: `${theme.status.error}18` }]}>
          <Delete size={24} color={theme.status.error} />
        </View>
        <PreviewText variant="section" style={styles.confirmationTitle}>{title}</PreviewText>
      </View>
      {children}
    </ModalComposerShell>
  );
}

type ComposerShellProps = {
  title?: string;
  children: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
  dim?: boolean;
  topRightMetadata?: ReactNode;
};

type CenteredModalShellProps = ComposerShellProps & {
  showCloseButton?: boolean;
  showHandle?: boolean;
  closeLabel?: string;
  maxWidth?: number;
  variant?: 'default' | 'details' | 'confirmation';
  compact?: boolean;
  edgeDismiss?: boolean;
  headerDivider?: boolean;
  footerDivider?: boolean;
  contentGap?: number;
  preserveTopOnResize?: boolean;
  contentScrollEnabled?: boolean;
};

function CenteredModalShell({
  title = '',
  children,
  onClose,
  footer,
  dim = true,
  topRightMetadata,
  showCloseButton = false,
  showHandle = false,
  closeLabel = 'Close',
  maxWidth = 560,
  variant = 'default',
  compact = false,
  edgeDismiss = false,
  headerDivider,
  footerDivider,
  contentGap,
  preserveTopOnResize = false,
  contentScrollEnabled = true,
}: CenteredModalShellProps) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const { height: viewportHeight } = useWindowDimensions();
  const dragY = useRef(new Animated.Value(0)).current;
  const [anchoredTop, setAnchoredTop] = useState<number | null>(null);
  const normalMaxHeight = Math.max(
    previewModalGeometry.minimumHeight,
    Math.min(viewportHeight - previewSpacing.lg * 2, Math.round(viewportHeight * previewModalGeometry.normalMaxHeightRatio)),
  );
  const scrim = theme.colors.scrim;
  const resolvedHeaderDivider = headerDivider ?? variant !== 'confirmation';
  const resolvedFooterDivider = footerDivider ?? variant !== 'confirmation';

  const resetDrag = useCallback(() => {
    Animated.spring(dragY, {
      toValue: 0,
      damping: 20,
      stiffness: 240,
      mass: 0.8,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [dragY]);

  const dismissFromHandle = useCallback(() => {
    if (motion.reducedMotion) {
      onClose();
      return;
    }
    Animated.timing(dragY, {
      toValue: Math.max(240, Math.round(viewportHeight * 0.55)),
      duration: Math.min(220, Math.max(140, motion.standard)),
      useNativeDriver: Platform.OS !== 'web',
    }).start(({ finished }) => {
      if (finished) onClose();
    });
  }, [dragY, motion.reducedMotion, motion.standard, onClose, viewportHeight]);

  const handlePanResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => showHandle,
    onMoveShouldSetPanResponder: (_event, gesture) => showHandle && gesture.dy > 2 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
    onPanResponderMove: (_event, gesture) => {
      dragY.setValue(Math.max(0, gesture.dy));
    },
    onPanResponderRelease: (_event, gesture) => {
      if (gesture.dy >= 72 || gesture.vy >= 0.8) {
        dismissFromHandle();
        return;
      }
      resetDrag();
    },
    onPanResponderTerminate: resetDrag,
  }), [dismissFromHandle, dragY, resetDrag, showHandle]);

  useOverlayDismiss(onClose);

  return (
    <Modal transparent visible animationType="none" presentationStyle="overFullScreen" onRequestClose={onClose}>
      <View style={[
        styles.composerOverlay,
        preserveTopOnResize && anchoredTop !== null && styles.composerOverlayTopAnchored,
        { pointerEvents: 'box-none' },
      ]}>
        {dim ? <Pressable accessibilityLabel="Dismiss modal" onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: scrim }]} /> : null}
        <Animated.View
          onLayout={(event) => {
            if (!preserveTopOnResize || anchoredTop !== null) return;
            const initialHeight = event.nativeEvent.layout.height;
            if (initialHeight <= 0) return;
            setAnchoredTop(Math.max(previewSpacing.lg, (viewportHeight - initialHeight) / 2));
          }}
          style={[
            styles.composerMotion,
            preserveTopOnResize && anchoredTop !== null && {
              marginTop: Math.max(0, anchoredTop - previewSpacing.lg),
            },
            {
              maxWidth,
              maxHeight: normalMaxHeight,
              transform: [{ translateY: dragY }],
            },
          ]}
        >
          <Reanimated.View
            accessibilityViewIsModal
            entering={FadeIn.duration(motion.standard)}
            style={styles.composerMotionInner}
          >
            <PreviewSurface
              variant="floating"
              style={[
                styles.composerPanel,
                variant === 'details' && styles.detailsPanel,
                variant === 'confirmation' && styles.confirmationPanel,
              ]}
            >
              {showHandle ? (
                <View
                  {...handlePanResponder.panHandlers}
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel={closeLabel}
                  accessibilityHint="Drag down to close this modal"
                  accessibilityActions={[{ name: 'activate', label: closeLabel }]}
                  onAccessibilityAction={(event) => {
                    if (event.nativeEvent.actionName === 'activate') onClose();
                  }}
                  style={styles.composerHandleHitArea}
                >
                  <View style={[styles.composerHandle, { backgroundColor: theme.colors.borderStrong }]} />
                </View>
              ) : null}

              {topRightMetadata ? (
                <View pointerEvents="none" style={styles.composerTopRightMetadata}>
                  {topRightMetadata}
                </View>
              ) : null}

              {title || showCloseButton ? (
                <View style={[
                  styles.composerHeader,
                  compact && styles.compactComposerHeader,
                  edgeDismiss && styles.edgeDismissHeader,
                  variant === 'details' && styles.detailsHeader,
                  variant === 'confirmation' && styles.confirmationHeader,
                  { borderBottomColor: theme.colors.divider, borderBottomWidth: resolvedHeaderDivider ? StyleSheet.hairlineWidth : 0 },
                ]}>
                  {title ? <PreviewText variant="section" style={[styles.composerTitle, compact && styles.compactComposerTitle]}>{title}</PreviewText> : <View style={styles.composerTitle} />}
                  {showCloseButton ? (
                    edgeDismiss
                      ? <View style={styles.edgeDismiss}><DismissButton label={closeLabel} onPress={onClose} /></View>
                      : <DismissButton label={closeLabel} onPress={onClose} />
                  ) : null}
                </View>
              ) : null}

              <ScrollView
                nestedScrollEnabled
                directionalLockEnabled
                scrollEnabled={contentScrollEnabled}
                keyboardShouldPersistTaps="handled"
                style={styles.composerScroll}
                contentContainerStyle={[
                  styles.composerContent,
                  compact && styles.compactComposerContent,
                  variant === 'details' && styles.detailsContent,
                  variant === 'confirmation' && styles.confirmationContent,
                  showHandle && styles.handleComposerContent,
                  topRightMetadata && styles.metadataComposerContent,
                  !footer && styles.composerContentNoFooter,
                  contentGap !== undefined && { gap: contentGap },
                ]}
                showsVerticalScrollIndicator={false}
              >
                {children}
              </ScrollView>

              {footer ? (
                <View style={[
                  styles.composerFooter,
                  compact && styles.compactComposerFooter,
                  variant === 'confirmation' && styles.confirmationFooter,
                  { borderTopColor: theme.colors.divider, borderTopWidth: resolvedFooterDivider ? StyleSheet.hairlineWidth : 0 },
                ]}>
                  {footer}
                </View>
              ) : null}
            </PreviewSurface>
          </Reanimated.View>
        </Animated.View>
      </View>
    </Modal>
  );
}

export type ModalComposerShellProps = CenteredModalShellProps;

export function ModalComposerShell(props: ModalComposerShellProps) {
  const closeLabel = props.closeLabel || (props.title ? `Close ${props.title.toLowerCase()}` : 'Close modal');
  return (
    <CenteredModalShell
      {...props}
      showCloseButton={props.showCloseButton ?? true}
      closeLabel={closeLabel}
    />
  );
}

export function ComposerLayout(props: ComposerShellProps) {
  return <ModalComposerShell {...props} />;
}

export function AnchoredPopover({ children, onDismiss, align = 'right', top = 116 }: { children: ReactNode; onDismiss: () => void; align?: 'left' | 'right'; top?: number }) {
  const theme = usePreviewTheme();
  useOverlayDismiss(onDismiss);
  return (
    <View style={[styles.overlayRoot, { pointerEvents: "box-none" }]}>
      <Pressable accessibilityLabel="Close menu" onPress={onDismiss} style={StyleSheet.absoluteFill} />
      <PreviewSurface variant="floating" style={[styles.popover, align === 'right' ? styles.popoverRight : styles.popoverLeft, { top }]}>
        {children}
      </PreviewSurface>
    </View>
  );
}

export function CameraCaptureShell({ mode, onClose, onComplete }: { mode: 'photo' | 'barcode'; onClose: () => void; onComplete: () => void }) {
  useOverlayDismiss(onClose);
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [flash, setFlash] = useState<FlashMode>('auto');
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [zoom, setZoom] = useState(0);
  const [zoomLabel, setZoomLabel] = useState('1×');
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [busy, setBusy] = useState(false);
  const [barcodeValue, setBarcodeValue] = useState('');
  const [scanLocked, setScanLocked] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const Close = previewIcons.close;
  const Flash = previewIcons.cameraFlash;
  const Gallery = previewIcons.cameraGallery;
  const Flip = previewIcons.cameraFlip;
  const Barcode = previewIcons.barcode;
  const Forward = previewIcons.forward;
  const title = mode === 'photo' ? 'Photo' : 'Barcode';

  const cyclePhotoFlash = () => {
    setFlash((current) => current === 'off' ? 'auto' : current === 'auto' ? 'on' : 'off');
  };

  const handlePhotoCapture = async () => {
    if (!cameraReady || busy || !cameraRef.current) return;
    setBusy(true);
    setStatusMessage('');
    try {
      await cameraRef.current.takePictureAsync({ quality: 0.9 });
      onComplete();
    } catch {
      setStatusMessage('Could not capture the photo. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handlePhotoUpload = async () => {
    if (busy) return;
    setBusy(true);
    setStatusMessage('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 1,
      });
      if (!result.canceled && result.assets?.[0]) onComplete();
    } catch {
      setStatusMessage('Could not open your photo library.');
    } finally {
      setBusy(false);
    }
  };

  const handleBarcodeScanned = (result: BarcodeScanningResult) => {
    const value = result.data.trim();
    if (!value) return;
    setBarcodeValue(value);
    setScanLocked(true);
    setStatusMessage('Barcode detected');
  };

  const submitBarcode = () => {
    if (!barcodeValue.trim()) return;
    onComplete();
  };

  const cameraAvailable = Boolean(permission?.granted && !cameraError);
  const flashLabel = mode === 'photo'
    ? (flash === 'auto' ? 'Auto' : flash === 'on' ? 'On' : 'Off')
    : (torchEnabled ? 'On' : 'Off');

  return (
    <View
      style={[
        styles.cameraRoot,
        {
          paddingTop: Math.max(insets.top + 8, 20),
          paddingBottom: Math.max(insets.bottom + 12, 20),
        },
      ]}
      accessibilityLabel={`${title} camera view`}
    >
      {cameraAvailable ? (
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing={facing}
          flash={mode === 'photo' ? flash : 'off'}
          enableTorch={mode === 'barcode' && torchEnabled}
          zoom={mode === 'photo' ? zoom : 0}
          onCameraReady={() => setCameraReady(true)}
          onMountError={(event) => {
            setCameraReady(false);
            setCameraError(event.message || 'Camera unavailable');
          }}
          barcodeScannerSettings={mode === 'barcode' ? {
            barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code39', 'code93', 'code128', 'itf14', 'codabar'],
          } : undefined}
          onBarcodeScanned={mode === 'barcode' && !scanLocked ? handleBarcodeScanned : undefined}
        />
      ) : <View style={[StyleSheet.absoluteFill, styles.cameraFallbackBackground]} />}

      <View pointerEvents="none" style={styles.cameraTopShade} />
      <View pointerEvents="none" style={styles.cameraBottomShade} />

      <View style={styles.cameraHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close camera"
          onPress={onClose}
          style={({ pressed }) => [styles.cameraHeaderButton, pressed && styles.cameraControlPressed]}
        >
          <Close size={24} color="#FFFFFF" />
        </Pressable>

        <PreviewText variant="section" style={styles.cameraTitle}>{title}</PreviewText>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={mode === 'photo' ? `Flash ${flashLabel}` : `Torch ${flashLabel}`}
          onPress={mode === 'photo' ? cyclePhotoFlash : () => setTorchEnabled((value) => !value)}
          style={({ pressed }) => [styles.cameraFlashButton, pressed && styles.cameraControlPressed]}
        >
          <Flash size={19} color="#FFFFFF" />
          <PreviewText variant="caption" style={styles.cameraControlLabel}>{flashLabel}</PreviewText>
        </Pressable>
      </View>

      <View style={styles.cameraStage}>
        {!permission ? (
          <View style={styles.cameraStatusPanel}>
            <ActivityIndicator color="#FFFFFF" />
            <PreviewText variant="caption" style={styles.cameraStatusText}>Preparing camera…</PreviewText>
          </View>
        ) : !permission.granted ? (
          <View style={styles.cameraStatusPanel}>
            <PreviewText variant="label" style={styles.cameraStatusTitle}>Camera access is required</PreviewText>
            <PreviewText variant="caption" style={styles.cameraStatusText}>
              {mode === 'photo'
                ? 'Allow camera access to take a photo, or upload one from your device.'
                : 'Allow camera access to scan, or enter the barcode number below.'}
            </PreviewText>
            {permission.canAskAgain ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Allow camera access"
                onPress={() => void requestPermission()}
                style={({ pressed }) => [styles.cameraPermissionButton, pressed && styles.cameraControlPressed]}
              >
                <PreviewText variant="label" style={styles.cameraPermissionButtonText}>Allow Camera</PreviewText>
              </Pressable>
            ) : null}
          </View>
        ) : cameraError ? (
          <View style={styles.cameraStatusPanel}>
            <PreviewText variant="label" style={styles.cameraStatusTitle}>Camera unavailable</PreviewText>
            <PreviewText variant="caption" style={styles.cameraStatusText}>
              {mode === 'photo'
                ? 'You can still upload a photo from your device.'
                : 'You can still enter the barcode number below.'}
            </PreviewText>
          </View>
        ) : mode === 'photo' ? (
          <View style={styles.photoGuide} accessibilityLabel="Food photo framing guide">
            <View style={[styles.guideCorner, styles.cornerTL]} />
            <View style={[styles.guideCorner, styles.cornerTR]} />
            <View style={[styles.guideCorner, styles.cornerBL]} />
            <View style={[styles.guideCorner, styles.cornerBR]} />
          </View>
        ) : (
          <View style={styles.barcodeGuideWrap}>
            <View style={styles.barcodeGuide} accessibilityLabel="Barcode scan guide">
              <View style={styles.scanLine} />
            </View>
            <PreviewText variant="caption" style={styles.barcodeInstruction}>Align barcode inside the frame</PreviewText>
          </View>
        )}
      </View>

      {mode === 'photo' ? (
        <View style={styles.photoCameraFooter}>
          <View style={styles.zoomControl} accessibilityLabel="Camera zoom">
            {[
              { label: '1×', value: 0 },
              { label: '2×', value: 0.16 },
              { label: '3×', value: 0.32 },
            ].map((preset) => {
              const selected = zoomLabel === preset.label;
              return (
                <Pressable
                  key={preset.label}
                  accessibilityRole="button"
                  accessibilityLabel={`Zoom ${preset.label}`}
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setZoom(preset.value);
                    setZoomLabel(preset.label);
                  }}
                  style={({ pressed }) => [
                    styles.zoomOption,
                    selected && styles.zoomOptionSelected,
                    pressed && styles.cameraControlPressed,
                  ]}
                >
                  <PreviewText variant="caption" style={selected ? styles.zoomOptionTextSelected : styles.zoomOptionText}>{preset.label}</PreviewText>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.cameraControls}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Upload photo"
              onPress={() => void handlePhotoUpload()}
              style={({ pressed }) => [styles.cameraSideControl, pressed && styles.cameraControlPressed]}
            >
              <Gallery size={22} color="#FFFFFF" />
              <PreviewText variant="caption" style={styles.cameraControlLabel}>Upload Photo</PreviewText>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Take photo"
              disabled={!cameraReady || busy}
              onPress={() => void handlePhotoCapture()}
              style={({ pressed }) => [
                styles.captureOuter,
                (!cameraReady || busy) && styles.cameraControlDisabled,
                pressed && styles.capturePressed,
              ]}
            >
              {busy ? <ActivityIndicator color="#111111" /> : <View style={styles.captureInner} />}
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Flip camera"
              onPress={() => {
                setFacing((current) => current === 'back' ? 'front' : 'back');
                setZoom(0);
                setZoomLabel('1×');
              }}
              style={({ pressed }) => [styles.cameraSideControl, pressed && styles.cameraControlPressed]}
            >
              <Flip size={22} color="#FFFFFF" />
              <PreviewText variant="caption" style={styles.cameraControlLabel}>Flip</PreviewText>
            </Pressable>
          </View>

          {statusMessage ? <PreviewText variant="caption" style={styles.cameraFooterStatus}>{statusMessage}</PreviewText> : null}
        </View>
      ) : (
        <View style={styles.barcodeFooter}>
          {statusMessage ? <PreviewText variant="caption" style={styles.barcodeStatus}>{statusMessage}</PreviewText> : null}
          <View style={styles.barcodeEntry}>
            <Barcode size={20} color="#5F6663" />
            <TextInput
              value={barcodeValue}
              onChangeText={(value) => {
                setBarcodeValue(value);
                if (!value.trim()) {
                  setScanLocked(false);
                  setStatusMessage('');
                }
              }}
              accessibilityLabel="Barcode number"
              placeholder="Enter barcode number"
              placeholderTextColor="#8A918E"
              keyboardType="number-pad"
              inputMode="numeric"
              returnKeyType="go"
              maxLength={32}
              onSubmitEditing={submitBarcode}
              style={styles.barcodeInput}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Continue with barcode"
              disabled={!barcodeValue.trim()}
              onPress={submitBarcode}
              style={({ pressed }) => [
                styles.barcodeContinue,
                !barcodeValue.trim() && styles.barcodeContinueDisabled,
                pressed && barcodeValue.trim() && styles.cameraControlPressed,
              ]}
            >
              <Forward size={18} color={barcodeValue.trim() ? '#151918' : '#8A918E'} />
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  overlayRoot: { ...StyleSheet.absoluteFill, zIndex: 5000, justifyContent: 'flex-end' },
  dialogActions: { flexDirection: 'row', gap: previewSpacing.xs },
  composerOverlay: { ...StyleSheet.absoluteFill, zIndex: 5250, alignItems: 'center', justifyContent: 'center', paddingHorizontal: previewSpacing.md, paddingVertical: previewSpacing.lg },
  composerOverlayTopAnchored: { justifyContent: 'flex-start' },
  composerMotion: { width: '100%', alignSelf: 'center' },
  composerMotionInner: { width: '100%', maxHeight: '100%' },
  composerPanel: { width: '100%', maxWidth: 560, maxHeight: '100%', borderRadius: 20, overflow: 'hidden', position: 'relative' },
  composerHandleHitArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: previewControlSizes.minimumTouch,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 10,
    zIndex: 6,
  },
  composerHandle: { width: 42, height: 4, borderRadius: 999 },
  composerTopRightMetadata: { position: 'absolute', top: 8, right: previewSpacing.md, zIndex: 5, alignItems: 'flex-end' },
  detailsPanel: { borderRadius: 22 },
  confirmationPanel: { borderRadius: 22 },
  composerHeader: { minHeight: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: previewSpacing.md },
  compactComposerHeader: { minHeight: 60, paddingHorizontal: previewSpacing.md },
  edgeDismissHeader: { position: 'relative', paddingRight: 60 },
  detailsHeader: { minHeight: 54, paddingHorizontal: previewSpacing.md },
  confirmationHeader: { minHeight: 46, paddingHorizontal: previewSpacing.md, borderBottomWidth: 0 },
  composerTitle: { flex: 1 },
  compactComposerTitle: { fontSize: 20, lineHeight: 24 },
  edgeDismiss: { position: 'absolute', top: 12, right: 12 },
  composerScroll: { flexShrink: 1, minHeight: 0 },
  composerContent: { padding: previewSpacing.md, gap: previewSpacing.sm },
  compactComposerContent: { paddingHorizontal: previewSpacing.md, paddingTop: previewSpacing.xs, paddingBottom: previewSpacing.sm, gap: previewSpacing.xs },
  handleComposerContent: { paddingTop: previewSpacing.xl },
  metadataComposerContent: { paddingTop: previewSpacing.xxl },
  composerContentNoFooter: { paddingBottom: previewSpacing.md },
  detailsContent: { paddingHorizontal: previewSpacing.md, paddingTop: previewSpacing.sm, paddingBottom: previewSpacing.md, gap: previewSpacing.sm },
  confirmationContent: { paddingHorizontal: previewSpacing.md, paddingTop: 0, paddingBottom: previewSpacing.sm, justifyContent: 'center', gap: previewSpacing.sm },
  composerFooter: { padding: previewSpacing.sm, gap: previewSpacing.xs },
  compactComposerFooter: { paddingHorizontal: previewSpacing.md, paddingTop: previewSpacing.xs, paddingBottom: previewSpacing.md },
  confirmationFooter: { borderTopWidth: 0, paddingHorizontal: previewSpacing.md, paddingTop: previewSpacing.xs, paddingBottom: previewSpacing.md },
  confirmationLead: { alignItems: 'center', gap: previewSpacing.xs, paddingTop: 2 },
  confirmationIcon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  confirmationTitle: { textAlign: 'center', fontSize: 22, lineHeight: 27 },
  handle: { width: 44, height: 4, borderRadius: 2 },
  popover: { position: 'absolute', minWidth: 188, borderRadius: previewRadii.md, padding: previewSpacing.xs, zIndex: 5100 },
  popoverRight: { right: previewSpacing.md },
  popoverLeft: { left: previewSpacing.md },
  cameraRoot: {
    ...StyleSheet.absoluteFill,
    zIndex: 5200,
    paddingHorizontal: previewSpacing.md,
    backgroundColor: '#0B0D0C',
    overflow: 'hidden',
  },
  cameraFallbackBackground: { backgroundColor: '#111412' },
  cameraTopShade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 150,
    backgroundColor: 'rgba(0,0,0,0.26)',
  },
  cameraBottomShade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 250,
    backgroundColor: 'rgba(0,0,0,0.34)',
  },
  cameraHeader: {
    zIndex: 2,
    minHeight: previewControlSizes.minimumTouch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cameraHeaderButton: {
    width: previewControlSizes.minimumTouch,
    height: previewControlSizes.minimumTouch,
    borderRadius: previewRadii.pill,
    backgroundColor: 'rgba(17,20,19,0.56)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraTitle: {
    color: '#FFFFFF',
    textAlign: 'center',
    flex: 1,
  },
  cameraFlashButton: {
    minWidth: 60,
    height: previewControlSizes.minimumTouch,
    paddingHorizontal: previewSpacing.xs,
    borderRadius: previewRadii.pill,
    backgroundColor: 'rgba(17,20,19,0.56)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.24)',
    flexDirection: 'row',
    gap: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraControlLabel: { color: '#FFFFFF', textAlign: 'center' },
  cameraControlPressed: { opacity: 0.72 },
  cameraControlDisabled: { opacity: 0.45 },
  cameraStage: {
    zIndex: 1,
    flex: 1,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: previewSpacing.md,
  },
  cameraStatusPanel: {
    width: '88%',
    maxWidth: 420,
    borderRadius: previewRadii.lg,
    padding: previewSpacing.lg,
    backgroundColor: 'rgba(17,20,19,0.78)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    gap: previewSpacing.sm,
  },
  cameraStatusTitle: { color: '#FFFFFF', textAlign: 'center' },
  cameraStatusText: { color: 'rgba(255,255,255,0.76)', textAlign: 'center' },
  cameraPermissionButton: {
    minHeight: previewControlSizes.minimumTouch,
    paddingHorizontal: previewSpacing.md,
    borderRadius: previewRadii.pill,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraPermissionButtonText: { color: '#151918' },
  photoGuide: {
    width: '84%',
    maxWidth: 520,
    height: '64%',
    minHeight: 220,
    position: 'relative',
  },
  guideCorner: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderColor: 'rgba(255,255,255,0.92)',
  },
  cornerTL: { left: 0, top: 0, borderLeftWidth: 2, borderTopWidth: 2, borderTopLeftRadius: 10 },
  cornerTR: { right: 0, top: 0, borderRightWidth: 2, borderTopWidth: 2, borderTopRightRadius: 10 },
  cornerBL: { left: 0, bottom: 0, borderLeftWidth: 2, borderBottomWidth: 2, borderBottomLeftRadius: 10 },
  cornerBR: { right: 0, bottom: 0, borderRightWidth: 2, borderBottomWidth: 2, borderBottomRightRadius: 10 },
  barcodeGuideWrap: {
    width: '100%',
    alignItems: 'center',
    gap: previewSpacing.sm,
  },
  barcodeGuide: {
    width: '88%',
    maxWidth: 560,
    height: 160,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.94)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanLine: { width: '88%', height: 1, backgroundColor: 'rgba(255,255,255,0.72)' },
  barcodeInstruction: { color: 'rgba(255,255,255,0.82)', textAlign: 'center' },
  photoCameraFooter: {
    zIndex: 2,
    alignItems: 'center',
    gap: previewSpacing.sm,
  },
  zoomControl: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 3,
    borderRadius: previewRadii.pill,
    backgroundColor: 'rgba(17,20,19,0.62)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  zoomOption: {
    minWidth: 46,
    height: 32,
    paddingHorizontal: previewSpacing.xs,
    borderRadius: previewRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomOptionSelected: { backgroundColor: '#FFFFFF' },
  zoomOptionText: { color: 'rgba(255,255,255,0.82)' },
  zoomOptionTextSelected: { color: '#151918', fontWeight: '700' },
  cameraControls: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: previewSpacing.xs,
  },
  cameraSideControl: {
    width: 92,
    minHeight: 58,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  captureOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(17,20,19,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#FFFFFF',
  },
  capturePressed: { transform: [{ scale: 0.96 }] },
  cameraFooterStatus: { color: 'rgba(255,255,255,0.82)', textAlign: 'center' },
  barcodeFooter: {
    zIndex: 2,
    width: '100%',
    gap: previewSpacing.xs,
  },
  barcodeStatus: {
    color: 'rgba(255,255,255,0.82)',
    textAlign: 'center',
    minHeight: 18,
  },
  barcodeEntry: {
    width: '100%',
    minHeight: 56,
    borderRadius: previewRadii.pill,
    backgroundColor: 'rgba(250,251,250,0.96)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(17,20,19,0.16)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: previewSpacing.xs,
    paddingLeft: previewSpacing.md,
    paddingRight: 5,
  },
  barcodeInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    color: '#151918',
    fontSize: 16,
    paddingVertical: 0,
    outlineStyle: 'none',
  } as any,
  barcodeContinue: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(17,20,19,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  barcodeContinueDisabled: { backgroundColor: '#EFF1F0' },

});
