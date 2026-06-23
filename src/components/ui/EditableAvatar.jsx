import { useEffect, useRef, useState } from 'react';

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
  const [composerOpen, setComposerOpen] = useState(false);
  const [mode, setMode] = useState('options');
  const [cameraError, setCameraError] = useState('');
  const [cameraReady, setCameraReady] = useState(false);
  const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState('');
  const [focus, setFocus] = useState(DEFAULT_FOCUS);

  useEffect(() => {
    if (mode !== 'camera') {
      stopCameraStream(streamRef.current);
      streamRef.current = null;
      setCameraReady(false);
      setCameraError('');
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
  }, [mode]);

  useEffect(() => () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = '';
    }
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
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraError('Camera is not ready yet.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) {
      setCameraError('Unable to capture this photo.');
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, 'image/webp', 0.9);
    });

    if (!blob) {
      setCameraError('Unable to capture this photo.');
      return;
    }

    prepareFocusPreview(new File([blob], 'profile-camera-photo.webp', { type: 'image/webp' }));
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
          onCancel={() => setMode('options')}
          onChoosePhoto={choosePhoto}
          onCapture={captureCameraPhoto}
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
          heightMode="content"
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

function CameraPanel({ open, videoRef, cameraReady, cameraError, onCancel, onChoosePhoto, onCapture }) {
  return (
    <CameraComposerView
      open={open}
      onClose={onCancel}
      title="Set Profile Image"
      variant="profileImage"
      zIndex={1320}
      videoRef={videoRef}
      error={cameraError}
      unavailable={Boolean(cameraError)}
      previewStyle={{ transform: 'scaleX(-1)' }}
      showFocusGuide
      showStatus={false}
      onCancel={onCancel}
      onConfirm={cameraError ? onChoosePhoto : onCapture}
      cancelTitle="Back"
      confirmTitle={cameraError ? 'Choose photo' : 'Capture photo'}
      confirmDisabled={!cameraError && !cameraReady}
      overlay={cameraError ? null : (
        <div className={styles.cameraControls}>
          <button
            type="button"
            className={styles.captureButton}
            onClick={onCapture}
            disabled={!cameraReady}
            aria-label="Capture profile photo"
          />
        </div>
      )}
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

function stopCameraStream(stream) {
  if (!stream) return;
  stream.getTracks?.().forEach((track) => track.stop?.());
}
