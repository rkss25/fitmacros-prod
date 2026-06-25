import { useEffect, useMemo, useRef, useState } from 'react';

import { resolveFoodImageForDisplay } from '../../domain/foodImages';
import { getFoodImageDisplayFrame } from '../../lib/images/imageUtility';
import { getFoodImageDownloadUrl } from '../../lib/firebase/foodImageRepo';
import styles from './FoodImageFrame.module.css';

const ELEMENT_BY_VARIANT = {
  thumbnail: 'span',
  composerPreview: 'span',
  hero: 'div',
};

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function FoodImageFrame({
  foodImage = null,
  alt = '',
  variant = 'thumbnail',
  className = '',
  imageClassName = '',
  imageLoading = 'lazy',
  fallback = null,
  role,
  ariaLabel = '',
  title = '',
  dataSize = '',
  onResolvedUrl,
  onImageError,
}) {
  const selectedImage = useMemo(() => resolveFoodImageForDisplay(foodImage), [foodImage]);
  const onResolvedUrlRef = useRef(onResolvedUrl);
  const onImageErrorRef = useRef(onImageError);
  const [imageUrl, setImageUrl] = useState('');
  const [imageFailed, setImageFailed] = useState(false);
  const frame = getFoodImageDisplayFrame(variant);
  const Element = ELEMENT_BY_VARIANT[variant] || 'span';

  useEffect(() => {
    onResolvedUrlRef.current = onResolvedUrl;
  }, [onResolvedUrl]);

  useEffect(() => {
    onImageErrorRef.current = onImageError;
  }, [onImageError]);

  useEffect(() => {
    let active = true;
    setImageUrl('');
    setImageFailed(false);

    if (!selectedImage) {
      return undefined;
    }

    getFoodImageDownloadUrl(selectedImage, { variant: variant === 'thumbnail' ? 'thumbnail' : 'display' })
      .then((nextUrl) => {
        if (!active) return;
        const normalizedUrl = String(nextUrl || '').trim();
        setImageUrl(normalizedUrl);
        onResolvedUrlRef.current?.(normalizedUrl);
        if (!normalizedUrl) {
          setImageFailed(true);
          onImageErrorRef.current?.(new Error('food_image_url_missing'));
        }
      })
      .catch((error) => {
        if (!active) return;
        setImageFailed(true);
        onImageErrorRef.current?.(error);
      });

    return () => {
      active = false;
    };
  }, [selectedImage, variant]);

  if (!selectedImage || imageFailed) {
    return fallback;
  }

  const frameClassName = joinClassNames(
    styles.frame,
    styles[`frame_${variant}`] || styles.frame_thumbnail,
    !imageUrl ? styles.loadingFrame : '',
    className,
  );
  const frameStyle = {
    '--food-image-frame-aspect-ratio': frame.aspectRatio,
    '--food-image-frame-object-position': frame.objectPosition,
  };

  return (
    <Element
      className={frameClassName}
      style={frameStyle}
      data-food-image-frame={variant}
      data-food-image-state={imageUrl ? 'loaded' : 'loading'}
      data-size={dataSize || undefined}
      role={role}
      aria-label={ariaLabel || undefined}
      title={title || undefined}
    >
      {imageUrl ? (
        <img
          className={joinClassNames(styles.image, imageClassName)}
          src={imageUrl}
          alt={alt}
          aria-hidden={alt ? undefined : 'true'}
          loading={imageLoading}
          decoding="async"
          draggable={false}
          onError={(event) => {
            setImageFailed(true);
            onImageErrorRef.current?.(event);
          }}
        />
      ) : null}
      {variant === 'hero' ? <span className={styles.heroMask} aria-hidden="true" /> : null}
    </Element>
  );
}
