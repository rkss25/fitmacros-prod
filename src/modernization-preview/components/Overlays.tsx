import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, BackHandler, ImageBackground, Modal, PanResponder, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Reanimated, { FadeIn } from 'react-native-reanimated';

import { previewControlSizes, previewModalGeometry, previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewMotion } from '../foundation/motion';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewText } from './PreviewText';
import { DismissButton, IconButton } from './Button';
import { PreviewSurface } from './PreviewSurface';

const previewFoodCameraImage = require('../../../public/images/public-modern/bowl-640.webp');


function useOverlayDismiss(onDismiss: () => void) {
  useEffect(() => {
    if (Platform.OS === 'web') {
      if (typeof document === 'undefined') return undefined;
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') onDismiss();
      };
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onDismiss();
      return true;
    });
    return () => subscription.remove();
  }, [onDismiss]);
}

export function ConfirmationDialogShell({ title, children, onClose, actions }: { title: string; children: ReactNode; onClose: () => void; actions: ReactNode }) {
  const theme = usePreviewTheme();
  const Delete = previewIcons.delete;
  return (
    <ModalComposerShell
      variant="confirmation"
      title=""
      closeLabel="Close confirmation"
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
}: CenteredModalShellProps) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const { height: viewportHeight } = useWindowDimensions();
  const dragY = useRef(new Animated.Value(0)).current;
  const [anchoredTop, setAnchoredTop] = useState<number | null>(null);
  const normalMaxHeight = Math.max(
    previewModalGeometry.minimumHeight,
    Math.min(viewportHeight - previewSpacing.lg * 2, Math.round(viewportHeight * previewModalGeometry.normalMaxHeightRatio)),
  );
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

  useOverlayDismiss(onClose);

  return (
    <Modal transparent visible animationType="none" presentationStyle="overFullScreen" onRequestClose={onClose}>
      <View style={[
        styles.composerOverlay,
        preserveTopOnResize && anchoredTop !== null && styles.composerOverlayTopAnchored,
        { pointerEvents: 'box-none' },
      ]}>
        {dim ? <Pressable accessibilityLabel="Dismiss modal" onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: scrim }]} /> : null}
        <Animated.View
          onLayout={(event) => {
            if (!preserveTopOnResize || anchoredTop !== null) return;
            const initialHeight = event.nativeEvent.layout.height;
            if (initialHeight <= 0) return;
            setAnchoredTop(Math.max(previewSpacing.lg, (viewportHeight - initialHeight) / 2));
          }}
          style={[
            styles.composerMotion,
            preserveTopOnResize && anchoredTop !== null && {
              marginTop: Math.max(0, anchoredTop - previewSpacing.lg),
            },
            {
              maxWidth,
              maxHeight: normalMaxHeight,
              transform: [{ translateY: dragY }],
            },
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

              <ScrollView
                nestedScrollEnabled
                directionalLockEnabled
                scrollEnabled={contentScrollEnabled}
                keyboardShouldPersistTaps="handled"
                style={styles.composerScroll}
                contentContainerStyle={[
                  styles.composerContent,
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
              </ScrollView>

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

/** Legacy-compatible alias while existing Preview modals migrate to ModalComposerShell. */
export function ModalWindowShell(props: ModalComposerShellProps) {
  return <ModalComposerShell {...props} />;
}

export function ComposerLayout(props: ComposerShellProps) {
  return <ModalComposerShell {...props} />;
}

export function AnchoredPopover({ children, onDismiss, align = 'right', top = 116 }: { children: ReactNode; onDismiss: () => void; align?: 'left' | 'right'; top?: number }) {
  const theme = usePreviewTheme();
  useOverlayDismiss(onDismiss);
  return (
    <View style={[styles.overlayRoot, { pointerEvents: "box-none" }]}>
      <Pressable accessibilityLabel="Close menu" onPress={onDismiss} style={StyleSheet.absoluteFill} />
      <PreviewSurface variant="floating" style={[styles.popover, align === 'right' ? styles.popoverRight : styles.popoverLeft, { top }]}>
        {children}
      </PreviewSurface>
    </View>
  );
}

export function CameraCaptureShell({ mode, onClose, onComplete }: { mode: 'photo' | 'barcode'; onClose: () => void; onComplete: () => void }) {
  const theme = usePreviewTheme();
  useOverlayDismiss(onClose);
  const Close = previewIcons.close;
  const Flash = previewIcons.cameraFlash;
  const Gallery = previewIcons.cameraGallery;
  const Flip = previewIcons.cameraFlip;
  const Barcode = previewIcons.barcode;
  const title = mode === 'photo' ? 'Take a photo of your food' : 'Scan a barcode';
  const subtitle = mode === 'photo' ? 'Our AI will identify it and estimate the nutrition details.' : 'Point your camera at a product barcode and keep it inside the frame.';
  return (
    <View style={styles.cameraRoot} accessibilityLabel={`${title} camera view`}>
      <ImageBackground source={previewFoodCameraImage} resizeMode="cover" style={StyleSheet.absoluteFill} imageStyle={styles.cameraBackgroundImage}>
        <View style={styles.cameraDim} />
      </ImageBackground>
      <View style={styles.cameraHeader}>
        <View style={styles.cameraCircleControl}><IconButton label="Close camera" onPress={onClose} icon={<Close size={22} color="#FFFFFF" />} /></View>
        <View style={styles.cameraHeaderCopy}>
          <PreviewText variant="section" style={styles.whiteText}>{title}</PreviewText>
          <PreviewText variant="caption" style={styles.whiteMuted}>{subtitle}</PreviewText>
        </View>
        <View style={styles.flashControl}><Flash size={18} color="#FFFFFF" /><PreviewText variant="caption" style={styles.whiteMuted}>Auto</PreviewText></View>
      </View>

      <View style={styles.captureGuideWrap}>
        {mode === 'photo' ? (
          <View style={styles.photoGuide} accessibilityLabel="Food photo framing guide">
            <View style={[styles.guideCorner, styles.cornerTL]} /><View style={[styles.guideCorner, styles.cornerTR]} />
            <View style={[styles.guideCorner, styles.cornerBL]} /><View style={[styles.guideCorner, styles.cornerBR]} />
          </View>
        ) : (
          <View style={styles.barcodeStage}>
            <View style={styles.packageCard}>
              <PreviewText variant="caption" style={styles.packageLabel}>NUTRITION FACTS</PreviewText>
              <View style={styles.packageRule} /><View style={styles.packageRule} /><View style={styles.packageRule} />
              <Barcode size={70} color="#23312A" />
            </View>
            <View style={styles.barcodeGuide} accessibilityLabel="Barcode scan guide">
              <View style={styles.scanLine} />
            </View>
          </View>
        )}
      </View>

      <View style={styles.zoomRow}>
        {['0.5', '1', '2'].map((zoom) => <View key={zoom} style={[styles.zoomPill, zoom === '1' && { backgroundColor: theme.accent.base }]}><PreviewText variant="caption" style={styles.whiteText}>{zoom}</PreviewText></View>)}
      </View>
      <View style={styles.cameraControls}>
        <Pressable accessibilityRole="button" accessibilityLabel="Open gallery" style={styles.cameraSideControl}><Gallery size={22} color="#FFFFFF" /><PreviewText variant="caption" style={styles.whiteMuted}>Gallery</PreviewText></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={mode === 'photo' ? 'Capture photo' : 'Scan barcode'} onPress={onComplete} style={({ pressed }) => [styles.captureOuter, pressed && { transform: [{ scale: 1.04 }] }]}>
          <View style={styles.captureInner} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Flip camera" style={styles.cameraSideControl}><Flip size={22} color="#FFFFFF" /><PreviewText variant="caption" style={styles.whiteMuted}>Flip</PreviewText></Pressable>
      </View>
      <View style={[styles.cameraTips, { backgroundColor: theme.colors.surfaceRaised }]}> 
        <View style={styles.handle} />
        <PreviewText variant="label">Tips for best results</PreviewText>
        {mode === 'photo' ? (
          <>
            <PreviewText variant="caption" tone="muted">✓ Include the main food item clearly</PreviewText>
            <PreviewText variant="caption" tone="muted">✓ Use good lighting</PreviewText>
            <PreviewText variant="caption" tone="muted">✓ Try to capture the full meal if possible</PreviewText>
          </>
        ) : (
          <>
            <PreviewText variant="caption" tone="muted">✓ Keep the barcode centered in the frame</PreviewText>
            <PreviewText variant="caption" tone="muted">✓ Use good lighting</PreviewText>
            <PreviewText variant="caption" tone="muted">✓ Avoid glare, shadows or blurry images</PreviewText>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlayRoot: { ...StyleSheet.absoluteFill, zIndex: 5000, justifyContent: 'flex-end' },
  dialogActions: { flexDirection: 'row', gap: previewSpacing.xs },
  composerOverlay: { ...StyleSheet.absoluteFill, zIndex: 5250, alignItems: 'center', justifyContent: 'center', paddingHorizontal: previewSpacing.md, paddingVertical: previewSpacing.lg },
  composerOverlayTopAnchored: { justifyContent: 'flex-start' },
  composerMotion: { width: '100%', alignSelf: 'center' },
  composerMotionInner: { width: '100%', maxHeight: '100%' },
  composerPanel: { width: '100%', maxWidth: 560, maxHeight: '100%', borderRadius: 20, overflow: 'hidden', position: 'relative' },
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
  detailsPanel: { borderRadius: 22 },
  confirmationPanel: { borderRadius: 22 },
  composerHeader: { minHeight: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: previewSpacing.md },
  compactComposerHeader: { minHeight: 60, paddingHorizontal: previewSpacing.md },
  edgeDismissHeader: { position: 'relative', paddingRight: 60 },
  detailsHeader: { minHeight: 54, paddingHorizontal: previewSpacing.md },
  confirmationHeader: { minHeight: 46, paddingHorizontal: previewSpacing.md, borderBottomWidth: 0 },
  composerTitle: { flex: 1 },
  compactComposerTitle: { fontSize: 20, lineHeight: 24 },
  edgeDismiss: { position: 'absolute', top: 12, right: 12 },
  composerScroll: { flexShrink: 1, minHeight: 0 },
  composerContent: { padding: previewSpacing.md, gap: previewSpacing.sm },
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
  popover: { position: 'absolute', minWidth: 188, borderRadius: previewRadii.md, padding: previewSpacing.xs, zIndex: 5100 },
  popoverRight: { right: previewSpacing.md },
  popoverLeft: { left: previewSpacing.md },
  cameraRoot: { ...StyleSheet.absoluteFill, zIndex: 5200, paddingTop: 54, paddingBottom: 16, paddingHorizontal: previewSpacing.md, justifyContent: 'space-between', backgroundColor: '#162019', overflow: 'hidden' },
  cameraBackgroundImage: { opacity: 1 },
  cameraDim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(5,15,10,0.34)' },
  cameraHeader: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs },
  cameraHeaderCopy: { flex: 1, alignItems: 'center' },
  cameraHeaderSpacer: { width: previewControlSizes.minimumTouch },
  cameraCircleControl: { borderRadius: 24, backgroundColor: 'rgba(0,0,0,0.36)' },
  flashControl: { minWidth: previewControlSizes.minimumTouch, alignItems: 'center', justifyContent: 'center', gap: 1 },
  whiteText: { color: '#FFFFFF' },
  whiteMuted: { color: 'rgba(255,255,255,0.78)', textAlign: 'center' },
  captureGuideWrap: { flex: 1, minHeight: 250, maxHeight: 440, alignItems: 'center', justifyContent: 'center', marginVertical: previewSpacing.md },
  photoGuide: { width: '86%', maxWidth: 520, height: '66%', minHeight: 190, position: 'relative' },
  guideCorner: { position: 'absolute', width: 34, height: 34, borderColor: '#FFFFFF' },
  cornerTL: { left: 0, top: 0, borderLeftWidth: 3, borderTopWidth: 3, borderTopLeftRadius: 12 },
  cornerTR: { right: 0, top: 0, borderRightWidth: 3, borderTopWidth: 3, borderTopRightRadius: 12 },
  cornerBL: { left: 0, bottom: 0, borderLeftWidth: 3, borderBottomWidth: 3, borderBottomLeftRadius: 12 },
  cornerBR: { right: 0, bottom: 0, borderRightWidth: 3, borderBottomWidth: 3, borderBottomRightRadius: 12 },
  barcodeStage: { width: '92%', maxWidth: 540, height: '76%', minHeight: 220, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  packageCard: { width: '86%', minHeight: 180, borderRadius: 14, backgroundColor: 'rgba(245,241,229,0.94)', padding: previewSpacing.md, alignItems: 'center', gap: 8, transform: [{ rotate: '-2deg' }] },
  packageLabel: { color: '#23312A', fontWeight: '700' },
  packageRule: { height: 5, alignSelf: 'stretch', backgroundColor: 'rgba(35,49,42,0.24)', borderRadius: 3 },
  barcodeGuide: { position: 'absolute', width: '90%', height: 116, borderWidth: 3, borderColor: '#FFFFFF', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  scanLine: { width: '86%', height: 2, backgroundColor: 'rgba(255,255,255,0.85)' },
  zoomRow: { flexDirection: 'row', justifyContent: 'center', gap: previewSpacing.xs },
  zoomPill: { minWidth: 34, height: 26, borderRadius: previewRadii.pill, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
  cameraControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingVertical: previewSpacing.sm },
  cameraSideControl: { minWidth: 70, alignItems: 'center', gap: 2 },
  captureOuter: { width: 68, height: 68, borderRadius: 34, borderWidth: 3, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  captureInner: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#FFFFFF' },
  cameraTips: { borderRadius: 18, padding: previewSpacing.md, gap: previewSpacing.xs },
});
