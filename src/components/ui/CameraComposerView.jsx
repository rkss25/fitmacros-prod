import { useCallback, useEffect, useRef, useState } from 'react';

import { appIcons } from './appIcons';
import BottomComposer from './BottomComposer';
import ComposerActionBar from './ComposerActionBar';
import InAppCameraPanel from './InAppCameraPanel';
import styles from './CameraComposerView.module.css';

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

const FOCUS_RETICLE_HIDE_MS = 920;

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
  onFocusPoint,
  showZoomControls = false,
  zoomPresets = [],
  zoomControlsActive = true,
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
}) {
  const focusReticleTimerRef = useRef(null);
  const [focusReticle, setFocusReticle] = useState(null);
  const normalizedVariant = normalizeVariant(variant);
  const resolvedGuide = focusGuideVariant || FOCUS_GUIDE_BY_VARIANT[normalizedVariant] || 'medium';
  const resolvedVideoLabel = videoLabel || VIDEO_LABEL_BY_VARIANT[normalizedVariant] || 'Camera preview';
  const shouldShowStatus = typeof showStatus === 'boolean'
    ? showStatus
    : STATUS_BY_VARIANT[normalizedVariant];
  const cameraControls = buildCameraControls({
    disabled,
    showZoomControls,
    zoomPresets,
    zoomControlsActive,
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
    controlsAriaLabel,
  });
  const resolvedFallback = fallback || buildFallbackAction({ fallbackActionLabel, onFallbackAction });
  const visibleCameraControls = unavailable ? null : cameraControls;
  const hasInteractiveLayer = true;

  useEffect(() => () => {
    window.clearTimeout(focusReticleTimerRef.current);
  }, []);

  const handlePreviewPointerDown = useCallback(async (event) => {
    if (!open || disabled || unavailable || frozenFrame || typeof onFocusPoint !== 'function') {
      return;
    }

    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }

    if (event.pointerType === 'touch' && event.isPrimary === false) {
      return;
    }

    if (isInteractiveCameraTarget(event.target)) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect?.();
    if (!rect?.width || !rect.height) {
      return;
    }

    const x = clamp01((event.clientX - rect.left) / rect.width);
    const y = clamp01((event.clientY - rect.top) / rect.height);
    const nextReticle = {
      id: `${Date.now()}-${Math.round(x * 1000)}-${Math.round(y * 1000)}`,
      x,
      y,
      state: 'pending',
    };

    window.clearTimeout(focusReticleTimerRef.current);
    setFocusReticle(nextReticle);

    let applied = false;
    try {
      applied = Boolean(await onFocusPoint({ x, y }));
    } catch {
      applied = false;
    }

    setFocusReticle((current) => (current?.id === nextReticle.id
      ? { ...current, state: applied ? 'applied' : 'fallback' }
      : current));

    focusReticleTimerRef.current = window.setTimeout(() => {
      setFocusReticle((current) => (current?.id === nextReticle.id ? null : current));
    }, FOCUS_RETICLE_HIDE_MS);
  }, [disabled, frozenFrame, onFocusPoint, open, unavailable]);

  return (
    <BottomComposer
      open={open}
      onClose={onClose || onCancel}
      title={title}
      width={width}
      surface="card"
      showCloseButton={false}
      dismissOnBackdrop={dismissOnBackdrop}
      headerAlign={headerAlign}
      heightMode={heightMode}
      initialFocusTarget={initialFocusTarget}
      bodyPadding="none"
      zIndex={zIndex}
    >
      <div className={joinClassNames(styles.view, styles[`view${capitalize(normalizedVariant)}`])}>
        <div
          className={styles.cameraShell}
          onPointerDown={handlePreviewPointerDown}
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
            showStatus={shouldShowStatus}
            interactiveContent={hasInteractiveLayer}
          >
            {focusReticle ? <FocusReticle reticle={focusReticle} /> : null}
            {overlay}
            {resolvedFallback ? <div className={styles.fallbackOverlay}>{resolvedFallback}</div> : null}
            {visibleCameraControls}
            <div className={styles.cameraActionOverlay}>
              <ComposerActionBar
                onCancel={onCancel || onClose}
                onConfirm={onConfirm}
                cancelTitle={cancelTitle}
                confirmTitle={confirmTitle}
                loadingTitle={loadingTitle}
                successTitle={successTitle}
                disabled={disabled}
                confirmDisabled={confirmDisabled}
                cancelDisabled={cancelDisabled}
                confirmState={confirmState}
              />
            </div>
          </InAppCameraPanel>
        </div>

      </div>
    </BottomComposer>
  );
}

function FocusReticle({ reticle }) {
  return (
    <span
      className={joinClassNames(
        styles.focusReticle,
        reticle.state === 'applied' ? styles.focusReticleApplied : '',
        reticle.state === 'fallback' ? styles.focusReticleFallback : '',
      )}
      style={{
        '--focus-reticle-x': `${reticle.x * 100}%`,
        '--focus-reticle-y': `${reticle.y * 100}%`,
      }}
      aria-hidden="true"
    />
  );
}

function buildCameraControls({
  disabled,
  showZoomControls,
  zoomPresets,
  zoomControlsActive,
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
  controlsAriaLabel,
}) {
  const visibleZoomPresets = Array.isArray(zoomPresets) ? zoomPresets : [];
  const shouldShowZoom = showZoomControls && visibleZoomPresets.length > 0;
  const shouldShowCapture = showCaptureButton && typeof onCapture === 'function';
  const shouldShowRetake = showRetakeButton && typeof onRetake === 'function';

  if (!shouldShowZoom && !shouldShowCapture && !shouldShowRetake) {
    return null;
  }

  return (
    <div className={styles.cameraControls} role="group" aria-label={controlsAriaLabel}>
      {shouldShowZoom ? (
        <div
          className={zoomControlsActive ? styles.zoomControls : styles.zoomControlsFaded}
          aria-label="Camera zoom controls"
        >
          {visibleZoomPresets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={preset.active ? styles.zoomPresetActive : styles.zoomPreset}
              onClick={() => onZoomPreset?.(preset.value)}
              aria-pressed={Boolean(preset.active)}
              disabled={disabled || zoomDisabled}
            >
              {preset.label}
            </button>
          ))}
        </div>
      ) : null}

      {shouldShowRetake ? (
        <button
          type="button"
          className={styles.retakeButton}
          onClick={onRetake}
          aria-label={retakeTitle}
          title={retakeTitle}
          disabled={disabled || retakeDisabled}
        >
          <RetakeIcon size={20} strokeWidth={2.2} aria-hidden="true" />
        </button>
      ) : null}

      {shouldShowCapture ? (
        <button
          type="button"
          className={styles.captureButton}
          onClick={onCapture}
          aria-label={captureTitle}
          title={captureTitle}
          disabled={disabled || captureDisabled}
        />
      ) : null}
    </div>
  );
}

function buildFallbackAction({ fallbackActionLabel, onFallbackAction }) {
  if (!fallbackActionLabel || typeof onFallbackAction !== 'function') {
    return null;
  }

  const FallbackIcon = appIcons.projection.reset;

  return (
    <button type="button" className={styles.fallbackButton} onClick={onFallbackAction}>
      <FallbackIcon size={18} strokeWidth={2.2} aria-hidden="true" />
      <span>{fallbackActionLabel}</span>
    </button>
  );
}

function normalizeVariant(value) {
  if (['mealScan', 'barcode', 'mealImage', 'profileImage'].includes(value)) {
    return value;
  }

  return 'mealScan';
}

function clamp01(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0.5;
  return Math.min(1, Math.max(0, number));
}

function isInteractiveCameraTarget(target) {
  return Boolean(target?.closest?.('button, input, textarea, select, [role="button"], [data-camera-ignore-focus]'));
}
