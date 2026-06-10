import { useEffect, useRef, useState } from 'react';

import BottomComposer from './BottomComposer';
import { FileEntryControl } from './SharedFormControls';
import Button from './Button';
import RangeSlider from './RangeSlider';
import UserAvatar from './UserAvatar';
import { appIcons } from './appIcons';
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
  const [pendingFile, setPendingFile] = useState(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState('');
  const [focus, setFocus] = useState(DEFAULT_FOCUS);
  const CameraIcon = appIcons.profile.camera;
  const ImageIcon = appIcons.profile.image;
  const RemoveIcon = appIcons.profile.remove;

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
  }

  function choosePhoto() {
    libraryInputRef.current?.click();
  }

  function takePhoto() {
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
        />
      </button>

      <BottomComposer
        open={composerOpen}
        onClose={closeComposer}
        title="Profile Picture"
        subtitle="Choose an avatar or add a photo for your profile."
        width="460px"
        variant="config"
        surface="card"
        showCloseButton={false}
        dismissOnBackdrop
        headerAlign="center"
        zIndex={1320}
        initialFocusTarget="container"
      >
        {mode === 'camera' ? (
          <CameraPanel
            videoRef={videoRef}
            cameraReady={cameraReady}
            cameraError={cameraError}
            onCancel={() => setMode('options')}
            onChoosePhoto={choosePhoto}
            onCapture={captureCameraPhoto}
          />
        ) : mode === 'focus' ? (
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
            <div className={styles.avatarGrid} role="list" aria-label="Profile picture options">
              <PictureActionButton
                icon={RemoveIcon}
                label="Use Default Avatar"
                onClick={handleRemoveSelect}
                disabled={disabled}
                selected={!imageSrc}
              />
              <PictureActionButton icon={CameraIcon} label="Take Photo" onClick={takePhoto} disabled={disabled} />
              <PictureActionButton icon={ImageIcon} label="Choose Image" onClick={choosePhoto} disabled={disabled} />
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
          </div>
        )}
      </BottomComposer>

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

function PictureActionButton({ icon: Icon, label, onClick, disabled, selected = false }) {
  return (
    <button
      type="button"
      className={styles.pictureOption}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      role="listitem"
      data-selected={selected ? 'true' : 'false'}
    >
      <span className={styles.pictureActionIcon} aria-hidden="true">
        <Icon size={32} strokeWidth={2.05} />
      </span>
    </button>
  );
}

function CameraPanel({ videoRef, cameraReady, cameraError, onCancel, onChoosePhoto, onCapture }) {
  return (
    <div className={styles.cameraPanelComposer}>
      <div className={styles.cameraPreviewWrap}>
        {cameraError ? (
          <div className={styles.cameraError}>{cameraError}</div>
        ) : (
          <video ref={videoRef} className={styles.cameraPreview} playsInline muted />
        )}
      </div>
      <div className={styles.cameraActions}>
        <Button variant="ghost" compact onClick={onCancel}>Cancel</Button>
        {cameraError ? (
          <Button variant="secondary" compact onClick={onChoosePhoto}>Choose Photo</Button>
        ) : (
          <Button compact onClick={onCapture} disabled={!cameraReady}>Capture</Button>
        )}
      </div>
    </div>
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
      <div className={styles.focusActions}>
        <Button variant="ghost" compact onClick={onCancel}>Cancel</Button>
        <Button compact onClick={onSave}>Save Photo</Button>
      </div>
    </div>
  );
}

function stopCameraStream(stream) {
  if (!stream) return;
  stream.getTracks?.().forEach((track) => track.stop?.());
}
