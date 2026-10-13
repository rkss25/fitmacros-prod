import { useCallback, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Modal, PanResponder, Platform, Pressable, StyleSheet, View } from 'react-native';
import Reanimated, { FadeIn, withTiming } from 'react-native-reanimated';

import { resolvePreviewModalViewportGeometry } from '../foundation/modalGeometry';
import { previewAuthenticatedSurfaceGeometry, previewControlSizes, previewSpacing } from '../foundation/tokens';
import { usePreviewMotion } from '../foundation/motion';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewViewport } from '../interaction/viewport/PreviewViewportProvider';
import { usePreviewOverlayDismiss } from '../interaction/modal/usePreviewOverlayDismiss';
import { usePreviewModalAccessibilityScope } from '../interaction/modal/usePreviewModalAccessibilityScope';
import type { PreviewModalInitialFocusPolicy } from '../interaction/modal/modalAccessibility.contract';
import { PreviewFocusScrollView } from '../interaction/focus/PreviewFocusScrollView';
import { PreviewFocusRevealSurface } from '../interaction/focus/PreviewFocusRevealSurface';
import { getPreviewFocusedInputTarget } from '../interaction/focus/focusedInputTarget';
import { PreviewText } from './PreviewText';
import { DismissButton, IconButton } from './Button';
import { PreviewSurface } from './PreviewSurface';


export function ConfirmationDialogShell({ title, children, onClose, actions }: { title: string; children: ReactNode; onClose: () => void; actions: ReactNode }) {
  const theme = usePreviewTheme();
  const Delete = previewIcons.delete;
  return (
    <ModalComposerShell
      variant="confirmation"
      title=""
      closeLabel="Close confirmation"
      accessibilityLabel={title}
      onClose={onClose}
      maxWidth={440}
      footer={<View style={styles.dialogActions}>{actions}</View>}
    >
      <View style={styles.confirmationLead}>
        <View style={[styles.confirmationIcon, { backgroundColor: `${theme.status.error}18` }]}>
          <Delete size={24} color={theme.status.error} />
        </View>
        <PreviewText variant="section" style={styles.confirmationTitle}>{title}</PreviewText>
      </View>
      {children}
    </ModalComposerShell>
  );
}

type ComposerShellProps = {
  title?: string;
  children: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
  dim?: boolean;
  topRightMetadata?: ReactNode;
};

type CenteredModalShellProps = ComposerShellProps & {
  showCloseButton?: boolean;
  showHandle?: boolean;
  closeLabel?: string;
  maxWidth?: number;
  variant?: 'default' | 'details' | 'confirmation';
  compact?: boolean;
  edgeDismiss?: boolean;
  headerDivider?: boolean;
  footerDivider?: boolean;
  contentGap?: number;
  preserveTopOnResize?: boolean;
  contentScrollEnabled?: boolean;
  minHeight?: number;
  /** Opt-in stable surface height; content scrolls rather than resizing the modal by state. */
  fixedHeight?: number;
  contentFill?: boolean;
  viewportHeightOverride?: number;
  fixedTop?: number;
  initialFocus?: PreviewModalInitialFocusPolicy;
  initialFocusTargetId?: string;
  accessibilityLabel?: string;
};

function CenteredModalShell({
  title = '',
  children,
  onClose,
  footer,
  dim = true,
  topRightMetadata,
  showCloseButton = false,
  showHandle = false,
  closeLabel = 'Close',
  maxWidth = 560,
  variant = 'default',
  compact = false,
  edgeDismiss = false,
  headerDivider,
  footerDivider,
  contentGap,
  preserveTopOnResize = false,
  contentScrollEnabled = true,
  minHeight,
  fixedHeight,
  contentFill = false,
  viewportHeightOverride,
  fixedTop,
  initialFocus = 'first',
  initialFocusTargetId,
  accessibilityLabel,
}: CenteredModalShellProps) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const modalFocusOwnerId = useId();
  const nativeFocusedTargetRef = useMemo(() => ({
    get current() { return getPreviewFocusedInputTarget(); },
  }), []);
  const modalScopeId = useMemo(
    () => `fitmacros-preview-modal-${modalFocusOwnerId.replace(/[^a-zA-Z0-9_-]/g, '') || 'scope'}`,
    [modalFocusOwnerId],
  );
  const resolvedAccessibilityLabel = accessibilityLabel
    || title
    || closeLabel.replace(/^Close\s+/i, '')
    || 'Dialog';
  const previewViewport = usePreviewViewport();
  const { height: viewportHeight } = previewViewport.layout;
  const keyboardVisible = previewViewport.keyboard.visible;
  const dragY = useRef(new Animated.Value(0)).current;
  const [anchoredTop, setAnchoredTop] = useState<number | null>(null);
  // Like production BottomComposer, preserve the measured session height while
  // the web keyboard is visible. Internal focus-scroll padding must never
  // resize the modal surface itself.
  const [webSessionHeight, setWebSessionHeight] = useState<number | null>(null);
  // Keyboard visibility must not redefine the modal's natural layout canvas.
  // Focused-control visibility is owned by PreviewFocusScrollView / the shared
  // focus provider, which measures the active field against safeVisibleRect.
  const naturalViewportHeight = viewportHeightOverride
    ?? Math.max(viewportHeight, previewViewport.baseline.height);
  const modalViewportGeometry = resolvePreviewModalViewportGeometry(naturalViewportHeight, minHeight);
  const normalMaxHeight = modalViewportGeometry.maxHeight;
  const resolvedMinHeight = modalViewportGeometry.minHeight;
  const resolvedFixedHeight = fixedHeight === undefined ? undefined : Math.min(normalMaxHeight, Math.max(0, fixedHeight));
  const scrim = theme.colors.scrim;
  const resolvedHeaderDivider = headerDivider ?? variant !== 'confirmation';
  const resolvedFooterDivider = footerDivider ?? variant !== 'confirmation';

  const resetDrag = useCallback(() => {
    Animated.spring(dragY, {
      toValue: 0,
      damping: 20,
      stiffness: 240,
      mass: 0.8,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [dragY]);

  const dismissFromHandle = useCallback(() => {
    if (motion.reducedMotion) {
      onClose();
      return;
    }
    Animated.timing(dragY, {
      toValue: Math.max(240, Math.round(viewportHeight * 0.55)),
      duration: Math.min(220, Math.max(140, motion.standard)),
      useNativeDriver: Platform.OS !== 'web',
    }).start(({ finished }) => {
      if (finished) onClose();
    });
  }, [dragY, motion.reducedMotion, motion.standard, onClose, viewportHeight]);

  const handlePanResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => showHandle,
    onMoveShouldSetPanResponder: (_event, gesture) => showHandle && gesture.dy > 2 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
    onPanResponderMove: (_event, gesture) => {
      dragY.setValue(Math.max(0, gesture.dy));
    },
    onPanResponderRelease: (_event, gesture) => {
      if (gesture.dy >= 72 || gesture.vy >= 0.8) {
        dismissFromHandle();
        return;
      }
      resetDrag();
    },
    onPanResponderTerminate: resetDrag,
  }), [dismissFromHandle, dragY, resetDrag, showHandle]);

  usePreviewOverlayDismiss(onClose);
  usePreviewModalAccessibilityScope({
    scopeId: modalScopeId,
    initialFocus,
    initialFocusTargetId,
    accessibilityLabel: resolvedAccessibilityLabel,
  });

  return (
    <Modal transparent visible animationType="none" presentationStyle="overFullScreen" onRequestClose={onClose}>
      <View
        nativeID={modalScopeId}
        style={[
          styles.composerOverlay,
          keyboardVisible && {
            bottom: undefined,
            height: naturalViewportHeight,
          },
          (fixedTop !== undefined || (preserveTopOnResize && anchoredTop !== null)) && styles.composerOverlayTopAnchored,
          { pointerEvents: 'box-none' },
        ]}
      >
        {dim ? (
          <Pressable
            {...(Platform.OS === 'web' ? ({ tabIndex: -1 } as any) : {})}
            accessible={false}
            onPress={onClose}
            style={[StyleSheet.absoluteFill, { backgroundColor: scrim }]}
          />
        ) : null}
        <PreviewFocusRevealSurface
          active={keyboardVisible}
          targetRef={nativeFocusedTargetRef}
          externalRevealOnly
          style={[styles.composerMotionWrapper, { maxWidth, maxHeight: normalMaxHeight }]}
        >
        <Animated.View
          onLayout={(event) => {
            const initialHeight = event.nativeEvent.layout.height;
            if (initialHeight <= 0) return;
            if (Platform.OS === 'web' && (!keyboardVisible || webSessionHeight === null)) {
              const next = Math.round(initialHeight);
              setWebSessionHeight((current) => current !== next ? next : current);
            }
            if (fixedTop !== undefined || !preserveTopOnResize || anchoredTop !== null) return;
            setAnchoredTop(Math.max(previewSpacing.lg, (naturalViewportHeight - initialHeight) / 2));
          }}
          style={[
            styles.composerMotion,
            fixedTop !== undefined && {
              marginTop: Math.max(0, fixedTop - previewSpacing.lg),
            },
            fixedTop === undefined && preserveTopOnResize && anchoredTop !== null && {
              marginTop: Math.max(0, anchoredTop - previewSpacing.lg),
            },
            {
              maxWidth,
              maxHeight: normalMaxHeight,
              minHeight: resolvedMinHeight,
              height: resolvedFixedHeight,
              transform: [{ translateY: dragY }],
            },
            Platform.OS === 'web' && keyboardVisible && webSessionHeight !== null
              && { height: Math.min(webSessionHeight, normalMaxHeight) },
          ]}
        >
          <Reanimated.View
            accessibilityViewIsModal
            entering={FadeIn.duration(motion.standard)}
            style={styles.composerMotionInner}
          >
            <PreviewSurface
              variant="floating"
              style={[
                styles.composerPanel,
                resolvedMinHeight !== undefined && { minHeight: resolvedMinHeight },
                resolvedFixedHeight !== undefined && { height: resolvedFixedHeight },
                variant === 'details' && styles.detailsPanel,
                variant === 'confirmation' && styles.confirmationPanel,
              ]}
            >
              {showHandle ? (
                <View
                  {...handlePanResponder.panHandlers}
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel={closeLabel}
                  accessibilityHint="Drag down to close this modal"
                  accessibilityActions={[{ name: 'activate', label: closeLabel }]}
                  onAccessibilityAction={(event) => {
                    if (event.nativeEvent.actionName === 'activate') onClose();
                  }}
                  style={styles.composerHandleHitArea}
                >
                  <View style={[styles.composerHandle, { backgroundColor: theme.colors.borderStrong }]} />
                </View>
              ) : null}

              {topRightMetadata ? (
                <View pointerEvents="none" style={styles.composerTopRightMetadata}>
                  {topRightMetadata}
                </View>
              ) : null}

              {title || showCloseButton ? (
                <View style={[
                  styles.composerHeader,
                  compact && styles.compactComposerHeader,
                  edgeDismiss && styles.edgeDismissHeader,
                  variant === 'details' && styles.detailsHeader,
                  variant === 'confirmation' && styles.confirmationHeader,
                  { borderBottomColor: theme.colors.divider, borderBottomWidth: resolvedHeaderDivider ? StyleSheet.hairlineWidth : 0 },
                ]}>
                  {title ? <PreviewText variant="section" style={[styles.composerTitle, compact && styles.compactComposerTitle]}>{title}</PreviewText> : <View style={styles.composerTitle} />}
                  {showCloseButton ? (
                    edgeDismiss
                      ? <View style={styles.edgeDismiss}><DismissButton label={closeLabel} onPress={onClose} /></View>
                      : <DismissButton label={closeLabel} onPress={onClose} />
                  ) : null}
                </View>
              ) : null}

              <PreviewFocusScrollView
                focusOwnerId={`modal:${modalFocusOwnerId}`}
                nestedScrollEnabled
                directionalLockEnabled
                scrollEnabled={contentScrollEnabled}
                keyboardShouldPersistTaps="handled"
                style={[styles.composerScroll, contentFill && styles.composerScrollFill]}
                contentContainerStyle={[
                  styles.composerContent,
                  contentFill && styles.composerContentFill,
                  compact && styles.compactComposerContent,
                  variant === 'details' && styles.detailsContent,
                  variant === 'confirmation' && styles.confirmationContent,
                  showHandle && styles.handleComposerContent,
                  topRightMetadata && styles.metadataComposerContent,
                  !footer && styles.composerContentNoFooter,
                  contentGap !== undefined && { gap: contentGap },
                ]}
                showsVerticalScrollIndicator={false}
              >
                {children}
              </PreviewFocusScrollView>

              {footer ? (
                <View style={[
                  styles.composerFooter,
                  compact && styles.compactComposerFooter,
                  variant === 'confirmation' && styles.confirmationFooter,
                  { borderTopColor: theme.colors.divider, borderTopWidth: resolvedFooterDivider ? StyleSheet.hairlineWidth : 0 },
                ]}>
                  {footer}
                </View>
              ) : null}
            </PreviewSurface>
          </Reanimated.View>
        </Animated.View>
        </PreviewFocusRevealSurface>
      </View>
    </Modal>
  );
}

export type ModalComposerShellProps = CenteredModalShellProps;

export function ModalComposerShell(props: ModalComposerShellProps) {
  const closeLabel = props.closeLabel || (props.title ? `Close ${props.title.toLowerCase()}` : 'Close modal');
  return (
    <CenteredModalShell
      {...props}
      showCloseButton={props.showCloseButton ?? true}
      closeLabel={closeLabel}
    />
  );
}

export function AnchoredPopover({ children, onDismiss, align = 'right', top = 116 }: { children: ReactNode; onDismiss: () => void; align?: 'left' | 'right'; top?: number }) {
  const theme = usePreviewTheme();
  usePreviewOverlayDismiss(onDismiss);
  return (
    <View style={[styles.overlayRoot, { pointerEvents: "box-none" }]}>
      <Pressable accessibilityLabel="Close menu" onPress={onDismiss} style={StyleSheet.absoluteFill} />
      <PreviewSurface variant="floating" style={[styles.popover, align === 'right' ? styles.popoverRight : styles.popoverLeft, { top }]}>
        {children}
      </PreviewSurface>
    </View>
  );
}


const styles = StyleSheet.create({
  overlayRoot: { ...StyleSheet.absoluteFill, zIndex: 5000, justifyContent: 'flex-end' },
  dialogActions: { flexDirection: 'row', gap: previewSpacing.xs },
  composerOverlay: { ...StyleSheet.absoluteFill, zIndex: 5250, alignItems: 'center', justifyContent: 'center', paddingHorizontal: previewSpacing.md, paddingVertical: previewSpacing.lg },
  composerOverlayTopAnchored: { justifyContent: 'flex-start' },
  composerMotionWrapper: { width: '100%', alignSelf: 'center' },
  composerMotion: { width: '100%', alignSelf: 'center' },
  composerMotionInner: { width: '100%', maxHeight: '100%' },
  composerPanel: { width: '100%', maxWidth: 560, maxHeight: '100%', borderRadius: previewAuthenticatedSurfaceGeometry.modalRadius, overflow: 'hidden', position: 'relative' },
  composerHandleHitArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: previewControlSizes.minimumTouch,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 10,
    zIndex: 6,
  },
  composerHandle: { width: 42, height: 4, borderRadius: 999 },
  composerTopRightMetadata: { position: 'absolute', top: 8, right: previewSpacing.md, zIndex: 5, alignItems: 'flex-end' },
  detailsPanel: { borderRadius: previewAuthenticatedSurfaceGeometry.primaryRadius },
  confirmationPanel: { borderRadius: previewAuthenticatedSurfaceGeometry.primaryRadius },
  composerHeader: { minHeight: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: previewSpacing.md },
  compactComposerHeader: { minHeight: 60, paddingHorizontal: previewSpacing.md },
  edgeDismissHeader: { position: 'relative', paddingRight: 60 },
  detailsHeader: { minHeight: 54, paddingHorizontal: previewSpacing.md },
  confirmationHeader: { minHeight: 46, paddingHorizontal: previewSpacing.md, borderBottomWidth: 0 },
  composerTitle: { flex: 1 },
  compactComposerTitle: { fontSize: 20, lineHeight: 24 },
  edgeDismiss: { position: 'absolute', top: 12, right: 12 },
  composerScroll: { flexShrink: 1, minHeight: 0 },
  composerScrollFill: { flexGrow: 1 },
  composerContent: { padding: previewSpacing.md, gap: previewSpacing.sm },
  composerContentFill: { flexGrow: 1 },
  compactComposerContent: { paddingHorizontal: previewSpacing.md, paddingTop: previewSpacing.xs, paddingBottom: previewSpacing.sm, gap: previewSpacing.xs },
  handleComposerContent: { paddingTop: previewSpacing.xl },
  metadataComposerContent: { paddingTop: previewSpacing.xxl },
  composerContentNoFooter: { paddingBottom: previewSpacing.md },
  detailsContent: { paddingHorizontal: previewSpacing.md, paddingTop: previewSpacing.sm, paddingBottom: previewSpacing.md, gap: previewSpacing.sm },
  confirmationContent: { paddingHorizontal: previewSpacing.md, paddingTop: 0, paddingBottom: previewSpacing.sm, justifyContent: 'center', gap: previewSpacing.sm },
  composerFooter: { padding: previewSpacing.sm, gap: previewSpacing.xs },
  compactComposerFooter: { paddingHorizontal: previewSpacing.md, paddingTop: previewSpacing.xs, paddingBottom: previewSpacing.md },
  confirmationFooter: { borderTopWidth: 0, paddingHorizontal: previewSpacing.md, paddingTop: previewSpacing.xs, paddingBottom: previewSpacing.md },
  confirmationLead: { alignItems: 'center', gap: previewSpacing.xs, paddingTop: 2 },
  confirmationIcon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  confirmationTitle: { textAlign: 'center', fontSize: 22, lineHeight: 27 },
  handle: { width: 44, height: 4, borderRadius: 2 },
  popover: { position: 'absolute', minWidth: 188, borderRadius: previewAuthenticatedSurfaceGeometry.compactControlRadius, padding: previewSpacing.xs, zIndex: 5100 },
  popoverRight: { right: previewSpacing.md },
  popoverLeft: { left: previewSpacing.md },
});
