import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';

import Card from './Card';
import Button from './Button';
import useFocusTrap from '../../lib/hooks/useFocusTrap';
import styles from './BottomComposer.module.css';

const MOBILE_BREAKPOINT_PX = 768;
const SCROLL_END_THRESHOLD_PX = 24;
const FOCUSED_FIELD_SCROLL_MARGIN_PX = 18;
const DRAG_CLOSE_DISTANCE_PX = 132;
const DRAG_CLOSE_VELOCITY_PX_PER_MS = 0.72;
const DRAG_EXPAND_DISTANCE_PX = 52;
const DRAG_EXPAND_VELOCITY_PX_PER_MS = -0.5;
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
  dismissOnBackdrop = true,
  headerAlign = 'start',
  surface = 'default',
  initialFocusTarget = 'first-focusable',
}) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const bodyRef = useRef(null);
  const presentation = useAdaptiveComposerPresentation();
  const [canScrollDown, setCanScrollDown] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [sheetExpanded, setSheetExpanded] = useState(false);
  const dragStateRef = useRef(null);
  const isBottomSheet = presentation === 'bottom-sheet';
  const hasFooter = Boolean(footer);

  useFocusTrap({ enabled: open, containerRef: dialogRef, onClose, initialFocusTarget });

  useEffect(() => {
    if (!open || !isBottomSheet) {
      dragStateRef.current = null;
      setDragging(false);
      setDragOffset(0);
      setSheetExpanded(false);
    }
  }, [isBottomSheet, open]);

  function handleDragStart(event) {
    if (!isBottomSheet || !onClose || (event.pointerType === 'mouse' && event.button !== 0)) {
      return;
    }

    event.preventDefault();
    dragStateRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      lastY: event.clientY,
      lastTime: typeof performance !== 'undefined' ? performance.now() : Date.now(),
      velocity: 0,
      offset: 0,
    };
    setDragging(true);
    setDragOffset(0);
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
    const deltaY = Math.max(0, signedDeltaY);
    const expandDistance = Math.max(0, -signedDeltaY);
    const elapsed = Math.max(1, now - dragState.lastTime);
    dragState.velocity = (event.clientY - dragState.lastY) / elapsed;
    dragState.offset = deltaY;
    dragState.expandDistance = expandDistance;
    dragState.lastY = event.clientY;
    dragState.lastTime = now;

    if (expandDistance >= DRAG_EXPAND_DISTANCE_PX) {
      setSheetExpanded(true);
    }

    setDragOffset(deltaY);
  }

  function handleDragEnd(event) {
    const dragState = dragStateRef.current;
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    const shouldClose = dragState.offset >= DRAG_CLOSE_DISTANCE_PX || dragState.velocity >= DRAG_CLOSE_VELOCITY_PX_PER_MS;
    const shouldExpand = dragState.expandDistance >= DRAG_EXPAND_DISTANCE_PX || dragState.velocity <= DRAG_EXPAND_VELOCITY_PX_PER_MS;
    dragStateRef.current = null;
    setDragging(false);

    if (shouldClose) {
      setDragOffset(0);
      onClose?.();
      return;
    }

    if (shouldExpand) {
      setSheetExpanded(true);
    }

    setDragOffset(0);
  }

  function handleDragCancel(event) {
    const dragState = dragStateRef.current;
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    dragStateRef.current = null;
    setDragging(false);
    setDragOffset(0);
  }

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

    function handleFocusIn() {
      scheduleFocusedFieldCheck(80);
    }

    viewport?.addEventListener('resize', handleViewportChange);
    viewport?.addEventListener('scroll', handleViewportChange);
    window.addEventListener('resize', handleViewportChange);
    scrollNode.addEventListener('focusin', handleFocusIn);

    return () => {
      timeoutIds.forEach((timeoutId) => window.clearTimeout(timeoutId));
      timeoutIds.clear();
      viewport?.removeEventListener('resize', handleViewportChange);
      viewport?.removeEventListener('scroll', handleViewportChange);
      window.removeEventListener('resize', handleViewportChange);
      scrollNode.removeEventListener('focusin', handleFocusIn);
    };
  }, [open]);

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
            hasFooter ? styles.sheetWithFooter : '',
            isBottomSheet ? styles.sheetBottom : styles.sheetCentered,
            dragging ? styles.sheetDragging : '',
            sheetExpanded ? styles.sheetExpanded : '',
          ].filter(Boolean).join(' ')}
          style={{
            '--bottom-composer-sheet-width': isBottomSheet
              ? `min(calc(100vw - 20px), ${width})`
              : `min(calc(100vw - 28px), ${width})`,
            '--bottom-composer-sheet-height': resolveSheetHeight({ isBottomSheet, sheetExpanded }),
            '--bottom-composer-sheet-max-height': resolveSheetMaxHeight({ isBottomSheet, variant, hasFooter }),
            '--bottom-composer-drag-offset': isBottomSheet ? `${dragOffset}px` : '0px',
          }}
        >
          {isBottomSheet ? (
            <div
              className={styles.handleWrap}
              onPointerDown={handleDragStart}
              onPointerMove={handleDragMove}
              onPointerUp={handleDragEnd}
              onPointerCancel={handleDragCancel}
              aria-label="Drag up to expand or drag down to close"
            >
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
          <div ref={bodyRef} className={styles.body}>{children}</div>
          {canScrollDown ? (
            <div
              className={[
                styles.scrollHint,
                hasFooter ? styles.scrollHintAboveFooter : styles.scrollHintBodyOnly,
              ].join(' ')}
              aria-hidden="true"
            >
              <ChevronDown size={18} strokeWidth={2.4} />
            </div>
          ) : null}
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

function resolveSheetHeight({ isBottomSheet, sheetExpanded }) {
  if (isBottomSheet && sheetExpanded) {
    return 'calc(var(--visual-viewport-height) - 20px)';
  }

  if (isBottomSheet) {
    return 'min(76svh, calc(var(--visual-viewport-height) - 20px))';
  }

  return 'min(76vh, calc(var(--visual-viewport-height) - 28px))';
}

function resolveSheetMaxHeight({ isBottomSheet, variant, hasFooter }) {
  if (isBottomSheet) {
    return variant === 'config'
      ? 'calc(var(--visual-viewport-height) - 16px)'
      : 'calc(var(--visual-viewport-height) - 20px)';
  }

  if (hasFooter) {
    return 'calc(var(--visual-viewport-height) - 28px)';
  }

  return variant === 'config'
    ? 'min(84vh, calc(var(--visual-viewport-height) - 28px))'
    : 'min(82vh, calc(var(--visual-viewport-height) - 28px))';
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
