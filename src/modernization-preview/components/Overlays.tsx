import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Animated, BackHandler, ImageBackground, PanResponder, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Reanimated, { FadeIn } from 'react-native-reanimated';

import { previewControlSizes, previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewMotion } from '../foundation/motion';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewText } from './PreviewText';
import { IconButton } from './Button';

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

export function BottomSheetShell({
  title,
  children,
  onClose,
  height = 'medium',
  dim = true,
  footer,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  height?: 'compact' | 'medium' | 'large';
  dim?: boolean;
  footer?: ReactNode;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const { height: viewportHeight } = useWindowDimensions();
  const translateY = useRef(new Animated.Value(0)).current;
  useOverlayDismiss(onClose);
  const maxHeight = height === 'large' ? viewportHeight * 0.88 : height === 'compact' ? viewportHeight * 0.46 : viewportHeight * 0.68;
  const panResponder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_event, gesture) => gesture.dy > 4 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
    onPanResponderMove: (_event, gesture) => translateY.setValue(Math.max(0, gesture.dy)),
    onPanResponderRelease: (_event, gesture) => {
      if (gesture.dy > 86 || gesture.vy > 1.05) {
        if (motion.reducedMotion) {
          onClose();
          return;
        }
        Animated.timing(translateY, { toValue: Math.max(240, viewportHeight * 0.65), duration: motion.standard, useNativeDriver: true }).start(onClose);
        return;
      }
      if (motion.reducedMotion) {
        translateY.setValue(0);
        return;
      }
      Animated.spring(translateY, { toValue: 0, damping: 22, stiffness: 240, mass: 0.8, useNativeDriver: true }).start();
    },
    onPanResponderTerminate: () => {
      if (motion.reducedMotion) {
        translateY.setValue(0);
        return;
      }
      Animated.spring(translateY, { toValue: 0, damping: 22, stiffness: 240, mass: 0.8, useNativeDriver: true }).start();
    },
  }), [motion.reducedMotion, motion.standard, onClose, translateY, viewportHeight]);

  return (
    <View style={styles.overlayRoot} pointerEvents="box-none">
      {dim ? <Pressable accessibilityLabel="Dismiss overlay" onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.scrim }]} /> : null}
      <Animated.View accessibilityViewIsModal style={[styles.sheet, { maxHeight, backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border, transform: [{ translateY }] }, theme.shadows.raised]}>
        <View accessibilityLabel="Drag down to close" style={styles.handleTouchArea} {...panResponder.panHandlers}>
          <View style={[styles.handle, { backgroundColor: theme.colors.border }]} />
        </View>
        {title ? (
          <View style={styles.sheetHeader}>
            <PreviewText variant="section" style={styles.sheetTitle}>{title}</PreviewText>
          </View>
        ) : null}
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.sheetContent} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
        {footer ? <View style={[styles.footer, { borderTopColor: theme.colors.divider }]}>{footer}</View> : null}
      </Animated.View>
    </View>
  );
}


export function ConfirmationDialogShell({ title, children, onClose, actions }: { title: string; children: ReactNode; onClose: () => void; actions: ReactNode }) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  useOverlayDismiss(onClose);
  return (
    <Reanimated.View entering={FadeIn.duration(motion.standard)} style={styles.dialogOverlay}>
      <Pressable accessibilityLabel="Dismiss confirmation" onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.scrim }]} />
      <View
        accessibilityViewIsModal
        style={[styles.dialogPanel, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }, theme.shadows.raised]}
      >
        <PreviewText variant="section" style={styles.dialogTitle}>{title}</PreviewText>
        <View style={styles.dialogBody}>{children}</View>
        <View style={styles.dialogActions}>{actions}</View>
      </View>
    </Reanimated.View>
  );
}

type ComposerShellProps = {
  title: string;
  children: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
  dim?: boolean;
};

type CenteredModalShellProps = ComposerShellProps & {
  showCloseButton?: boolean;
  closeLabel?: string;
  maxWidth?: number;
};

function CenteredModalShell({
  title,
  children,
  onClose,
  footer,
  dim = true,
  showCloseButton = false,
  closeLabel = 'Close',
  maxWidth = 560,
}: CenteredModalShellProps) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const { height: viewportHeight } = useWindowDimensions();
  const Close = previewIcons.close;
  useOverlayDismiss(onClose);
  return (
    <View style={styles.composerOverlay} pointerEvents="box-none">
      {dim ? <Pressable accessibilityLabel="Dismiss modal" onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.scrim }]} /> : null}
      <Reanimated.View
        accessibilityViewIsModal
        entering={FadeIn.duration(motion.standard)}
        style={[
          styles.composerPanel,
          { maxWidth, maxHeight: Math.max(320, viewportHeight * 0.88), backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border },
          theme.shadows.raised,
        ]}
      >
        {title || showCloseButton ? (
          <View style={styles.composerHeader}>
            <PreviewText variant="section" style={styles.composerTitle}>{title}</PreviewText>
            {showCloseButton ? (
              <IconButton
                label={closeLabel}
                framed
                size={36}
                onPress={onClose}
                icon={<Close size={18} color={theme.colors.neutralIcon} />}
              />
            ) : null}
          </View>
        ) : null}
        <ScrollView keyboardShouldPersistTaps="handled" style={styles.composerScroll} contentContainerStyle={styles.composerContent} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
        {footer ? <View style={[styles.composerFooter, { borderTopColor: theme.colors.divider }]}>{footer}</View> : null}
      </Reanimated.View>
    </View>
  );
}

export function ModalComposerShell(props: ComposerShellProps) {
  return <CenteredModalShell {...props} showCloseButton closeLabel={`Close ${props.title.toLowerCase()}`} />;
}

export function ModalWindowShell(props: ComposerShellProps & { closeLabel?: string; maxWidth?: number }) {
  return <CenteredModalShell {...props} showCloseButton closeLabel={props.closeLabel} maxWidth={props.maxWidth} />;
}

export function ComposerLayout(props: ComposerShellProps) {
  return <ModalComposerShell {...props} />;
}

export function AnchoredPopover({ children, onDismiss, align = 'right', top = 116 }: { children: ReactNode; onDismiss: () => void; align?: 'left' | 'right'; top?: number }) {
  const theme = usePreviewTheme();
  useOverlayDismiss(onDismiss);
  return (
    <View style={styles.overlayRoot} pointerEvents="box-none">
      <Pressable accessibilityLabel="Close menu" onPress={onDismiss} style={StyleSheet.absoluteFill} />
      <View style={[styles.popover, align === 'right' ? styles.popoverRight : styles.popoverLeft, { top, backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }, theme.shadows.raised]}>
        {children}
      </View>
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
  overlayRoot: { ...StyleSheet.absoluteFillObject, zIndex: 5000, justifyContent: 'flex-end' },
  dialogOverlay: { ...StyleSheet.absoluteFillObject, zIndex: 5300, alignItems: 'center', justifyContent: 'center', paddingHorizontal: previewSpacing.lg },
  dialogPanel: { width: '100%', maxWidth: 360, borderWidth: 1, borderRadius: 20, padding: previewSpacing.md, gap: previewSpacing.sm },
  dialogTitle: { textAlign: 'center' },
  dialogBody: { gap: previewSpacing.xs },
  dialogActions: { flexDirection: 'row', gap: previewSpacing.xs },
  composerOverlay: { ...StyleSheet.absoluteFillObject, zIndex: 5250, alignItems: 'center', justifyContent: 'center', paddingHorizontal: previewSpacing.md, paddingVertical: previewSpacing.lg },
  composerPanel: { width: '100%', maxWidth: 560, borderWidth: 1, borderRadius: 20, overflow: 'hidden' },
  composerHeader: { minHeight: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: previewSpacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(128,128,128,0.18)' },
  composerTitle: { flex: 1 },
  composerScroll: { flexShrink: 1 },
  composerContent: { padding: previewSpacing.md, gap: previewSpacing.sm },
  composerFooter: { borderTopWidth: StyleSheet.hairlineWidth, padding: previewSpacing.sm, gap: previewSpacing.xs },
  sheet: { width: '100%', maxWidth: 560, alignSelf: 'center', borderWidth: 1, borderBottomWidth: 0, borderTopLeftRadius: 18, borderTopRightRadius: 18, overflow: 'hidden' },
  handleTouchArea: { minHeight: 28, alignItems: 'center', justifyContent: 'center' },
  handle: { width: 44, height: 4, borderRadius: 2 },
  sheetHeader: { minHeight: 42, flexDirection: 'row', alignItems: 'center', paddingHorizontal: previewSpacing.md, gap: previewSpacing.xs },
  sheetTitle: { flex: 1 },
  sheetContent: { paddingHorizontal: previewSpacing.sm, paddingBottom: previewSpacing.md, gap: previewSpacing.xs },
  footer: { borderTopWidth: StyleSheet.hairlineWidth, padding: previewSpacing.sm, gap: previewSpacing.xs },
  popover: { position: 'absolute', minWidth: 188, borderWidth: 1, borderRadius: previewRadii.md, padding: previewSpacing.xs, zIndex: 5100 },
  popoverRight: { right: previewSpacing.md },
  popoverLeft: { left: previewSpacing.md },
  cameraRoot: { ...StyleSheet.absoluteFillObject, zIndex: 5200, paddingTop: 54, paddingBottom: 16, paddingHorizontal: previewSpacing.md, justifyContent: 'space-between', backgroundColor: '#162019', overflow: 'hidden' },
  cameraBackgroundImage: { opacity: 1 },
  cameraDim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5,15,10,0.34)' },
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
