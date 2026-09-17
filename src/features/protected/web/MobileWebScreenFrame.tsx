import type { PropsWithChildren } from 'react';

import styles from './MobileWebScreenFrame.module.css';

type MobileWebScreenFrameProps = PropsWithChildren<{
  screen: string;
  title?: string;
  subtitle?: string;
}>;

/** Mobile-web presentation only. Keeps the existing web feature owner and desktop layout intact. */
export default function MobileWebScreenFrame({ screen, title, subtitle, children }: MobileWebScreenFrameProps) {
  return (
    <div className={styles.frame} data-uiux-screen={screen}>
      {title ? (
        <header className={styles.heading}>
          <h1 className={styles.title}>{title}</h1>
          {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
        </header>
      ) : null}
      {children}
    </div>
  );
}
