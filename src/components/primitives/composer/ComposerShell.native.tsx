import { useEffect } from 'react';
import {
  Keyboard,
  Modal,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { SafeAreaView } from 'react-native-safe-area-context';

import { controlTokens, motionTokens, radiusTokens, spacingTokens } from '../../../design/tokens';
import { useFitmacrosTheme } from '../../../design/ThemeProvider';
import { Pressable } from '../Pressable';
import { Text } from '../Text';
import {
  COMPOSER_DRAG_MAX_TRANSLATION_PX,
  shouldDismissComposerGesture,
} from './composerGestureContract';
import type { ComposerShellProps } from './ComposerShell.types';

export function ComposerShell({
  open,
  onClose,
  children,
  title,
  accessibilityLabel,
  presentation = 'sheet',
  panelStyle,
  dismissOnBackdropPress = true,
  dragToDismiss = true,
  showCloseAction = true,
}: ComposerShellProps) {
  const theme = useFitmacrosTheme();
  const { height: windowHeight } = useWindowDimensions();
  const entranceOffset = presentation === 'centered'
    ? motionTokens.distance.composerCentered
    : motionTokens.distance.composerBottom;
  const entranceScale = presentation === 'centered'
    ? motionTokens.scale.composerEnter
    : 1;
  const translateY = useSharedValue<number>(entranceOffset);
  const panelScale = useSharedValue<number>(entranceScale);
  const backdropOpacity = useSharedValue(0);
  const canDismiss = Boolean(onClose);
  const canDragDismiss = canDismiss && dragToDismiss && presentation === 'sheet';

  useEffect(() => {
    if (!open) return;
    cancelAnimation(translateY);
    cancelAnimation(panelScale);
    cancelAnimation(backdropOpacity);
    translateY.value = entranceOffset;
    panelScale.value = entranceScale;
    backdropOpacity.value = 0;
    translateY.value = withTiming(0, {
      duration: motionTokens.durationMs.standard,
      reduceMotion: ReduceMotion.System,
    });
    panelScale.value = withTiming(1, {
      duration: motionTokens.durationMs.standard,
      reduceMotion: ReduceMotion.System,
    });
    backdropOpacity.value = withTiming(1, {
      duration: motionTokens.durationMs.fast,
      reduceMotion: ReduceMotion.System,
    });
  }, [backdropOpacity, entranceOffset, entranceScale, open, panelScale, translateY]);

  const finishClose = () => {
    Keyboard.dismiss();
    onClose?.();
  };

  const animateClose = () => {
    if (!canDismiss) return;
    Keyboard.dismiss();
    cancelAnimation(translateY);
    cancelAnimation(panelScale);
    cancelAnimation(backdropOpacity);
    backdropOpacity.value = withTiming(0, {
      duration: motionTokens.durationMs.fast,
      reduceMotion: ReduceMotion.System,
    });
    panelScale.value = withTiming(
      presentation === 'centered' ? motionTokens.scale.composerExit : 1,
      {
        duration: motionTokens.durationMs.fast,
        reduceMotion: ReduceMotion.System,
      },
    );
    translateY.value = withTiming(
      presentation === 'centered' ? motionTokens.distance.composerCentered : COMPOSER_DRAG_MAX_TRANSLATION_PX,
      {
        duration: motionTokens.durationMs.fast,
        reduceMotion: ReduceMotion.System,
      },
      (finished) => {
        if (finished) scheduleOnRN(finishClose);
      },
    );
  };

  const panGesture = Gesture.Pan()
    .enabled(canDragDismiss)
    .minDistance(6)
    .onBegin(() => {
      cancelAnimation(translateY);
    })
    .onUpdate((event) => {
      translateY.value = Math.min(
        Math.max(event.translationY, 0),
        COMPOSER_DRAG_MAX_TRANSLATION_PX,
      );
    })
    .onEnd((event) => {
      const shouldDismiss = shouldDismissComposerGesture({
        translationY: event.translationY,
        velocityY: event.velocityY,
      });

      if (shouldDismiss) {
        backdropOpacity.value = withTiming(0, {
          duration: motionTokens.durationMs.fast,
          reduceMotion: ReduceMotion.System,
        });
        translateY.value = withTiming(
          COMPOSER_DRAG_MAX_TRANSLATION_PX,
          {
            duration: motionTokens.durationMs.fast,
            reduceMotion: ReduceMotion.System,
          },
          (finished) => {
            if (finished) scheduleOnRN(finishClose);
          },
        );
        return;
      }

      translateY.value = withSpring(0, {
        damping: 22,
        stiffness: 240,
        reduceMotion: ReduceMotion.System,
      });
    })
    .onFinalize((_event, success) => {
      if (!success) {
        translateY.value = withSpring(0, {
          damping: 22,
          stiffness: 240,
          reduceMotion: ReduceMotion.System,
        });
      }
    });

  const animatedPanelStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scale: panelScale.value },
    ],
  }));
  const animatedBackdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const panelMaxHeight = windowHeight * (presentation === 'centered' ? 0.88 : 0.92);

  return (
    <Modal
      transparent
      visible={open}
      animationType="none"
      onRequestClose={() => {
        if (canDismiss) animateClose();
      }}
    >
      <GestureHandlerRootView style={styles.modalGestureRoot}>
        <View
          style={[
            styles.root,
            presentation === 'centered' ? styles.centered : styles.bottom,
          ]}
        >
          <Animated.View
            pointerEvents="none"
            style={[
              styles.backdrop,
              { backgroundColor: theme.colors.overlayBackdrop },
              animatedBackdropStyle,
            ]}
          />
          {canDismiss && dismissOnBackdropPress ? (
            <Pressable
              accessibilityLabel="Close composer"
              onPress={animateClose}
              style={styles.backdropHitTarget}
            />
          ) : null}

          <Animated.View
            style={[
              styles.animatedPanel,
              { maxHeight: panelMaxHeight },
              presentation === 'centered' ? styles.centeredPanelWidth : styles.sheetPanelWidth,
              animatedPanelStyle,
            ]}
          >
            <SafeAreaView
              edges={presentation === 'sheet' ? ['bottom', 'left', 'right'] : ['left', 'right']}
              accessibilityLabel={accessibilityLabel || title || 'Composer'}
              accessibilityViewIsModal
              style={[
                styles.panel,
                presentation === 'centered' ? styles.centeredPanel : styles.sheetPanel,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
                panelStyle,
              ]}
            >
              {presentation === 'sheet' ? (
                <GestureDetector gesture={panGesture}>
                  <View accessible={false} style={styles.dragHandleArea}>
                    <View style={[styles.dragHandle, { backgroundColor: theme.colors.borderStrong }]} />
                  </View>
                </GestureDetector>
              ) : null}

              {title || (showCloseAction && canDismiss) ? (
                <View style={styles.header}>
                  <View style={styles.headerTitle}>
                    {title ? <Text variant="cardTitle">{title}</Text> : null}
                  </View>
                  {showCloseAction && canDismiss ? (
                    <Pressable
                      accessibilityLabel="Close composer"
                      onPress={animateClose}
                      motion="subtle"
                      visualHeight={controlTokens.minimumTouchTarget}
                      style={styles.closeAction}
                    >
                      <Text variant="label" tone="accent">Close</Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}

              {children}
            </SafeAreaView>
          </Animated.View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalGestureRoot: {
    flex: 1,
  },
  root: {
    flex: 1,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacingTokens.lg,
  },
  bottom: {
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  backdropHitTarget: {
    ...StyleSheet.absoluteFill,
  },
  animatedPanel: {
    flexShrink: 1,
    width: '100%',
  },
  centeredPanelWidth: {
    maxWidth: 560,
  },
  sheetPanelWidth: {
    maxWidth: 720,
    alignSelf: 'center',
  },
  panel: {
    borderWidth: 1,
    flexShrink: 1,
    maxHeight: '100%',
    overflow: 'hidden',
    width: '100%',
  },
  centeredPanel: {
    borderRadius: radiusTokens.xl,
  },
  sheetPanel: {
    borderTopLeftRadius: radiusTokens.xl,
    borderTopRightRadius: radiusTokens.xl,
  },
  dragHandleArea: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: controlTokens.minimumTouchTarget,
    paddingTop: spacingTokens.xs,
  },
  dragHandle: {
    borderRadius: radiusTokens.pill,
    height: 4,
    width: 40,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: controlTokens.minimumTouchTarget,
    paddingHorizontal: spacingTokens.lg,
  },
  headerTitle: {
    flex: 1,
    paddingVertical: spacingTokens.sm,
  },
  closeAction: {
    alignSelf: 'stretch',
    paddingHorizontal: spacingTokens.sm,
  },
});
