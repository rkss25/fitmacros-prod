import { appIcons } from '../../components/ui/appIcons';
import {
  CONNECTED_MENU_MORE_PANEL_WIDTH_PX,
  CONNECTED_MENU_VARIANTS,
  getConnectedMenuPanelAttributes,
  getConnectedMenuPanelClassName,
  getConnectedMenuPanelStyle,
} from '../../components/ui/ConnectedMenu';
import { MENU_PANEL_TRIGGER_GAP_PX } from '../../components/ui/menuPanelGeometry';
import { getMenuPanelMotionClassName } from '../../components/ui/menuPanelMotion';
import useMenuPresence from '../../components/ui/useMenuPresence';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import ConsentPreferencesSheet from '../../components/consent/ConsentPreferencesSheet';
import DialogOverlay from '../../components/ui/overlays/DialogOverlay';
import EdgeDragHandle from '../../components/ui/EdgeDragHandle';
import ScrollDownIndicator from '../../components/ui/ScrollDownIndicator';
import TapFeedbackButton from '../../components/ui/TapFeedbackButton';
import UserAvatar from '../../components/ui/UserAvatar';
import PremiumLockBadge from '../../components/premium/PremiumLockBadge';
import usePremiumPrompt from '../../components/premium/usePremiumPrompt';
import usePwaInstallPrompt from '../../lib/hooks/usePwaInstallPrompt';
import { featureKeys } from '../../domain/features';
import { getInitialOnboardingRecord } from '../../lib/firebase/onboardingRepo';
import { getProfilePhotoDownloadUrl } from '../../lib/firebase/profilePhotoRepo';
import { reportError } from '../../lib/observability/errorReporter';
import { useAuthStore } from '../../stores/authStore';
import { useIsAdmin } from '../../stores/authStore.selectors';
import { useFeatureAllowed } from '../../stores/billingStore.selectors';
import { useProfileRecord, useSavedProfile } from '../../stores/profileStore.selectors';
import {
  useAccent,
  useCloseMoreOverlayAction,
  useMoreOverlayOpen,
  useOpenMoreContextScreenAction,
  useSetAccentAction,
  useSetActiveTabAction,
  useSetThemeAction,
  useTheme,
} from '../../stores/uiStore.selectors';

import styles from './MoreOverlay.module.css';

const rowIconProps = { size: 15, strokeWidth: 2.1 };
const preferenceIconProps = { size: 16, strokeWidth: 2.15 };
const ACCENT_DRAG_CLICK_THRESHOLD_PX = 24;
const MORE_OVERLAY_TRIGGER_SELECTOR = '[data-more-overlay-trigger="true"]';
const MORE_OVERLAY_VIEWPORT_PADDING_PX = 10;
const MORE_OVERLAY_BOTTOM_MARGIN_PX = 12;
const MORE_OVERLAY_FALLBACK_PANEL_WIDTH_PX = CONNECTED_MENU_MORE_PANEL_WIDTH_PX;
const MORE_OVERLAY_MOBILE_WIDTH_RATIO = 0.75;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function getElementRect(element) {
  const rect = element?.getBoundingClientRect?.();
  if (!rect) return null;
  return {
    top: Number(rect.top),
    right: Number(rect.right),
    bottom: Number(rect.bottom),
    left: Number(rect.left),
    width: Number(rect.width),
    height: Number(rect.height),
  };
}

function getViewportSize() {
  if (typeof window === 'undefined') {
    return { width: 0, height: 0 };
  }

  return {
    width: window.innerWidth || document.documentElement?.clientWidth || 0,
    height: window.innerHeight || document.documentElement?.clientHeight || 0,
  };
}

function estimatePanelWidth(viewportWidth, triggerLeft = MORE_OVERLAY_VIEWPORT_PADDING_PX) {
  const availableWidth = Math.max(0, viewportWidth - triggerLeft - MORE_OVERLAY_VIEWPORT_PADDING_PX);
  const mobileWidth = viewportWidth <= 520
    ? viewportWidth * MORE_OVERLAY_MOBILE_WIDTH_RATIO
    : MORE_OVERLAY_FALLBACK_PANEL_WIDTH_PX;
  return Math.max(1, Math.min(MORE_OVERLAY_FALLBACK_PANEL_WIDTH_PX, mobileWidth, availableWidth || MORE_OVERLAY_FALLBACK_PANEL_WIDTH_PX));
}

function getBottomBoundary(viewportHeight) {
  const bottomNav = typeof document !== 'undefined'
    ? document.querySelector('nav[aria-label="Main navigation"]')
    : null;
  const bottomNavTop = getElementRect(bottomNav)?.top;

  if (Number.isFinite(bottomNavTop) && bottomNavTop > MORE_OVERLAY_VIEWPORT_PADDING_PX) {
    return Math.max(MORE_OVERLAY_VIEWPORT_PADDING_PX, bottomNavTop - MORE_OVERLAY_BOTTOM_MARGIN_PX);
  }

  return Math.max(
    MORE_OVERLAY_VIEWPORT_PADDING_PX,
    viewportHeight - 78 - MORE_OVERLAY_BOTTOM_MARGIN_PX
  );
}

function getMoreOverlayLayoutVars() {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return null;
  }

  const triggerRect = getElementRect(document.querySelector(MORE_OVERLAY_TRIGGER_SELECTOR));
  if (!triggerRect) {
    return null;
  }

  const { width: viewportWidth, height: viewportHeight } = getViewportSize();
  // Use deterministic width estimation instead of measuring a panel that may
  // still be sitting on fallback CSS coordinates. This prevents real mobile
  // from animating at the fallback left/top and then snapping after layout
  // observers report the final panel size.
  const panelWidth = estimatePanelWidth(viewportWidth, triggerRect.left);
  const maxLeft = Math.max(
    MORE_OVERLAY_VIEWPORT_PADDING_PX,
    viewportWidth - panelWidth - MORE_OVERLAY_VIEWPORT_PADDING_PX
  );
  const left = clamp(
    triggerRect.left,
    MORE_OVERLAY_VIEWPORT_PADDING_PX,
    maxLeft
  );
  const top = Math.max(
    MORE_OVERLAY_VIEWPORT_PADDING_PX,
    triggerRect.bottom + MENU_PANEL_TRIGGER_GAP_PX
  );
  const bottomBoundary = getBottomBoundary(viewportHeight);
  const maxHeight = Math.max(1, bottomBoundary - top);
  const originX = clamp(
    triggerRect.left + triggerRect.width / 2 - left,
    18,
    Math.max(18, panelWidth - 18)
  );

  return {
    '--more-overlay-left': `${Math.round(left)}px`,
    '--more-overlay-top': `${Math.round(top)}px`,
    '--more-overlay-max-height': `${Math.round(maxHeight)}px`,
    '--more-overlay-origin-x': `${Math.round(originX)}px`,
    '--more-overlay-trigger-width': `${Math.round(triggerRect.width)}px`,
    '--more-overlay-trigger-gap': `${MENU_PANEL_TRIGGER_GAP_PX}px`,
    '--connected-menu-origin-x': `${Math.round(originX)}px`,
    '--connected-menu-origin-y': '0px',
    '--connected-menu-trigger-width': `${Math.round(triggerRect.width)}px`,
    '--connected-menu-trigger-height': `${Math.round(triggerRect.height)}px`,
    '--connected-menu-trigger-gap': `${MENU_PANEL_TRIGGER_GAP_PX}px`,
  };
}

function sameLayoutVars(a, b) {
  if (a === b) return true;
  if (!a || !b) return false;

  return a['--more-overlay-left'] === b['--more-overlay-left'] &&
    a['--more-overlay-top'] === b['--more-overlay-top'] &&
    a['--more-overlay-max-height'] === b['--more-overlay-max-height'] &&
    a['--more-overlay-origin-x'] === b['--more-overlay-origin-x'];
}

const themeOptions = Object.freeze([
  { key: 'system', label: 'System', icon: appIcons.more.themeSystem },
  { key: 'dark', label: 'Dark', icon: appIcons.more.themeDark },
  { key: 'light', label: 'Light', icon: appIcons.more.themeLight },
]);

const accentOptions = Object.freeze([
  { key: 'green', label: 'Green' },
  { key: 'blue', label: 'Blue' },
  { key: 'pink', label: 'Pink' },
  { key: 'breakfast', label: 'Violet' },
  { key: 'dinner', label: 'Orange' },
  { key: 'lunch', label: 'Sky blue' },
]);

function getSelectedAccentWindowStart(options, selectedAccent, visibleCount = 3) {
  const safeOptions = Array.isArray(options) ? options : [];
  const selectedIndex = safeOptions.findIndex((option) => option.key === selectedAccent);
  if (selectedIndex < 0) return 0;
  return Math.min(Math.max(selectedIndex - visibleCount + 1, 0), Math.max(safeOptions.length - visibleCount, 0));
}

function isScrollable(node) {
  if (!node) return false;
  return node.scrollHeight - node.clientHeight > 4;
}

export default function MoreOverlay() {
  const [consentPreferencesOpen, setConsentPreferencesOpen] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);
  const [onboardingDisplayName, setOnboardingDisplayName] = useState('');
  const [dragOffset, setDragOffset] = useState(0);
  const [exitDragOffset, setExitDragOffset] = useState(0);
  const [profilePhotoSrc, setProfilePhotoSrc] = useState('');
  const [layoutVars, setLayoutVars] = useState(null);
  const [accentHiddenCounts, setAccentHiddenCounts] = useState({ left: 0, right: Math.max(0, accentOptions.length - 3) });
  const scrollBodyRef = useRef(null);
  const panelRef = useRef(null);
  const accentOptionsRef = useRef(null);
  const dragOffsetRef = useRef(0);
  const dragStateRef = useRef(null);
  const accentDragStateRef = useRef(null);
  const accentClickSuppressedRef = useRef(false);
  const installSurfaceRecordedRef = useRef(false);
  const accentClickSuppressTimerRef = useRef(null);
  const open = useMoreOverlayOpen();
  const { isPresent: overlayPresent, isExiting } = useMenuPresence(open);
  const closeMoreOverlay = useCloseMoreOverlayAction();
  const setActiveTab = useSetActiveTabAction();
  const openMoreContextScreen = useOpenMoreContextScreenAction();
  const theme = useTheme();
  const accent = useAccent();
  const setTheme = useSetThemeAction();
  const setAccent = useSetAccentAction();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const isAdmin = useIsAdmin();
  const profileRecord = useProfileRecord();
  const savedProfile = useSavedProfile();
  const hasSimulatorAccess = useFeatureAllowed(featureKeys.simulator);
  const showGoPremium = true;
  const { openPremiumPrompt } = usePremiumPrompt('more');
  const { recordSurfaceShown: recordPwaInstallSurfaceShown } = usePwaInstallPrompt();

  const profileName = useMemo(() => {
    return String(
      savedProfile?.preferredName ||
        profileRecord?.profile?.preferredName ||
        savedProfile?.displayName ||
        profileRecord?.profile?.displayName ||
        onboardingDisplayName ||
        ''
    ).trim();
  }, [
    onboardingDisplayName,
    profileRecord?.profile?.displayName,
    profileRecord?.profile?.preferredName,
    savedProfile?.displayName,
    savedProfile?.preferredName,
  ]);

  const greeting = profileName ? `Hi ${profileName}!` : 'Hi!';

  // Keep Install App discoverable as a stable help/product page. The page
  // explains browser install support and native store availability without
  // hiding itself behind browser prompt state.
  const installEntryVisible = true;


  useLayoutEffect(() => {
    if (!overlayPresent) {
      setLayoutVars(null);
      return undefined;
    }

    let frame = 0;

    function updateLayoutVars() {
      const nextVars = getMoreOverlayLayoutVars();
      setLayoutVars((currentVars) => sameLayoutVars(currentVars, nextVars) ? currentVars : nextVars);
    }

    function queueLayoutVarsUpdate() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(updateLayoutVars);
    }

    updateLayoutVars();
    queueLayoutVarsUpdate();

    const trigger = document.querySelector(MORE_OVERLAY_TRIGGER_SELECTOR);
    const bottomNav = document.querySelector('nav[aria-label="Main navigation"]');
    const resizeObserver = typeof ResizeObserver === 'function'
      ? new ResizeObserver(queueLayoutVarsUpdate)
      : null;

    if (resizeObserver) {
      if (trigger) resizeObserver.observe(trigger);
      if (bottomNav) resizeObserver.observe(bottomNav);
      if (panelRef.current) resizeObserver.observe(panelRef.current);
    }

    window.addEventListener('resize', queueLayoutVarsUpdate);
    window.addEventListener('scroll', queueLayoutVarsUpdate, true);

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', queueLayoutVarsUpdate);
      window.removeEventListener('scroll', queueLayoutVarsUpdate, true);
    };
  }, [overlayPresent]);

  useEffect(() => {
    if (!open || !installEntryVisible || installSurfaceRecordedRef.current) {
      return;
    }

    installSurfaceRecordedRef.current = true;
    recordPwaInstallSurfaceShown('more_menu_install_row');
  }, [installEntryVisible, open, recordPwaInstallSurfaceShown]);


  useEffect(() => {
    if (open) {
      setExitDragOffset(0);
    }
  }, [open]);

  const updateScrollHint = useCallback(() => {
    const node = scrollBodyRef.current;
    if (!node) {
      setCanScrollDown(false);
      return;
    }

    const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 8;
    setCanScrollDown(isScrollable(node) && !atBottom);
  }, []);



  useEffect(() => {
    if (!open) {
      return undefined;
    }

    let cancelled = false;
    const photoReference = profileRecord?.photoURL || savedProfile?.photoURL || '';

    if (!photoReference) {
      setProfilePhotoSrc('');
      return () => {
        cancelled = true;
      };
    }

    getProfilePhotoDownloadUrl(photoReference)
      .then((url) => {
        if (!cancelled) {
          setProfilePhotoSrc(url || '');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProfilePhotoSrc('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, profileRecord?.photoURL, savedProfile?.photoURL]);

  useEffect(() => {
    if (!open || profileName || !user?.uid) return undefined;

    let cancelled = false;

    getInitialOnboardingRecord(user.uid)
      .then((record) => {
        if (!cancelled) {
          setOnboardingDisplayName(String(record?.displayName || '').trim());
        }
      })
      .catch(() => {
        if (!cancelled) {
          setOnboardingDisplayName('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, profileName, user?.uid]);

  const updateAccentHiddenCounts = useCallback(() => {
    const node = accentOptionsRef.current;
    if (!node) {
      setAccentHiddenCounts({ left: 0, right: Math.max(0, accentOptions.length - 3) });
      return;
    }

    const optionWidth = Number.parseFloat(
      window.getComputedStyle(node).getPropertyValue('--more-preference-option-size')
    ) || 28;
    const gap = Number.parseFloat(window.getComputedStyle(node).columnGap || window.getComputedStyle(node).gap) || 8;
    const step = optionWidth + gap;
    const left = Math.max(0, Math.round(node.scrollLeft / step));
    const visibleCount = Math.max(1, Math.round((node.clientWidth + gap) / step));
    const maxLeft = Math.max(0, accentOptions.length - visibleCount);
    const clampedLeft = Math.min(left, maxLeft);
    setAccentHiddenCounts({
      left: clampedLeft,
      right: Math.max(0, accentOptions.length - visibleCount - clampedLeft),
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const node = accentOptionsRef.current;
    if (!node) return;

    const startIndex = getSelectedAccentWindowStart(accentOptions, accent, 3);
    const optionWidth = Number.parseFloat(
      window.getComputedStyle(node).getPropertyValue('--more-preference-option-size')
    ) || 28;
    const gap = Number.parseFloat(window.getComputedStyle(node).columnGap || window.getComputedStyle(node).gap) || 8;
    node.scrollTo({ left: startIndex * (optionWidth + gap), behavior: 'auto' });
    const frame = window.requestAnimationFrame(updateAccentHiddenCounts);
    node.addEventListener('scroll', updateAccentHiddenCounts, { passive: true });
    window.addEventListener('resize', updateAccentHiddenCounts);
    const resizeObserver = typeof ResizeObserver === 'function'
      ? new ResizeObserver(updateAccentHiddenCounts)
      : null;
    resizeObserver?.observe(node);

    return () => {
      window.cancelAnimationFrame(frame);
      node.removeEventListener('scroll', updateAccentHiddenCounts);
      window.removeEventListener('resize', updateAccentHiddenCounts);
      resizeObserver?.disconnect();
    };
  }, [accent, open, updateAccentHiddenCounts]);

  useEffect(() => () => {
    if (accentClickSuppressTimerRef.current) {
      window.clearTimeout(accentClickSuppressTimerRef.current);
    }
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const node = scrollBodyRef.current;
    if (!node) return undefined;

    const frame = window.requestAnimationFrame(updateScrollHint);
    node.addEventListener('scroll', updateScrollHint, { passive: true });
    window.addEventListener('resize', updateScrollHint);

    const resizeObserver =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(updateScrollHint)
        : null;

    resizeObserver?.observe(node);

    return () => {
      window.cancelAnimationFrame(frame);
      node.removeEventListener('scroll', updateScrollHint);
      window.removeEventListener('resize', updateScrollHint);
      resizeObserver?.disconnect();
    };
  }, [open, updateScrollHint]);

  if (!overlayPresent) {
    return null;
  }

  const panelLayoutReady = Boolean(layoutVars);
  const panelMotionClassName = panelLayoutReady || isExiting
    ? getMenuPanelMotionClassName({ isExiting, motion: 'connected' })
    : '';
  const panelMotionStyle = {
    '--fm-menu-panel-enter-y': '0px',
    '--fm-menu-panel-exit-y': '0px',
    ...(isExiting && exitDragOffset > 0
      ? { '--fm-menu-panel-transform-prefix': `translateX(-${exitDragOffset}px)` }
      : {}),
  };

  function navigateToTab(tabKey) {
    closeMoreOverlay();
    setActiveTab(tabKey);
  }

  function navigateToMoreScreen(screenKey) {
    closeMoreOverlay();
    openMoreContextScreen(screenKey);
  }

  async function handleSignOut() {
    closeMoreOverlay();
    try {
      await logout();
    } catch (error) {
      reportError(error, { area: 'auth', action: 'more_sign_out' });
    }
  }

  function handleInstallApp() {
    recordPwaInstallSurfaceShown('more_menu_install_page');
    navigateToMoreScreen('install-app');
  }

  function handleGoPremium() {
    navigateToTab('premium');
  }

  function handleSimulator() {
    if (hasSimulatorAccess) {
      navigateToTab('projectionSimulator');
      return;
    }

    closeMoreOverlay();
    openPremiumPrompt(featureKeys.simulator);
  }

  function scrollToBottom() {
    const node = scrollBodyRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' });
  }

  function handleDragStart(event) {
    if (event.button !== undefined && event.button !== 0) return;

    const panel = panelRef.current;
    const panelWidth = panel?.getBoundingClientRect().width || 0;

    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      panelWidth,
      startedAt: Date.now(),
    };

    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragOffsetRef.current = 0;
    setDragOffset(0);
  }

  function handleDragMove(event) {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== event.pointerId) return;

    const deltaX = Math.min(0, event.clientX - state.startX);
    const nextOffset = Math.abs(deltaX);
    dragOffsetRef.current = nextOffset;
    setDragOffset(nextOffset);
  }

  function handleDragEnd(event) {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== event.pointerId) return;

    event.currentTarget.releasePointerCapture?.(event.pointerId);
    dragStateRef.current = null;

    const elapsedMs = Math.max(Date.now() - state.startedAt, 1);
    const finalOffset = dragOffsetRef.current;
    const velocity = finalOffset / elapsedMs;
    const threshold = Math.min(Math.max(state.panelWidth * 0.34, 96), 150);

    if (finalOffset >= threshold || velocity > 0.75) {
      setExitDragOffset(Math.round(finalOffset));
      closeMoreOverlay();
      dragOffsetRef.current = 0;
      setDragOffset(0);
      return;
    }

    setExitDragOffset(0);
    dragOffsetRef.current = 0;
    setDragOffset(0);
  }



  function handleAccentWheel(event) {
    const node = accentOptionsRef.current;
    if (!node) return;
    const maxScrollLeft = Math.max(0, node.scrollWidth - node.clientWidth);
    if (maxScrollLeft <= 2) return;

    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (!delta) return;

    const canMoveLeft = delta < 0 && node.scrollLeft > 1;
    const canMoveRight = delta > 0 && node.scrollLeft < maxScrollLeft - 1;
    if (!canMoveLeft && !canMoveRight) return;

    event.preventDefault();
    node.scrollBy({ left: delta, behavior: 'auto' });
  }

  function handleAccentDragStart(event) {
    if (event.button !== undefined && event.button !== 0) return;
    const node = accentOptionsRef.current;
    if (!node) return;

    accentDragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      scrollLeft: node.scrollLeft,
      accentKey: event.target?.closest?.('button[data-accent-option]')?.dataset?.accentOption || '',
      didDrag: false,
    };

    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function handleAccentDragMove(event) {
    const state = accentDragStateRef.current;
    const node = accentOptionsRef.current;
    if (!state || !node || state.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - state.startX;
    if (Math.abs(deltaX) > ACCENT_DRAG_CLICK_THRESHOLD_PX) {
      state.didDrag = true;
      event.preventDefault();
      node.scrollLeft = state.scrollLeft - deltaX;
    }
  }

  function handleAccentDragEnd(event) {
    const state = accentDragStateRef.current;
    if (!state || state.pointerId !== event.pointerId) return;

    if (state.didDrag) {
      suppressAccentClick();
    } else {
      const releaseTarget = typeof document !== 'undefined'
        ? document.elementFromPoint(event.clientX, event.clientY)
        : null;
      const releasedAccentKey = releaseTarget
        ?.closest?.('button[data-accent-option]')
        ?.dataset?.accentOption;
      const nextAccentKey = releasedAccentKey || state.accentKey;
      if (nextAccentKey) {
        setAccent(nextAccentKey);
      }
    }
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    accentDragStateRef.current = null;
  }

  function suppressAccentClick() {
    accentClickSuppressedRef.current = true;
    if (accentClickSuppressTimerRef.current) {
      window.clearTimeout(accentClickSuppressTimerRef.current);
    }
    accentClickSuppressTimerRef.current = window.setTimeout(() => {
      accentClickSuppressedRef.current = false;
      accentClickSuppressTimerRef.current = null;
    }, 120);
  }

  function handleAccentOptionClick(event, accentKey) {
    if (accentClickSuppressedRef.current) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    setAccent(accentKey);
  }

  return (
    <DialogOverlay
      open={overlayPresent}
      onClose={closeMoreOverlay}
      className={styles.root}
      rootStyle={layoutVars || undefined}
      backdropClassName={styles.backdrop}
      panelClassName={getConnectedMenuPanelClassName({
        variant: CONNECTED_MENU_VARIANTS.more,
        placement: 'bottom',
        className: [
          styles.panel,
          !panelLayoutReady && !isExiting ? styles.panelMeasuring : '',
          panelMotionClassName,
          dragOffset > 0 ? styles.panelDragging : '',
        ].filter(Boolean).join(' '),
      })}
      panelStyle={getConnectedMenuPanelStyle({
        originX: 'var(--more-overlay-origin-x, 20px)',
        originY: '0px',
        triggerWidth: 'var(--more-overlay-trigger-width, 38px)',
        triggerGap: 'var(--more-overlay-trigger-gap, 12px)',
        enterY: '0px',
        exitY: '0px',
        style: dragOffset > 0
          ? { ...panelMotionStyle, transform: `translateX(-${dragOffset}px)` }
          : panelMotionStyle,
      })}
      panelProps={getConnectedMenuPanelAttributes({
        variant: CONNECTED_MENU_VARIANTS.more,
        placement: 'bottom',
      })}
      panelRef={panelRef}
      panelAs="aside"
      panelRole="dialog"
      panelAriaLabel="More navigation menu"
      role={undefined}
      ariaLabel="More navigation"
      ariaModal={false}
      backdropAriaLabel="Close more menu"
      closeOnBackdrop={open}
      closeOnEscape={open}
    >
        <EdgeDragHandle
          edge="right"
          ariaLabel="Drag left to close more menu"
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
        />

        <div ref={scrollBodyRef} className={styles.scrollBody}>
          <SpecialMenuItem
            title={greeting}
            subtitle="View Profile"
            onClick={() => navigateToTab('profile')}
            visual={(
              <UserAvatar
                imageSrc={profilePhotoSrc}
                fallbackGender={savedProfile?.sex || profileRecord?.sex || profileRecord?.profile?.sex}
                label="Profile photo"
                className={styles.avatar}
                iconSize={18}
                imageFocus={profileRecord?.profilePhotoFocus || savedProfile?.profilePhotoFocus}
              />
            )}
          />

          <div className={styles.list}>
            <MenuSection label="APP">
              {isAdmin ? (
                <>
                  <MenuRow icon={<appIcons.more.admin {...rowIconProps} />} label="Admin" onClick={() => navigateToTab('admin')} />
                  <MenuRow icon={<appIcons.more.wiki {...rowIconProps} />} label="Wiki" onClick={() => navigateToTab('wiki')} />
                </>
              ) : null}
              <MenuRow
                icon={<appIcons.more.simulator {...rowIconProps} />}
                label="Simulator"
                locked={!hasSimulatorAccess}
                onClick={handleSimulator}
              />
              {showGoPremium ? (
                <MenuRow
                  icon={<appIcons.more.premium {...rowIconProps} />}
                  label="Go Premium"
                  onClick={handleGoPremium}
                />
              ) : null}
            </MenuSection>
            <MenuSection label="HELP & SUPPORT">
              {installEntryVisible ? (
                <MenuRow icon={<appIcons.more.install {...rowIconProps} />} label="Install App" onClick={handleInstallApp} />
              ) : null}
              <MenuRow icon={<appIcons.more.support {...rowIconProps} />} label="Support Center" onClick={() => navigateToMoreScreen('support')} />
              <MenuRow icon={<appIcons.more.troubleshooting {...rowIconProps} />} label="Troubleshooting" onClick={() => navigateToMoreScreen('troubleshooting')} />
              <MenuRow icon={<appIcons.more.faq {...rowIconProps} />} label="FAQ" onClick={() => navigateToMoreScreen('faq')} />
              <MenuRow icon={<appIcons.more.status {...rowIconProps} />} label="Status" onClick={() => navigateToMoreScreen('status')} />
            </MenuSection>

            <MenuSection label="CONTACT">
              <MenuRow icon={<appIcons.more.contact {...rowIconProps} />} label="Contact" onClick={() => navigateToMoreScreen('contact')} />
              <MenuRow icon={<appIcons.more.feedback {...rowIconProps} />} label="Feedback" onClick={() => navigateToMoreScreen('feedback')} />
            </MenuSection>

            <MenuSection label="LEGAL & ACCOUNT">
              <MenuRow icon={<appIcons.more.terms {...rowIconProps} />} label="Terms of Service" onClick={() => navigateToMoreScreen('terms')} />
              <MenuRow icon={<appIcons.more.privacy {...rowIconProps} />} label="Privacy Policy" onClick={() => navigateToMoreScreen('privacy')} />
              <MenuRow icon={<appIcons.more.cookies {...rowIconProps} />} label="Cookie Preferences" onClick={() => setConsentPreferencesOpen(true)} />
              <MenuRow icon={<appIcons.more.deleteAccount {...rowIconProps} />} label="Delete Account" onClick={() => navigateToMoreScreen('delete-account')} />
            </MenuSection>


            <MenuSection label="SETTINGS">
              <PreferenceMenuRow icon={<appIcons.more.theme {...rowIconProps} />} label="Theme" controlsClassName={styles.themeControls}>
                {themeOptions.map((option) => {
                  const Icon = option.icon;
                  const selected = theme === option.key;

                  return (
                    <TapFeedbackButton
                      key={option.key}
                      className={styles.preferenceOption}
                      data-selected={selected ? 'true' : 'false'}
                      aria-pressed={selected}
                      aria-label={`${option.label} theme`}
                      title={`${option.label} theme`}
                      onClick={() => setTheme(option.key)}
                      data-no-press="true"
                    >
                      <Icon {...preferenceIconProps} aria-hidden="true" />
                    </TapFeedbackButton>
                  );
                })}
              </PreferenceMenuRow>
              <div className={styles.preferenceMenuRow}>
                <span className={styles.iconWrap} aria-hidden="true"><appIcons.more.accent {...rowIconProps} /></span>
                <span className={styles.preferenceMenuLabel}>Accent</span>
                <div className={styles.accentRailShell} aria-label="Accent color options">
                  <span
                    className={styles.accentHiddenCount}
                    data-empty={accentHiddenCounts.left > 0 ? 'false' : 'true'}
                    aria-hidden="true"
                  >
                    {accentHiddenCounts.left > 0 ? `${accentHiddenCounts.left}+` : '0+'}
                  </span>
                  <div
                    ref={accentOptionsRef}
                    className={[styles.preferenceControls, styles.accentControls].filter(Boolean).join(' ')}
                    onPointerDown={handleAccentDragStart}
                    onPointerMove={handleAccentDragMove}
                    onPointerUp={handleAccentDragEnd}
                    onPointerCancel={handleAccentDragEnd}
                    onWheel={handleAccentWheel}
                  >
                    {accentOptions.map((option) => {
                      const selected = accent === option.key;

                      return (
                        <TapFeedbackButton
                          key={option.key}
                          className={styles.accentOption}
                          data-accent-option={option.key}
                          data-selected={selected ? 'true' : 'false'}
                          aria-pressed={selected}
                          aria-label={`${option.label} accent`}
                          title={`${option.label} accent`}
                          onClick={(event) => handleAccentOptionClick(event, option.key)}
                          data-no-press="true"
                        >
                          <span className={styles.accentSwatch} aria-hidden="true" />
                        </TapFeedbackButton>
                      );
                    })}
                  </div>
                  <span
                    className={styles.accentHiddenCount}
                    data-empty={accentHiddenCounts.right > 0 ? 'false' : 'true'}
                    aria-hidden="true"
                  >
                    {accentHiddenCounts.right > 0 ? `+${accentHiddenCounts.right}` : '+0'}
                  </span>
                </div>
              </div>
              <MenuRow icon={<appIcons.more.signOut {...rowIconProps} />} label="Sign out" onClick={handleSignOut} danger />
            </MenuSection>
          </div>
        </div>

        {canScrollDown ? (
          <ScrollDownIndicator
            className={styles.scrollHint}
            onClick={scrollToBottom}
            label="Scroll to bottom of more menu"
          />
        ) : null}
      <ConsentPreferencesSheet
        open={consentPreferencesOpen}
        onClose={() => setConsentPreferencesOpen(false)}
      />
    </DialogOverlay>
  );
}

function SpecialMenuItem({ title, subtitle, onClick, visual = null, titleIcon = null, premium = false }) {
  const hasVisual = Boolean(visual);

  return (
    <TapFeedbackButton
      data-no-press="true"
      enableTapFeedback
      data-has-visual={hasVisual ? 'true' : 'false'}
      data-premium={premium ? 'true' : 'false'}
      className={styles.specialMenuItem}
      onClick={onClick}
    >
      {hasVisual ? <span className={styles.specialMenuVisual}>{visual}</span> : null}
      <span className={styles.specialMenuCopy}>
        <span className={styles.specialMenuTitleRow}>
          {titleIcon ? <span className={styles.specialMenuTitleIcon}>{titleIcon}</span> : null}
          <span className={styles.specialMenuTitle}>{title}</span>
        </span>
        <span className={styles.specialMenuHint}>{subtitle}</span>
      </span>
    </TapFeedbackButton>
  );
}

function MenuSection({ label, children }) {
  return (
    <div className={styles.menuSection} aria-label={label}>
      <div className={styles.menuSectionLabel}>{label}</div>
      <div className={styles.menuSectionRows}>{children}</div>
    </div>
  );
}

function MenuRow({ icon, label, onClick, locked = false, danger = false, premium = false }) {
  return (
    <TapFeedbackButton
      onClick={onClick}
      data-no-press="true"
      enableTapFeedback
      className={[styles.row, locked ? styles.rowLocked : '', premium ? styles.rowPremium : '', danger ? styles.rowDanger : ''].filter(Boolean).join(' ')}
      aria-label={locked ? `${label} - Premium feature` : label}
    >
      <span className={styles.iconWrap}>{icon}</span>
      <span className={styles.labelWrap}>
        <span className={styles.label}>{label}</span>
      </span>
      {locked ? <PremiumLockBadge className={styles.rowLockBadge} /> : <span className={styles.rowMetaPlaceholder} aria-hidden="true" />}
    </TapFeedbackButton>
  );
}

function PreferenceMenuRow({ icon, label, children, valueRef = null, controlsClassName = '', controlsProps = {} }) {
  return (
    <div className={styles.preferenceMenuRow} aria-label={`${label} setting`}>
      <span className={styles.iconWrap}>{icon}</span>
      <span className={styles.preferenceMenuLabel}>{label}</span>
      <div ref={valueRef} className={[styles.preferenceControls, controlsClassName].filter(Boolean).join(' ')} {...controlsProps}>{children}</div>
    </div>
  );
}
