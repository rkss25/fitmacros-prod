import { useEffect, useMemo, useState } from 'react';

import { getFoodIconById } from '../../domain/foodIcons';
import { resolveFoodImageForDisplay } from '../../domain/foodImages';
import { getFoodImageDownloadUrl } from '../../lib/firebase/foodImageRepo';
import { appIcons, getMealIconColorByCategory } from './appIcons';
import styles from './FoodIconBadge.module.css';

const BreakfastIcon = appIcons.meals.breakfast;
const LunchIcon = appIcons.meals.lunch;
const DinnerIcon = appIcons.meals.dinner;
const SnackIcon = appIcons.meals.snack;
const MealFallbackIcon = appIcons.meals.fallback;

const IMAGE_SIZE_BY_BADGE_SIZE = {
  sm: 34,
  md: 48,
  lg: 72,
};

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

function renderFallbackIcon(category) {
  const normalizedCategory = String(category || '').trim().toLowerCase();
  const commonProps = { className: styles.fallbackIcon, 'aria-hidden': 'true' };

  if (normalizedCategory === 'breakfast') {
    return <BreakfastIcon {...commonProps} />;
  }

  if (normalizedCategory === 'lunch') {
    return <LunchIcon {...commonProps} />;
  }

  if (normalizedCategory === 'dinner') {
    return <DinnerIcon {...commonProps} />;
  }

  if (normalizedCategory === 'snack') {
    return <SnackIcon {...commonProps} />;
  }

  return <MealFallbackIcon {...commonProps} />;
}

export default function FoodIconBadge({
  foodIconId = '',
  foodImage = null,
  category = '',
  label = '',
  size = 'md',
  presentation = 'surface',
  className = '',
  imageLoading = 'lazy',
  fallbackTone = 'meal',
}) {
  const selectedIcon = getFoodIconById(foodIconId);
  const selectedImage = useMemo(() => resolveFoodImageForDisplay(foodImage), [foodImage]);
  const [assetFailed, setAssetFailed] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [foodImageFailed, setFoodImageFailed] = useState(false);
  const ariaLabel = label || selectedIcon?.label || (selectedImage ? 'Food photo' : 'Food icon');
  const imageSize = IMAGE_SIZE_BY_BADGE_SIZE[size] || 42;
  const badgeClassName = joinClassNames(
    styles.badge,
    presentation === 'bare' ? styles.bareBadge : styles.surfaceBadge,
    selectedImage && imageUrl && !foodImageFailed ? styles.photoBadge : '',
    className,
  );

  useEffect(() => {
    setAssetFailed(false);
  }, [selectedIcon?.id, selectedIcon?.asset]);

  useEffect(() => {
    let active = true;
    setFoodImageFailed(false);
    setImageUrl('');

    if (!selectedImage) {
      return undefined;
    }

    getFoodImageDownloadUrl(selectedImage)
      .then((nextUrl) => {
        if (active) {
          setImageUrl(nextUrl || '');
        }
      })
      .catch(() => {
        if (active) {
          setFoodImageFailed(true);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedImage]);

  if (selectedImage && imageUrl && !foodImageFailed) {
    return (
      <span
        className={badgeClassName}
        data-size={size}
        role="img"
        aria-label={ariaLabel}
        title={ariaLabel}
      >
        <img
          className={styles.photoImage}
          src={imageUrl}
          alt=""
          aria-hidden="true"
          loading={imageLoading}
          decoding="async"
          width={imageSize}
          height={imageSize}
          draggable={false}
          onError={() => setFoodImageFailed(true)}
        />
      </span>
    );
  }

  if (selectedIcon?.asset && !assetFailed) {
    return (
      <span
        className={badgeClassName}
        data-size={size}
        role="img"
        aria-label={ariaLabel}
        title={selectedIcon.label}
      >
        <img
          className={styles.assetImage}
          src={selectedIcon.asset}
          alt=""
          aria-hidden="true"
          loading={imageLoading}
          decoding="async"
          width={imageSize}
          height={imageSize}
          draggable={false}
          onError={() => setAssetFailed(true)}
        />
      </span>
    );
  }

  if (selectedIcon) {
    return (
      <span
        className={badgeClassName}
        data-size={size}
        role="img"
        aria-label={ariaLabel}
        title={selectedIcon.label}
      >
        <span className={styles.emoji}>{selectedIcon.icon}</span>
      </span>
    );
  }

  const fallbackColor = fallbackTone === 'muted' ? 'var(--text-muted-ui)' : getMealIconColorByCategory(category);

  return (
    <span
      className={badgeClassName}
      data-size={size}
      style={{ '--food-icon-fallback-color': fallbackColor }}
      aria-hidden={label ? undefined : 'true'}
      aria-label={label || undefined}
      title={label || 'Meal icon fallback'}
    >
      {renderFallbackIcon(category)}
    </span>
  );
}
