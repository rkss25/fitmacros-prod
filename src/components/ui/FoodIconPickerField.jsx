import { useEffect, useMemo, useRef, useState } from 'react';
import { appIcons } from './appIcons';

const RetakeIcon = appIcons.projection.reset;

import { FOOD_ICON_OPTIONS, normalizeFoodIconId } from '../../domain/foodIcons';
import { resolveFoodImageForDisplay } from '../../domain/foodImages';
import { optimizeFoodImage } from '../../lib/images/optimizeFoodImage';
import { blobToObjectUrl } from '../../lib/images/optimizeImageForWeb';
import BottomComposer from './BottomComposer';
import CameraComposerView from './CameraComposerView';
import FoodIconBadge from './FoodIconBadge';
import ConfirmActionSheet from './ConfirmActionSheet';
import ImageActionMenu from './ImageActionMenu';
import SearchField from './SearchField';
import { FileEntryControl } from './SharedFormControls';

import styles from './FoodIconPickerField.module.css';

const INITIAL_VISIBLE_ICON_COUNT = 36;
const ICON_RENDER_BATCH_SIZE = 24;

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

function matchesSearch(icon, query) {
  if (!query) {
    return true;
  }

  const haystack = [icon.label, icon.id, ...(icon.keywords || [])]
    .join(' ')
    .toLowerCase();

  return haystack.includes(query);
}

function queueRenderBatch(callback) {
  if (typeof window === 'undefined') {
    callback();
    return undefined;
  }

  if (typeof window.requestIdleCallback === 'function') {
    const idleId = window.requestIdleCallback(callback, { timeout: 180 });
    return () => window.cancelIdleCallback(idleId);
  }

  const timeoutId = window.setTimeout(callback, 24);
  return () => window.clearTimeout(timeoutId);
}

export default function FoodIconPickerField({
  value = '',
  foodImage = null,
  category = '',
  onChange,
  onFoodImageChange,
  onFoodImageError,
  onBeforePhotoAction,
  disabled = false,
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [visibleIconCount, setVisibleIconCount] = useState(INITIAL_VISIBLE_ICON_COUNT);
  const [imageProcessing, setImageProcessing] = useState(false);
  const [imageError, setImageError] = useState('');
  const searchInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const [pickerMode, setPickerMode] = useState('options');
  const [cameraStatus, setCameraStatus] = useState('Ready to capture.');
  const [cameraBusy, setCameraBusy] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [cameraPreviewFile, setCameraPreviewFile] = useState(null);
  const [cameraPreviewUrl, setCameraPreviewUrl] = useState('');
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const selectedValue = normalizeFoodIconId(value);
  const selectedImage = resolveFoodImageForDisplay(foodImage);
  const selectedIcon = FOOD_ICON_OPTIONS.find((icon) => icon.id === selectedValue) || null;
  const query = searchValue.trim().toLowerCase();

  const filteredIcons = useMemo(
    () => FOOD_ICON_OPTIONS.filter((icon) => matchesSearch(icon, query)),
    [query],
  );

  const renderedIcons = query
    ? filteredIcons
    : filteredIcons.slice(0, visibleIconCount);

  useEffect(() => {
    if (!pickerOpen) {
      setVisibleIconCount(INITIAL_VISIBLE_ICON_COUNT);
      return undefined;
    }

    if (query) {
      setVisibleIconCount(filteredIcons.length);
      return undefined;
    }

    let cancelled = false;
    let cancelQueuedBatch;
    let nextVisibleCount = Math.min(INITIAL_VISIBLE_ICON_COUNT, filteredIcons.length);

    setVisibleIconCount(nextVisibleCount);

    function runNextBatch() {
      if (cancelled) {
        return;
      }

      nextVisibleCount = Math.min(
        nextVisibleCount + ICON_RENDER_BATCH_SIZE,
        filteredIcons.length,
      );
      setVisibleIconCount(nextVisibleCount);

      if (nextVisibleCount < filteredIcons.length) {
        cancelQueuedBatch = queueRenderBatch(runNextBatch);
      }
    }

    if (nextVisibleCount < filteredIcons.length) {
      cancelQueuedBatch = queueRenderBatch(runNextBatch);
    }

    return () => {
      cancelled = true;
      cancelQueuedBatch?.();
    };
  }, [filteredIcons.length, pickerOpen, query]);

  useEffect(() => {
    if (!pickerOpen || pickerMode !== 'camera' || cameraPreviewUrl) {
      stopFoodImageCamera(cameraStreamRef.current);
      cameraStreamRef.current = null;
      setCameraBusy(false);
      setCameraStatus('Ready to capture.');
      setCameraError('');
      return undefined;
    }

    let cancelled = false;

    async function startCamera() {
      setCameraBusy(true);
      setCameraError('');
      setCameraStatus('Starting camera…');

      if (!navigator?.mediaDevices?.getUserMedia) {
        setCameraError('Camera is unavailable. Choose a photo instead.');
        setCameraStatus('Camera unavailable.');
        setCameraBusy(false);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        });

        if (cancelled) {
          stopFoodImageCamera(stream);
          return;
        }

        cameraStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play?.();
        }
        setCameraStatus('Ready to capture.');
      } catch {
        if (!cancelled) {
          setCameraError('Camera is unavailable. Choose a photo instead.');
          setCameraStatus('Camera unavailable.');
        }
      } finally {
        if (!cancelled) {
          setCameraBusy(false);
        }
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      stopFoodImageCamera(cameraStreamRef.current);
      cameraStreamRef.current = null;
    };
  }, [cameraPreviewUrl, pickerMode, pickerOpen]);

  useEffect(() => () => {
    stopFoodImageCamera(cameraStreamRef.current);
    cameraStreamRef.current = null;
    if (cameraPreviewUrl) URL.revokeObjectURL(cameraPreviewUrl);
  }, [cameraPreviewUrl]);

  function clearCameraPreview() {
    if (cameraPreviewUrl) {
      URL.revokeObjectURL(cameraPreviewUrl);
    }
    setCameraPreviewFile(null);
    setCameraPreviewUrl('');
  }

  function closePicker() {
    stopFoodImageCamera(cameraStreamRef.current);
    cameraStreamRef.current = null;
    clearCameraPreview();
    setPickerOpen(false);
    setPickerMode('options');
    setCameraStatus('Ready to capture.');
    setCameraError('');
    setImageError('');
    setClearConfirmOpen(false);
  }

  function handleSelect(nextValue) {
    onChange?.(nextValue);
    onFoodImageChange?.(null, null);
    closePicker();
    setSearchValue('');
  }

  function applyClearSelection() {
    onChange?.('');
    onFoodImageChange?.(null, null);
    closePicker();
    setSearchValue('');
  }

  function handleClearSelection() {
    if (!selectedValue && !selectedImage) {
      return;
    }

    if (selectedImage) {
      setClearConfirmOpen(true);
      return;
    }

    applyClearSelection();
  }

  function handleSearchClear() {
    setSearchValue('');
    searchInputRef.current?.focus();
  }

  async function runPhotoPreflight() {
    if (typeof onBeforePhotoAction !== 'function') {
      return true;
    }
    const result = await onBeforePhotoAction();
    if (result === false) {
      return false;
    }
    if (result && typeof result === 'object' && result.allowed === false) {
      const message = result.error || 'Daily photo limit reached. Try again tomorrow.';
      setImageError(message);
      onFoodImageError?.(message);
      return false;
    }
    return true;
  }

  async function openCameraPicker() {
    if (disabled || imageProcessing) return;
    setImageError('');
    if (!(await runPhotoPreflight())) return;
    clearCameraPreview();
    setPickerMode('camera');
  }

  async function openImagePicker() {
    setImageError('');
    if (!(await runPhotoPreflight())) return;
    stopFoodImageCamera(cameraStreamRef.current);
    cameraStreamRef.current = null;
    clearCameraPreview();
    setPickerMode('options');
    imageInputRef.current?.click();
  }

  async function handleImageFileChange(event) {
    const file = event.target.files?.[0] || null;
    event.target.value = '';

    if (!file || disabled) {
      return;
    }

    await processImageFile(file);
  }

  async function processImageFile(file) {
    if (!file || disabled) {
      return;
    }

    setImageProcessing(true);
    setCameraBusy(true);
    setImageError('');
    setCameraError('');
    setCameraStatus('Optimizing photo…');

    try {
      const optimizedImage = await optimizeFoodImage(file);
      const previewUrl = await blobToObjectUrl(optimizedImage.blob);
      const previewImage = {
        source: 'pending_upload',
        previewUrl,
        contentType: optimizedImage.contentType,
        width: optimizedImage.width,
        height: optimizedImage.height,
        sizeBytes: optimizedImage.sizeBytes,
      };

      onChange?.('');
      onFoodImageChange?.(previewImage, optimizedImage);
      closePicker();
      setSearchValue('');
    } catch (error) {
      const message = error?.message || 'Unable to prepare this photo.';
      setImageError(message);
      setCameraError(message);
      setCameraStatus('Photo failed.');
      onFoodImageError?.(message);
    } finally {
      setImageProcessing(false);
      setCameraBusy(false);
    }
  }

  async function captureCameraImage() {
    if (disabled || imageProcessing || cameraBusy) {
      return;
    }

    try {
      const file = await captureFoodImageFromVideo(videoRef.current);
      stopFoodImageCamera(cameraStreamRef.current);
      cameraStreamRef.current = null;
      clearCameraPreview();
      setCameraPreviewFile(file);
      setCameraPreviewUrl(URL.createObjectURL(file));
      setCameraStatus('Photo captured.');
    } catch (error) {
      const message = error?.message || 'Unable to capture this photo.';
      setCameraError(message);
      setCameraStatus('Photo failed.');
      setImageError(message);
      onFoodImageError?.(message);
    }
  }

  async function confirmCameraImage() {
    if (!cameraPreviewFile) {
      await captureCameraImage();
      return;
    }
    await processImageFile(cameraPreviewFile);
  }

  function cancelCameraImage() {
    if (cameraPreviewFile) {
      clearCameraPreview();
      setCameraStatus('Ready to capture.');
      setCameraError('');
      return;
    }
    setPickerMode('options');
  }

  const triggerLabel = selectedImage
    ? 'Change meal image, selected food photo'
    : selectedIcon
      ? `Change meal image, selected ${selectedIcon.label}`
      : 'Choose meal image';

  return (
    <section className={styles.field} aria-labelledby="food-icon-field-label">
      <span id="food-icon-field-label" className={styles.visuallyHidden}>Meal image</span>
      <button
        type="button"
        className={joinClassNames(
          styles.triggerButton,
          selectedValue || selectedImage ? styles.triggerButtonSelected : styles.triggerButtonEmpty,
        )}
        onClick={() => setPickerOpen(true)}
        disabled={disabled}
        aria-label={triggerLabel}
      >
        {selectedValue || selectedImage ? (
          <FoodIconBadge
            foodIconId={selectedValue}
            foodImage={selectedImage}
            category={category}
            label={selectedImage ? 'Selected food photo' : selectedIcon?.label || 'Selected food icon'}
            size="lg"
            presentation="bare"
            imageLoading="eager"
          />
        ) : (
          <span className={styles.emptyIconBox} aria-hidden="true">
            <appIcons.composer.foodImage size={24} strokeWidth={2.1} />
          </span>
        )}
      </button>

      <FileEntryControl
        ref={imageInputRef}
        className={styles.hiddenFileInput}
        accept="image/*"
        ariaLabel="Choose food photo"
        onChange={handleImageFileChange}
        disabled={disabled || imageProcessing}
      />

      {pickerMode === 'camera' ? (
        <FoodImageCameraPanel
          open={pickerOpen}
          onClose={closePicker}
          videoRef={videoRef}
          status={cameraStatus}
          busy={cameraBusy || imageProcessing}
          error={cameraError}
          frozenFrame={cameraPreviewUrl}
          hasCapturedPhoto={Boolean(cameraPreviewFile)}
          onCapture={captureCameraImage}
          onCancel={cancelCameraImage}
          onChoosePhoto={openImagePicker}
          onConfirm={confirmCameraImage}
          confirmDisabled={disabled || imageProcessing || !cameraPreviewFile}
          captureDisabled={disabled || imageProcessing || cameraBusy}
        />
      ) : (
        <BottomComposer
          open={pickerOpen}
          onClose={closePicker}
          title="Set Meal Image"
          width="460px"
          variant="config"
          surface="card"
          showCloseButton={false}
          dismissOnBackdrop={false}
          headerAlign="center"
          zIndex={1320}
          initialFocusTarget="container"
          heightMode="content"
        >
          <div className={styles.pickerPanel}>
            <section className={styles.section} aria-label="Image options">
              <ImageActionMenu
                onClear={handleClearSelection}
                onCamera={openCameraPicker}
                onImage={openImagePicker}
                disabled={disabled || imageProcessing}
                labels={{ clear: 'Clear', camera: 'Camera', image: 'Image' }}
              />
              {imageProcessing ? <p className={styles.statusText}>Optimizing photo…</p> : null}
              {imageError ? <p className={styles.errorText} role="alert">{imageError}</p> : null}
              <ConfirmActionSheet
                open={clearConfirmOpen}
                title="Remove meal photo?"
                onCancel={() => setClearConfirmOpen(false)}
                onConfirm={applyClearSelection}
                confirmTitle="Remove photo"
              >
                <p>This photo will be removed from this meal.</p>
              </ConfirmActionSheet>
            </section>

            <section className={styles.section} aria-label="Food icons">
              <SearchField
                ref={searchInputRef}
                value={searchValue}
                onChange={setSearchValue}
                onClear={handleSearchClear}
                placeholder="Search icons"
                ariaLabel="Search food icons"
                disabled={disabled}
              />

              <div className={styles.grid} role="radiogroup" aria-label="Food icons">
                {renderedIcons.map((icon) => {
                  const active = selectedValue === icon.id && !selectedImage;
                  return (
                    <button
                      key={icon.id}
                      type="button"
                      className={joinClassNames(styles.optionButton, active ? styles.optionButtonActive : '')}
                      onClick={() => handleSelect(icon.id)}
                      disabled={disabled || imageProcessing}
                      aria-checked={active}
                      role="radio"
                      title={icon.label}
                      aria-label={icon.label}
                    >
                      <FoodIconBadge foodIconId={icon.id} label={icon.label} size="md" presentation="bare" />
                      <span className={styles.optionLabel}>{icon.label}</span>
                    </button>
                  );
                })}
              </div>

              {!filteredIcons.length ? (
                <p className={styles.emptyText}>No icons match “{searchValue.trim()}”. Try another search.</p>
              ) : null}
            </section>
          </div>
        </BottomComposer>
      )}
    </section>
  );
}

function FoodImageCameraPanel({
  open,
  onClose,
  videoRef,
  frozenFrame,
  hasCapturedPhoto,
  status,
  busy,
  error,
  onCapture,
  onCancel,
  onChoosePhoto,
  onConfirm,
  confirmDisabled,
  captureDisabled,
}) {
  return (
    <CameraComposerView
      open={open}
      onClose={onClose}
      title="Set Meal Image"
      variant="mealImage"
      zIndex={1320}
      videoRef={videoRef}
      frozenFrame={frozenFrame}
      status={status}
      busy={busy}
      error={error}
      unavailable={Boolean(error)}
      showStatus={false}
      showFocusGuide={!hasCapturedPhoto}
      onCancel={hasCapturedPhoto ? onCancel : onClose}
      onConfirm={error ? onChoosePhoto : onConfirm}
      confirmTitle={error ? 'Choose photo' : 'Use photo'}
      cancelTitle={hasCapturedPhoto ? 'Retake' : 'Cancel'}
      confirmDisabled={!error && confirmDisabled}
      disabled={!error && busy && !hasCapturedPhoto}
      overlay={error ? null : (
        <div className={styles.cameraControls}>
          {hasCapturedPhoto ? (
            <button
              type="button"
              className={styles.retakeButton}
              onClick={onCancel}
              aria-label="Retake meal photo"
            >
              <RetakeIcon size={20} strokeWidth={2.2} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              className={styles.captureButton}
              onClick={onCapture}
              disabled={captureDisabled}
              aria-label="Capture meal photo"
            />
          )}
        </div>
      )}
    />
  );
}

async function captureFoodImageFromVideo(video) {
  if (!video || !video.videoWidth || !video.videoHeight) {
    throw new Error('Camera is not ready yet.');
  }

  const sourceWidth = video.videoWidth;
  const sourceHeight = video.videoHeight;
  const cropSize = Math.max(1, Math.min(sourceWidth, sourceHeight));
  const sourceX = Math.max(0, Math.round((sourceWidth - cropSize) / 2));
  const sourceY = Math.max(0, Math.round((sourceHeight - cropSize) / 2));
  const canvas = document.createElement('canvas');
  canvas.width = cropSize;
  canvas.height = cropSize;
  const context = canvas.getContext('2d', { alpha: false });

  if (!context) {
    throw new Error('Unable to capture this photo.');
  }

  context.drawImage(video, sourceX, sourceY, cropSize, cropSize, 0, 0, cropSize, cropSize);

  const blob = await new Promise((resolve) => {
    canvas.toBlob(resolve, 'image/webp', 0.9);
  });

  if (!blob) {
    throw new Error('Unable to capture this photo.');
  }

  return new File([blob], 'meal-image-camera-photo.webp', { type: blob.type || 'image/webp' });
}

function stopFoodImageCamera(stream) {
  stream?.getTracks?.().forEach((track) => track.stop?.());
}
