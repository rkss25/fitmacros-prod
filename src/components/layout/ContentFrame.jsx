import { useEffect, useRef, useState } from 'react';

import styles from './ContentFrame.module.css';

const TOP_NAV_PEEK_TIMEOUT_MS = 5000;
const TOP_NAV_UPWARD_PEEK_THRESHOLD = 80;
const TOP_NAV_DOWNWARD_HIDE_THRESHOLD = 40;
const TOP_NAV_HIDE_SCROLL_TOP = 80;
const TOP_NAV_VISIBLE_SCROLL_TOP = 12;
const TOP_NAV_MODE_VISIBLE = 'visible';
const TOP_NAV_MODE_HIDDEN = 'hidden';
const TOP_NAV_MODE_PEEK = 'peek';

export default function ContentFrame({ children, routeKey = '', keepTopNavVisible = false }) {
  const frameRef = useRef(null);
  const peekHideTimerRef = useRef(0);
  const lastScrollTopRef = useRef(0);
  const upwardIntentDistanceRef = useRef(0);
  const downwardIntentDistanceRef = useRef(0);
  const topNavModeRef = useRef(TOP_NAV_MODE_VISIBLE);
  const [topNavModeState, setTopNavModeState] = useState(TOP_NAV_MODE_VISIBLE);

  function clearPeekHideTimer() {
    window.clearTimeout(peekHideTimerRef.current);
    peekHideTimerRef.current = 0;
  }

  function setTopNavMode(nextMode) {
    topNavModeRef.current = nextMode;
    setTopNavModeState(nextMode);
  }

  function resetScrollIntent() {
    upwardIntentDistanceRef.current = 0;
    downwardIntentDistanceRef.current = 0;
  }

  function showTopNavNormally() {
    clearPeekHideTimer();
    resetScrollIntent();
    setTopNavMode(TOP_NAV_MODE_VISIBLE);
  }

  function hideTopNav() {
    clearPeekHideTimer();
    setTopNavMode(TOP_NAV_MODE_HIDDEN);
  }

  function schedulePeekHide() {
    clearPeekHideTimer();
    peekHideTimerRef.current = window.setTimeout(() => {
      if (topNavModeRef.current === TOP_NAV_MODE_PEEK) {
        resetScrollIntent();
        setTopNavMode(TOP_NAV_MODE_HIDDEN);
      }
    }, TOP_NAV_PEEK_TIMEOUT_MS);
  }

  function showTopNavPeek() {
    setTopNavMode(TOP_NAV_MODE_PEEK);
    schedulePeekHide();
  }

  useEffect(() => {
    if (!frameRef.current) {
      return;
    }

    frameRef.current.scrollTop = 0;
    lastScrollTopRef.current = 0;
    clearPeekHideTimer();
    resetScrollIntent();
    topNavModeRef.current = TOP_NAV_MODE_VISIBLE;
    setTopNavModeState(TOP_NAV_MODE_VISIBLE);
  }, [routeKey]);

  useEffect(() => {
    return () => {
      clearPeekHideTimer();
    };
  }, []);

  function handleTopNavInteraction(event) {
    if (topNavModeRef.current !== TOP_NAV_MODE_PEEK) {
      return;
    }

    if (event.target?.closest?.('.fitmacros-top-nav')) {
      showTopNavNormally();
    }
  }

  function handleScroll(event) {
    if (keepTopNavVisible) {
      if (topNavModeRef.current !== TOP_NAV_MODE_VISIBLE) {
        showTopNavNormally();
      }
      lastScrollTopRef.current = Math.max(0, event.currentTarget.scrollTop);
      return;
    }

    const nextScrollTop = Math.max(0, event.currentTarget.scrollTop);
    const previousScrollTop = lastScrollTopRef.current;
    const delta = nextScrollTop - previousScrollTop;

    if (nextScrollTop <= TOP_NAV_VISIBLE_SCROLL_TOP) {
      lastScrollTopRef.current = nextScrollTop;
      showTopNavNormally();
      return;
    }

    if (delta > 0) {
      downwardIntentDistanceRef.current += delta;
      upwardIntentDistanceRef.current = 0;

      if (
        nextScrollTop >= TOP_NAV_HIDE_SCROLL_TOP &&
        downwardIntentDistanceRef.current >= TOP_NAV_DOWNWARD_HIDE_THRESHOLD
      ) {
        hideTopNav();
      }
    } else if (delta < 0) {
      upwardIntentDistanceRef.current += Math.abs(delta);
      downwardIntentDistanceRef.current = 0;

      if (topNavModeRef.current === TOP_NAV_MODE_HIDDEN) {
        if (upwardIntentDistanceRef.current >= TOP_NAV_UPWARD_PEEK_THRESHOLD) {
          showTopNavPeek();
        }
      } else if (topNavModeRef.current === TOP_NAV_MODE_PEEK) {
        schedulePeekHide();
      }
    }

    lastScrollTopRef.current = nextScrollTop;
  }

  const topNavVisible = topNavModeState !== TOP_NAV_MODE_HIDDEN;

  return (
    <main
      ref={frameRef}
      id="main-content"
      className={[styles.scrollArea, 'fitmacros-content-frame'].join(' ')}
      data-top-nav-visible={topNavVisible ? 'true' : 'false'}
      data-top-nav-mode={topNavModeState}
      onScroll={handleScroll}
      onClickCapture={handleTopNavInteraction}
      onFocusCapture={handleTopNavInteraction}
      onPointerDownCapture={handleTopNavInteraction}
      data-keep-top-nav-visible={keepTopNavVisible ? 'true' : 'false'}
    >
      <div className={styles.inner} data-authenticated-content-frame="true">{children}</div>
    </main>
  );
}
