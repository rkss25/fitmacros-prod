import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

import SheetOverlay from './overlays/SheetOverlay';
import Card from './Card';
import Button from './Button';
import EdgeDragHandle from './EdgeDragHandle';
import useFocusTrap from '../../lib/hooks/useFocusTrap';
import useOverlayScrollLock from '../../lib/hooks/useOverlayScrollLock';
import { armMobileInteractionGuard } from '../../lib/ui/mobileInteractionGuard';
import ScrollDownIndicator from './ScrollDownIndicator';
import useMenuPresence from './useMenuPresence';
import styles from './BottomComposer.module.css';

const MOBILE_BREAKPOINT_PX = 768;
const SCROLL_END_THRESHOLD_PX = 24;
const FOCUSED_FIELD_SCROLL_MARGIN_PX = 18;
const DRAG_CLOSE_DISTANCE_PX = 132;
const DRAG_CLOSE_VELOCITY_PX_PER_MS = 0.72;
const KEYBOARD_RESIZE_TOLERANCE_PX = 120;
const KEYBOARD_RESIZE_RELEASE_DELAY_MS = 900;
const COMPOSER_EXIT_MS = 180;
const COMPOSER_MOBILE_INTERACTION_GUARD_MS = 240;
let bottomComposerOpenCount = 0;
let previousBottomComposerOpenValue = null;
const FOCUSABLE_COMPOSER_FIELD_SELECTOR = [
  'input:not([type="button"]):not([type="checkbox"]):not([type="color"]):not([type="file"]):not([type="hidden"]):not([type="image"]):not([type="radio"]):not([type="range"]):not([type="reset"]):not([type="submit"])',
  'textarea',
  'select',
  '[contenteditable="true"]',
].join(', ');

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
  showHeader = true,
  bodyPadding = 'default',
  dismissOnBackdrop = true,
  headerAlign = 'center',
  surface = 'default',
  initialFocusTarget = 'first-focusable',
  heightMode = 'fixed',
  heightRatio = 0.82,
  minHeightRatio = 0.54,
  ariaLabel = '',
  hideDragHandle = false,
}) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const bodyRef = useRef(null);
  const presentation = useAdaptiveComposerPresentation();
  const [canScrollDown, setCanScrollDown] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [exitDragOffsetY, setExitDragOffsetY] = useState(0);
  const [sheetHeight, setSheetHeight] = useState(null);
  const [stableViewportHeight, setStableViewportHeight] = useState(() => getLayoutViewportHeight());
  const [sessionMinSheetHeight, setSessionMinSheetHeight] = useState(null);
  const dragStateRef = useRef(null);
  const dragMovedRef = useRef(false);
  const layoutViewportHeightRef = useRef(null);
  const keyboardResizeLockRef = useRef(false);
  const keyboardResizeReleaseTimerRef = useRef(null);
  const sessionMinSheetHeightRef = useRef(null);
  const isBottomSheet = presentation === 'bottom-sheet';
  const hasFooter = Boolean(footer);
  const isContentHeight = heightMode === 'content';
  const resolvedDialogLabel = ariaLabel || title || 'Dialog';
  const hasHeader = Boolean(showHeader);
  const isFlushBody = bodyPadding === 'none';
  const { isPresent: composerPresent, isExiting } = useMenuPresence(open, COMPOSER_EXIT_MS);

  useFocusTrap({ enabled: open, containerRef: dialogRef, onClose, initialFocusTarget });

  useLayoutEffect(() => {
    if (!composerPresent || typeof window === 'undefined') {
      dragStateRef.current = null;
      dragMovedRef.current = false;
      setDragging(false);
      setDragOffsetY(0);
      setExitDragOffsetY(0);
      setSheetHeight(null);
      setSessionMinSheetHeight(null);
      sessionMinSheetHeightRef.current = null;
      return undefined;
    }

    if (!open) {
      return undefined;
    }

    const initialLayoutViewportHeight = getLayoutViewportHeight();
    layoutViewportHeightRef.current = initialLayoutViewportHeight;
    setStableViewportHeight(initialLayoutViewportHeight);

    function syncSheetHeight() {
      const nextLayoutViewportHeight = getLayoutViewportHeight();
      const previousLayoutViewportHeight = layoutViewportHeightRef.current || nextLayoutViewportHeight;
      const keyboardResizeLocked = keyboardResizeLockRef.current;
      const isKeyboardOnlyResize =
        nextLayoutViewportHeight < previousLayoutViewportHeight &&
        previousLayoutViewportHeight - nextLayoutViewportHeight >= KEYBOARD_RESIZE_TOLERANCE_PX &&
        isKeyboardLikelyOpen();

      if (keyboardResizeLocked) {
        setSheetHeight((currentHeight) => currentHeight || getSheetGeometry({ isBottomSheet, heightRatio, minHeightRatio }).defaultHeight);
        return;
      }

      if (!isKeyboardOnlyResize) {
        const nextStableViewportHeight = Math.max(previousLayoutViewportHeight, nextLayoutViewportHeight);
        layoutViewportHeightRef.current = nextStableViewportHeight;
        setStableViewportHeight(nextStableViewportHeight);
      }

      setSheetHeight((currentHeight) => {
        const geometry = getSheetGeometry({ isBottomSheet, heightRatio, minHeightRatio });
        if (isKeyboardOnlyResize) {
          return currentHeight || geometry.defaultHeight;
        }

        return clampSheetHeight(currentHeight || geometry.defaultHeight, geometry);
      });
    }

    const viewport = window.visualViewport || null;

    syncSheetHeight();
    window.addEventListener('resize', syncSheetHeight);
    viewport?.addEventListener('resize', syncSheetHeight);

    return () => {
      dragStateRef.current = null;
      dragMovedRef.current = false;
      layoutViewportHeightRef.current = null;
      setDragging(false);
      setDragOffsetY(0);
      if (keyboardResizeReleaseTimerRef.current) {
        window.clearTimeout(keyboardResizeReleaseTimerRef.current);
        keyboardResizeReleaseTimerRef.current = null;
      }
      keyboardResizeLockRef.current = false;
      window.removeEventListener('resize', syncSheetHeight);
      viewport?.removeEventListener('resize', syncSheetHeight);
    };
  }, [composerPresent, hasFooter, heightRatio, isBottomSheet, minHeightRatio, open, variant]);


  useLayoutEffect(() => {
    if (!composerPresent || typeof window === 'undefined') {
      sessionMinSheetHeightRef.current = null;
      setSessionMinSheetHeight(null);
      return undefined;
    }

    if (!open) {
      return undefined;
    }

    const sheetNode = dialogRef.current;
    if (!sheetNode) {
      return undefined;
    }

    let cancelled = false;
    let firstFrameId = 0;
    let secondFrameId = 0;
    let resizeObserver = null;

    function commitSessionMinimumHeight() {
      if (cancelled || !dialogRef.current) {
        return;
      }

      const measuredHeight = Math.ceil(dialogRef.current.getBoundingClientRect().height || 0);
      if (measuredHeight <= 0) {
        return;
      }

      const geometry = getSheetGeometry({ isBottomSheet, heightRatio, minHeightRatio });
      const nextHeight = Math.min(measuredHeight, geometry.max);
      const currentHeight = sessionMinSheetHeightRef.current || 0;

      if (nextHeight > currentHeight + 1) {
        sessionMinSheetHeightRef.current = nextHeight;
        setSessionMinSheetHeight(nextHeight);
      }
    }

    firstFrameId = window.requestAnimationFrame(() => {
      commitSessionMinimumHeight();
      secondFrameId = window.requestAnimationFrame(commitSessionMinimumHeight);
    });

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(commitSessionMinimumHeight);
      resizeObserver.observe(sheetNode);
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(firstFrameId);
      window.cancelAnimationFrame(secondFrameId);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [composerPresent, heightRatio, isBottomSheet, minHeightRatio, open]);


  function scrollBodyToBottom() {
    const scrollNode = bodyRef.current;
    if (!scrollNode) return;
    scrollNode.scrollTo({ top: scrollNode.scrollHeight, behavior: 'smooth' });
  }

  function requestClose() {
    armMobileInteractionGuard({ durationMs: COMPOSER_MOBILE_INTERACTION_GUARD_MS, blurActiveElement: true });
    onClose?.();
  }

  function handleDragStart(event) {
    if (!onClose || (event.pointerType === 'mouse' && event.button !== 0)) {
      return;
    }

    event.preventDefault();
    const geometry = getSheetGeometry({ isBottomSheet, heightRatio, minHeightRatio });
    const startingHeight = clampSheetHeight(
      sheetHeight || geometry.defaultHeight,
      geometry
    );

    dragMovedRef.current = false;
    dragStateRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      lastY: event.clientY,
      lastTime: typeof performance !== 'undefined' ? performance.now() : Date.now(),
      velocity: 0,
      startHeight: startingHeight,
      currentHeight: startingHeight,
    };
    setDragging(true);
    setDragOffsetY(0);
    setSheetHeight(startingHeight);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function handleDragMove(event) {
    const dragState = dragStateRef.current;
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    event.preventDefault();
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const signedDeltaY = event.clientY - dragState.startY;
    const elapsed = Math.max(1, now - dragState.lastTime);
    const nextOffsetY = Math.max(0, Math.round(signedDeltaY));

    dragState.velocity = (event.clientY - dragState.lastY) / elapsed;
    dragState.currentOffsetY = nextOffsetY;
    dragState.lastY = event.clientY;
    dragState.lastTime = now;

    if (Math.abs(signedDeltaY) > 4) {
      dragMovedRef.current = true;
    }

    setDragOffsetY(nextOffsetY);
  }

  function handleDragEnd(event) {
    const dragState = dragStateRef.current;
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    const finalPointerY = Number.isFinite(event.clientY) ? event.clientY : dragState.lastY;
    const finalDownDistance = finalPointerY - dragState.startY;
    const shouldClose =
      finalDownDistance >= DRAG_CLOSE_DISTANCE_PX ||
      (dragState.velocity >= DRAG_CLOSE_VELOCITY_PX_PER_MS && finalDownDistance > 48);

    const didMove = dragMovedRef.current;
    const closingOffsetY = Math.max(0, Math.round(dragState.currentOffsetY || finalDownDistance || 0));
    dragStateRef.current = null;
    dragMovedRef.current = false;

    if (didMove) {
      armMobileInteractionGuard({ durationMs: COMPOSER_MOBILE_INTERACTION_GUARD_MS, blurActiveElement: false });
    }

    if (shouldClose) {
      setExitDragOffsetY(closingOffsetY);
      setDragging(false);
      setDragOffsetY(0);
      requestClose();
      return;
    }

    setExitDragOffsetY(0);
    setDragging(false);
    setDragOffsetY(0);
  }

  function handleDragCancel(event) {
    const dragState = dragStateRef.current;
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    const didMove = dragMovedRef.current;
    dragStateRef.current = null;
    dragMovedRef.current = false;
    setDragging(false);
    setDragOffsetY(0);

    if (didMove) {
      armMobileInteractionGuard({ durationMs: COMPOSER_MOBILE_INTERACTION_GUARD_MS, blurActiveElement: false });
    }
  }

  useLayoutEffect(() => {
    if (!composerPresent || !isBottomSheet || typeof document === 'undefined') {
      return undefined;
    }

    const { documentElement } = document;
    if (bottomComposerOpenCount === 0) {
      previousBottomComposerOpenValue = documentElement.getAttribute('data-bottom-composer-open');
      documentElement.setAttribute('data-bottom-composer-open', 'true');
    }
    bottomComposerOpenCount += 1;

    return () => {
      bottomComposerOpenCount = Math.max(0, bottomComposerOpenCount - 1);
      if (bottomComposerOpenCount > 0) {
        documentElement.setAttribute('data-bottom-composer-open', 'true');
        return;
      }

      if (previousBottomComposerOpenValue == null) {
        documentElement.removeAttribute('data-bottom-composer-open');
      } else {
        documentElement.setAttribute('data-bottom-composer-open', previousBottomComposerOpenValue);
      }
      previousBottomComposerOpenValue = null;
    };
  }, [composerPresent, isBottomSheet]);

  useLayoutEffect(() => {
    if (!open) {
      return undefined;
    }

    const scrollNode = bodyRef.current;
    if (!scrollNode || typeof window === 'undefined') {
      return undefined;
    }

    scrollNode.scrollTop = 0;
    const frameId = window.requestAnimationFrame(() => {
      scrollNode.scrollTop = 0;
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [open]);

  useEffect(() => {
    if (!open) {
      setCanScrollDown(false);
      return undefined;
    }

    const scrollNode = bodyRef.current;
    if (!scrollNode || typeof window === 'undefined') {
      return undefined;
    }

    function updateScrollHint() {
      const hiddenBottom = scrollNode.scrollHeight - scrollNode.scrollTop - scrollNode.clientHeight;
      setCanScrollDown(hiddenBottom > SCROLL_END_THRESHOLD_PX);
    }

    updateScrollHint();
    const animationFrame = window.requestAnimationFrame(updateScrollHint);
    scrollNode.addEventListener('scroll', updateScrollHint, { passive: true });
    window.addEventListener('resize', updateScrollHint);

    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateScrollHint);
      resizeObserver.observe(scrollNode);
      if (scrollNode.firstElementChild) resizeObserver.observe(scrollNode.firstElementChild);
    }

    return () => {
      window.cancelAnimationFrame(animationFrame);
      scrollNode.removeEventListener('scroll', updateScrollHint);
      window.removeEventListener('resize', updateScrollHint);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [children, open]);


  useEffect(() => {
    if (!open || typeof document === 'undefined' || typeof window === 'undefined') {
      return undefined;
    }

    const scrollNode = bodyRef.current;
    if (!scrollNode) {
      return undefined;
    }

    const viewport = window.visualViewport || null;
    const timeoutIds = new Set();

    function isComposerField(element) {
      return Boolean(
        element &&
          scrollNode.contains(element) &&
          typeof element.matches === 'function' &&
          element.matches(FOCUSABLE_COMPOSER_FIELD_SELECTOR)
      );
    }

    function keepFocusedFieldInView() {
      const activeElement = document.activeElement;
      if (!isComposerField(activeElement)) {
        return;
      }

      const scrollRect = scrollNode.getBoundingClientRect();
      const fieldRect = activeElement.getBoundingClientRect();
      const visibleTop = scrollRect.top + FOCUSED_FIELD_SCROLL_MARGIN_PX;
      const visibleBottom = scrollRect.bottom - FOCUSED_FIELD_SCROLL_MARGIN_PX;

      if (fieldRect.bottom > visibleBottom) {
        scrollNode.scrollTop += fieldRect.bottom - visibleBottom;
        return;
      }

      if (fieldRect.top < visibleTop) {
        scrollNode.scrollTop -= visibleTop - fieldRect.top;
      }
    }

    function scheduleFocusedFieldCheck(delay = 0) {
      const timeoutId = window.setTimeout(() => {
        timeoutIds.delete(timeoutId);
        keepFocusedFieldInView();
      }, delay);
      timeoutIds.add(timeoutId);
    }

    function handleViewportChange() {
      scheduleFocusedFieldCheck(0);
      scheduleFocusedFieldCheck(90);
      scheduleFocusedFieldCheck(180);
    }

    function handleFocusIn(event) {
      if (isComposerField(event.target)) {
        keyboardResizeLockRef.current = true;
        if (keyboardResizeReleaseTimerRef.current) {
          window.clearTimeout(keyboardResizeReleaseTimerRef.current);
          keyboardResizeReleaseTimerRef.current = null;
        }
      }
      scheduleFocusedFieldCheck(80);
    }

    function handleFocusOut(event) {
      const nextFocusedElement = event.relatedTarget;
      if (isComposerField(nextFocusedElement)) {
        return;
      }

      if (keyboardResizeReleaseTimerRef.current) {
        window.clearTimeout(keyboardResizeReleaseTimerRef.current);
      }

      keyboardResizeReleaseTimerRef.current = window.setTimeout(() => {
        keyboardResizeLockRef.current = false;
        keyboardResizeReleaseTimerRef.current = null;
      }, KEYBOARD_RESIZE_RELEASE_DELAY_MS);
    }

    viewport?.addEventListener('resize', handleViewportChange);
    viewport?.addEventListener('scroll', handleViewportChange);
    window.addEventListener('resize', handleViewportChange);
    scrollNode.addEventListener('focusin', handleFocusIn);
    scrollNode.addEventListener('focusout', handleFocusOut);

    return () => {
      timeoutIds.forEach((timeoutId) => window.clearTimeout(timeoutId));
      timeoutIds.clear();
      viewport?.removeEventListener('resize', handleViewportChange);
      viewport?.removeEventListener('scroll', handleViewportChange);
      window.removeEventListener('resize', handleViewportChange);
      scrollNode.removeEventListener('focusin', handleFocusIn);
      scrollNode.removeEventListener('focusout', handleFocusOut);
      if (keyboardResizeReleaseTimerRef.current) {
        window.clearTimeout(keyboardResizeReleaseTimerRef.current);
        keyboardResizeReleaseTimerRef.current = null;
      }
      keyboardResizeLockRef.current = false;
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setExitDragOffsetY(0);
    }
  }, [open]);

  useOverlayScrollLock(composerPresent);

  if (!composerPresent) return null;

  const surfaceClassName = surface === 'foodEntry'
    ? styles.sheetFoodEntry
    : surface === 'card'
      ? styles.sheetCard
      : surface === 'camera'
        ? styles.sheetCamera
        : '';
  const sheetGeometry = getSheetGeometry({ isBottomSheet, heightRatio, minHeightRatio });
  const resolvedSheetHeight = Math.max(
    sheetHeight || sheetGeometry.defaultHeight,
    sessionMinSheetHeight || 0
  );
  const resolvedSheetMinHeight = Math.max(sheetGeometry.min, sessionMinSheetHeight || 0);
  return (
    <SheetOverlay
      open={composerPresent}
      onClose={requestClose}
      className={styles.viewport}
      rootStyle={{
        '--bottom-composer-z-index': zIndex,
        '--bottom-composer-stable-viewport-height': `${stableViewportHeight}px`,
      }}
      backdropClassName={[
        styles.backdrop,
        isExiting ? styles.backdropExiting : styles.backdropEntering,
      ].filter(Boolean).join(' ')}
      panelLayerClassName={[styles.rail, isBottomSheet ? styles.railBottom : styles.railCentered].join(' ')}
      ariaLabelledBy={titleId}
      backdropAs="div"
      closeOnBackdrop={dismissOnBackdrop && open}
      closeOnEscape={false}
    >
        <Card
          ref={dialogRef}
          padding="0"
          className={[
            styles.sheet,
            surfaceClassName,
            hasFooter ? styles.sheetWithFooter : '',
            isBottomSheet ? styles.sheetBottom : styles.sheetCentered,
            isContentHeight ? styles.sheetContentHeight : '',
            !hasHeader ? styles.sheetNoHeader : '',
            styles.sheetMotion,
            isExiting ? styles.sheetMotionExiting : styles.sheetMotionEntering,
            dragging ? styles.sheetDragging : '',
          ].filter(Boolean).join(' ')}
          style={{
            '--bottom-composer-sheet-width': isBottomSheet
              ? `min(calc(100vw - 20px), ${width})`
              : `min(calc(100vw - 28px), ${width})`,
            '--bottom-composer-sheet-height': `${resolvedSheetHeight}px`,
            '--bottom-composer-sheet-min-height': `${resolvedSheetMinHeight}px`,
            '--bottom-composer-sheet-max-height': `${sheetGeometry.max}px`,
            '--bottom-composer-sheet-bottom-offset': `${sheetGeometry.bottomOffset}px`,
            '--bottom-composer-sheet-drag-y': `${dragOffsetY}px`,
            '--bottom-composer-exit-offset-y': `${isExiting ? exitDragOffsetY : 0}px`,
            '--bottom-composer-session-min-height': sessionMinSheetHeight != null
              ? `${sessionMinSheetHeight}px`
              : undefined,
          }}
        >
          {!hideDragHandle ? (
            <EdgeDragHandle
              edge="top"
              ariaLabel="Drag to resize or drag down to close"
              onPointerDown={handleDragStart}
              onPointerMove={handleDragMove}
              onPointerUp={handleDragEnd}
              onPointerCancel={handleDragCancel}
            />
          ) : null}
          {hasHeader ? (
            <div
              className={[
                styles.header,
                headerAlign === 'center' ? styles.headerCentered : '',
              ].filter(Boolean).join(' ')}
            >
              <div className={styles.headerCopy}>
                {title ? <div id={titleId} className={styles.title}>{title}</div> : <div id={titleId} className={styles.visuallyHidden}>{resolvedDialogLabel}</div>}
                {subtitle ? <div className={styles.subtitle}>{subtitle}</div> : null}
              </div>
              {showCloseButton ? (
                <div className={styles.headerClose}>
                  <Button variant="bordered" onClick={requestClose} title="Close" size="small" shape="rounded">Close</Button>
                </div>
              ) : null}
            </div>
          ) : (
            <div id={titleId} className={styles.visuallyHidden}>{resolvedDialogLabel}</div>
          )}
          <div
            ref={bodyRef}
            className={[
              styles.body,
              isFlushBody ? styles.bodyFlush : '',
            ].filter(Boolean).join(' ')}
          >
            {children}
          </div>
          {canScrollDown ? (
            <ScrollDownIndicator
              className={[
                styles.scrollHint,
                hasFooter ? styles.scrollHintAboveFooter : styles.scrollHintBodyOnly,
              ].join(' ')}
              onClick={scrollBodyToBottom}
              label="Scroll to bottom of composer"
            />
          ) : null}
          {footer ? <div className={styles.footer}>{footer}</div> : null}
        </Card>
    </SheetOverlay>
  );
}


function getSheetGeometry({ isBottomSheet, heightRatio = 0.82, minHeightRatio = 0.54 }) {
  const viewportHeight = getVisualViewportHeight();
  const resolvedHeightRatio = clampRatio(heightRatio, 0.82);
  const resolvedMinHeightRatio = clampRatio(minHeightRatio, 0.54);
  const targetDefaultHeight = Math.round(viewportHeight * resolvedHeightRatio);
  const bottomOffset = isBottomSheet
    ? 10
    : Math.max(14, Math.round((viewportHeight - targetDefaultHeight) / 2));
  const topLimit = isBottomSheet ? 10 : 14;
  const maxHeight = Math.max(320, viewportHeight - bottomOffset - topLimit);
  const minHeight = Math.min(
    Math.max(320, Math.round(viewportHeight * resolvedMinHeightRatio)),
    Math.max(320, maxHeight - 80)
  );
  const defaultHeight = clampSheetHeight(targetDefaultHeight, { min: minHeight, max: maxHeight });

  return { min: minHeight, max: maxHeight, defaultHeight, bottomOffset };
}

function clampSheetHeight(height, bounds) {
  return Math.min(bounds.max, Math.max(bounds.min, Math.round(height)));
}

function clampRatio(value, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(0.92, Math.max(0.32, number));
}

function getVisualViewportHeight() {
  return getLayoutViewportHeight();
}

function getLayoutViewportHeight() {
  if (typeof window === 'undefined') {
    return 720;
  }

  return Math.round(window.innerHeight || window.visualViewport?.height || 720);
}

function isKeyboardLikelyOpen() {
  if (typeof window === 'undefined' || !window.visualViewport) {
    return false;
  }

  const viewportHeight = Math.round(window.visualViewport.height || 0);
  const viewportOffsetTop = Math.round(window.visualViewport.offsetTop || 0);
  const layoutHeight = getLayoutViewportHeight();
  return layoutHeight - (viewportHeight + viewportOffsetTop) >= KEYBOARD_RESIZE_TOLERANCE_PX;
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
