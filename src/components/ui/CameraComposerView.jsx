import { useCallback, useEffect, useRef, useState } from 'react';

import { appIcons } from './appIcons';
import AsyncIconActionButton from './AsyncIconActionButton';
import BottomComposer from './BottomComposer';
import IconButton from './IconButton';
import InAppCameraPanel from './InAppCameraPanel';
import TapFeedbackButton from './TapFeedbackButton';
import styles from './CameraComposerView.module.css';

const TAP_FOCUS_VISIBLE_MS = 620;
const CONTROL_SURFACE_VISIBLE_MS = 1000;
const FOCUS_GUIDE_BY_VARIANT = Object.freeze({
  mealScan: 'meal',
  barcode: 'barcode',
  mealImage: 'meal',
  profileImage: 'profile',
});

const VIDEO_LABEL_BY_VARIANT = Object.freeze({
  mealScan: 'Meal Scanner camera preview',
  barcode: 'Barcode camera preview',
  mealImage: 'Meal image camera preview',
  profileImage: 'Profile photo camera preview',
});

const STATUS_BY_VARIANT = Object.freeze({
  mealScan: true,
  barcode: true,
  mealImage: false,
  profileImage: false,
});

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

function capitalize(value) {
  if (!value) return '';
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}

export default function CameraComposerView({
  open = false,
  onClose,
  title = '',
  ariaLabel = '',
  variant = 'mealScan',
  width = '460px',
  zIndex = 1200,
  dismissOnBackdrop = false,
  headerAlign = 'center',
  initialFocusTarget = 'container',
  heightMode = 'fixed',
  videoRef,
  frozenFrame = '',
  frozenFrameAlt = 'Camera preview',
  status = '',
  statusContent = null,
  busy = false,
  error = '',
  unavailable = false,
  videoLabel = '',
  previewStyle = null,
  showFocusGuide = true,
  focusGuideVariant = '',
  showStatus,
  overlay = null,
  fallback = null,
  fallbackActionLabel = '',
  onFallbackAction,
  showZoomControls = false,
  zoomPresets = [],
  zoomControlsActive = false,
  zoomDisabled = false,
  onZoomPreset,
  showCaptureButton = false,
  onCapture,
  captureTitle = 'Capture photo',
  captureDisabled = false,
  showRetakeButton = false,
  onRetake,
  retakeTitle = 'Retake photo',
  retakeDisabled = false,
  retakeIcon: RetakeIcon = appIcons.projection.reset,
  showFlashToggle = false,
  flashEnabled = false,
  flashSupported = false,
  flashDisabled = false,
  onToggleFlash,
  flashOnTitle = 'Turn capture flash off',
  flashOffTitle = 'Turn capture flash on',
  showCameraSwitch = false,
  cameraSwitchSupported = false,
  cameraSwitchDisabled = false,
  onSwitchCamera,
  switchCameraTitle = 'Switch camera',
  tapFocusEnabled = true,
  onTapFocus,
  controlsAriaLabel = 'Camera controls',
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  onTouchCancel,
  onCancel,
  onConfirm,
  cancelTitle = 'Cancel',
  confirmTitle = 'Save',
  loadingTitle = 'Saving…',
  successTitle = 'Saved',
  disabled = false,
  confirmDisabled = false,
  cancelDisabled = false,
  confirmState = 'idle',
  interactionLocked = false,
}) {
  const normalizedVariant = normalizeVariant(variant);
  const resolvedGuide = focusGuideVariant || FOCUS_GUIDE_BY_VARIANT[normalizedVariant] || 'medium';
  const resolvedVideoLabel = videoLabel || VIDEO_LABEL_BY_VARIANT[normalizedVariant] || 'Camera preview';
  const tapFocusTimerRef = useRef(null);
  const tapFocusRequestRef = useRef(0);
  const [tapFocusPoint, setTapFocusPoint] = useState(null);
  const controlSurfaceTimersRef = useRef({});
  const [activeControlSurfaces, setActiveControlSurfaces] = useState(() => ({
    flash: false,
    zoom: false,
    switch: false,
    cancel: false,
    confirm: false,
  }));
  const [captureFlashKey, setCaptureFlashKey] = useState(0);
  const shouldShowStatus = typeof showStatus === 'boolean'
    ? showStatus
    : STATUS_BY_VARIANT[normalizedVariant];
  const resolvedFallback = fallback || buildFallbackAction({ fallbackActionLabel, onFallbackAction });
  const shouldEnableTapFocus = tapFocusEnabled
    && typeof onTapFocus === 'function'
    && !disabled
    && !busy
    && !unavailable
    && !frozenFrame;

  const activateControlSurface = useCallback((surfaceName) => {
    if (!isControlSurfaceName(surfaceName)) {
      return;
    }

    window.clearTimeout(controlSurfaceTimersRef.current[surfaceName]);
    setActiveControlSurfaces((current) => ({
      ...current,
      [surfaceName]: true,
    }));

    controlSurfaceTimersRef.current[surfaceName] = window.setTimeout(() => {
      setActiveControlSurfaces((current) => ({
        ...current,
        [surfaceName]: false,
      }));
      delete controlSurfaceTimersRef.current[surfaceName];
    }, CONTROL_SURFACE_VISIBLE_MS);
  }, []);

  const buildControlSurfaceInteractionProps = useCallback((surfaceName, onAction) => ({
    onPointerDown: () => activateControlSurface(surfaceName),
    onFocus: () => activateControlSurface(surfaceName),
    onClick: (event) => {
      activateControlSurface(surfaceName);
      onAction?.(event);
    },
  }), [activateControlSurface]);

  useEffect(() => {
    if (zoomControlsActive) {
      activateControlSurface('zoom');
    }
  }, [activateControlSurface, zoomControlsActive]);

  const handleCapture = useCallback((event) => {
    if (flashEnabled) {
      setCaptureFlashKey(Date.now());
    }
    onCapture?.(event);
  }, [flashEnabled, onCapture]);

  const cameraControls = buildCameraControls({
    disabled,
    showZoomControls,
    zoomPresets,
    zoomDisabled,
    onZoomPreset,
    showCaptureButton,
    onCapture: handleCapture,
    captureTitle,
    captureDisabled,
    showRetakeButton,
    onRetake,
    retakeTitle,
    retakeDisabled,
    RetakeIcon,
    showFlashToggle,
    flashEnabled,
    flashSupported,
    flashDisabled,
    onToggleFlash,
    flashOnTitle,
    flashOffTitle,
    showCameraSwitch,
    cameraSwitchSupported,
    cameraSwitchDisabled,
    onSwitchCamera,
    switchCameraTitle,
    activeControlSurfaces,
    buildControlSurfaceInteractionProps,
    controlsAriaLabel,
    onCancel: onCancel || onClose,
    onConfirm,
    cancelTitle,
    confirmTitle,
    loadingTitle,
    successTitle,
    confirmDisabled,
    cancelDisabled,
    confirmState,
    interactionLocked,
  });
  const visibleCameraControls = unavailable ? null : cameraControls;
  const hasInteractiveLayer = Boolean(overlay || resolvedFallback || visibleCameraControls);



  useEffect(() => () => {
    window.clearTimeout(tapFocusTimerRef.current);
    Object.values(controlSurfaceTimersRef.current).forEach((timerId) => {
      window.clearTimeout(timerId);
    });
    controlSurfaceTimersRef.current = {};
  }, []);

  useEffect(() => {
    if (!open || !shouldEnableTapFocus) {
      window.clearTimeout(tapFocusTimerRef.current);
      setTapFocusPoint(null);
    }

    if (!open) {
      Object.values(controlSurfaceTimersRef.current).forEach((timerId) => {
        window.clearTimeout(timerId);
      });
      controlSurfaceTimersRef.current = {};
      setActiveControlSurfaces({
        flash: false,
        zoom: false,
        switch: false,
        cancel: false,
        confirm: false,
      });
    }
  }, [open, shouldEnableTapFocus]);

  const handleCameraPointerDown = useCallback((event) => {
    if (!shouldEnableTapFocus || isCameraControlTarget(event.target)) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect?.();
    if (!bounds?.width || !bounds?.height) {
      return;
    }

    const x = clampPercent(((event.clientX - bounds.left) / bounds.width) * 100);
    const y = clampPercent(((event.clientY - bounds.top) / bounds.height) * 100);
    const focusPoint = {
      x,
      y,
      normalizedX: x / 100,
      normalizedY: y / 100,
      key: `${Date.now()}-${Math.round(x)}-${Math.round(y)}`,
    };
    const focusRequestId = tapFocusRequestRef.current + 1;
    tapFocusRequestRef.current = focusRequestId;

    Promise.resolve(onTapFocus?.({
      x: focusPoint.normalizedX,
      y: focusPoint.normalizedY,
      xPercent: focusPoint.x,
      yPercent: focusPoint.y,
    })).then((focusApplied) => {
      if (focusRequestId !== tapFocusRequestRef.current || focusApplied !== true) {
        return;
      }

      setTapFocusPoint(focusPoint);
      window.clearTimeout(tapFocusTimerRef.current);
      tapFocusTimerRef.current = window.setTimeout(() => {
        setTapFocusPoint(null);
      }, TAP_FOCUS_VISIBLE_MS);
    }).catch(() => {
      // Tap-focus is hardware/browser dependent. Unsupported or rejected focus attempts stay silent.
    });
  }, [onTapFocus, shouldEnableTapFocus]);

  return (
    <BottomComposer
      open={open}
      onClose={onClose || onCancel}
      title={title}
      width={width}
      surface="camera"
      showCloseButton={false}
      showHeader={false}
      ariaLabel={ariaLabel}
      dismissOnBackdrop={dismissOnBackdrop}
      headerAlign={headerAlign}
      heightMode={heightMode}
      initialFocusTarget={initialFocusTarget}
      bodyPadding="none"
      zIndex={zIndex}
      footer={null}
      hideDragHandle={interactionLocked}
    >
      <div className={joinClassNames(styles.view, styles[`view${capitalize(normalizedVariant)}`])}>
        <div
          className={styles.cameraShell}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onTouchCancel={onTouchCancel}
        >
          <InAppCameraPanel
            className={styles.cameraPanel}
            frame="composerMedia"
            videoRef={videoRef}
            frozenFrame={frozenFrame}
            frozenFrameAlt={frozenFrameAlt}
            status={status}
            statusContent={statusContent}
            busy={busy}
            error={error}
            unavailable={unavailable}
            size="large"
            videoLabel={resolvedVideoLabel}
            previewStyle={previewStyle}
            showFocusGuide={showFocusGuide}
            focusGuideVariant={resolvedGuide}
            tapFocusPoint={tapFocusPoint}
            captureFlashKey={captureFlashKey}
            onCameraPointerDown={handleCameraPointerDown}
            showStatus={shouldShowStatus}
            interactiveContent={hasInteractiveLayer}
          >
            {overlay}
            {resolvedFallback ? <div className={styles.fallbackOverlay}>{resolvedFallback}</div> : null}
            {visibleCameraControls}
          </InAppCameraPanel>
        </div>
      </div>
    </BottomComposer>
  );
}

function buildCameraControls({
  disabled,
  showZoomControls,
  zoomPresets,
  zoomDisabled,
  onZoomPreset,
  showCaptureButton,
  onCapture,
  captureTitle,
  captureDisabled,
  showRetakeButton,
  onRetake,
  retakeTitle,
  retakeDisabled,
  RetakeIcon,
  showFlashToggle,
  flashEnabled,
  flashSupported,
  flashDisabled,
  onToggleFlash,
  flashOnTitle,
  flashOffTitle,
  showCameraSwitch,
  cameraSwitchSupported,
  cameraSwitchDisabled,
  onSwitchCamera,
  switchCameraTitle,
  activeControlSurfaces,
  buildControlSurfaceInteractionProps,
  controlsAriaLabel,
  onCancel,
  onConfirm,
  cancelTitle,
  confirmTitle,
  loadingTitle,
  successTitle,
  confirmDisabled,
  cancelDisabled,
  confirmState,
  interactionLocked = false,
}) {
  const visibleZoomPresets = Array.isArray(zoomPresets) ? zoomPresets : [];
  const shouldShowZoom = showZoomControls && visibleZoomPresets.length > 0;
  const shouldShowCapture = showCaptureButton && typeof onCapture === 'function';
  const shouldShowRetake = showRetakeButton && typeof onRetake === 'function';
  const shouldShowFlash = showFlashToggle && typeof onToggleFlash === 'function';
  const shouldShowSwitch = showCameraSwitch && typeof onSwitchCamera === 'function';
  const hasCaptureSlot = shouldShowCapture || shouldShowRetake;
  const shouldShowCancel = !interactionLocked && typeof onCancel === 'function';
  const shouldShowConfirm = !interactionLocked && typeof onConfirm === 'function';

  if (!hasCaptureSlot && !shouldShowZoom && !shouldShowFlash && !shouldShowSwitch && !shouldShowCancel && !shouldShowConfirm) {
    return null;
  }

  const FlashIcon = flashEnabled ? appIcons.camera.flashOn : appIcons.camera.flashOff;
  const SwitchCameraIcon = appIcons.camera.switchCamera;
  const flashTitle = flashEnabled ? flashOnTitle : flashOffTitle;

  const zoomSurfaceClassName = buildSurfaceClassName(Boolean(activeControlSurfaces?.zoom));
  const flashSurfaceClassName = buildSurfaceClassName(Boolean(activeControlSurfaces?.flash));
  const switchSurfaceClassName = buildSurfaceClassName(Boolean(activeControlSurfaces?.switch));
  const cancelSurfaceClassName = buildSurfaceClassName(Boolean(activeControlSurfaces?.cancel));
  const confirmSurfaceClassName = buildSurfaceClassName(Boolean(activeControlSurfaces?.confirm));
  const zoomSurfaceInteractionProps = buildControlSurfaceInteractionProps?.('zoom') || {};
  const cancelSurfaceInteractionProps = buildControlSurfaceInteractionProps?.('cancel', onCancel) || { onClick: onCancel };
  const confirmSurfaceInteractionProps = buildControlSurfaceInteractionProps?.('confirm', onConfirm) || { onClick: onConfirm };

  return (
    <div className={styles.cameraControls} role="group" aria-label={controlsAriaLabel} data-camera-control="true">
      <div className={styles.utilityControlRow}>
        <div className={styles.utilitySlotStart}>
          {shouldShowFlash ? (
            <TapFeedbackButton
              className={joinClassNames(flashSurfaceClassName, styles.utilityButton)}
              {...buildControlSurfaceInteractionProps?.('flash', onToggleFlash)}
              aria-label={flashTitle}
              title={flashTitle}
              aria-pressed={Boolean(flashEnabled)}
              disabled={disabled || flashDisabled || !flashSupported}
              data-camera-control="true"
            >
              <FlashIcon size={19} strokeWidth={2.2} aria-hidden="true" />
            </TapFeedbackButton>
          ) : null}
        </div>

        <div className={styles.utilitySlotCenter}>
          {shouldShowZoom ? (
            <div
              className={joinClassNames(zoomSurfaceClassName, styles.zoomControls)}
              aria-label="Camera zoom controls"
              data-camera-control="true"
              style={{
                '--camera-zoom-active-index': Math.max(0, visibleZoomPresets.findIndex((preset) => preset.active)),
                '--camera-zoom-option-count': Math.max(visibleZoomPresets.length, 1),
              }}
              {...zoomSurfaceInteractionProps}
            >
              <span className={styles.zoomSelectionIndicator} aria-hidden="true" />
              {visibleZoomPresets.map((preset) => (
                <TapFeedbackButton
                  key={preset.label}
                  noPressEffect
                  className={preset.active ? styles.zoomPresetActive : styles.zoomPreset}
                  onClick={(event) => {
                    zoomSurfaceInteractionProps.onClick?.(event);
                    onZoomPreset?.(preset.value);
                  }}
                  aria-pressed={Boolean(preset.active)}
                  disabled={disabled || zoomDisabled}
                  data-camera-control="true"
                >
                  {preset.label}
                </TapFeedbackButton>
              ))}
            </div>
          ) : null}
        </div>

        <div className={styles.utilitySlotEnd}>
          {shouldShowSwitch ? (
            <TapFeedbackButton
              className={joinClassNames(switchSurfaceClassName, styles.utilityButton)}
              {...buildControlSurfaceInteractionProps?.('switch', onSwitchCamera)}
              aria-label={switchCameraTitle}
              title={switchCameraTitle}
              disabled={disabled || cameraSwitchDisabled || !cameraSwitchSupported}
              data-camera-control="true"
            >
              <SwitchCameraIcon size={20} strokeWidth={2.2} aria-hidden="true" />
            </TapFeedbackButton>
          ) : null}
        </div>
      </div>

      <div className={styles.bottomControlRow}>
        <div className={styles.decisionSlotStart}>
          {shouldShowCancel ? (
            <IconButton
              icon={appIcons.composer.close}
              className={joinClassNames(cancelSurfaceClassName, styles.cameraDecisionButton, styles.cameraCancelButton)}
              {...cancelSurfaceInteractionProps}
              title={cancelTitle}
              variant="plain"
              surface="always"
              size={19}
              strokeWidth={2.2}
              disabled={disabled || cancelDisabled}
              data-camera-control="true"
            />
          ) : null}
        </div>

        <div className={styles.captureControlCenter}>
          {shouldShowRetake ? (
            <TapFeedbackButton
              className={styles.retakeButton}
              onClick={onRetake}
              aria-label={retakeTitle}
              title={retakeTitle}
              disabled={disabled || retakeDisabled}
              data-camera-control="true"
            >
              <RetakeIcon size={20} strokeWidth={2.2} aria-hidden="true" />
            </TapFeedbackButton>
          ) : null}

          {shouldShowCapture ? (
            <TapFeedbackButton
              className={styles.captureButton}
              onClick={onCapture}
              aria-label={captureTitle}
              title={captureTitle}
              disabled={disabled || captureDisabled}
              data-camera-control="true"
            />
          ) : null}
        </div>

        <div className={styles.decisionSlotEnd}>
          {shouldShowConfirm ? (
            <AsyncIconActionButton
              className={joinClassNames(confirmSurfaceClassName, styles.cameraDecisionButton, styles.cameraConfirmButton)}
              state={confirmState}
              {...confirmSurfaceInteractionProps}
              disabled={disabled || confirmDisabled}
              idleIcon={appIcons.composer.confirm}
              successIcon={appIcons.composer.confirm}
              idleTitle={confirmTitle}
              loadingTitle={loadingTitle}
              successTitle={successTitle}
              variant="primary"
              size={19}
              strokeWidth={2.3}
              highlight="always"
              highlightSurface="accent"
              loadingHighlight
              data-camera-control="true"
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

function buildSurfaceClassName(isActive) {
  return joinClassNames(
    styles.cameraControlSurface,
    !isActive && styles.cameraControlSurfaceFaded,
  );
}

function buildFallbackAction({ fallbackActionLabel, onFallbackAction }) {
  if (!fallbackActionLabel || typeof onFallbackAction !== 'function') {
    return null;
  }

  const FallbackIcon = appIcons.projection.reset;

  return (
    <TapFeedbackButton className={styles.fallbackButton} onClick={onFallbackAction} data-camera-control="true">
      <FallbackIcon size={18} strokeWidth={2.2} aria-hidden="true" />
      <span>{fallbackActionLabel}</span>
    </TapFeedbackButton>
  );
}

function isControlSurfaceName(value) {
  return value === 'flash' || value === 'zoom' || value === 'switch' || value === 'cancel' || value === 'confirm';
}

function normalizeVariant(value) {
  if (['mealScan', 'barcode', 'mealImage', 'profileImage'].includes(value)) {
    return value;
  }

  return 'mealScan';
}

function clampPercent(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 50;
  return Math.min(100, Math.max(0, number));
}

function isCameraControlTarget(target) {
  if (!target?.closest) {
    return false;
  }

  return Boolean(target.closest('[data-camera-control="true"], button, a, input, textarea, select'));
}
