import { useEffect, useMemo, useRef, useState } from 'react';
import { appIcons } from './appIcons';

import { FOOD_ICON_OPTIONS, normalizeFoodIconId } from '../../domain/foodIcons';
import { resolveFoodImageForDisplay } from '../../domain/foodImages';
import { optimizeFoodImage } from '../../lib/images/optimizeFoodImage';
import { blobToObjectUrl } from '../../lib/images/optimizeImageForWeb';
import BottomComposer from './BottomComposer';
import FoodIconBadge from './FoodIconBadge';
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
  disabled = false,
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [visibleIconCount, setVisibleIconCount] = useState(INITIAL_VISIBLE_ICON_COUNT);
  const [imageProcessing, setImageProcessing] = useState(false);
  const [imageError, setImageError] = useState('');
  const searchInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const imageInputRef = useRef(null);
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

  function handleSelect(nextValue) {
    onChange?.(nextValue);
    onFoodImageChange?.(null, null);
    setPickerOpen(false);
    setSearchValue('');
    setImageError('');
  }

  function handleClearSelection() {
    onChange?.('');
    onFoodImageChange?.(null, null);
    setPickerOpen(false);
    setSearchValue('');
    setImageError('');
  }

  function handleSearchClear() {
    setSearchValue('');
    searchInputRef.current?.focus();
  }

  function openCameraPicker() {
    setImageError('');
    cameraInputRef.current?.click();
  }

  function openImagePicker() {
    setImageError('');
    imageInputRef.current?.click();
  }

  async function handleImageFileChange(event) {
    const file = event.target.files?.[0] || null;
    event.target.value = '';

    if (!file || disabled) {
      return;
    }

    setImageProcessing(true);
    setImageError('');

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
      setPickerOpen(false);
      setSearchValue('');
    } catch (error) {
      const message = error?.message || 'Unable to prepare this photo.';
      setImageError(message);
      onFoodImageError?.(message);
    } finally {
      setImageProcessing(false);
    }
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
      <BottomComposer
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Set Meal Image"
        subtitle="Use a food icon, take a photo, or choose one from your device."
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
          <FileEntryControl
            ref={cameraInputRef}
            className={styles.hiddenFileInput}
            accept="image/*"
            capture="environment"
            ariaLabel="Take food photo"
            onChange={handleImageFileChange}
            disabled={disabled || imageProcessing}
          />
          <FileEntryControl
            ref={imageInputRef}
            className={styles.hiddenFileInput}
            accept="image/*"
            ariaLabel="Choose food photo"
            onChange={handleImageFileChange}
            disabled={disabled || imageProcessing}
          />

          <section className={styles.section} aria-labelledby="meal-image-menu-heading">
            <h3 id="meal-image-menu-heading" className={styles.sectionTitle}>Menu</h3>
            <ImageActionMenu
              onClear={handleClearSelection}
              onCamera={openCameraPicker}
              onImage={openImagePicker}
              disabled={disabled || imageProcessing}
              clearDisabled={!selectedValue && !selectedImage}
              labels={{ clear: 'Clear', camera: 'Camera', image: 'Image' }}
            />
            {imageProcessing ? <p className={styles.statusText}>Optimizing photo…</p> : null}
            {imageError ? <p className={styles.errorText} role="alert">{imageError}</p> : null}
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
    </section>
  );
}
