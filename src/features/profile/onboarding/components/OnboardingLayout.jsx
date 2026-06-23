import { useEffect, useRef, useState } from 'react';
import { appIcons } from '../../../../components/ui/appIcons';

import Button from '../../../../components/ui/Button';
import IconButton from '../../../../components/ui/IconButton';
import ScrollDownIndicator from '../../../../components/ui/ScrollDownIndicator';
import styles from './OnboardingLayout.module.css';

const SCROLL_END_THRESHOLD_PX = 8;

export default function OnboardingLayout({
  currentStepIndex,
  totalSteps,
  displayStepIndex,
  displayTotalSteps,
  isBusy,
  onBack,
  primaryLabel = 'Continue',
  onPrimary,
  secondaryLabel = '',
  onSecondary,
  showPrimary = true,
  showBack = true,
  children,
}) {
  const visibleTotalSteps = displayTotalSteps || totalSteps;
  const visibleStepIndex = displayStepIndex || Math.min(currentStepIndex + 1, totalSteps);
  const progress = visibleTotalSteps ? (visibleStepIndex / visibleTotalSteps) * 100 : 0;
  const canGoBack = showBack && currentStepIndex > 0;
  const contentScrollRef = useRef(null);
  const [canScrollDown, setCanScrollDown] = useState(false);

  useEffect(() => {
    const scrollNode = contentScrollRef.current;
    if (!scrollNode) return undefined;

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
  }, [children, currentStepIndex]);


  function scrollContentToBottom() {
    const scrollNode = contentScrollRef.current;
    if (!scrollNode) return;
    scrollNode.scrollTo({ top: scrollNode.scrollHeight, behavior: 'smooth' });
  }

  return (
    <div className={styles.shell}>
      <div className={styles.frameWrap}>
        <div className={styles.headerStrip}>
          {canGoBack ? (
            <IconButton
              icon={appIcons.onboarding.navigation.back}
              onClick={onBack}
              disabled={isBusy}
              className={styles.headerBack}
              aria-label="Go back"
              title="Go back"
              size={18}
              strokeWidth={2.2}
              noPressEffect
              variant="plain"
            />
          ) : (
            <span className={styles.headerSpacer} aria-hidden="true" />
          )}

          <div className={styles.headerProgress} aria-hidden="true">
            <div className={styles.progressTrack}>
              <div className={styles.progressFill} style={{ '--progress-value': `${progress}%` }} />
            </div>
          </div>

          <div className={styles.headerStep}>{visibleStepIndex}/{visibleTotalSteps}</div>
        </div>

        <div ref={contentScrollRef} className={styles.contentScroll}>
          <div className={styles.frameBody}>{children}</div>
        </div>

        {canScrollDown ? (
          <ScrollDownIndicator
            className={styles.scrollHint}
            onClick={scrollContentToBottom}
            label="Scroll to bottom of onboarding step"
          />
        ) : null}

        {showPrimary || secondaryLabel ? (
          <div className={styles.actionRail}>
            {secondaryLabel ? (
              <Button
                variant="secondary"
                size="large"
                shape="pill"
                fullWidth
                onClick={onSecondary}
                disabled={isBusy}
                className={styles.secondaryActionButton}
              >
                {secondaryLabel}
              </Button>
            ) : null}
            {showPrimary ? (
              <Button
                variant="primary"
                size="large"
                shape="pill"
                fullWidth
                onClick={onPrimary}
                disabled={isBusy}
                className={styles.primaryActionButton}
              >
                {primaryLabel}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
