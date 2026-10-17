import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Reanimated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { processPreviewAssistedEntry } from '../assisted/previewAssistedProcessing';
import { previewIcons } from '../foundation/icons';
import { previewTextPresets, previewControlSizes, previewRadii, previewSpacing  } from '../foundation/tokens';
import { PreviewFocusRevealSurface } from '../interaction/focus/PreviewFocusRevealSurface';
import { usePreviewAppActivity } from '../interaction/lifecycle/usePreviewAppActivity';
import { usePreviewOperationGuard } from '../interaction/lifecycle/usePreviewOperationGuard';
import { usePreviewOverlayDismiss } from '../interaction/modal/usePreviewOverlayDismiss';
import { usePreviewViewport } from '../interaction/viewport/PreviewViewportProvider';
import {
  CameraCapturePreview,
  useCameraCapturePermission,
} from '../platform/camera/CameraCapturePreview';
import type {
  CameraCapturePreviewHandle,
  CameraFacing,
  CameraLensOption,
  CameraZoomOption,
} from '../platform/camera/cameraCapture.contract';
import mediaPickerService from '../platform/media/mediaPickerService';
import type { PreviewAssistedFoodDraft } from '../state/types';
import { FullScreenCaptureModal } from './FullScreenCaptureModal';
import { PreviewText } from './PreviewText';
import { PreviewTextInput } from './PreviewTextInput';

const CAMERA_LENS_OPTION_WIDTH = 58;
const CAMERA_ZOOM_OPTION_WIDTH = 48;
const CAMERA_ZOOM_INDICATOR_WIDTH = 42;
const CAMERA_ZOOM_INDICATOR_LEFT = 5;
const PHOTO_CAMERA_BASELINE_FOOTER_HEIGHT = 140;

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
  const appActive = usePreviewAppActivity();
  const { beginOperation, invalidateOperations, isOperationCurrent } = usePreviewOperationGuard();
  const close = useCallback(() => {
    invalidateOperations();
    onClose();
  }, [invalidateOperations, onClose]);
  usePreviewOverlayDismiss(close);
  const insets = useSafeAreaInsets();
  const previewViewport = usePreviewViewport();
  const { height: cameraViewportHeight } = previewViewport.layout;
  const cameraRef = useRef<CameraCapturePreviewHandle>(null);
  const { permission, requestPermission } = useCameraCapturePermission();
  const [facing, setFacing] = useState<CameraFacing>('back');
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
  const [zoomOptions, setZoomOptions] = useState<CameraZoomOption[]>([]);
  const [selectedZoomId, setSelectedZoomId] = useState('');
  const [photoFlashSupported, setPhotoFlashSupported] = useState(false);
  const [cameraHeaderHeight, setCameraHeaderHeight] = useState(previewControlSizes.minimumTouch);
  const [cameraFooterHeight, setCameraFooterHeight] = useState(mode === 'photo' ? 140 : 60);
  const [barcodeFooterHeight, setBarcodeFooterHeight] = useState(58);
  const [barcodeInputFocused, setBarcodeInputFocused] = useState(false);
  const barcodeInputRef = useRef<TextInput>(null);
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
  const indicatorSlotWidth = zoomOptions.length ? CAMERA_ZOOM_OPTION_WIDTH : CAMERA_LENS_OPTION_WIDTH;

  const lensIndicatorStyle = useAnimatedStyle(() => ({
    transform: [{
      translateX: lensIndicatorIndex.value * indicatorSlotWidth,
    }],
  }));

  const finishPhotoProcessing = useCallback(async (photoUri: string, operationId: number) => {
    if (!isOperationCurrent(operationId)) return;
    setProcessingPhotoUri(photoUri);
    setProcessingBarcode('');
    setProcessing(true);
    setBusy(true);
    setStatusMessage('');
    try {
      const draft = await processPreviewAssistedEntry({ mode: 'photo', photoUri });
      if (!isOperationCurrent(operationId)) return;
      invalidateOperations();
      onComplete(draft);
    } catch {
      if (!isOperationCurrent(operationId)) return;
      setProcessing(false);
      setStatusMessage('We could not scan this photo. Please try again.');
    } finally {
      if (isOperationCurrent(operationId)) setBusy(false);
    }
  }, [invalidateOperations, isOperationCurrent, onComplete]);

  const captureBarcodeBackdrop = useCallback(async () => {
    if (!cameraReady || !cameraRef.current) return '';
    return cameraRef.current.captureBackdrop(0.72);
  }, [cameraReady]);

  const finishBarcodeProcessing = useCallback(async (rawBarcode: string) => {
    const barcode = rawBarcode.replace(/[^0-9]/g, '').slice(0, 32);
    if (barcode.length < 6 || processing || busy) {
      if (barcode.length > 0 && barcode.length < 6) setStatusMessage('Enter a valid barcode.');
      return;
    }

    const operationId = beginOperation();
    setBarcodeValue(barcode);
    setScanLocked(true);
    setBusy(true);
    setStatusMessage('');

    try {
      const backdropUri = await captureBarcodeBackdrop();
      if (!isOperationCurrent(operationId)) return;
      setProcessingBarcode(barcode);
      setProcessingPhotoUri(backdropUri);
      setProcessing(true);

      const draft = await processPreviewAssistedEntry({ mode: 'barcode', barcode });
      if (!isOperationCurrent(operationId)) return;
      invalidateOperations();
      onComplete(draft);
    } catch {
      if (!isOperationCurrent(operationId)) return;
      setProcessing(false);
      setScanLocked(false);
      setStatusMessage('We could not find this barcode. Check the number and try again.');
    } finally {
      if (isOperationCurrent(operationId)) setBusy(false);
    }
  }, [beginOperation, busy, captureBarcodeBackdrop, invalidateOperations, isOperationCurrent, onComplete, processing]);

  const handlePhotoCapture = async () => {
    if (!cameraReady || busy || processing || !cameraRef.current) return;
    const operationId = beginOperation();
    setBusy(true);
    setStatusMessage('');
    try {
      const photoUri = await cameraRef.current.capturePhoto(0.9);
      if (!isOperationCurrent(operationId)) return;
      await finishPhotoProcessing(photoUri, operationId);
    } catch {
      if (!isOperationCurrent(operationId)) return;
      setStatusMessage('Could not capture the photo. Please try again.');
      setBusy(false);
    }
  };

  const handlePhotoUpload = async () => {
    if (busy || processing) return;
    const operationId = beginOperation();
    setBusy(true);
    setStatusMessage('');
    try {
      const asset = await mediaPickerService.pickImageFromLibrary();
      if (!isOperationCurrent(operationId)) return;
      if (asset?.uri) await finishPhotoProcessing(asset.uri, operationId);
      else setBusy(false);
    } catch {
      if (!isOperationCurrent(operationId)) return;
      setBusy(false);
      setStatusMessage('Could not open your photo library.');
    }
  };

  const handleBarcodeScanned = (value: string) => {
    const normalized = value.replace(/[^0-9]/g, '').slice(0, 32);
    if (!normalized || scanLocked || busy || processing) return;
    setBarcodeValue(normalized);
    setScanLocked(true);
    void finishBarcodeProcessing(normalized);
  };

  useEffect(() => {
    if (appActive) return;
    const interrupted = busy || processing;
    invalidateOperations();
    setCameraReady(false);
    setBusy(false);
    setProcessing(false);
    setScanLocked(false);
    setBarcodeInputFocused(false);
    setFlashEnabled(false);
    setTorchEnabled(false);
    if (interrupted) {
      setStatusMessage('Capture paused while fitmacros was in the background. Please try again.');
    }
  }, [appActive, busy, invalidateOperations, processing]);

  const cameraAvailable = Boolean(appActive && permission?.granted && !cameraError && !processing);
  const showNativeLensControl = mode === 'photo' && lensOptions.length > 1;
  const showWebZoomControl = mode === 'photo' && zoomOptions.length > 1;
  const photoFlashDisabled = mode === 'photo' && (facing === 'front' || !photoFlashSupported);
  const cameraTopOffset = Math.max(insets.top + 8, 20);
  const cameraBottomOffset = Math.max(insets.bottom + 12, 20);
  const cameraChromeGap = previewSpacing.md;
  const stableCameraViewportHeight = mode === 'barcode'
    ? previewViewport.baseline.height
    : cameraViewportHeight;
  const cameraLayoutFooterHeight = mode === 'photo'
    ? cameraFooterHeight
    : PHOTO_CAMERA_BASELINE_FOOTER_HEIGHT;
  return (
    <FullScreenCaptureModal onClose={close}>
      {({ height: modalHeight, contained }) => {
        // All camera chrome derives from the actual capture frame, whether
        // immersive or contained. Never position a contained barcode camera
        // using the full browser viewport height.
        const frameHeight = contained ? modalHeight : stableCameraViewportHeight;
        const cameraMaxShadeDepth = Math.max(96, Math.floor((frameHeight - 280) / 2));
        const cameraShadeDepth = Math.min(
          cameraMaxShadeDepth,
          Math.max(
            cameraTopOffset + cameraHeaderHeight + cameraChromeGap,
            cameraBottomOffset + cameraLayoutFooterHeight + cameraChromeGap,
          ),
        );
        const barcodeFooterCenteredBottom = Math.max(0, (cameraShadeDepth - barcodeFooterHeight) / 2);

        return processing ? (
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
    ) : (
    <View
      style={[
        styles.cameraRoot,
        mode === 'barcode' && !contained && { bottom: undefined, height: Math.max(modalHeight, stableCameraViewportHeight) },
      ]}
      accessibilityLabel={`${mode === 'photo' ? 'Photo' : 'Barcode'} camera view`}
    >
      {cameraAvailable ? (
        <CameraCapturePreview
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          mode={mode}
          facing={facing}
          selectedLens={selectedLens}
          flashEnabled={flashEnabled}
          torchEnabled={torchEnabled}
          scanEnabled={!scanLocked}
          onBarcodeScanned={handleBarcodeScanned}
          onReady={() => {
            setCameraReady(true);
            setCameraError('');
          }}
          onError={(message) => {
            setCameraReady(false);
            setPhotoFlashSupported(false);
            setCameraError(message || 'Camera unavailable');
          }}
          onCapabilities={(capabilities) => {
            const nextLensOptions = [...capabilities.lensOptions];
            const nextZoomOptions = [...capabilities.zoomOptions];
            setLensOptions(nextLensOptions);
            setZoomOptions(nextZoomOptions);
            setPhotoFlashSupported(capabilities.photoFlashSupported);

            if (nextLensOptions.length) {
              const lensId = capabilities.defaultLensId || nextLensOptions[0]?.id;
              const lensIndex = Math.max(0, nextLensOptions.findIndex((item) => item.id === lensId));
              setSelectedLens(lensId);
              setSelectedZoomId('');
              lensIndicatorIndex.value = lensIndex;
              return;
            }

            const zoomId = capabilities.defaultZoomId || nextZoomOptions[0]?.id || '';
            const zoomIndex = Math.max(0, nextZoomOptions.findIndex((item) => item.id === zoomId));
            setSelectedLens(undefined);
            setSelectedZoomId(zoomId);
            lensIndicatorIndex.value = zoomIndex;
          }}
        />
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
          onPress={close}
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
              style={[styles.zoomControl, { width: zoomOptions.length * CAMERA_ZOOM_OPTION_WIDTH + 4 }]}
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
              {zoomOptions.map((option, index) => {
                const selected = selectedZoomId === option.id;
                return (
                  <Pressable
                    key={option.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Zoom ${option.label}`}
                    accessibilityState={{ selected }}
                    onPress={() => {
                      void cameraRef.current?.applyZoom(option.zoomValue).then((applied) => {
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
                setZoomOptions([]);
                setSelectedZoomId('');
                setFlashEnabled(false);
                setPhotoFlashSupported(false);
                setCameraReady(false);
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
        <PreviewFocusRevealSurface
          active={barcodeInputFocused}
          targetRef={barcodeInputRef}
          style={[styles.barcodeFooter, { bottom: barcodeFooterCenteredBottom }]}
          onLayout={(event) => setBarcodeFooterHeight(event.nativeEvent.layout.height)}
        >
          {statusMessage ? <PreviewText variant="caption" style={styles.barcodeStatus}>{statusMessage}</PreviewText> : null}
          <View style={styles.barcodeEntry}>
            <Barcode size={20} color="rgba(255,255,255,0.76)" />
            <PreviewTextInput
              ref={barcodeInputRef}
              value={barcodeValue}
              onFocusChange={setBarcodeInputFocused}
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
        </PreviewFocusRevealSurface>
      )}
    </View>
      );
      }}
    </FullScreenCaptureModal>
  );
}


const styles = StyleSheet.create({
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
    fontSize: previewTextPresets.itemTitle.fontSize,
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
