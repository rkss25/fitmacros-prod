import { useEffect, useRef } from 'react';

import styles from './ContentFrame.module.css';

export default function ContentFrame({ children, routeKey = '' }) {
  const frameRef = useRef(null);

  useEffect(() => {
    if (!frameRef.current) {
      return;
    }

    frameRef.current.scrollTop = 0;
  }, [routeKey]);

  return (
    <main
      ref={frameRef}
      id="main-content"
      className={[styles.scrollArea, 'fitmacros-content-frame'].join(' ')}
    >
      <div className={styles.inner}>{children}</div>
    </main>
  );
}
