import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import BottomComposer from './BottomComposer';
import { FileEntryControl } from './SharedFormControls';
import ConfirmActionSheet from './ConfirmActionSheet';
import ImageActionMenu from './ImageActionMenu';
import CameraComposerView from './CameraComposerView';
import {
  CAMERA_FACING_MODES,
  applyCameraTapFocus,
  applyCameraTorch,
  buildCameraVideoConstraints,
  getCameraSwitchAvailability,
  getCameraTorchState,
  getOppositeCameraFacingMode,
} from './cameraHardwareControls';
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
  imageFocus = null,
}) {
  const libraryInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const cameraPreviewUrlRef = useRef('');
  const cameraZoomFadeTimerRef = useRef(null);
  const cameraNoticeTimerRef = useRef(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [mode, setMode] = useState('options');
  const [cameraError, setCameraError] = useState('');
  const [cameraNotice, setCameraNotice] = useState('');
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraPreviewFile, setCameraPreviewFile] = useState(null);
  const [cameraPreviewUrl, setCameraPreviewUrl] = useState('');
  const [cameraZoomValue, setCameraZoomValue] = useState(1);
  const [cameraZoomControlsActive, setCameraZoomControlsActive] = useState(true);
  const [cameraFacingMode, setCameraFacingMode] = useState(CAMERA_FACING_MODES.user);
  const [cameraSwitchSupported, setCameraSwitchSupported] = useState(false);
  const [cameraFlashSupported, setCameraFlashSupported] = useState(false);
  const [cameraFlashEnabled, setCameraFlashEnabled] = useState(false);
  const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false);

  const cameraZoomPresets = useMemo(
    () => buildProfileCameraZoomPresets(cameraZoomValue),
    [cameraZoomValue],
  );

  const activateCameraZoomControls = useCallback(function activateCameraZoomControls() {
    window.clearTimeout(cameraZoomFadeTimerRef.current);
    window.clearTimeout(cameraNoticeTimerRef.current);
    setCameraZoomControlsActive(true);
    setCameraNotice('');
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

  const clearCameraNotice = useCallback(function clearCameraNotice() {
    window.clearTimeout(cameraNoticeTimerRef.current);
    setCameraNotice('');
  }, []);

  const showCameraNotice = useCallback(function showCameraNotice(message) {
    const nextMessage = String(message || '').trim();
    if (!nextMessage) return;

    window.clearTimeout(cameraNoticeTimerRef.current);
    setCameraError('');
    setCameraNotice(nextMessage);
    cameraNoticeTimerRef.current = window.setTimeout(() => {
      setCameraNotice('');
    }, 2200);
  }, []);

  const closeComposer = useCallback(function closeComposer() {
    stopCameraStream(streamRef.current);
    streamRef.current = null;
    setComposerOpen(false);
    setMode('options');
    setCameraError('');
    clearCameraNotice();
    setCameraReady(false);
    clearCameraPreview();
    setCameraZoomValue(1);
    setCameraFacingMode(CAMERA_FACING_MODES.user);
    setCameraSwitchSupported(false);
    setCameraFlashSupported(false);
    setCameraFlashEnabled(false);
    window.clearTimeout(cameraZoomFadeTimerRef.current);
    setCameraZoomControlsActive(true);
    setRemoveConfirmOpen(false);
  }, [clearCameraNotice, clearCameraPreview]);

  const saveProfilePhotoFile = useCallback(function saveProfilePhotoFile(file) {
    if (!file || disabled) return;
    stopCameraStream(streamRef.current);
    streamRef.current = null;
    clearCameraPreview();
    onFileSelected?.(file, DEFAULT_FOCUS);
    closeComposer();
  }, [clearCameraPreview, closeComposer, disabled, onFileSelected]);

  useEffect(() => {
    if (mode !== 'camera' || cameraPreviewUrl) {
      stopCameraStream(streamRef.current);
      streamRef.current = null;
      setCameraReady(false);
      setCameraSwitchSupported(false);
      setCameraFlashSupported(false);
      setCameraFlashEnabled(false);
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
        const stream = await navigator.mediaDevices.getUserMedia(buildCameraVideoConstraints({
          facingMode: cameraFacingMode,
          width: 1280,
          height: 960,
        }));

        if (cancelled) {
          stopCameraStream(stream);
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play?.();
        }
        const torchState = getCameraTorchState(stream);
        setCameraFlashSupported(torchState.supported);
        setCameraFlashEnabled(torchState.enabled);
        getCameraSwitchAvailability().then((supported) => {
          if (!cancelled) setCameraSwitchSupported(supported);
        });
        setCameraReady(true);
        scheduleCameraZoomControlsFade();
      } catch {
        if (!cancelled) {
          clearCameraNotice();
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
  }, [cameraFacingMode, cameraPreviewUrl, clearCameraNotice, clearCameraPreview, mode, scheduleCameraZoomControlsFade]);

  useEffect(() => () => {
    if (cameraPreviewUrlRef.current) {
      URL.revokeObjectURL(cameraPreviewUrlRef.current);
      cameraPreviewUrlRef.current = '';
    }
    window.clearTimeout(cameraZoomFadeTimerRef.current);
    window.clearTimeout(cameraNoticeTimerRef.current);
  }, []);

  function openComposer() {
    if (disabled) return;
    setComposerOpen(true);
    setMode('options');
    setCameraError('');
    clearCameraNotice();
    setCameraReady(false);
    clearCameraPreview();
    setCameraZoomValue(1);
    setCameraFacingMode(CAMERA_FACING_MODES.user);
    setCameraSwitchSupported(false);
    setCameraFlashSupported(false);
    setCameraFlashEnabled(false);
    window.clearTimeout(cameraZoomFadeTimerRef.current);
    setCameraZoomControlsActive(true);
    setRemoveConfirmOpen(false);
  }

  function choosePhoto() {
    libraryInputRef.current?.click();
  }

  function takePhoto() {
    clearCameraNotice();
    clearCameraPreview();
    setCameraZoomValue(1);
    setCameraFacingMode(CAMERA_FACING_MODES.user);
    setCameraSwitchSupported(false);
    setCameraFlashSupported(false);
    setCameraFlashEnabled(false);
    setCameraZoomControlsActive(true);
    setMode('camera');
  }

  function handleFileInputChange(event) {
    const file = event.target.files?.[0] || null;
    event.target.value = '';
    if (!file) return;
    saveProfilePhotoFile(file);
  }

  async function captureCameraPhoto() {
    clearCameraNotice();
    try {
      const file = await captureProfilePhotoFromVideo(videoRef.current, {
        mirrored: cameraFacingMode === CAMERA_FACING_MODES.user,
      });
      stopCameraStream(streamRef.current);
      streamRef.current = null;
      setCameraFlashSupported(false);
      setCameraFlashEnabled(false);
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
      showCameraNotice('Take a photo first.');
      return;
    }

    clearCameraNotice();
    saveProfilePhotoFile(cameraPreviewFile);
  }

  function retakeCameraPhoto() {
    clearCameraNotice();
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

  async function toggleCameraFlash() {
    const stream = streamRef.current;
    if (!stream || cameraPreviewUrl || !cameraReady) {
      return;
    }

    const nextEnabled = !cameraFlashEnabled;
    const applied = await applyCameraTorch(stream, nextEnabled);
    if (applied) {
      setCameraFlashEnabled(nextEnabled);
    }
  }

  function switchCameraFacingMode() {
    if (cameraPreviewUrl || !cameraReady) {
      return;
    }

    setCameraFacingMode((currentFacingMode) => getOppositeCameraFacingMode(currentFacingMode));
  }

  function focusCameraAtPoint(point) {
    const stream = streamRef.current;
    if (!stream || cameraPreviewUrl || !cameraReady) {
      return;
    }

    applyCameraTapFocus(stream, point);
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
          cameraNotice={cameraNotice}
          frozenFrame={cameraPreviewUrl}
          previewStyle={buildProfileCameraPreviewStyle({
            zoomValue: cameraZoomValue,
            mirrored: !cameraPreviewUrl && cameraFacingMode === CAMERA_FACING_MODES.user,
          })}
          zoomPresets={cameraZoomPresets}
          zoomControlsActive={cameraZoomControlsActive}
          onZoomPreset={applyCameraZoom}
          showZoomControls={!cameraPreviewFile && !cameraError}
          showFlashToggle={!cameraPreviewFile && !cameraError}
          flashEnabled={cameraFlashEnabled}
          flashSupported={cameraFlashSupported}
          flashDisabled={!cameraReady}
          onToggleFlash={toggleCameraFlash}
          showCameraSwitch={!cameraPreviewFile && !cameraError}
          cameraSwitchSupported={cameraSwitchSupported}
          cameraSwitchDisabled={!cameraReady}
          onSwitchCamera={switchCameraFacingMode}
          onTapFocus={focusCameraAtPoint}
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

function CameraPanel({ open, videoRef, cameraReady, cameraError, cameraNotice, frozenFrame, previewStyle, zoomPresets, zoomControlsActive, onZoomPreset, showZoomControls, showFlashToggle, flashEnabled, flashSupported, flashDisabled, onToggleFlash, showCameraSwitch, cameraSwitchSupported, cameraSwitchDisabled, onSwitchCamera, onTapFocus, onCancel, onChoosePhoto, onCapture, onConfirm, onRetake }) {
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
      status={cameraNotice}
      error={cameraError}
      unavailable={Boolean(cameraError)}
      showFocusGuide
      showStatus={Boolean(cameraNotice || cameraError)}
      showZoomControls={showZoomControls}
      zoomPresets={zoomPresets}
      zoomControlsActive={zoomControlsActive}
      zoomDisabled={!cameraReady || Boolean(frozenFrame)}
      onZoomPreset={onZoomPreset}
      showFlashToggle={showFlashToggle}
      flashEnabled={flashEnabled}
      flashSupported={flashSupported}
      flashDisabled={flashDisabled}
      onToggleFlash={onToggleFlash}
      showCameraSwitch={showCameraSwitch}
      cameraSwitchSupported={cameraSwitchSupported}
      cameraSwitchDisabled={cameraSwitchDisabled}
      onSwitchCamera={onSwitchCamera}
      onTapFocus={onTapFocus}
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
      confirmDisabled={false}
    />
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

function buildProfileCameraPreviewStyle({ zoomValue = 1, mirrored = true } = {}) {
  const normalizedZoom = normalizeProfileCameraZoomValue(zoomValue);
  const transforms = [];
  if (mirrored) transforms.push('scaleX(-1)');
  if (normalizedZoom > 1) transforms.push(`scale(${normalizedZoom})`);
  return {
    transform: transforms.join(' ') || 'none',
    transformOrigin: 'center center',
  };
}

async function captureProfilePhotoFromVideo(video, { mirrored = true } = {}) {
  if (!video || !video.videoWidth || !video.videoHeight) {
    throw new Error('Camera is not ready yet.');
  }

  const sourceWidth = video.videoWidth;
  const sourceHeight = video.videoHeight;
  const maxOutputWidth = 1600;
  const outputScale = Math.min(1, maxOutputWidth / sourceWidth);
  const outputWidth = Math.max(1, Math.round(sourceWidth * outputScale));
  const outputHeight = Math.max(1, Math.round(sourceHeight * outputScale));
  const canvas = document.createElement('canvas');
  canvas.width = outputWidth;
  canvas.height = outputHeight;
  const context = canvas.getContext('2d', { alpha: false });

  if (!context) {
    throw new Error('Unable to capture this photo.');
  }

  if (mirrored) {
    context.translate(outputWidth, 0);
    context.scale(-1, 1);
  }
  context.drawImage(video, 0, 0, sourceWidth, sourceHeight, 0, 0, outputWidth, outputHeight);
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
