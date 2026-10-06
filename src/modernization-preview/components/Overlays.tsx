import { createElement, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Animated, BackHandler, Image, Modal, PanResponder, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import Reanimated, { FadeIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { CameraView, useCameraPermissions, type BarcodeScanningResult, type CameraType } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { previewControlSizes, previewModalGeometry, previewRadii, previewSpacing } from '../foundation/tokens';
import { useVisualKeyboardViewport } from '../foundation/useVisualKeyboardViewport';
import { usePreviewMotion } from '../foundation/motion';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { processPreviewAssistedEntry } from '../assisted/previewAssistedProcessing';
import type { PreviewAssistedFoodDraft } from '../state/types';
import {
  CAMERA_FACING_MODES,
  buildCameraZoomPresets,
  getCameraTorchState,
  runCameraCaptureFlash,
} from '../../components/ui/cameraHardwareControls';
import {
  applyScannerCameraZoom,
  getScannerCameraZoomCapabilities,
  startScannerCameraStream,
} from '../../features/assisted-entry/scannerCameraAccess';
import { captureFoodScanImageFileFromVideo } from '../../lib/images/imageUtility';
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
  minHeight?: number;
  contentFill?: boolean;
  viewportHeightOverride?: number;
  fixedTop?: number;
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
  minHeight,
  contentFill = false,
  viewportHeightOverride,
  fixedTop,
}: CenteredModalShellProps) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const { height: viewportHeight } = useWindowDimensions();
  const dragY = useRef(new Animated.Value(0)).current;
  const [anchoredTop, setAnchoredTop] = useState<number | null>(null);
  const effectiveViewportHeight = viewportHeightOverride ?? viewportHeight;
  const normalMaxHeight = Math.max(
    previewModalGeometry.minimumHeight,
    Math.min(
      effectiveViewportHeight - previewSpacing.lg * 2,
      Math.round(effectiveViewportHeight * previewModalGeometry.normalMaxHeightRatio),
    ),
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
        (fixedTop !== undefined || (preserveTopOnResize && anchoredTop !== null)) && styles.composerOverlayTopAnchored,
        { pointerEvents: 'box-none' },
      ]}>
        {dim ? <Pressable accessibilityLabel="Dismiss modal" onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: scrim }]} /> : null}
        <Animated.View
          onLayout={(event) => {
            if (fixedTop !== undefined || !preserveTopOnResize || anchoredTop !== null) return;
            const initialHeight = event.nativeEvent.layout.height;
            if (initialHeight <= 0) return;
            setAnchoredTop(Math.max(previewSpacing.lg, (viewportHeight - initialHeight) / 2));
          }}
          style={[
            styles.composerMotion,
            fixedTop !== undefined && {
              marginTop: Math.max(0, fixedTop - previewSpacing.lg),
            },
            fixedTop === undefined && preserveTopOnResize && anchoredTop !== null && {
              marginTop: Math.max(0, anchoredTop - previewSpacing.lg),
            },
            {
              maxWidth,
              maxHeight: normalMaxHeight,
              minHeight: minHeight !== undefined ? Math.min(minHeight, normalMaxHeight) : undefined,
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
                minHeight !== undefined && { minHeight: Math.min(minHeight, normalMaxHeight) },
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
                style={[styles.composerScroll, contentFill && styles.composerScrollFill]}
                contentContainerStyle={[
                  styles.composerContent,
                  contentFill && styles.composerContentFill,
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

const CAMERA_LENS_OPTION_WIDTH = 58;
const CAMERA_ZOOM_OPTION_WIDTH = 48;
const CAMERA_ZOOM_INDICATOR_WIDTH = 42;
const CAMERA_ZOOM_INDICATOR_LEFT = 5;
const PHOTO_CAMERA_BASELINE_FOOTER_HEIGHT = 140;

type CameraLensOption = {
  id: string;
  label: string;
};

type CameraZoomOption = {
  id: string;
  label: string;
  zoomValue: number;
};

type BrowserZoomCapability = {
  supported: boolean;
  min: number;
  max: number;
  current: number;
};

function buildBrowserZoomOptions(capability: BrowserZoomCapability | null): CameraZoomOption[] {
  if (!capability?.supported || capability.max <= capability.min) return [];

  return buildCameraZoomPresets(capability, capability.current).map((preset: { label: string; value: number }) => ({
    id: `zoom-${preset.value}`,
    label: preset.label.replace('x', '×'),
    zoomValue: preset.value,
  }));
}

function normalizeLensLabel(deviceType: string) {
  const value = deviceType.toLowerCase();
  if (value.includes('ultra')) return 'Ultra Wide';
  if (value.includes('tele')) return 'Tele';
  if (value.includes('true depth') || value.includes('truedepth')) return 'Front';
  if (value.includes('wide')) return 'Wide';
  return 'Camera';
}

function CameraGuideFrame({ compact = false, label }: { compact?: boolean; label: string }) {
  const compactCorner = compact ? styles.barcodeGuideCorner : undefined;
  return (
    <View style={compact ? styles.barcodeGuide : styles.photoGuide} accessibilityLabel={label}>
      <View style={[styles.guideCorner, compactCorner, styles.cornerTL]} />
      <View style={[styles.guideCorner, compactCorner, styles.cornerTR]} />
      <View style={[styles.guideCorner, compactCorner, styles.cornerBL]} />
      <View style={[styles.guideCorner, compactCorner, styles.cornerBR]} />
    </View>
  );
}

export function CameraCaptureShell({
  mode,
  onClose,
  onComplete,
}: {
  mode: 'photo' | 'barcode';
  onClose: () => void;
  onComplete: (draft: PreviewAssistedFoodDraft) => void;
}) {
  useOverlayDismiss(onClose);
  const insets = useSafeAreaInsets();
  const { height: cameraViewportHeight, width: cameraViewportWidth } = useWindowDimensions();
  const keyboardViewport = useVisualKeyboardViewport(cameraViewportHeight);
  const [cameraLayoutViewport, setCameraLayoutViewport] = useState(() => ({
    height: cameraViewportHeight,
    width: cameraViewportWidth,
  }));
  const cameraRef = useRef<CameraView>(null);
  const webVideoRef = useRef<any>(null);
  const webPhotoSessionRef = useRef<any>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [busy, setBusy] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [processingPhotoUri, setProcessingPhotoUri] = useState('');
  const [processingBarcode, setProcessingBarcode] = useState('');
  const [barcodeValue, setBarcodeValue] = useState('');
  const [scanLocked, setScanLocked] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [lensOptions, setLensOptions] = useState<CameraLensOption[]>([]);
  const [selectedLens, setSelectedLens] = useState<string | undefined>(undefined);
  const [browserZoomCapability, setBrowserZoomCapability] = useState<BrowserZoomCapability | null>(null);
  const [cameraZoom, setCameraZoom] = useState(0);
  const [selectedZoomId, setSelectedZoomId] = useState('');
  const [photoFlashSupported, setPhotoFlashSupported] = useState(Platform.OS !== 'web');
  const [cameraHeaderHeight, setCameraHeaderHeight] = useState(previewControlSizes.minimumTouch);
  const [cameraFooterHeight, setCameraFooterHeight] = useState(mode === 'photo' ? 140 : 60);
  const [barcodeFooterHeight, setBarcodeFooterHeight] = useState(58);
  const [barcodeInputFocused, setBarcodeInputFocused] = useState(false);
  const lensIndicatorIndex = useSharedValue(0);
  const Close = previewIcons.close;
  const FlashIcon = mode === 'photo'
    ? (flashEnabled ? previewIcons.cameraFlashOn : previewIcons.cameraFlashOff)
    : (torchEnabled ? previewIcons.cameraTorchOn : previewIcons.cameraTorchOff);
  const Gallery = previewIcons.cameraGallery;
  const Flip = previewIcons.cameraFlip;
  const Barcode = previewIcons.barcode;
  const Forward = previewIcons.forward;
  const processingMessage = 'Processing, please wait…';
  const useBrowserPhotoCamera = mode === 'photo' && Platform.OS === 'web';

  const lensIndicatorStyle = useAnimatedStyle(() => ({
    transform: [{
      translateX: lensIndicatorIndex.value * (Platform.OS === 'web' ? CAMERA_ZOOM_OPTION_WIDTH : CAMERA_LENS_OPTION_WIDTH),
    }],
  }));

  useEffect(() => {
    setCameraLayoutViewport((current) => {
      const orientationChanged = Math.abs(cameraViewportWidth - current.width) > 80;
      if (orientationChanged) {
        return { height: cameraViewportHeight, width: cameraViewportWidth };
      }
      if (cameraViewportHeight > current.height) {
        return { ...current, height: cameraViewportHeight };
      }
      return current;
    });
  }, [cameraViewportHeight, cameraViewportWidth]);

  const refreshLensOptions = useCallback(async () => {
    if (mode !== 'photo' || Platform.OS !== 'ios' || !cameraRef.current) {
      setLensOptions([]);
      setSelectedLens(undefined);
      lensIndicatorIndex.value = 0;
      return;
    }
    try {
      const lenses = await cameraRef.current.getAvailableLensesAsync();
      const normalized = lenses
        .map((deviceType) => ({ id: deviceType, label: normalizeLensLabel(deviceType) }))
        .filter((item, index, array) => item.id && array.findIndex((candidate) => candidate.id === item.id) === index)
        .sort((a, b) => {
          const rank = (label: string) => label === 'Ultra Wide' ? 0 : label === 'Wide' ? 1 : label === 'Tele' ? 2 : 3;
          return rank(a.label) - rank(b.label);
        })
        .slice(0, 4);
      setLensOptions(normalized);
      if (!normalized.length) {
        setSelectedLens(undefined);
        lensIndicatorIndex.value = 0;
        return;
      }
      const defaultIndex = Math.max(0, normalized.findIndex((item) => item.label === 'Wide'));
      setSelectedLens(normalized[defaultIndex].id);
      lensIndicatorIndex.value = defaultIndex;
    } catch {
      setLensOptions([]);
      setSelectedLens(undefined);
      lensIndicatorIndex.value = 0;
    }
  }, [lensIndicatorIndex, mode]);

  useEffect(() => {
    if (!useBrowserPhotoCamera || !permission?.granted || processing) {
      webPhotoSessionRef.current?.stop?.();
      webPhotoSessionRef.current = null;
      if (useBrowserPhotoCamera) {
        setCameraReady(false);
        setPhotoFlashSupported(false);
      }
      return undefined;
    }

    let active = true;
    setCameraReady(false);
    setCameraError('');
    setBrowserZoomCapability(null);
    setSelectedZoomId('');
    setPhotoFlashSupported(false);

    const startWebPhotoCamera = async () => {
      try {
        const session = await startScannerCameraStream({
          videoElement: webVideoRef.current,
          facingMode: facing === 'back' ? CAMERA_FACING_MODES.environment : CAMERA_FACING_MODES.user,
        });
        if (!active) {
          session.stop?.();
          return;
        }

        webPhotoSessionRef.current = session;
        const capability = getScannerCameraZoomCapabilities(session.stream);
        const options = buildBrowserZoomOptions(capability);
        const nearestIndex = Math.max(0, options.findIndex((option) => Math.abs(option.zoomValue - capability.current) < 0.05));
        setBrowserZoomCapability(capability);
        setSelectedZoomId(options[nearestIndex]?.id || options[0]?.id || '');
        lensIndicatorIndex.value = nearestIndex;
        setPhotoFlashSupported(Boolean(getCameraTorchState(session.stream).supported));
        setCameraReady(true);
      } catch (error) {
        if (!active) return;
        setCameraReady(false);
        setPhotoFlashSupported(false);
        setCameraError(String((error as Error | null)?.message || 'Camera unavailable'));
      }
    };

    void startWebPhotoCamera();

    return () => {
      active = false;
      webPhotoSessionRef.current?.stop?.();
      webPhotoSessionRef.current = null;
    };
  }, [facing, lensIndicatorIndex, permission?.granted, processing, useBrowserPhotoCamera]);

  useEffect(() => {
    if (!cameraReady || mode !== 'photo' || Platform.OS !== 'ios') return;
    void refreshLensOptions();
  }, [cameraReady, facing, mode, refreshLensOptions]);
  const finishPhotoProcessing = useCallback(async (photoUri: string) => {
    setProcessingPhotoUri(photoUri);
    setProcessingBarcode('');
    setProcessing(true);
    setBusy(true);
    setStatusMessage('');
    try {
      const draft = await processPreviewAssistedEntry({ mode: 'photo', photoUri });
      onComplete(draft);
    } catch {
      setProcessing(false);
      setStatusMessage('We could not scan this photo. Please try again.');
    } finally {
      setBusy(false);
    }
  }, [onComplete]);

  const captureBarcodeBackdrop = useCallback(async () => {
    if (!cameraReady || !cameraRef.current) return '';
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.72 });
      return photo?.uri || '';
    } catch {
      return '';
    }
  }, [cameraReady]);

  const finishBarcodeProcessing = useCallback(async (rawBarcode: string) => {
    const barcode = rawBarcode.replace(/[^0-9]/g, '').slice(0, 32);
    if (barcode.length < 6 || processing || busy) {
      if (barcode.length > 0 && barcode.length < 6) setStatusMessage('Enter a valid barcode.');
      return;
    }

    setBarcodeValue(barcode);
    setScanLocked(true);
    setBusy(true);
    setStatusMessage('');

    const backdropUri = await captureBarcodeBackdrop();
    setProcessingBarcode(barcode);
    setProcessingPhotoUri(backdropUri);
    setProcessing(true);

    try {
      const draft = await processPreviewAssistedEntry({ mode: 'barcode', barcode });
      onComplete(draft);
    } catch {
      setProcessing(false);
      setScanLocked(false);
      setStatusMessage('We could not find this barcode. Check the number and try again.');
    } finally {
      setBusy(false);
    }
  }, [busy, captureBarcodeBackdrop, onComplete, processing]);

  const handlePhotoCapture = async () => {
    if (!cameraReady || busy || processing) return;
    setBusy(true);
    setStatusMessage('');
    try {
      if (useBrowserPhotoCamera) {
        const session = webPhotoSessionRef.current;
        const videoElement = webVideoRef.current;
        if (!session?.stream || !videoElement) throw new Error('Camera is not ready.');
        const file = await runCameraCaptureFlash(
          session.stream,
          flashEnabled && photoFlashSupported,
          () => captureFoodScanImageFileFromVideo(videoElement),
        );
        const photoUri = URL.createObjectURL(file);
        await finishPhotoProcessing(photoUri);
        return;
      }

      if (!cameraRef.current) throw new Error('Camera is not ready.');
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.9 });
      if (!photo?.uri) throw new Error('Camera did not return a photo.');
      await finishPhotoProcessing(photo.uri);
    } catch {
      setStatusMessage('Could not capture the photo. Please try again.');
      setBusy(false);
    }
  };

  const handlePhotoUpload = async () => {
    if (busy || processing) return;
    setBusy(true);
    setStatusMessage('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        allowsMultipleSelection: false,
        quality: 1,
      });
      const asset = !result.canceled ? result.assets?.[0] : undefined;
      if (asset?.uri) await finishPhotoProcessing(asset.uri);
      else setBusy(false);
    } catch {
      setBusy(false);
      setStatusMessage('Could not open your photo library.');
    }
  };

  const handleBarcodeScanned = (result: BarcodeScanningResult) => {
    const value = result.data.replace(/[^0-9]/g, '').slice(0, 32);
    if (!value || scanLocked || busy || processing) return;
    setBarcodeValue(value);
    setScanLocked(true);
    void finishBarcodeProcessing(value);
  };

  const cameraAvailable = Boolean(permission?.granted && !cameraError && !processing);
  const browserZoomOptions = buildBrowserZoomOptions(browserZoomCapability);
  const showNativeLensControl = mode === 'photo' && Platform.OS === 'ios' && lensOptions.length > 1;
  const showWebZoomControl = useBrowserPhotoCamera && browserZoomOptions.length > 1;
  const photoFlashDisabled = mode === 'photo' && (facing === 'front' || (Platform.OS === 'web' && !photoFlashSupported));
  const cameraTopOffset = Math.max(insets.top + 8, 20);
  const cameraBottomOffset = Math.max(insets.bottom + 12, 20);
  const cameraChromeGap = previewSpacing.md;
  const stableCameraViewportHeight = mode === 'barcode'
    ? cameraLayoutViewport.height
    : cameraViewportHeight;
  const barcodeViewportExtension = mode === 'barcode'
    ? Math.max(0, stableCameraViewportHeight - cameraViewportHeight)
    : 0;
  const cameraLayoutFooterHeight = mode === 'photo'
    ? cameraFooterHeight
    : PHOTO_CAMERA_BASELINE_FOOTER_HEIGHT;
  const cameraMaxShadeDepth = Math.max(96, Math.floor((stableCameraViewportHeight - 280) / 2));
  const cameraShadeDepth = Math.min(
    cameraMaxShadeDepth,
    Math.max(
      cameraTopOffset + cameraHeaderHeight + cameraChromeGap,
      cameraBottomOffset + cameraLayoutFooterHeight + cameraChromeGap,
    ),
  );
  const barcodeFooterCenteredBottom = Math.max(0, (cameraShadeDepth - barcodeFooterHeight) / 2);
  const barcodeFooterBottom = barcodeInputFocused && keyboardViewport.keyboardVisible
    ? keyboardViewport.keyboardInset + previewSpacing.sm
    : barcodeFooterCenteredBottom;
  const barcodeViewportCompensation = mode === 'barcode'
    ? keyboardViewport.viewportOffsetTop
    : 0;

  if (processing) {
    return (
      <View
        style={[
          styles.cameraProcessingRoot,
          {
            paddingTop: Math.max(insets.top + 8, 20),
            paddingBottom: Math.max(insets.bottom + 12, 20),
          },
        ]}
        accessibilityLabel={processingMessage}
      >
        {processingPhotoUri ? (
          <Image source={{ uri: processingPhotoUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        ) : <View style={[StyleSheet.absoluteFill, styles.barcodeProcessingBackground]} />}
        <View style={styles.processingDim} />

        {mode === 'barcode' ? (
          <View style={styles.barcodeProcessingOverlay}>
            <Barcode size={68} color="rgba(255,255,255,0.72)" />
            <PreviewText variant="label" style={styles.barcodeProcessingNumber}>{processingBarcode}</PreviewText>
          </View>
        ) : null}

        <View style={[styles.processingStatusWrap, { top: Math.max(insets.top + 14, 22) }]}>
          <ActivityIndicator size="small" color="#FFFFFF" />
          <PreviewText variant="label" style={styles.processingTitle}>{processingMessage}</PreviewText>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.cameraRoot,
        mode === 'barcode' && {
          bottom: -barcodeViewportExtension,
          transform: [{ translateY: barcodeViewportCompensation }],
        },
      ]}
      accessibilityLabel={`${mode === 'photo' ? 'Photo' : 'Barcode'} camera view`}
    >
      {cameraAvailable ? (
        useBrowserPhotoCamera ? (
          createElement('video', {
            ref: webVideoRef,
            autoPlay: true,
            muted: true,
            playsInline: true,
            'aria-label': 'Photo camera preview',
            style: {
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              backgroundColor: '#111412',
            },
          })
        ) : (
          <CameraView
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            facing={facing}
            selectedLens={Platform.OS === 'ios' ? selectedLens : undefined}
            flash={mode === 'photo' && flashEnabled ? 'on' : 'off'}
            enableTorch={mode === 'barcode' && torchEnabled}
            zoom={mode === 'photo' ? cameraZoom : 0}
            onCameraReady={() => {
              setCameraReady(true);
            }}
            onMountError={(event) => {
              setCameraReady(false);
              setCameraError(event.message || 'Camera unavailable');
            }}
            barcodeScannerSettings={mode === 'barcode' ? {
              barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code39', 'code93', 'code128', 'itf14', 'codabar'],
            } : undefined}
            onBarcodeScanned={mode === 'barcode' && !scanLocked ? handleBarcodeScanned : undefined}
          />
        )
      ) : <View style={[StyleSheet.absoluteFill, styles.cameraFallbackBackground]} />}

      <View pointerEvents="none" style={[styles.cameraTopShade, { height: cameraShadeDepth }]} />
      <View pointerEvents="none" style={[styles.cameraBottomShade, { height: cameraShadeDepth }]} />

      <View
        style={[styles.cameraHeader, { top: cameraTopOffset }]}
        onLayout={(event) => setCameraHeaderHeight(event.nativeEvent.layout.height)}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close camera"
          onPress={onClose}
          style={({ pressed }) => [styles.cameraIconButton, pressed && styles.cameraControlPressed]}
        >
          <Close size={24} color="#FFFFFF" />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={mode === 'photo'
            ? `Turn photo flash ${flashEnabled ? 'off' : 'on'}`
            : `Turn flashlight ${torchEnabled ? 'off' : 'on'}`}
          accessibilityState={{ disabled: photoFlashDisabled }}
          disabled={photoFlashDisabled}
          onPress={mode === 'photo'
            ? () => setFlashEnabled((value) => !value)
            : () => setTorchEnabled((value) => !value)}
          style={({ pressed }) => [
            styles.cameraIconButton,
            photoFlashDisabled && styles.cameraControlDisabled,
            pressed && styles.cameraControlPressed,
          ]}
        >
          <FlashIcon size={22} color="#FFFFFF" />
        </Pressable>
      </View>

      <View style={[styles.cameraStage, { top: cameraShadeDepth, bottom: cameraShadeDepth }]}>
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
                ? 'Allow camera access to take a photo, or choose one from your device.'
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
                ? 'You can still choose a photo from your device.'
                : 'You can still enter the barcode number below.'}
            </PreviewText>
          </View>
        ) : mode === 'photo' ? (
          <CameraGuideFrame label="Food photo framing guide" />
        ) : (
          <View style={styles.barcodeGuideWrap}>
            <CameraGuideFrame compact label="Barcode scan guide" />
          </View>
        )}
      </View>

      {mode === 'photo' ? (
        <View
          style={[styles.photoCameraFooter, { bottom: cameraBottomOffset }]}
          onLayout={(event) => setCameraFooterHeight(event.nativeEvent.layout.height)}
        >
          {showNativeLensControl ? (
            <View
              style={[styles.zoomControl, { width: lensOptions.length * CAMERA_LENS_OPTION_WIDTH + 6 }]}
              accessibilityLabel="Camera lenses"
            >
              <Reanimated.View
                pointerEvents="none"
                style={[styles.zoomIndicator, { width: CAMERA_LENS_OPTION_WIDTH }, lensIndicatorStyle]}
              />
              {lensOptions.map((option, index) => {
                const selected = selectedLens === option.id;
                return (
                  <Pressable
                    key={option.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Use ${option.label} camera lens`}
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setSelectedLens(option.id);
                      setCameraZoom(0);
                      lensIndicatorIndex.value = withTiming(index, { duration: 180 });
                    }}
                    style={({ pressed }) => [styles.zoomOption, { width: CAMERA_LENS_OPTION_WIDTH }, pressed && styles.cameraControlPressed]}
                  >
                    <PreviewText variant="caption" style={selected ? styles.zoomOptionTextSelected : styles.zoomOptionText}>{option.label}</PreviewText>
                  </Pressable>
                );
              })}
            </View>
          ) : showWebZoomControl ? (
            <View
              style={[styles.zoomControl, { width: browserZoomOptions.length * CAMERA_ZOOM_OPTION_WIDTH + 4 }]}
              accessibilityLabel="Camera zoom"
            >
              <Reanimated.View
                pointerEvents="none"
                style={[
                  styles.zoomIndicator,
                  { width: CAMERA_ZOOM_INDICATOR_WIDTH, left: CAMERA_ZOOM_INDICATOR_LEFT },
                  lensIndicatorStyle,
                ]}
              />
              {browserZoomOptions.map((option, index) => {
                const selected = selectedZoomId === option.id;
                return (
                  <Pressable
                    key={option.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Zoom ${option.label}`}
                    accessibilityState={{ selected }}
                    onPress={() => {
                      const stream = webPhotoSessionRef.current?.stream;
                      if (!stream) return;
                      void applyScannerCameraZoom(stream, option.zoomValue).then((applied) => {
                        if (!applied) return;
                        setSelectedZoomId(option.id);
                        lensIndicatorIndex.value = withTiming(index, { duration: 180 });
                      });
                    }}
                    style={({ pressed }) => [styles.zoomOption, { width: CAMERA_ZOOM_OPTION_WIDTH }, pressed && styles.cameraControlPressed]}
                  >
                    <PreviewText variant="caption" style={selected ? styles.zoomOptionTextSelected : styles.zoomOptionText}>{option.label}</PreviewText>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          <View style={styles.cameraControls}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Choose photo from library"
              onPress={() => void handlePhotoUpload()}
              style={({ pressed }) => [styles.cameraIconButton, pressed && styles.cameraControlPressed]}
            >
              <Gallery size={23} color="#FFFFFF" />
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
                setSelectedLens(undefined);
                setLensOptions([]);
                setBrowserZoomCapability(null);
                setCameraZoom(0);
                setSelectedZoomId('');
                setFlashEnabled(false);
                setPhotoFlashSupported(Platform.OS !== 'web');
                lensIndicatorIndex.value = 0;
              }}
              style={({ pressed }) => [styles.cameraIconButton, pressed && styles.cameraControlPressed]}
            >
              <Flip size={23} color="#FFFFFF" />
            </Pressable>
          </View>

          {statusMessage ? <PreviewText variant="caption" style={styles.cameraFooterStatus}>{statusMessage}</PreviewText> : null}
        </View>
      ) : (
        <View
          style={[styles.barcodeFooter, { bottom: barcodeFooterBottom }]}
          onLayout={(event) => setBarcodeFooterHeight(event.nativeEvent.layout.height)}
        >
          {statusMessage ? <PreviewText variant="caption" style={styles.barcodeStatus}>{statusMessage}</PreviewText> : null}
          <View style={styles.barcodeEntry}>
            <Barcode size={20} color="rgba(255,255,255,0.76)" />
            <TextInput
              value={barcodeValue}
              onFocus={() => setBarcodeInputFocused(true)}
              onBlur={() => setBarcodeInputFocused(false)}
              onChangeText={(value) => {
                const normalized = value.replace(/[^0-9]/g, '').slice(0, 32);
                setBarcodeValue(normalized);
                setScanLocked(false);
                setStatusMessage('');
              }}
              accessibilityLabel="Barcode number"
              placeholder="Enter barcode number"
              placeholderTextColor="rgba(255,255,255,0.48)"
              keyboardType="number-pad"
              inputMode="numeric"
              returnKeyType="go"
              maxLength={32}
              onSubmitEditing={() => void finishBarcodeProcessing(barcodeValue)}
              style={styles.barcodeInput}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Send barcode"
              disabled={barcodeValue.trim().length < 6 || busy}
              onPress={() => void finishBarcodeProcessing(barcodeValue)}
              style={({ pressed }) => [
                styles.barcodeContinue,
                barcodeValue.trim().length < 6 && styles.barcodeContinueDisabled,
                pressed && barcodeValue.trim().length >= 6 && styles.cameraControlPressed,
              ]}
            >
              <Forward size={18} color={barcodeValue.trim().length >= 6 ? '#FFFFFF' : 'rgba(255,255,255,0.38)'} />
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
  composerScrollFill: { flexGrow: 1 },
  composerContent: { padding: previewSpacing.md, gap: previewSpacing.sm },
  composerContentFill: { flexGrow: 1 },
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
    backgroundColor: '#0B0D0C',
    overflow: 'hidden',
  },
  cameraProcessingRoot: {
    ...StyleSheet.absoluteFill,
    zIndex: 5200,
    backgroundColor: '#0B0D0C',
    overflow: 'hidden',
  },
  cameraFallbackBackground: { backgroundColor: '#111412' },
  cameraTopShade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.24)',
  },
  cameraBottomShade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.34)',
  },
  cameraHeader: {
    position: 'absolute',
    left: previewSpacing.md,
    right: previewSpacing.md,
    zIndex: 2,
    minHeight: previewControlSizes.minimumTouch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cameraIconButton: {
    width: previewControlSizes.minimumTouch,
    height: previewControlSizes.minimumTouch,
    borderRadius: previewRadii.pill,
    backgroundColor: 'rgba(17,20,19,0.58)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraControlPressed: { opacity: 0.72 },
  cameraControlDisabled: { opacity: 0.45 },
  cameraStage: {
    position: 'absolute',
    left: previewSpacing.md,
    right: previewSpacing.md,
    zIndex: 1,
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
  },
  barcodeGuide: {
    width: '86%',
    maxWidth: 520,
    height: 124,
    position: 'relative',
  },
  barcodeGuideCorner: { width: 24, height: 24 },
  photoCameraFooter: {
    position: 'absolute',
    left: previewSpacing.md,
    right: previewSpacing.md,
    zIndex: 2,
    alignItems: 'center',
    gap: previewSpacing.sm,
  },
  zoomControl: {
    height: 30,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 2,
    borderRadius: previewRadii.pill,
    backgroundColor: 'rgba(17,20,19,0.48)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.18)',
    overflow: 'hidden',
    position: 'relative',
  },
  zoomIndicator: {
    position: 'absolute',
    left: 2,
    top: 2,
    bottom: 2,
    borderRadius: previewRadii.pill,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  zoomOption: {
    height: 26,
    borderRadius: previewRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  zoomOptionText: { color: 'rgba(255,255,255,0.62)' },
  zoomOptionTextSelected: { color: '#FFFFFF' },
  cameraControls: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: previewSpacing.xs,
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
    position: 'absolute',
    left: previewSpacing.md,
    right: previewSpacing.md,
    zIndex: 2,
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
    backgroundColor: 'rgba(17,20,19,0.72)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.24)',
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
    color: '#FFFFFF',
    fontSize: 16,
    paddingVertical: 0,
    outlineStyle: 'none',
  } as any,
  barcodeContinue: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.20)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  barcodeContinueDisabled: { opacity: 0.52 },
  barcodeProcessingBackground: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#171A18',
  },
  barcodeProcessingOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '38%',
    zIndex: 2,
    alignItems: 'center',
    gap: previewSpacing.sm,
  },
  barcodeProcessingNumber: { color: 'rgba(255,255,255,0.76)', textAlign: 'center' },
  processingDim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(7,9,8,0.58)' },
  processingStatusWrap: {
    position: 'absolute',
    left: previewSpacing.md,
    right: previewSpacing.md,
    zIndex: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: previewSpacing.xs,
  },
  processingTitle: { color: '#FFFFFF', textAlign: 'center' },

});
