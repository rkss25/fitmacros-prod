import { useEffect, useRef, useState } from 'react';

const HOVER_QUERY = '(hover: hover) and (pointer: fine)';

function getHoverCapability() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }

  return window.matchMedia(HOVER_QUERY).matches;
}

export default function useInteractiveSurfaceState({
  disabled = false,
  preventPointerFocus = false,
} = {}) {
  const [canHover, setCanHover] = useState(getHoverCapability);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pressed, setPressed] = useState(false);
  const pointerInteractionRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mediaQuery = window.matchMedia(HOVER_QUERY);
    const handleChange = () => {
      const nextCanHover = mediaQuery.matches;
      setCanHover(nextCanHover);
      if (!nextCanHover) {
        setHovered(false);
      }
    };

    handleChange();

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }

    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  function clearPressed() {
    setPressed(false);
  }

  function clearPointerInteractionSoon() {
    window.setTimeout(() => {
      pointerInteractionRef.current = false;
    }, 0);
  }

  function clearTouchVisualState(event) {
    if (canHover) {
      return;
    }

    setHovered(false);
    setFocused(false);
    event?.currentTarget?.blur?.();
  }

  function handlePointerDown(event) {
    pointerInteractionRef.current = true;

    if (!canHover) {
      setHovered(false);
      setFocused(false);
    }

    if (preventPointerFocus) {
      event.preventDefault();
    }

    if (!disabled) {
      setPressed(true);
    }
  }

  function handlePointerUp(event) {
    clearPressed();
    clearTouchVisualState(event);
    clearPointerInteractionSoon();
  }

  function handlePointerCancel(event) {
    clearPressed();
    clearTouchVisualState(event);
    clearPointerInteractionSoon();
  }

  function handleMouseEnter() {
    if (!canHover || disabled) {
      return;
    }

    setHovered(true);
  }

  function handleMouseLeave() {
    setHovered(false);
    clearPressed();
  }

  function handleFocus() {
    if (pointerInteractionRef.current) {
      return;
    }

    setFocused(true);
  }

  function handleBlur() {
    setFocused(false);
    setHovered(false);
    clearPressed();
    pointerInteractionRef.current = false;
  }

  function handleKeyDown(event) {
    if (disabled) {
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      setPressed(true);
    }
  }

  function handleKeyUp(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      clearPressed();
    }
  }

  return {
    canHover,
    hovered: canHover && hovered,
    focused,
    pressed,
    interactionHandlers: {
      onMouseEnter: handleMouseEnter,
      onMouseLeave: handleMouseLeave,
      onMouseDown: handlePointerDown,
      onMouseUp: handlePointerUp,
      onPointerDown: handlePointerDown,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerCancel,
      onFocus: handleFocus,
      onBlur: handleBlur,
      onKeyDown: handleKeyDown,
      onKeyUp: handleKeyUp,
    },
  };
}

// FILE: /src/lib/hooks/useInteractiveSurfaceState.js
