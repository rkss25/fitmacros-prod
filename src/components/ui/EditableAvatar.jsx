import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import BottomComposer from './BottomComposer';
import { FileEntryControl } from './SharedFormControls';
import ComposerActionBar from './ComposerActionBar';
import ConfirmActionSheet from './ConfirmActionSheet';
import ImageActionMenu from './ImageActionMenu';
import CameraComposerView from './CameraComposerView';
import RangeSlider from './RangeSlider';
import UserAvatar from './UserAvatar';
import { PROFILE_AVATAR_OPTIONS } from './profileAvatarOptions';
import styles from './EditableAvatar.module.css';

const DEFAULT_FOCUS = { x: 50, y: 50 };
const PROFILE_CAMERA_ZOOM_VALUES = [1, 2, 3];

export default function EditableAvatar({
  imageSrc = '',
  fallbackGender = '',
  label = 'Profile photo',
  disabled = false,
  onFileSelected,
  onAvatarSelected,
  onRemovePhoto,
  onBeforePhotoAction,
  imageFocus = null,
}) {
  const libraryInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const previewUrlRef = useRef('');
  const cameraPreviewUrlRef = useRef('');
  const cameraZoomFadeTimerRef = useRef(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [mode, setMode] = useState('options');
  const [cameraError, setCameraError] = useState('');
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraPreviewFile, setCameraPreviewFile] = useState(null);
  const [cameraPreviewUrl, setCameraPreviewUrl] = useState('');
  const [cameraZoomValue, setCameraZoomValue] = useState(1);
  const [cameraZoomControlsActive, setCameraZoomControlsActive] = useState(true);
  const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState('');
  const [focus, setFocus] = useState(DEFAULT_FOCUS);

  const cameraZoomPresets = useMemo(
    () => buildProfileCameraZoomPresets(cameraZoomValue),
    [cameraZoomValue],
  );

  const activateCameraZoomControls = useCallback(function activateCameraZoomControls() {
    window.clearTimeout(cameraZoomFadeTimerRef.current);
    setCameraZoomControlsActive(true);
  }, []);

  const scheduleCameraZoomControlsFade = useCallback(function scheduleCameraZoomControlsFade() {
    window.clearTimeout(cameraZoomFadeTimerRef.current);
    cameraZoomFadeTimerRef.current = window.setTimeout(() => {
      setCameraZoomControlsActive(false);
    }, 1000);
  }, []);

  const applyCameraZoom = useCallback(function applyCameraZoom(nextZoom) {
    activateCameraZoomControls();
    const normalizedZoom = normalizeProfileCameraZoomValue(nextZoom);
    setCameraZoomValue(normalizedZoom);
    scheduleCameraZoomControlsFade();
  }, [activateCameraZoomControls, scheduleCameraZoomControlsFade]);

  const clearCameraPreview = useCallback(function clearCameraPreview() {
    if (cameraPreviewUrlRef.current) {
      URL.revokeObjectURL(cameraPreviewUrlRef.current);
      cameraPreviewUrlRef.current = '';
    }
    setCameraPreviewFile(null);
    setCameraPreviewUrl('');
  }, []);

  useEffect(() => {
    if (mode !== 'camera' || cameraPreviewUrl) {
      stopCameraStream(streamRef.current);
      streamRef.current = null;
      setCameraReady(false);
      if (mode !== 'camera') {
        setCameraError('');
        clearCameraPreview();
        setCameraZoomValue(1);
        window.clearTimeout(cameraZoomFadeTimerRef.current);
        setCameraZoomControlsActive(true);
      }
      return undefined;
    }

    let cancelled = false;

    async function startCamera() {
      if (!navigator?.mediaDevices?.getUserMedia) {
        setMode('options');
        cameraInputRef.current?.click();
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
          audio: false,
        });

        if (cancelled) {
          stopCameraStream(stream);
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play?.();
        }
        setCameraReady(true);
        scheduleCameraZoomControlsFade();
      } catch {
        if (!cancelled) {
          setCameraError('Camera access is unavailable. Choose a photo instead.');
        }
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      stopCameraStream(streamRef.current);
      streamRef.current = null;
    };
  }, [cameraPreviewUrl, clearCameraPreview, mode, scheduleCameraZoomControlsFade]);

  useEffect(() => () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = '';
    }
    if (cameraPreviewUrlRef.current) {
      URL.revokeObjectURL(cameraPreviewUrlRef.current);
      cameraPreviewUrlRef.current = '';
    }
    window.clearTimeout(cameraZoomFadeTimerRef.current);
  }, []);

  function revokePreviewUrl() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = '';
    }
  }

  function openComposer() {
    if (disabled) return;
    setComposerOpen(true);
    setMode('options');
    setCameraError('');
    setCameraReady(false);
    clearCameraPreview();
    setCameraZoomValue(1);
    window.clearTimeout(cameraZoomFadeTimerRef.current);
    setCameraZoomControlsActive(true);
    setRemoveConfirmOpen(false);
  }

  function closeComposer() {
    stopCameraStream(streamRef.current);
    streamRef.current = null;
    revokePreviewUrl();
    setComposerOpen(false);
    setMode('options');
    setPendingFile(null);
    setPendingPreviewUrl('');
    setFocus(DEFAULT_FOCUS);
    setCameraError('');
    setCameraReady(false);
    clearCameraPreview();
    setCameraZoomValue(1);
    window.clearTimeout(cameraZoomFadeTimerRef.current);
    setCameraZoomControlsActive(true);
    setRemoveConfirmOpen(false);
  }

  async function runPhotoPreflight() {
    if (typeof onBeforePhotoAction !== 'function') {
      return true;
    }
    const result = await onBeforePhotoAction();
    if (result === false) {
      return false;
    }
    return !(result && typeof result === 'object' && result.allowed === false);
  }

  async function choosePhoto() {
    if (!(await runPhotoPreflight())) return;
    libraryInputRef.current?.click();
  }

  async function takePhoto() {
    if (!(await runPhotoPreflight())) return;
    clearCameraPreview();
    setCameraZoomValue(1);
    setCameraZoomControlsActive(true);
    setMode('camera');
  }

  function handleFileInputChange(event) {
    const file = event.target.files?.[0] || null;
    event.target.value = '';
    if (!file) return;
    prepareFocusPreview(file);
  }

  function prepareFocusPreview(file) {
    revokePreviewUrl();
    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;
    stopCameraStream(streamRef.current);
    streamRef.current = null;
    setPendingFile(file);
    setPendingPreviewUrl(previewUrl);
    setFocus(DEFAULT_FOCUS);
    setMode('focus');
  }

  async function captureCameraPhoto() {
    try {
      const file = await captureProfilePhotoFromVideo(videoRef.current, { zoomScale: cameraZoomValue });
      stopCameraStream(streamRef.current);
      streamRef.current = null;
      clearCameraPreview();
      const previewUrl = URL.createObjectURL(file);
      cameraPreviewUrlRef.current = previewUrl;
      setCameraPreviewFile(file);
      setCameraPreviewUrl(previewUrl);
      setCameraReady(false);
      setCameraError('');
      window.clearTimeout(cameraZoomFadeTimerRef.current);
      setCameraZoomControlsActive(true);
    } catch (error) {
      setCameraError(error?.message || 'Unable to capture this photo.');
    }
  }

  function confirmCameraPhoto() {
    if (!cameraPreviewFile) {
      setCameraError('Capture a photo first.');
      return;
    }

    const file = cameraPreviewFile;
    clearCameraPreview();
    prepareFocusPreview(file);
  }

  function retakeCameraPhoto() {
    clearCameraPreview();
    setCameraReady(false);
    setCameraError('');
    setCameraZoomValue(1);
    setCameraZoomControlsActive(true);
  }

  function handleAvatarSelect(option) {
    if (!option?.src || disabled) return;
    onAvatarSelected?.(option.src);
    closeComposer();
  }

  function handleRemoveSelect() {
    if (disabled) return;
    if (!imageSrc) return;
    setRemoveConfirmOpen(true);
  }

  function confirmRemovePhoto() {
    onRemovePhoto?.();
    closeComposer();
  }

  function saveFocusedPhoto() {
    if (!pendingFile) return;
    onFileSelected?.(pendingFile, { focusX: focus.x, focusY: focus.y });
    closeComposer();
  }

  return (
    <div className={styles.avatarEditor}>
      <button
        type="button"
        className={styles.avatarTrigger}
        onClick={openComposer}
        disabled={disabled}
        title="Edit profile picture"
        aria-label="Edit profile picture"
      >
        <UserAvatar
          imageSrc={imageSrc}
          fallbackGender={fallbackGender}
          label={label}
          className={styles.avatarFrame}
          iconSize={46}
          imageFocus={imageFocus}
        />
      </button>

      {mode === 'camera' ? (
        <CameraPanel
          open={composerOpen}
          videoRef={videoRef}
          cameraReady={cameraReady}
          cameraError={cameraError}
          frozenFrame={cameraPreviewUrl}
          previewStyle={buildProfileCameraPreviewStyle({ frozenFrame: cameraPreviewUrl, zoomValue: cameraZoomValue })}
          zoomPresets={cameraZoomPresets}
          zoomControlsActive={cameraZoomControlsActive}
          onZoomPreset={applyCameraZoom}
          showZoomControls={!cameraPreviewFile && !cameraError}
          onCancel={() => setMode('options')}
          onChoosePhoto={choosePhoto}
          onCapture={captureCameraPhoto}
          onConfirm={confirmCameraPhoto}
          onRetake={retakeCameraPhoto}
        />
      ) : (
        <BottomComposer
          open={composerOpen}
          onClose={closeComposer}
          title="Set Profile Image"
          width="460px"
          variant="config"
          surface="card"
          showCloseButton={false}
          dismissOnBackdrop
          headerAlign="center"
          zIndex={1320}
          initialFocusTarget="container"
        >
          {mode === 'focus' ? (
            <FocusPanel
              previewUrl={pendingPreviewUrl}
              focus={focus}
              onFocusChange={setFocus}
              onCancel={() => {
                revokePreviewUrl();
                setPendingFile(null);
                setPendingPreviewUrl('');
                setFocus(DEFAULT_FOCUS);
                setMode('options');
              }}
              onSave={saveFocusedPhoto}
            />
          ) : (
            <div className={styles.picturePanel}>
              <section className={styles.section} aria-labelledby="profile-image-menu-heading">
                <h3 id="profile-image-menu-heading" className={styles.sectionTitle}>Menu</h3>
                <ImageActionMenu
                  onClear={handleRemoveSelect}
                  onCamera={takePhoto}
                  onImage={choosePhoto}
                  disabled={disabled}
                  labels={{ clear: 'Clear', camera: 'Camera', image: 'Image' }}
                />
                <ConfirmActionSheet
                  open={removeConfirmOpen}
                  title="Remove profile photo?"
                  onCancel={() => setRemoveConfirmOpen(false)}
                  onConfirm={confirmRemovePhoto}
                  confirmTitle="Remove photo"
                >
                  <p>This photo will be removed from your profile.</p>
                </ConfirmActionSheet>
              </section>

              <section className={styles.section} aria-labelledby="profile-image-avatars-heading">
                <h3 id="profile-image-avatars-heading" className={styles.sectionTitle}>Avatars</h3>
                <div className={styles.avatarGrid} role="list" aria-labelledby="profile-image-avatars-heading">
                  {PROFILE_AVATAR_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={styles.pictureOption}
                      onClick={() => handleAvatarSelect(option)}
                      disabled={disabled}
                      aria-label={`Use ${option.label}`}
                      title={option.label}
                      role="listitem"
                      data-selected={imageSrc === option.src ? 'true' : 'false'}
                    >
                      <img src={option.displaySrc} alt="" className={styles.avatarOptionImage} loading="lazy" />
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}
        </BottomComposer>
      )}

      <FileEntryControl
        ref={libraryInputRef}
        className={styles.fileInput}
        accept="image/*"
        onChange={handleFileInputChange}
        disabled={disabled}
        ariaLabel="Choose profile image"
      />
      <FileEntryControl
        ref={cameraInputRef}
        className={styles.fileInput}
        accept="image/*"
        capture="user"
        onChange={handleFileInputChange}
        disabled={disabled}
        ariaLabel="Take profile photo"
      />
    </div>
  );
}

function CameraPanel({ open, videoRef, cameraReady, cameraError, frozenFrame, previewStyle, zoomPresets, zoomControlsActive, onZoomPreset, showZoomControls, onCancel, onChoosePhoto, onCapture, onConfirm, onRetake }) {
  return (
    <CameraComposerView
      open={open}
      onClose={onCancel}
      title="Set Profile Image"
      variant="profileImage"
      zIndex={1320}
      videoRef={videoRef}
      frozenFrame={frozenFrame}
      frozenFrameAlt="Captured profile photo preview"
      previewStyle={previewStyle}
      error={cameraError}
      unavailable={Boolean(cameraError)}
      showFocusGuide
      showStatus={false}
      showZoomControls={showZoomControls}
      zoomPresets={zoomPresets}
      zoomControlsActive={zoomControlsActive}
      zoomDisabled={!cameraReady || Boolean(frozenFrame)}
      onZoomPreset={onZoomPreset}
      showCaptureButton={!frozenFrame && !cameraError}
      onCapture={onCapture}
      captureTitle="Capture profile photo"
      captureDisabled={!cameraReady}
      showRetakeButton={Boolean(frozenFrame)}
      onRetake={onRetake}
      retakeTitle="Retake profile photo"
      onCancel={onCancel}
      onConfirm={cameraError ? onChoosePhoto : onConfirm}
      cancelTitle="Back"
      confirmTitle={cameraError ? 'Choose photo' : 'Use photo'}
      confirmDisabled={!cameraError && !frozenFrame}
    />
  );
}

function FocusPanel({ previewUrl, focus, onFocusChange, onCancel, onSave }) {
  const objectPosition = `${focus.x}% ${focus.y}%`;
  return (
    <div className={styles.focusPanel}>
      <div className={styles.focusPreviewShell}>
        <img src={previewUrl} alt="" className={styles.focusPreviewImage} style={{ objectPosition }} />
      </div>
      <div className={styles.focusControls}>
        <RangeSlider
          label="Horizontal Focus"
          min={0}
          max={100}
          step={1}
          value={focus.x}
          onChange={(value) => onFocusChange((current) => ({ ...current, x: value }))}
          suffix="%"
          density="compact"
        />
        <RangeSlider
          label="Vertical Focus"
          min={0}
          max={100}
          step={1}
          value={focus.y}
          onChange={(value) => onFocusChange((current) => ({ ...current, y: value }))}
          suffix="%"
          density="compact"
        />
      </div>
      <ComposerActionBar
        onCancel={onCancel}
        onConfirm={onSave}
        cancelTitle="Cancel"
        confirmTitle="Save photo"
      />
    </div>
  );
}

function buildProfileCameraZoomPresets(currentZoom) {
  const normalizedCurrentZoom = normalizeProfileCameraZoomValue(currentZoom);
  return PROFILE_CAMERA_ZOOM_VALUES.map((value) => ({
    label: `${value}x`,
    value,
    active: Math.abs(normalizedCurrentZoom - value) < 0.05,
  }));
}

function normalizeProfileCameraZoomValue(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 1;
  return Math.min(3, Math.max(1, number));
}

function buildProfileCameraPreviewStyle({ frozenFrame = '', zoomValue = 1 } = {}) {
  if (frozenFrame) {
    return { transform: 'scaleX(-1)' };
  }

  const normalizedZoom = normalizeProfileCameraZoomValue(zoomValue);
  return {
    transform: normalizedZoom > 1 ? `scaleX(-1) scale(${normalizedZoom})` : 'scaleX(-1)',
    transformOrigin: 'center center',
  };
}

async function captureProfilePhotoFromVideo(video, { zoomScale = 1 } = {}) {
  if (!video || !video.videoWidth || !video.videoHeight) {
    throw new Error('Camera is not ready yet.');
  }

  const sourceWidth = video.videoWidth;
  const sourceHeight = video.videoHeight;
  const normalizedZoomScale = normalizeProfileCameraZoomValue(zoomScale);
  const cropWidth = Math.max(1, Math.round(sourceWidth / normalizedZoomScale));
  const cropHeight = Math.max(1, Math.round(sourceHeight / normalizedZoomScale));
  const sourceX = Math.max(0, Math.round((sourceWidth - cropWidth) / 2));
  const sourceY = Math.max(0, Math.round((sourceHeight - cropHeight) / 2));
  const maxOutputWidth = 1600;
  const outputScale = Math.min(1, maxOutputWidth / cropWidth);
  const outputWidth = Math.max(1, Math.round(cropWidth * outputScale));
  const outputHeight = Math.max(1, Math.round(cropHeight * outputScale));
  const canvas = document.createElement('canvas');
  canvas.width = outputWidth;
  canvas.height = outputHeight;
  const context = canvas.getContext('2d', { alpha: false });

  if (!context) {
    throw new Error('Unable to capture this photo.');
  }

  context.drawImage(video, sourceX, sourceY, cropWidth, cropHeight, 0, 0, outputWidth, outputHeight);
  const blob = await new Promise((resolve) => {
    canvas.toBlob(resolve, 'image/webp', 0.9);
  });

  if (!blob) {
    throw new Error('Unable to capture this photo.');
  }

  return new File([blob], 'profile-camera-photo.webp', { type: 'image/webp' });
}

function stopCameraStream(stream) {
  if (!stream) return;
  stream.getTracks?.().forEach((track) => track.stop?.());
}
