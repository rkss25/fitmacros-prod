import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Animated, BackHandler, Image, Modal, PanResponder, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import Reanimated, { FadeIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { CameraView, useCameraPermissions, type BarcodeScanningResult, type CameraType } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { previewControlSizes, previewModalGeometry, previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewMotion } from '../foundation/motion';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { processPreviewAssistedEntry } from '../assisted/previewAssistedProcessing';
import type { PreviewAssistedFoodDraft } from '../state/types';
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

const CAMERA_LENS_OPTION_WIDTH = 74;

type CameraLensOption = {
  id: string;
  label: string;
};

type CameraZoomOption = {
  id: string;
  label: string;
  normalizedZoom: number;
};

type BrowserZoomCapability = {
  min: number;
  max: number;
  current: number;
};

type BrowserCameraStream = {
  getVideoTracks?: () => Array<{
    getCapabilities?: () => { zoom?: { min?: number; max?: number } };
    getSettings?: () => { zoom?: number };
  }>;
  getTracks?: () => Array<{ stop?: () => void }>;
};

function formatZoomFactor(value: number) {
  const rounded = Math.round(value * 10) / 10;
  return `${String(rounded).replace(/\.0$/, '')}×`;
}

function buildBrowserZoomOptions(capability: BrowserZoomCapability | null): CameraZoomOption[] {
  if (!capability || capability.max <= capability.min) {
    return [
      { id: 'zoom-min', label: 'Min', normalizedZoom: 0 },
      { id: 'zoom-mid', label: 'Mid', normalizedZoom: 0.5 },
      { id: 'zoom-max', label: 'Max', normalizedZoom: 1 },
    ];
  }

  const candidates = [capability.min, 2, 3, capability.max]
    .filter((value) => value >= capability.min && value <= capability.max)
    .filter((value, index, values) => values.findIndex((candidate) => Math.abs(candidate - value) < 0.05) === index)
    .slice(0, 4);

  return candidates.map((value) => ({
    id: `zoom-${value}`,
    label: formatZoomFactor(value),
    normalizedZoom: (value - capability.min) / (capability.max - capability.min),
  }));
}

async function readBrowserZoomCapability(facing: CameraType): Promise<BrowserZoomCapability | null> {
  if (Platform.OS !== 'web') return null;
  const browserNavigator = (globalThis as typeof globalThis & {
    navigator?: {
      mediaDevices?: {
        getUserMedia?: (constraints: unknown) => Promise<BrowserCameraStream>;
      };
    };
  }).navigator;
  if (!browserNavigator?.mediaDevices?.getUserMedia) return null;

  let stream: BrowserCameraStream | null = null;
  try {
    stream = await browserNavigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: facing === 'back' ? 'environment' : 'user' } },
    });
    const track = stream.getVideoTracks?.()[0];
    const zoom = track?.getCapabilities?.().zoom;
    if (!zoom || !Number.isFinite(zoom.min) || !Number.isFinite(zoom.max)) return null;
    const min = Number(zoom.min);
    const max = Number(zoom.max);
    const current = Number(track?.getSettings?.().zoom);
    return {
      min,
      max,
      current: Number.isFinite(current) ? Math.min(max, Math.max(min, current)) : min,
    };
  } catch {
    return null;
  } finally {
    stream?.getTracks?.().forEach((track) => track.stop?.());
  }
}

function normalizeLensLabel(deviceType: string) {
  const value = deviceType.toLowerCase();
  if (value.includes('ultra')) return 'Ultra Wide';
  if (value.includes('tele')) return 'Tele';
  if (value.includes('true depth') || value.includes('truedepth')) return 'Front';
  if (value.includes('wide')) return 'Wide';
  return 'Camera';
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
  const cameraRef = useRef<CameraView>(null);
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
  const [processingMessageIndex, setProcessingMessageIndex] = useState(0);
  const [barcodeValue, setBarcodeValue] = useState('');
  const [scanLocked, setScanLocked] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [lensOptions, setLensOptions] = useState<CameraLensOption[]>([]);
  const [selectedLens, setSelectedLens] = useState<string | undefined>(undefined);
  const [browserZoomCapability, setBrowserZoomCapability] = useState<BrowserZoomCapability | null>(null);
  const [cameraZoom, setCameraZoom] = useState(0);
  const [selectedZoomId, setSelectedZoomId] = useState('zoom-min');
  const lensIndicatorIndex = useSharedValue(0);
  const Close = previewIcons.close;
  const FlashIcon = (mode === 'photo' ? flashEnabled : torchEnabled) ? previewIcons.cameraFlashOn : previewIcons.cameraFlashOff;
  const Gallery = previewIcons.cameraGallery;
  const Flip = previewIcons.cameraFlip;
  const Barcode = previewIcons.barcode;
  const Forward = previewIcons.forward;
  const title = mode === 'photo' ? 'Photo' : 'Barcode';
  const processingMessages = mode === 'photo'
    ? ['Scanning your meal…', 'Identifying foods and portions…', 'Estimating nutrition…']
    : ['Looking up this product…', 'Reading serving and nutrition details…', 'Almost ready…'];

  const lensIndicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: lensIndicatorIndex.value * CAMERA_LENS_OPTION_WIDTH }],
  }));

  useEffect(() => {
    if (!processing) {
      setProcessingMessageIndex(0);
      return undefined;
    }
    const timer = setInterval(() => {
      setProcessingMessageIndex((current) => Math.min(current + 1, processingMessages.length - 1));
    }, 850);
    return () => clearInterval(timer);
  }, [processing, processingMessages.length]);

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

  const refreshBrowserZoomCapability = useCallback(async () => {
    if (mode !== 'photo' || Platform.OS !== 'web') {
      setBrowserZoomCapability(null);
      setCameraZoom(0);
      setSelectedZoomId('zoom-min');
      return;
    }

    const capability = await readBrowserZoomCapability(facing);
    const options = buildBrowserZoomOptions(capability);
    const current = capability && capability.max > capability.min
      ? (capability.current - capability.min) / (capability.max - capability.min)
      : 0;
    const nearestIndex = options.reduce((bestIndex, option, index) => {
      const best = options[bestIndex];
      return Math.abs(option.normalizedZoom - current) < Math.abs(best.normalizedZoom - current) ? index : bestIndex;
    }, 0);

    setBrowserZoomCapability(capability);
    setCameraZoom(Math.max(0, Math.min(1, current)));
    setSelectedZoomId(options[nearestIndex]?.id || 'zoom-min');
    lensIndicatorIndex.value = nearestIndex;
  }, [facing, lensIndicatorIndex, mode]);

  useEffect(() => {
    if (!cameraReady || mode !== 'photo') return;
    if (Platform.OS === 'web') {
      void refreshBrowserZoomCapability();
      return;
    }
    void refreshLensOptions();
  }, [cameraReady, facing, mode, refreshBrowserZoomCapability, refreshLensOptions]);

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

  const finishBarcodeProcessing = useCallback(async (rawBarcode: string) => {
    const barcode = rawBarcode.replace(/[^0-9]/g, '').slice(0, 32);
    if (barcode.length < 6 || processing || busy) {
      if (barcode.length > 0 && barcode.length < 6) setStatusMessage('Enter a valid barcode.');
      return;
    }
    setBarcodeValue(barcode);
    setScanLocked(true);
    setProcessingBarcode(barcode);
    setProcessingPhotoUri('');
    setProcessing(true);
    setBusy(true);
    setStatusMessage('');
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
  }, [busy, onComplete, processing]);

  const handlePhotoCapture = async () => {
    if (!cameraReady || busy || processing || !cameraRef.current) return;
    setBusy(true);
    setStatusMessage('');
    try {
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
  const showWebZoomControl = mode === 'photo' && Platform.OS === 'web';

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
        accessibilityLabel={processingMessages[processingMessageIndex]}
      >
        {processingPhotoUri ? (
          <Image source={{ uri: processingPhotoUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.barcodeProcessingBackground]}>
            <View style={styles.barcodeProcessingVisual}>
              <Barcode size={74} color="#DDE2DF" />
              <PreviewText variant="label" style={styles.barcodeProcessingNumber}>{processingBarcode}</PreviewText>
            </View>
          </View>
        )}
        <View style={styles.processingDim} />
        <View style={[styles.processingStatusWrap, { top: Math.max(insets.top + 12, 20) }]}>
          <View style={styles.processingStatus}>
            <ActivityIndicator size="small" color="#FFFFFF" />
            <View style={styles.processingStatusCopy}>
              <PreviewText variant="label" style={styles.processingTitle}>{processingMessages[processingMessageIndex]}</PreviewText>
              <PreviewText variant="caption" style={styles.processingDetail}>
                {mode === 'photo' ? 'We’ll fill the meal details for you.' : 'We’ll fill the product details for you.'}
              </PreviewText>
            </View>
          </View>
        </View>
      </View>
    );
  }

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
      ) : <View style={[StyleSheet.absoluteFill, styles.cameraFallbackBackground]} />}

      <View pointerEvents="none" style={styles.cameraTopShade} />
      <View pointerEvents="none" style={styles.cameraBottomShade} />

      <View style={styles.cameraHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close camera"
          onPress={onClose}
          style={({ pressed }) => [styles.cameraIconButton, pressed && styles.cameraControlPressed]}
        >
          <Close size={24} color="#FFFFFF" />
        </Pressable>

        <PreviewText variant="section" style={styles.cameraTitle}>{title}</PreviewText>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={mode === 'photo'
            ? `Turn flash ${flashEnabled ? 'off' : 'on'}`
            : `Turn torch ${torchEnabled ? 'off' : 'on'}`}
          onPress={mode === 'photo'
            ? () => setFlashEnabled((value) => !value)
            : () => setTorchEnabled((value) => !value)}
          style={({ pressed }) => [styles.cameraIconButton, pressed && styles.cameraControlPressed]}
        >
          <FlashIcon size={22} color="#FFFFFF" />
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
                    style={({ pressed }) => [styles.zoomOption, pressed && styles.cameraControlPressed]}
                  >
                    <PreviewText variant="caption" style={selected ? styles.zoomOptionTextSelected : styles.zoomOptionText}>{option.label}</PreviewText>
                  </Pressable>
                );
              })}
            </View>
          ) : showWebZoomControl ? (
            <View
              style={[styles.zoomControl, { width: browserZoomOptions.length * CAMERA_LENS_OPTION_WIDTH + 6 }]}
              accessibilityLabel="Camera zoom"
            >
              <Reanimated.View
                pointerEvents="none"
                style={[styles.zoomIndicator, { width: CAMERA_LENS_OPTION_WIDTH }, lensIndicatorStyle]}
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
                      setSelectedZoomId(option.id);
                      setCameraZoom(option.normalizedZoom);
                      lensIndicatorIndex.value = withTiming(index, { duration: 180 });
                    }}
                    style={({ pressed }) => [styles.zoomOption, pressed && styles.cameraControlPressed]}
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
                setSelectedZoomId('zoom-min');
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
        <View style={styles.barcodeFooter}>
          {statusMessage ? <PreviewText variant="caption" style={styles.barcodeStatus}>{statusMessage}</PreviewText> : null}
          <View style={styles.barcodeEntry}>
            <Barcode size={20} color="rgba(255,255,255,0.76)" />
            <TextInput
              value={barcodeValue}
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
    height: 150,
    backgroundColor: 'rgba(0,0,0,0.24)',
  },
  cameraBottomShade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 235,
    backgroundColor: 'rgba(0,0,0,0.34)',
  },
  cameraHeader: {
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
  cameraTitle: {
    color: '#FFFFFF',
    textAlign: 'center',
    flex: 1,
  },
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
    height: 38,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 3,
    borderRadius: previewRadii.pill,
    backgroundColor: 'rgba(17,20,19,0.62)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.22)',
    overflow: 'hidden',
    position: 'relative',
  },
  zoomIndicator: {
    position: 'absolute',
    left: 3,
    top: 3,
    bottom: 3,
    borderRadius: previewRadii.pill,
    backgroundColor: '#FFFFFF',
  },
  zoomOption: {
    width: CAMERA_LENS_OPTION_WIDTH,
    height: 32,
    borderRadius: previewRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  zoomOptionText: { color: 'rgba(255,255,255,0.82)' },
  zoomOptionTextSelected: { color: '#151918', fontWeight: '700' },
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
  barcodeProcessingVisual: {
    minWidth: 230,
    minHeight: 160,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: previewSpacing.sm,
    padding: previewSpacing.lg,
  },
  barcodeProcessingNumber: { color: '#FFFFFF', textAlign: 'center' },
  processingDim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(7,9,8,0.50)' },
  processingStatusWrap: {
    position: 'absolute',
    left: previewSpacing.md,
    right: previewSpacing.md,
    zIndex: 2,
    alignItems: 'center',
  },
  processingStatus: {
    maxWidth: 420,
    minHeight: previewControlSizes.minimumTouch,
    paddingHorizontal: previewSpacing.sm,
    paddingVertical: previewSpacing.xs,
    borderRadius: previewRadii.pill,
    backgroundColor: 'rgba(17,20,19,0.76)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.22)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: previewSpacing.xs,
  },
  processingStatusCopy: { flexShrink: 1, gap: 1 },
  processingTitle: { color: '#FFFFFF' },
  processingDetail: { color: 'rgba(255,255,255,0.72)' },

});
