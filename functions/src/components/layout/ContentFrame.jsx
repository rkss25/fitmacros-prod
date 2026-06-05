import { useEffect, useRef, useState } from 'react';

import styles from './ContentFrame.module.css';

const TOP_NAV_IDLE_REVEAL_DELAY_MS = 5000;
const TOP_NAV_SCROLL_DELTA_THRESHOLD = 8;
const TOP_NAV_HIDE_SCROLL_TOP = 80;

export default function ContentFrame({ children, routeKey = '' }) {
  const frameRef = useRef(null);
  const idleRevealTimerRef = useRef(0);
  const lastScrollTopRef = useRef(0);
  const [topNavVisible, setTopNavVisible] = useState(true);

  useEffect(() => {
    if (!frameRef.current) {
      return;
    }

    frameRef.current.scrollTop = 0;
    lastScrollTopRef.current = 0;
    setTopNavVisible(true);
  }, [routeKey]);

  useEffect(() => {
    return () => {
      window.clearTimeout(idleRevealTimerRef.current);
    };
  }, []);

  function scheduleIdleReveal() {
    window.clearTimeout(idleRevealTimerRef.current);
    idleRevealTimerRef.current = window.setTimeout(() => {
      setTopNavVisible(true);
    }, TOP_NAV_IDLE_REVEAL_DELAY_MS);
  }

  function handleScroll(event) {
    const nextScrollTop = event.currentTarget.scrollTop;
    const previousScrollTop = lastScrollTopRef.current;
    const delta = nextScrollTop - previousScrollTop;

    if (nextScrollTop <= 12) {
      setTopNavVisible(true);
    } else if (delta <= -TOP_NAV_SCROLL_DELTA_THRESHOLD) {
      setTopNavVisible(true);
    } else if (
      delta >= TOP_NAV_SCROLL_DELTA_THRESHOLD &&
      nextScrollTop >= TOP_NAV_HIDE_SCROLL_TOP
    ) {
      setTopNavVisible(false);
    }

    lastScrollTopRef.current = Math.max(0, nextScrollTop);
    scheduleIdleReveal();
  }

  return (
    <main
      ref={frameRef}
      id="main-content"
      className={[styles.scrollArea, 'fitmacros-content-frame'].join(' ')}
      data-top-nav-visible={topNavVisible ? 'true' : 'false'}
      onScroll={handleScroll}
    >
      <div className={styles.inner}>{children}</div>
    </main>
  );
}
