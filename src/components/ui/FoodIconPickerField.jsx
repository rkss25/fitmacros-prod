import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { appIcons } from './appIcons';

import { FOOD_ICON_OPTIONS, normalizeFoodIconId } from '../../domain/foodIcons';
import { resolveFoodImageForDisplay } from '../../domain/foodImages';
import {
  blobToObjectUrl,
  captureFoodImageFileFromVideo,
  optimizeFoodImage,
} from '../../lib/images/imageUtility';
import BottomComposer from './BottomComposer';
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
import FoodIconBadge from './FoodIconBadge';
import ConfirmActionSheet from './ConfirmActionSheet';
import ImageActionMenu from './ImageActionMenu';
import SearchField from './SearchField';
import { FileEntryControl } from './SharedFormControls';

import styles from './FoodIconPickerField.module.css';

const INITIAL_VISIBLE_ICON_COUNT = 36;
const ICON_RENDER_BATCH_SIZE = 24;
const FOOD_IMAGE_CAMERA_ZOOM_VALUES = [1, 2, 3];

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
  const cameraZoomFadeTimerRef = useRef(null);
  const cameraNoticeTimerRef = useRef(null);
  const [pickerMode, setPickerMode] = useState('options');
  const [cameraStatus, setCameraStatus] = useState('Ready to capture.');
  const [cameraBusy, setCameraBusy] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [cameraNotice, setCameraNotice] = useState('');
  const [cameraPreviewFile, setCameraPreviewFile] = useState(null);
  const [cameraPreviewUrl, setCameraPreviewUrl] = useState('');
  const [cameraZoomValue, setCameraZoomValue] = useState(1);
  const [cameraZoomControlsActive, setCameraZoomControlsActive] = useState(true);
  const [cameraFacingMode, setCameraFacingMode] = useState(CAMERA_FACING_MODES.environment);
  const [cameraSwitchSupported, setCameraSwitchSupported] = useState(false);
  const [cameraFlashSupported, setCameraFlashSupported] = useState(false);
  const [cameraFlashEnabled, setCameraFlashEnabled] = useState(false);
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
  const cameraZoomPresets = useMemo(
    () => buildFoodImageZoomPresets(cameraZoomValue),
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
    const normalizedZoom = normalizeFoodImageZoomValue(nextZoom);
    setCameraZoomValue(normalizedZoom);
    scheduleCameraZoomControlsFade();
  }, [activateCameraZoomControls, scheduleCameraZoomControlsFade]);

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
      setCameraZoomValue(1);
      setCameraSwitchSupported(false);
      setCameraFlashSupported(false);
      setCameraFlashEnabled(false);
      window.clearTimeout(cameraZoomFadeTimerRef.current);
      setCameraZoomControlsActive(true);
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
        const stream = await navigator.mediaDevices.getUserMedia(buildCameraVideoConstraints({
          facingMode: cameraFacingMode,
          width: 1280,
          height: 960,
        }));

        if (cancelled) {
          stopFoodImageCamera(stream);
          return;
        }

        cameraStreamRef.current = stream;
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
        setCameraStatus('Ready to capture.');
        scheduleCameraZoomControlsFade();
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
  }, [cameraFacingMode, cameraPreviewUrl, pickerMode, pickerOpen, scheduleCameraZoomControlsFade]);

  useEffect(() => () => {
    stopFoodImageCamera(cameraStreamRef.current);
    cameraStreamRef.current = null;
    if (cameraPreviewUrl) URL.revokeObjectURL(cameraPreviewUrl);
    window.clearTimeout(cameraZoomFadeTimerRef.current);
    window.clearTimeout(cameraNoticeTimerRef.current);
  }, [cameraPreviewUrl]);

  function clearCameraPreview() {
    if (cameraPreviewUrl) {
      URL.revokeObjectURL(cameraPreviewUrl);
    }
    setCameraPreviewFile(null);
    setCameraPreviewUrl('');
  }

  function clearCameraNotice() {
    window.clearTimeout(cameraNoticeTimerRef.current);
    setCameraNotice('');
  }

  function showCameraNotice(message) {
    const nextMessage = String(message || '').trim();
    if (!nextMessage) return;

    window.clearTimeout(cameraNoticeTimerRef.current);
    setCameraError('');
    setCameraNotice(nextMessage);
    setCameraStatus(nextMessage);
    cameraNoticeTimerRef.current = window.setTimeout(() => {
      setCameraNotice('');
      setCameraStatus(cameraPreviewFile ? 'Photo captured.' : 'Ready to capture.');
    }, 2200);
  }

  function closePicker() {
    stopFoodImageCamera(cameraStreamRef.current);
    cameraStreamRef.current = null;
    clearCameraPreview();
    setPickerOpen(false);
    setPickerMode('options');
    setCameraStatus('Ready to capture.');
    setCameraError('');
    setCameraZoomValue(1);
    setCameraFacingMode(CAMERA_FACING_MODES.environment);
    setCameraSwitchSupported(false);
    setCameraFlashSupported(false);
    setCameraFlashEnabled(false);
    window.clearTimeout(cameraZoomFadeTimerRef.current);
    window.clearTimeout(cameraNoticeTimerRef.current);
    setCameraZoomControlsActive(true);
    setCameraNotice('');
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
    clearCameraNotice();
    if (!(await runPhotoPreflight())) return;
    clearCameraPreview();
    setCameraZoomValue(1);
    setCameraFacingMode(CAMERA_FACING_MODES.environment);
    setCameraSwitchSupported(false);
    setCameraFlashSupported(false);
    setCameraFlashEnabled(false);
    setCameraZoomControlsActive(true);
    setPickerMode('camera');
  }

  async function openImagePicker() {
    setImageError('');
    clearCameraNotice();
    if (!(await runPhotoPreflight())) return;
    stopFoodImageCamera(cameraStreamRef.current);
    cameraStreamRef.current = null;
    setCameraFlashSupported(false);
    setCameraFlashEnabled(false);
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
      clearCameraNotice();
      const file = await captureFoodImageFileFromVideo(videoRef.current);
      stopFoodImageCamera(cameraStreamRef.current);
      cameraStreamRef.current = null;
      setCameraFlashSupported(false);
      setCameraFlashEnabled(false);
      clearCameraPreview();
      setCameraPreviewFile(file);
      setCameraPreviewUrl(URL.createObjectURL(file));
      setCameraStatus('Photo captured.');
      window.clearTimeout(cameraZoomFadeTimerRef.current);
      setCameraZoomControlsActive(true);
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
      showCameraNotice('Take a photo first.');
      return;
    }
    clearCameraNotice();
    await processImageFile(cameraPreviewFile);
  }

  function cancelCameraImage() {
    if (cameraPreviewFile) {
      clearCameraPreview();
      clearCameraNotice();
      setCameraStatus('Ready to capture.');
      setCameraError('');
      setCameraZoomValue(1);
      setCameraZoomControlsActive(true);
      return;
    }
    setPickerMode('options');
  }


  async function toggleCameraFlash() {
    const stream = cameraStreamRef.current;
    if (!stream || cameraPreviewFile || cameraBusy || imageProcessing) {
      return;
    }

    const nextEnabled = !cameraFlashEnabled;
    const applied = await applyCameraTorch(stream, nextEnabled);
    if (applied) {
      setCameraFlashEnabled(nextEnabled);
    }
  }

  function switchCameraFacingMode() {
    if (cameraPreviewFile || cameraBusy || imageProcessing) {
      return;
    }

    setCameraFacingMode((currentFacingMode) => getOppositeCameraFacingMode(currentFacingMode));
  }

  function focusCameraAtPoint(point) {
    const stream = cameraStreamRef.current;
    if (!stream || cameraPreviewFile || cameraBusy || imageProcessing) {
      return;
    }

    applyCameraTapFocus(stream, point);
  }

  const cameraPreviewStyle = cameraZoomValue > 1
    ? { transform: `scale(${cameraZoomValue})`, transformOrigin: 'center center' }
    : null;
  const cameraUnavailable = Boolean(cameraError && !cameraPreviewFile && /^Camera is unavailable/i.test(cameraError));
  const showCameraStatusPill = Boolean(cameraNotice || cameraBusy || imageProcessing || cameraError);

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
            className={selectedImage ? styles.selectedFoodImageBadge : ''}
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
          cameraUnavailable={cameraUnavailable}
          showStatus={showCameraStatusPill}
          frozenFrame={cameraPreviewUrl}
          previewStyle={cameraPreviewStyle}
          zoomPresets={cameraZoomPresets}
          zoomControlsActive={cameraZoomControlsActive}
          onZoomPreset={applyCameraZoom}
          showZoomControls={!cameraPreviewFile && !cameraError}
          showFlashToggle={!cameraPreviewFile && !cameraError}
          flashEnabled={cameraFlashEnabled}
          flashSupported={cameraFlashSupported}
          flashDisabled={cameraBusy || imageProcessing}
          onToggleFlash={toggleCameraFlash}
          showCameraSwitch={!cameraPreviewFile && !cameraError}
          cameraSwitchSupported={cameraSwitchSupported}
          cameraSwitchDisabled={cameraBusy || imageProcessing}
          onSwitchCamera={switchCameraFacingMode}
          onTapFocus={focusCameraAtPoint}
          onCapture={captureCameraImage}
          captureDisabled={disabled || imageProcessing || cameraBusy}
          showRetakeButton={Boolean(cameraPreviewFile)}
          onRetake={cancelCameraImage}
          onCancel={cancelCameraImage}
          onChoosePhoto={openImagePicker}
          onConfirm={confirmCameraImage}
          confirmDisabled={false}
          confirmTitle="Use photo"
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
        >
          <div className={styles.pickerPanel}>
            <section className={styles.section} aria-labelledby="meal-image-menu-heading">
              <h3 id="meal-image-menu-heading" className={styles.sectionTitle}>Menu</h3>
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

            <section className={styles.section} aria-labelledby="meal-image-icons-heading">
              <h3 id="meal-image-icons-heading" className={styles.sectionTitle}>Icons</h3>
              <SearchField
                ref={searchInputRef}
                value={searchValue}
                onChange={setSearchValue}
                onClear={handleSearchClear}
                placeholder="Search icons"
                ariaLabel="Search food icons"
                disabled={disabled}
              />

              <div className={styles.grid} role="radiogroup" aria-labelledby="meal-image-icons-heading">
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
  previewStyle,
  zoomPresets,
  zoomControlsActive,
  onZoomPreset,
  showZoomControls,
  showFlashToggle,
  flashEnabled,
  flashSupported,
  flashDisabled,
  onToggleFlash,
  showCameraSwitch,
  cameraSwitchSupported,
  cameraSwitchDisabled,
  onSwitchCamera,
  onTapFocus,
  onCapture,
  captureDisabled,
  showRetakeButton,
  onRetake,
  status,
  busy,
  error,
  cameraUnavailable,
  showStatus,
  onCancel,
  onChoosePhoto,
  onConfirm,
  confirmDisabled,
  confirmTitle,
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
      previewStyle={previewStyle}
      status={status}
      busy={busy}
      error={error}
      unavailable={Boolean(cameraUnavailable)}
      showStatus={Boolean(showStatus)}
      showFocusGuide
      showZoomControls={showZoomControls}
      zoomPresets={zoomPresets}
      zoomControlsActive={zoomControlsActive}
      zoomDisabled={busy || Boolean(frozenFrame)}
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
      showCaptureButton={!frozenFrame && !error}
      onCapture={onCapture}
      captureTitle="Capture meal photo"
      captureDisabled={captureDisabled}
      showRetakeButton={showRetakeButton}
      onRetake={onRetake}
      retakeTitle="Retake meal photo"
      onCancel={onCancel}
      onConfirm={error ? onChoosePhoto : onConfirm}
      confirmTitle={error ? 'Choose photo' : confirmTitle}
      cancelTitle="Back"
      confirmDisabled={confirmDisabled}
      disabled={false}
    />
  );
}

function buildFoodImageZoomPresets(currentZoom) {
  const normalizedCurrentZoom = normalizeFoodImageZoomValue(currentZoom);
  return FOOD_IMAGE_CAMERA_ZOOM_VALUES.map((value) => ({
    label: `${value}x`,
    value,
    active: Math.abs(normalizedCurrentZoom - value) < 0.05,
  }));
}

function normalizeFoodImageZoomValue(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 1;
  return Math.min(3, Math.max(1, number));
}

function stopFoodImageCamera(stream) {
  stream?.getTracks?.().forEach((track) => track.stop?.());
}
