import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react';
import type { ScrollView, TextInput } from 'react-native';

import { usePreviewViewport } from '../viewport/PreviewViewportProvider';
import { PREVIEW_FOCUS_REVEAL_GAP, type PreviewFocusRect } from './focusVisibility.contract';
import {
  intersectPreviewFocusRects,
  resolvePreviewFocusRevealDelta,
  resolvePreviewFocusScrollOffset,
} from './focusVisibilityModel';
import { PreviewFocusVisibilityContext } from './PreviewFocusVisibilityContext';
import { getPreviewFocusedInputTarget } from './focusedInputTarget';

type ScrollMetrics = Readonly<{ contentHeight: number; viewportHeight: number; offsetY: number }>;

type NativeScrollOwner = Readonly<{
  node: ScrollView;
  isScrollEnabled: () => boolean;
  getMetrics: () => ScrollMetrics;
  scrollToOffset: (y: number) => void;
  ensureScrollCapacity: (requiredOffset: number) => void;
}>;

type MeasurableInput = TextInput & Readonly<{
  measureLayout: (
    relativeTo: unknown,
    onSuccess: (x: number, y: number, width: number, height: number) => void,
    onFail?: () => void,
  ) => void;
}>;

function isNativeScrollOwner(candidate: unknown): candidate is NativeScrollOwner {
  if (!candidate || typeof candidate !== 'object') return false;
  const owner = candidate as Partial<NativeScrollOwner>;
  return !!owner.node
    && typeof owner.node.measureInWindow === 'function'
    && typeof owner.getMetrics === 'function'
    && typeof owner.scrollToOffset === 'function'
    && typeof owner.ensureScrollCapacity === 'function'
    && typeof owner.isScrollEnabled === 'function';
}

function toRect(x: number, y: number, width: number, height: number): PreviewFocusRect {
  return { left: x, top: y, right: x + width, bottom: y + height, width, height };
}

/** Select the nearest native scroll ancestor, then reveal only the obscured field. */
export function PreviewFocusVisibilityProvider({ children }: { children: ReactNode }) {
  const viewport = usePreviewViewport();
  const ownersRef = useRef(new Map<string, NativeScrollOwner>());
  const surfacesRef = useRef(new Set<() => void>());
  const generationRef = useRef(0);
  const frameRef = useRef<number | null>(null);

  const registerScrollOwner = useCallback((id: string, candidate: unknown) => {
    if (!isNativeScrollOwner(candidate)) return () => undefined;
    ownersRef.current.set(id, candidate);
    return () => {
      if (ownersRef.current.get(id) === candidate) ownersRef.current.delete(id);
    };
  }, []);

  const registerFocusSurface = useCallback((reveal: () => void) => {
    surfacesRef.current.add(reveal);
    return () => { surfacesRef.current.delete(reveal); };
  }, []);

  const revealActiveInput = useCallback(() => {
    const generation = ++generationRef.current;
    const target = getPreviewFocusedInputTarget() as MeasurableInput | null;
    if (!target || typeof target.measureLayout !== 'function') return;

    const notifySurfaces = () => {
      if (generationRef.current !== generation) return;
      requestAnimationFrame(() => {
        if (generationRef.current !== generation) return;
        surfacesRef.current.forEach((reveal) => reveal());
      });
    };

    const owners = [...ownersRef.current.values()].filter((owner) => owner.isScrollEnabled());
    if (!owners.length) { notifySurfaces(); return; }

    // Ancestor checks prevent an underlying page from receiving modal focus.
    void Promise.all(owners.map((owner) => new Promise<NativeScrollOwner | null>((resolve) => {
      const relativeNode = owner.node.getInnerViewRef?.() ?? owner.node;
      try {
        target.measureLayout(relativeNode, () => resolve(owner), () => resolve(null));
      } catch {
        resolve(null);
      }
    }))).then((matched) => {
      if (generationRef.current !== generation) return;
      const candidates = matched.filter((owner): owner is NativeScrollOwner => owner !== null);
      if (!candidates.length) { notifySurfaces(); return; }
      candidates.sort((a, b) => a.getMetrics().viewportHeight - b.getMetrics().viewportHeight);
      const owner = candidates[0];

      target.measureInWindow((tx, ty, tw, th) => {
        if (generationRef.current !== generation) return;
        owner.node.measureInWindow((ox, oy, ow, oh) => {
          if (generationRef.current !== generation) return;
          if (ow <= 0 || oh <= 0 || tw <= 0 || th <= 0) { notifySurfaces(); return; }
          const visible = intersectPreviewFocusRects(viewport.safeVisibleRect, toRect(ox, oy, ow, oh));
          const { y } = resolvePreviewFocusRevealDelta(
            toRect(tx, ty, tw, th),
            visible,
            PREVIEW_FOCUS_REVEAL_GAP,
          );
          const metrics = owner.getMetrics();
          if (visible.height < th + PREVIEW_FOCUS_REVEAL_GAP * 2) {
            // Internal scrolling cannot reveal a field inside a fully
            // occluded modal. Let its generic movable surface handle it.
            notifySurfaces();
            return;
          }
          const desired = Math.max(0, metrics.offsetY + y);
          const available = Math.max(0, metrics.contentHeight - metrics.viewportHeight);
          if (desired > available + 1) {
            // Add only the missing transient scroll extent, not keyboard height.
            owner.ensureScrollCapacity(desired);
          } else {
            const next = resolvePreviewFocusScrollOffset(
              metrics.offsetY, y, metrics.contentHeight, metrics.viewportHeight,
            );
            if (Math.abs(next - metrics.offsetY) >= 1) owner.scrollToOffset(next);
          }
          // The shared non-scroll surface only evaluates any residual movement
          // after the native scroll correction has had a frame to settle.
          requestAnimationFrame(notifySurfaces);
        });
      });
    });
  }, [viewport.safeVisibleRect]);

  const requestFocusedControlReveal = useCallback(() => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      revealActiveInput();
    });
  }, [revealActiveInput]);

  useEffect(() => {
    requestFocusedControlReveal();
  }, [
    requestFocusedControlReveal,
    viewport.keyboard.visible,
    viewport.safeVisibleRect.bottom,
    viewport.safeVisibleRect.height,
    viewport.safeVisibleRect.top,
    viewport.layout.epoch,
  ]);

  useEffect(() => () => {
    generationRef.current += 1;
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
  }, []);

  const value = useMemo(() => ({
    registerScrollOwner, registerFocusSurface, requestFocusedControlReveal,
  }), [registerScrollOwner, registerFocusSurface, requestFocusedControlReveal]);

  return (
    <PreviewFocusVisibilityContext.Provider value={value}>
      {children}
    </PreviewFocusVisibilityContext.Provider>
  );
}
