import { appIcons } from '../../components/ui/appIcons';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import ConsentPreferencesSheet from '../../components/consent/ConsentPreferencesSheet';
import ScrollDownIndicator from '../../components/ui/ScrollDownIndicator';
import usePremiumPrompt from '../../components/premium/usePremiumPrompt';
import { featureKeys } from '../../domain/features';
import { getInitialOnboardingRecord } from '../../lib/firebase/onboardingRepo';
import { reportError } from '../../lib/observability/errorReporter';
import { useAuthStore } from '../../stores/authStore';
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

const themeOptions = Object.freeze([
  { key: 'system', label: 'System', icon: appIcons.more.themeSystem },
  { key: 'dark', label: 'Dark', icon: appIcons.more.themeDark },
  { key: 'light', label: 'Light', icon: appIcons.more.themeLight },
]);

const accentOptions = Object.freeze([
  { key: 'green', label: 'Green' },
  { key: 'blue', label: 'Blue' },
  { key: 'pink', label: 'Pink' },
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
]);

function getAccentWindowStartIndex(options, selectedAccent, visibleCount = 3) {
  const safeOptions = Array.isArray(options) ? options : [];
  const selectedIndex = safeOptions.findIndex((option) => option.key === selectedAccent);

  if (selectedIndex < visibleCount) {
    return 0;
  }

  return Math.min(selectedIndex - visibleCount + 1, Math.max(0, safeOptions.length - visibleCount));
}

function getInitials(value = '') {
  const parts = String(value || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!parts.length) return 'FM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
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
  const scrollBodyRef = useRef(null);
  const panelRef = useRef(null);
  const accentOptionsRef = useRef(null);
  const dragOffsetRef = useRef(0);
  const dragStateRef = useRef(null);
  const open = useMoreOverlayOpen();
  const closeMoreOverlay = useCloseMoreOverlayAction();
  const setActiveTab = useSetActiveTabAction();
  const openMoreContextScreen = useOpenMoreContextScreenAction();
  const theme = useTheme();
  const accent = useAccent();
  const setTheme = useSetThemeAction();
  const setAccent = useSetAccentAction();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const profileRecord = useProfileRecord();
  const savedProfile = useSavedProfile();
  const hasSimulatorAccess = useFeatureAllowed(featureKeys.simulator);
  const { openPremiumPrompt, premiumPromptModal } = usePremiumPrompt('more');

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

  const avatarUrl = String(savedProfile?.photoURL || profileRecord?.photoURL || user?.photoURL || '').trim();
  const initials = getInitials(profileName || 'fitmacros');
  const greeting = profileName ? `Hi ${profileName}!` : 'Hi!';
  const accentWindowStartIndex = useMemo(
    () => getAccentWindowStartIndex(accentOptions, accent),
    [accent]
  );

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

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeMoreOverlay();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [closeMoreOverlay, open]);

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

  useEffect(() => {
    if (!open) return;

    const node = accentOptionsRef.current;
    if (!node) return;

    const options = Array.from(node.querySelectorAll('[data-accent-option]'));
    const firstOption = options[0];
    const secondOption = options[1];
    const firstRect = firstOption?.getBoundingClientRect();
    const secondRect = secondOption?.getBoundingClientRect();

    if (!firstRect) return;

    const step = secondRect
      ? Math.max(0, secondRect.left - firstRect.left)
      : firstRect.width;

    node.scrollLeft = accentWindowStartIndex * step;
  }, [accentWindowStartIndex, open]);

  if (!open) {
    return null;
  }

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
      closeMoreOverlay();
      dragOffsetRef.current = 0;
      setDragOffset(0);
      return;
    }

    dragOffsetRef.current = 0;
    setDragOffset(0);
  }

  return (
    <div className={styles.root} aria-label="More navigation">
      <button
        type="button"
        className={styles.backdrop}
        onClick={closeMoreOverlay}
        aria-label="Close more menu"
      />

      <aside
        ref={panelRef}
        className={[styles.panel, dragOffset > 0 ? styles.panelDragging : ''].filter(Boolean).join(' ')}
        style={dragOffset > 0 ? { transform: `translateX(-${dragOffset}px)` } : undefined}
        role="dialog"
        aria-modal="false"
        aria-label="More navigation menu"
      >
        <div
          className={styles.dragHandle}
          aria-label="Drag left to close more menu"
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
        />

        <div ref={scrollBodyRef} className={styles.scrollBody}>
          <button
            type="button"
            data-no-press="true"
            className={styles.profileCard}
            onClick={() => navigateToTab('profile')}
          >
            <span className={styles.avatar} aria-hidden="true">
              {avatarUrl ? <img src={avatarUrl} alt="" /> : <span>{initials}</span>}
            </span>
            <span className={styles.profileCopy}>
              <span className={styles.profileName}>{greeting}</span>
              <span className={styles.profileHint}>View profile</span>
            </span>
          </button>

          <div className={styles.list}>
            <MenuRow
              icon={hasSimulatorAccess ? <appIcons.more.simulator {...rowIconProps} /> : <appIcons.more.premium {...rowIconProps} color="#D4AF37" />}
              label="Simulator"
              premium={!hasSimulatorAccess}
              onClick={handleSimulator}
            />
            <MenuRow icon={<appIcons.more.features {...rowIconProps} />} label="Features" onClick={() => navigateToMoreScreen('features')} />
            <MenuRow icon={<appIcons.more.pricing {...rowIconProps} />} label="Pricing" onClick={() => navigateToMoreScreen('pricing')} />
            <MenuRow icon={<appIcons.more.articles {...rowIconProps} />} label="Articles" onClick={() => navigateToMoreScreen('articles')} />
            <MenuRow icon={<appIcons.more.roadmap {...rowIconProps} />} label="Roadmap" onClick={() => navigateToMoreScreen('roadmap')} />
            <MenuRow icon={<appIcons.more.support {...rowIconProps} />} label="Support Center" onClick={() => navigateToMoreScreen('support')} />
            <MenuRow icon={<appIcons.more.faq {...rowIconProps} />} label="FAQ" onClick={() => navigateToMoreScreen('faq')} />
            <MenuRow icon={<appIcons.more.troubleshooting {...rowIconProps} />} label="Troubleshooting" onClick={() => navigateToMoreScreen('troubleshooting')} />
            <MenuRow icon={<appIcons.more.status {...rowIconProps} />} label="Status" onClick={() => navigateToMoreScreen('status')} />
            <MenuRow icon={<appIcons.more.about {...rowIconProps} />} label="About" onClick={() => navigateToMoreScreen('about')} />
            <MenuRow icon={<appIcons.more.contact {...rowIconProps} />} label="Contact" onClick={() => navigateToMoreScreen('contact')} />
            <MenuRow icon={<appIcons.more.feedback {...rowIconProps} />} label="Feedback" onClick={() => navigateToMoreScreen('feedback')} />
            <MenuRow icon={<appIcons.more.careers {...rowIconProps} />} label="Careers" onClick={() => navigateToMoreScreen('careers')} />
            <MenuRow icon={<appIcons.more.terms {...rowIconProps} />} label="Terms of Service" onClick={() => navigateToMoreScreen('terms')} />
            <MenuRow icon={<appIcons.more.privacy {...rowIconProps} />} label="Privacy Policy" onClick={() => navigateToMoreScreen('privacy')} />
            <MenuRow icon={<appIcons.more.cookies {...rowIconProps} />} label="Cookie Preferences" onClick={() => setConsentPreferencesOpen(true)} />
            <MenuRow icon={<appIcons.more.deleteAccount {...rowIconProps} />} label="Delete Account" onClick={() => navigateToMoreScreen('delete-account')} />
            <PreferenceMenuRow icon={<appIcons.more.theme {...rowIconProps} />} label="Theme">
              {themeOptions.map((option) => {
                const Icon = option.icon;
                const selected = theme === option.key;

                return (
                  <button
                    key={option.key}
                    type="button"
                    className={styles.preferenceOption}
                    data-selected={selected ? 'true' : 'false'}
                    aria-pressed={selected}
                    aria-label={`${option.label} theme`}
                    title={`${option.label} theme`}
                    onClick={() => setTheme(option.key)}
                    data-no-press="true"
                  >
                    <Icon {...preferenceIconProps} aria-hidden="true" />
                  </button>
                );
              })}
            </PreferenceMenuRow>
            <PreferenceMenuRow icon={<appIcons.more.accent {...rowIconProps} />} label="Accent" valueRef={accentOptionsRef}>
              {accentOptions.map((option) => {
                const selected = accent === option.key;

                return (
                  <button
                    key={option.key}
                    type="button"
                    className={styles.accentOption}
                    data-accent-option={option.key}
                    data-selected={selected ? 'true' : 'false'}
                    aria-pressed={selected}
                    aria-label={`${option.label} accent`}
                    title={`${option.label} accent`}
                    onClick={() => setAccent(option.key)}
                    data-no-press="true"
                  >
                    <span className={styles.accentSwatch} aria-hidden="true" />
                  </button>
                );
              })}
            </PreferenceMenuRow>
            <MenuRow icon={<appIcons.more.signOut {...rowIconProps} />} label="Sign out" onClick={handleSignOut} danger />
          </div>
        </div>

        {canScrollDown ? (
          <ScrollDownIndicator
            className={styles.scrollHint}
            onClick={scrollToBottom}
            label="Scroll to bottom of more menu"
          />
        ) : null}
      </aside>

      {premiumPromptModal}
      <ConsentPreferencesSheet
        open={consentPreferencesOpen}
        onClose={() => setConsentPreferencesOpen(false)}
      />
    </div>
  );
}

function MenuRow({ icon, label, onClick, premium = false, danger = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-no-press="true"
      className={[styles.row, danger ? styles.rowDanger : ''].filter(Boolean).join(' ')}
    >
      <span className={styles.iconWrap}>{icon}</span>
      <span className={styles.labelWrap}>
        <span className={styles.label}>{label}</span>
        {premium ? <span className={styles.premiumTag}>Premium</span> : null}
      </span>
    </button>
  );
}

function PreferenceMenuRow({ icon, label, children, valueRef = null }) {
  return (
    <div className={styles.preferenceMenuRow} aria-label={`${label} setting`}>
      <span className={styles.iconWrap}>{icon}</span>
      <span className={styles.preferenceMenuLabel}>{label}</span>
      <div ref={valueRef} className={styles.preferenceControls}>{children}</div>
    </div>
  );
}
