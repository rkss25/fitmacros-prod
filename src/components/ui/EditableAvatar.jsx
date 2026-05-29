import { useEffect, useRef, useState } from 'react';

import ActionMenu from './ActionMenu';
import DialogOverlay from './overlays/DialogOverlay';
import IconButton from './IconButton';
import Button from './Button';
import UserAvatar from './UserAvatar';
import { appIcons } from './appIcons';
import styles from './EditableAvatar.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function EditableAvatar({
  imageSrc = '',
  fallbackGender = '',
  label = 'Profile photo',
  disabled = false,
  uploading = false,
  onFileSelected,
  onRemovePhoto,
}) {
  const libraryInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [cameraReady, setCameraReady] = useState(false);
  const CameraIcon = appIcons.profile.camera;

  useEffect(() => {
    if (!cameraOpen) {
      stopCameraStream(streamRef.current);
      streamRef.current = null;
      setCameraReady(false);
      setCameraError('');
      return undefined;
    }

    let cancelled = false;

    async function startCamera() {
      if (!navigator?.mediaDevices?.getUserMedia) {
        setCameraOpen(false);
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
  }, [cameraOpen]);

  function handleFileInputChange(event) {
    const file = event.target.files?.[0] || null;
    event.target.value = '';
    if (file && typeof onFileSelected === 'function') {
      onFileSelected(file);
    }
    setMenuOpen(false);
  }

  function openPhotoMenu() {
    if (disabled) {
      return;
    }

    const coarsePointer = typeof window !== 'undefined'
      ? window.matchMedia?.('(pointer: coarse)')?.matches
      : false;
    const narrowViewport = typeof window !== 'undefined'
      ? window.matchMedia?.('(max-width: 640px)')?.matches
      : false;

    setMobileMenu(Boolean(coarsePointer || narrowViewport));
    setMenuOpen(true);
  }

  function choosePhoto() {
    setMenuOpen(false);
    libraryInputRef.current?.click();
  }

  function takePhoto() {
    setMenuOpen(false);
    setCameraOpen(true);
  }

  function removePhoto() {
    setMenuOpen(false);
    onRemovePhoto?.();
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

    const file = new File([blob], 'profile-camera-photo.webp', { type: 'image/webp' });
    setCameraOpen(false);
    onFileSelected?.(file);
  }

  const baseMenuItems = mobileMenu
    ? [
        { key: 'camera', label: 'Take photo', icon: CameraIcon, onSelect: takePhoto },
        { key: 'library', label: 'Choose photo', icon: appIcons.profile.image, onSelect: choosePhoto },
      ]
    : [
        { key: 'library', label: 'Choose photo', icon: appIcons.profile.image, onSelect: choosePhoto },
        { key: 'camera', label: 'Take photo', icon: CameraIcon, onSelect: takePhoto },
      ];

  const menuItems = typeof onRemovePhoto === 'function'
    ? [
        ...baseMenuItems,
        {
          key: 'remove',
          label: 'Remove photo',
          icon: appIcons.actions.delete,
          tone: 'danger',
          disabled: !imageSrc,
          onSelect: removePhoto,
        },
      ]
    : baseMenuItems;

  return (
    <div className={styles.avatarEditor}>
      <div className={styles.avatarShell}>
        <UserAvatar
          imageSrc={imageSrc}
          fallbackGender={fallbackGender}
          label={label}
          className={styles.avatarFrame}
          iconSize={46}
        />
        <div className={styles.cameraActionAnchor}>
          <ActionMenu
            open={menuOpen}
            onOpenChange={setMenuOpen}
            items={menuItems}
            panelWidth={188}
            triggerTitle="Edit profile photo"
            disabled={disabled}
            renderTrigger={({ open, toggle, title }) => (
              <IconButton
                icon={CameraIcon}
                onClick={() => {
                  if (open) {
                    toggle?.();
                    return;
                  }
                  openPhotoMenu();
                }}
                disabled={disabled}
                active={open}
                title={title}
                aria-label={title}
                size={16}
                strokeWidth={2.2}
                variant="subtle"
                surface="hover"
                highlight={open ? 'always' : 'hover'}
                className={styles.cameraButton}
              />
            )}
          />
        </div>
      </div>

      <DialogOverlay
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        className={styles.cameraOverlayRoot}
        panelClassName={styles.cameraPanel}
        ariaLabel="Take profile photo"
        closeOnBackdrop
        closeOnEscape
        lockBodyScroll
        trapFocus
      >
        <div className={styles.cameraHeader}>
          <h3 className={styles.cameraTitle}>Take photo</h3>
        </div>
        <div className={styles.cameraPreviewWrap}>
          {cameraError ? (
            <div className={styles.cameraError}>{cameraError}</div>
          ) : (
            <video ref={videoRef} className={styles.cameraPreview} playsInline muted />
          )}
        </div>
        <div className={styles.cameraActions}>
          <Button variant="ghost" compact onClick={() => setCameraOpen(false)}>Cancel</Button>
          {cameraError ? (
            <Button variant="secondary" compact onClick={choosePhoto}>Choose photo</Button>
          ) : (
            <Button compact onClick={captureCameraPhoto} disabled={!cameraReady}>Capture</Button>
          )}
        </div>
      </DialogOverlay>

      <input
        ref={libraryInputRef}
        className={styles.fileInput}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        disabled={disabled}
      />
      <input
        ref={cameraInputRef}
        className={styles.fileInput}
        type="file"
        accept="image/*"
        capture="user"
        onChange={handleFileInputChange}
        disabled={disabled}
      />
    </div>
  );
}

function stopCameraStream(stream) {
  if (!stream) return;
  stream.getTracks?.().forEach((track) => track.stop?.());
}
