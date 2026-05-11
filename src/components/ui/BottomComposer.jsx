import { useEffect, useId, useLayoutEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import Card from './Card';
import Button from './Button';
import useFocusTrap from '../../lib/hooks/useFocusTrap';
import styles from './BottomComposer.module.css';

const MOBILE_BREAKPOINT_PX = 768;

export default function BottomComposer({
  open = false,
  onClose,
  title = '',
  subtitle = '',
  children,
  footer = null,
  width = '460px',
  variant = 'compact',
  zIndex = 1200,
  showCloseButton = true,
  dismissOnBackdrop = true,
  headerAlign = 'start',
  surface = 'default',
  initialFocusTarget = 'first-focusable',
}) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const presentation = useAdaptiveComposerPresentation();
  const isBottomSheet = presentation === 'bottom-sheet';

  useFocusTrap({ enabled: open, containerRef: dialogRef, onClose, initialFocusTarget });

  useLayoutEffect(() => {
    if (!open || !isBottomSheet || typeof document === 'undefined') {
      return undefined;
    }

    const { documentElement } = document;
    const previousComposerOpen = documentElement.getAttribute('data-bottom-composer-open');

    documentElement.setAttribute('data-bottom-composer-open', 'true');

    return () => {
      if (previousComposerOpen == null) {
        documentElement.removeAttribute('data-bottom-composer-open');
        return;
      }

      documentElement.setAttribute('data-bottom-composer-open', previousComposerOpen);
    };
  }, [isBottomSheet, open]);

  useEffect(() => {
    if (!open || typeof document === 'undefined') {
      return undefined;
    }

    const { body, documentElement } = document;
    const previousBodyOverflow = body.style.overflow;
    const previousBodyTouchAction = body.style.touchAction;
    const previousBodyOverscrollBehavior = body.style.overscrollBehavior;
    const previousRootOverscrollBehavior = documentElement.style.overscrollBehavior;

    body.style.overflow = 'hidden';
    body.style.touchAction = 'none';
    body.style.overscrollBehavior = 'none';
    documentElement.style.overscrollBehavior = 'none';

    return () => {
      body.style.overflow = previousBodyOverflow;
      body.style.touchAction = previousBodyTouchAction;
      body.style.overscrollBehavior = previousBodyOverscrollBehavior;
      documentElement.style.overscrollBehavior = previousRootOverscrollBehavior;
    };
  }, [open]);

  if (!open) return null;

  const surfaceClassName = surface === 'foodEntry'
    ? styles.sheetFoodEntry
    : surface === 'card'
      ? styles.sheetCard
      : '';

  const composer = (
    <div
      data-bottom-composer-root="true"
      className={styles.viewport}
      style={{ '--bottom-composer-z-index': zIndex }}
      aria-modal="true"
      aria-labelledby={titleId}
      role="dialog"
    >
      <div className={styles.backdrop} onClick={dismissOnBackdrop ? onClose : undefined} />
      <div className={[styles.rail, isBottomSheet ? styles.railBottom : styles.railCentered].join(' ')}>
        <Card
          ref={dialogRef}
          padding="0"
          className={[
            styles.sheet,
            surfaceClassName,
            isBottomSheet ? styles.sheetBottom : styles.sheetCentered,
          ].join(' ')}
          style={{
            '--bottom-composer-sheet-width': isBottomSheet
              ? `min(calc(100vw - 20px), ${width})`
              : `min(calc(100vw - 28px), ${width})`,
            '--bottom-composer-sheet-max-height': resolveSheetMaxHeight({ isBottomSheet, variant }),
          }}
        >
          {isBottomSheet ? (
            <div className={styles.handleWrap}>
              <div className={styles.handle} />
            </div>
          ) : null}
          <div
            className={[
              styles.header,
              headerAlign === 'center' ? styles.headerCentered : '',
            ].filter(Boolean).join(' ')}
          >
            <div className={styles.headerCopy}>
              {title ? <div id={titleId} className={styles.title}>{title}</div> : <div id={titleId} className={styles.visuallyHidden}>Dialog</div>}
              {subtitle ? <div className={styles.subtitle}>{subtitle}</div> : null}
            </div>
            {showCloseButton ? (
              <Button variant="compactUtility" onClick={onClose} title="Close">Close</Button>
            ) : null}
          </div>
          <div className={styles.body}>{children}</div>
          {footer ? <div className={styles.footer}>{footer}</div> : null}
        </Card>
      </div>
    </div>
  );

  if (typeof document === 'undefined') {
    return composer;
  }

  return createPortal(composer, document.body);
}


function resolveSheetMaxHeight({ isBottomSheet, variant }) {
  if (isBottomSheet) {
    return variant === 'config'
      ? 'min(84vh, calc(var(--visual-viewport-height) - 20px))'
      : 'min(78vh, calc(var(--visual-viewport-height) - 20px))';
  }

  return variant === 'config'
    ? 'min(84vh, calc(var(--visual-viewport-height) - var(--header-offset-height) - 16px))'
    : 'min(78vh, calc(var(--visual-viewport-height) - var(--header-offset-height) - 16px))';
}

function useAdaptiveComposerPresentation() {
  const [presentation, setPresentation] = useState(() => {
    if (typeof window === 'undefined') {
      return 'bottom-sheet';
    }

    return window.innerWidth < MOBILE_BREAKPOINT_PX ? 'bottom-sheet' : 'centered';
  });

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const updatePresentation = () => {
      setPresentation(window.innerWidth < MOBILE_BREAKPOINT_PX ? 'bottom-sheet' : 'centered');
    };

    updatePresentation();
    window.addEventListener('resize', updatePresentation);
    return () => window.removeEventListener('resize', updatePresentation);
  }, []);

  return presentation;
}
