import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { processPreviewAssistedEntry, transcribePreviewVoiceRecording } from '../assisted/previewAssistedProcessing';
import { previewIcons } from '../foundation/icons';
import { usePreviewMotion } from '../foundation/motion';
import { appendAudioLevelSample, audioLevelBarHeight, createAudioLevelHistory, normalizeAudioLevel } from '../foundation/audioLevelHistory';
import { resolvePreviewModalViewportGeometry } from '../foundation/modalGeometry';
import { previewControlSizes, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewViewport } from '../interaction/viewport/PreviewViewportProvider';
import { usePreviewAppActivity } from '../interaction/lifecycle/usePreviewAppActivity';
import { usePreviewOperationGuard } from '../interaction/lifecycle/usePreviewOperationGuard';
import type { PreviewAssistedFoodDraft } from '../state/types';
import { useVoiceCapture } from '../platform/audio/useVoiceCapture';
import { Button } from './Button';
import { FormControl } from './FormControl';
import { ModalComposerShell } from './Overlays';
import { PreviewText } from './PreviewText';
import { PreviewTextInput } from './PreviewTextInput';

type VoicePhase = 'ready' | 'starting' | 'recording' | 'transcribing' | 'processing';

const VOICE_METER_BAR_COUNT = 28;
const VOICE_COLLAPSED_HEIGHT = 56;
const VOICE_EDITOR_MIN_HEIGHT = 42;
const VOICE_EDITOR_MAX_HEIGHT = 112;
const VOICE_EDITOR_LARGE_MIN_HEIGHT = 180;
const VOICE_EDITOR_LARGE_MAX_HEIGHT = 260;

function formatDuration(durationMillis: number) {
  const totalSeconds = Math.max(0, Math.floor(durationMillis / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/** Successive bars follow successive recorder dB samples; there is no synthetic wave envelope. */
function VoiceMeter({
  metering,
  durationMillis,
  color,
}: {
  metering?: number;
  durationMillis: number;
  color: string;
}) {
  const [history, setHistory] = useState(() => createAudioLevelHistory(VOICE_METER_BAR_COUNT));
  const lastSampleTime = useRef(-1);
  const hasSample = history.some((sample) => sample !== null);

  useEffect(() => {
    if (lastSampleTime.current === durationMillis) return;
    if (normalizeAudioLevel(metering) === null) return;
    lastSampleTime.current = durationMillis;
    setHistory((current) => appendAudioLevelSample(current, metering, VOICE_METER_BAR_COUNT));
  }, [durationMillis, metering]);

  return (
    <View accessibilityLabel={hasSample ? 'Live microphone audio levels' : 'Microphone level not yet available'} style={styles.meterBlock}>
      <View pointerEvents="none" style={styles.meterBars}>
        {history.map((sample, index) => (
          <View
            key={index}
            style={[
              styles.meterBar,
              {
                height: audioLevelBarHeight(sample),
                backgroundColor: color,
                opacity: sample === null ? 0.2 : 0.85,
              },
            ]}
          />
        ))}
      </View>
      {!hasSample && durationMillis > 1200 ? (
        <PreviewText variant="caption" tone="muted">Audio level unavailable on this device</PreviewText>
      ) : null}
    </View>
  );
}

export function VoiceCaptureComposer({
  onClose,
  onComplete,
}: {
  onClose: () => void;
  onComplete: (draft: PreviewAssistedFoodDraft) => void;
}) {
  const theme = usePreviewTheme();
  const previewViewport = usePreviewViewport();
  const motion = usePreviewMotion();
  const breath = useRef(new Animated.Value(0)).current;
  const appActive = usePreviewAppActivity();
  const { beginOperation, invalidateOperations, isOperationCurrent } = usePreviewOperationGuard();
  const { state: recorderState, start: startVoiceCapture, stop: stopVoiceCapture, cancel: cancelVoiceCapture, cleanup: cleanupVoiceCapture } = useVoiceCapture(100);
  const [phase, setPhase] = useState<VoicePhase>('ready');
  const [text, setText] = useState('');
  const [textFocused, setTextFocused] = useState(false);
  const [editorExpanded, setEditorExpanded] = useState(false);
  const [textContentHeight, setTextContentHeight] = useState(VOICE_EDITOR_MIN_HEIGHT);
  const [errorMessage, setErrorMessage] = useState('');
  const startingRef = useRef(false);
  const closedRef = useRef(false);
  const inactiveHandledRef = useRef(false);
  const Mic = previewIcons.voice;
  const ExpandEditor = editorExpanded ? previewIcons.detailMinimize : previewIcons.detailMaximize;

  const stableViewportHeight = previewViewport.baseline.height;
  const requestedVoiceModalMinHeight = Math.min(512, Math.max(480, Math.round(stableViewportHeight * 0.58)));
  const voiceModalGeometry = resolvePreviewModalViewportGeometry(stableViewportHeight, requestedVoiceModalMinHeight);
  const voiceModalMinHeight = voiceModalGeometry.minHeight ?? 0;
  const hasText = Boolean(text.trim());
  // Keep the field at its compact height while an empty label animates into the border.
  const showExpandedEditor = hasText || editorExpanded;
  const showEditHint = textFocused || showExpandedEditor;
  const micEnabled = phase === 'ready';
  const editorHeight = Math.min(
    editorExpanded ? VOICE_EDITOR_LARGE_MAX_HEIGHT : VOICE_EDITOR_MAX_HEIGHT,
    Math.max(
      editorExpanded ? VOICE_EDITOR_LARGE_MIN_HEIGHT : VOICE_EDITOR_MAX_HEIGHT,
      textContentHeight,
    ),
  );
  const busy = phase === 'starting' || phase === 'transcribing' || phase === 'processing';
  const canSend = hasText && !busy;

  // The halo is decorative, behind (never inside) the stable neutral mic face.
  // The actual voice meter remains exclusively driven by microphone-level samples.
  useEffect(() => {
    if (motion.reducedMotion) {
      breath.setValue(0.5);
      return;
    }
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(breath, { toValue: 1, duration: 1600, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(breath, { toValue: 0, duration: 1600, useNativeDriver: Platform.OS !== 'web' }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [breath, motion.reducedMotion]);

  useEffect(() => () => {
    closedRef.current = true;
    invalidateOperations();
    void cleanupVoiceCapture();
  }, [cleanupVoiceCapture, invalidateOperations]);

  useEffect(() => {
    if (appActive) {
      inactiveHandledRef.current = false;
      return;
    }
    if (inactiveHandledRef.current) return;
    inactiveHandledRef.current = true;

    const interrupted = phase !== 'ready' || recorderState.isRecording;
    invalidateOperations();
    startingRef.current = false;
    void cleanupVoiceCapture();
    setTextFocused(false);
    if (!closedRef.current) {
      if (interrupted) {
        setErrorMessage('Voice capture paused while fitmacros was in the background. Try again when you return.');
      }
      setPhase('ready');
    }
  }, [appActive, cleanupVoiceCapture, invalidateOperations, phase, recorderState.isRecording]);

  const startRecording = useCallback(async () => {
    if (startingRef.current || phase === 'recording' || phase === 'transcribing' || phase === 'processing') return;
    const operationId = beginOperation();
    startingRef.current = true;
    setErrorMessage('');
    setTextFocused(false);
    setPhase('starting');

    try {
      const result = await startVoiceCapture();
      if (!isOperationCurrent(operationId)) {
        if (result.started) void cleanupVoiceCapture();
        return;
      }
      if (!result.started) {
        setErrorMessage(result.reason === 'permission-denied'
          ? 'Microphone access is required to record. You can still type your entry.'
          : 'Microphone unavailable. You can still type your entry.');
        setPhase('ready');
        return;
      }
      setPhase('recording');
    } catch {
      if (!isOperationCurrent(operationId)) return;
      setErrorMessage('Microphone unavailable. You can still type your entry.');
      setPhase('ready');
    } finally {
      if (isOperationCurrent(operationId)) startingRef.current = false;
    }
  }, [beginOperation, cleanupVoiceCapture, isOperationCurrent, phase, startVoiceCapture]);

  const close = () => {
    closedRef.current = true;
    invalidateOperations();
    startingRef.current = false;
    void cleanupVoiceCapture();
    onClose();
  };

  const cancelRecording = async () => {
    invalidateOperations();
    startingRef.current = false;
    setErrorMessage('');
    await cancelVoiceCapture();
    if (!closedRef.current) setPhase('ready');
  };

  const submitText = useCallback(async (value: string) => {
    const transcript = value.trim();
    if (!transcript || closedRef.current) return;
    const operationId = beginOperation();

    setErrorMessage('');
    setTextFocused(false);
    setPhase('processing');
    try {
      const draft = await processPreviewAssistedEntry({
        mode: 'voice',
        transcript,
      });
      if (!isOperationCurrent(operationId)) return;
      invalidateOperations();
      onComplete(draft);
    } catch {
      if (!isOperationCurrent(operationId)) return;
      setErrorMessage('Couldn’t process this entry. Review the text and try again.');
      setPhase('ready');
    }
  }, [beginOperation, invalidateOperations, isOperationCurrent, onComplete]);

  const finishRecording = async () => {
    if (phase !== 'recording') return;
    const operationId = beginOperation();

    setErrorMessage('');
    setPhase('transcribing');

    try {
      const recording = await stopVoiceCapture();
      if (!isOperationCurrent(operationId)) {
        await cleanupVoiceCapture();
        return;
      }
      if (!recording.audioUri) throw new Error('Recording unavailable');

      const transcript = await transcribePreviewVoiceRecording({
        audioUri: recording.audioUri,
        durationMs: recording.durationMillis,
      });
      if (!isOperationCurrent(operationId)) return;

      // Preserve one review surface: transcription always stays editable until Continue.
      setText(transcript);
      setTextFocused(false);
      setTextContentHeight(VOICE_EDITOR_MAX_HEIGHT);
      setPhase('ready');
    } catch {
      await cleanupVoiceCapture();
      if (!isOperationCurrent(operationId)) return;
      setErrorMessage('Couldn’t transcribe that recording. You can try again or type your entry.');
      setPhase('ready');
    }
  };

  const statusTitle = phase === 'starting' ? 'Starting microphone…'
    : phase === 'recording' ? 'Listening…'
      : phase === 'transcribing' ? 'Transcribing…'
        : phase === 'processing' ? 'Preparing food details…'
          : hasText ? 'Ready to review' : textFocused ? 'Typing entry' : 'Tap to speak';
  const statusDetail = phase === 'starting' ? 'Preparing your audio input'
    : phase === 'recording' ? `${formatDuration(recorderState.durationMillis)} · Speak naturally`
      : phase === 'transcribing' ? 'Preparing editable text'
        : phase === 'processing' ? 'Reviewing your food entry'
          : hasText ? 'Edit below or record again' : textFocused ? 'Describe your meal below' : 'Describe your meal naturally';

  const renderReadyComposer = () => (
    <View style={styles.assistantComposer}>
      <FormControl
        centerEmptyLabel
        label="or type here..."
        value={text}
        editable={phase === 'ready'}
        onChangeText={(value) => {
          setText(value);
          if (!value.trim()) setTextContentHeight(VOICE_EDITOR_MIN_HEIGHT);
          if (errorMessage) setErrorMessage('');
        }}
        onContentSizeChange={(event) => {
          if (!text.trim()) return;
          const nextHeight = Math.ceil(event.nativeEvent.contentSize.height);
          if (nextHeight <= 0) return;
          const explicitLineCount = text.split('\n').length;
          const plausibleLineCount = Math.max(2, explicitLineCount, Math.ceil(text.length / 36));
          const plausibleHeight = plausibleLineCount * 21;
          setTextContentHeight(Math.min(nextHeight, plausibleHeight));
        }}
        onFocus={() => setTextFocused(true)}
        onBlur={() => setTextFocused(false)}
        accessibilityLabel="Voice or text food entry"
        multiline
        maxLength={1200}
        scrollEnabled={editorExpanded || textContentHeight > VOICE_EDITOR_MAX_HEIGHT}
        style={[
          styles.textInput,
          showExpandedEditor && styles.expandedTextInput,
          editorExpanded && { height: editorHeight },
          {
            color: theme.colors.text,
            backgroundColor: theme.colors.surfaceNeutral,
            textAlignVertical: showExpandedEditor ? 'top' : 'center',
          },
        ]}
      />
      {showEditHint ? (
        <View style={styles.expandedActionRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={editorExpanded ? 'Reduce writing area' : 'Expand writing area'}
            onPress={() => setEditorExpanded((value) => !value)}
            style={({ pressed }) => [
              styles.composerAction,
              { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border },
              pressed && styles.actionPressed,
            ]}
          >
            <ExpandEditor size={20} color={theme.colors.neutralIcon} strokeWidth={2} />
          </Pressable>
          <PreviewText variant="caption" tone="muted">Review or correct your entry</PreviewText>
        </View>
      ) : null}
    </View>
  );

  return (
    <ModalComposerShell
      title=""
      showCloseButton={false}
      showHandle
      closeLabel="Close voice log"
      maxWidth={460}
      minHeight={voiceModalMinHeight}
      fixedHeight={voiceModalMinHeight}
      headerDivider={false}
      footerDivider={false}
      contentGap={0}
      contentScrollEnabled
      onClose={close}
    >
      <View style={styles.voiceCanvas}>
        <View style={styles.voiceStage}>
          <View style={styles.micStage}>
            <Animated.View
              accessible={false}
              pointerEvents="none"
              style={[
                styles.micEdgeGlow,
                {
                  opacity: breath.interpolate({ inputRange: [0, 1], outputRange: [0.62, 1] }),
                  transform: [{ scale: breath.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.06] }) }],
                },
              ]}
            >
              <Svg width={164} height={164} viewBox="0 0 164 164">
                <Defs>
                  <RadialGradient id="voiceMicEdgeGlow" cx="50%" cy="50%" r="50%">
                    <Stop offset="0%" stopColor={theme.accent.base} stopOpacity={0} />
                    <Stop offset="52%" stopColor={theme.accent.base} stopOpacity={0} />
                    <Stop offset="63%" stopColor={theme.accent.base} stopOpacity={0.32} />
                    <Stop offset="73%" stopColor={theme.accent.base} stopOpacity={0.19} />
                    <Stop offset="88%" stopColor={theme.accent.base} stopOpacity={0.05} />
                    <Stop offset="100%" stopColor={theme.accent.base} stopOpacity={0} />
                  </RadialGradient>
                </Defs>
                <Circle cx={82} cy={82} r={82} fill="url(#voiceMicEdgeGlow)" />
              </Svg>
            </Animated.View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Start voice recording"
              accessibilityState={{ disabled: !micEnabled }}
              disabled={!micEnabled}
              onPress={() => void startRecording()}
              style={({ pressed }) => [
                styles.heroMicButton,
                {
                  backgroundColor: theme.colors.surfaceRaised,
                  borderColor: theme.colors.borderStrong,
                },
                pressed && micEnabled && styles.heroMicPressed,
              ]}
            >
              <Mic size={39} color={theme.colors.neutralIcon} strokeWidth={2} />
            </Pressable>
          </View>

          <View style={styles.statusBlock}>
            <PreviewText variant="label" style={styles.statusTitle}>{statusTitle}</PreviewText>
            <PreviewText variant="caption" tone="muted" style={styles.statusDetail}>{statusDetail}</PreviewText>
          </View>

          <View style={styles.gaugeSlot}>
            {phase === 'recording' ? (
              <VoiceMeter
                metering={recorderState.metering}
                durationMillis={recorderState.durationMillis}
                color={theme.colors.neutralIcon}
              />
            ) : phase === 'starting' || phase === 'transcribing' || phase === 'processing' ? (
              <ActivityIndicator size="small" color={theme.colors.neutralIcon} />
            ) : null}
          </View>
        </View>

        {renderReadyComposer()}

        <View style={styles.actionSlot}>
          {phase === 'recording' ? (
            <View style={styles.recordingActions}>
              <Button
                style={styles.voiceActionButton}
                variant="secondary"
                accessibilityLabel="Cancel recording"
                onPress={() => void cancelRecording()}
              >
                Cancel
              </Button>
              <Button
                style={styles.voiceActionButton}
                accessibilityLabel="Stop recording"
                onPress={() => void finishRecording()}
              >
                Stop
              </Button>
            </View>
          ) : showExpandedEditor && phase === 'ready' ? (
            <View style={styles.reviewActions}>
              <Button variant="secondary" style={styles.voiceActionButton} onPress={close}>
                Cancel
              </Button>
              <Button
                style={styles.voiceActionButton}
                disabled={!canSend}
                accessibilityLabel="Continue with reviewed voice entry"
                onPress={() => void submitText(text)}
              >
                Continue
              </Button>
            </View>
          ) : null}
        </View>

        {errorMessage ? (
          <PreviewText variant="caption" tone="danger" style={styles.error}>
            {errorMessage}
          </PreviewText>
        ) : null}
      </View>
    </ModalComposerShell>
  );
}

const styles = StyleSheet.create({
  voiceCanvas: { gap: previewSpacing.sm },
  voiceStage: {
    minHeight: 196,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: previewSpacing.xs,
  },
  micStage: {
    width: 122,
    height: 122,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  micEdgeGlow: {
    position: 'absolute',
    width: 164,
    height: 164,
    left: -21,
    top: -21,
  },
  heroMicButton: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    // Do not clip the outer SVG halo or cover the mic glyph with accent material.
  },
  heroMicPressed: { transform: [{ scale: 1.035 }] },
  statusBlock: { minHeight: 44, alignItems: 'center', justifyContent: 'center', gap: 3 },
  statusTitle: { fontSize: 16, lineHeight: 20, textAlign: 'center' },
  statusDetail: { textAlign: 'center', lineHeight: 18 },
  gaugeSlot: { height: 40, width: '100%', alignItems: 'center', justifyContent: 'center' },
  actionSlot: { minHeight: previewControlSizes.minimumTouch },
  recordingActions: { flexDirection: 'row', gap: previewSpacing.xs },
  reviewActions: { flexDirection: 'row', gap: previewSpacing.xs },
  voiceActionButton: { flex: 1 },
  assistantComposer: { width: '100%', gap: previewSpacing.xxs },
  textInput: {
    height: VOICE_COLLAPSED_HEIGHT,
    minHeight: VOICE_COLLAPSED_HEIGHT,
    paddingHorizontal: previewSpacing.md,
    paddingVertical: previewSpacing.xs,
    fontSize: 16,
    lineHeight: 21,
  },
  expandedTextInput: {
    height: VOICE_EDITOR_MAX_HEIGHT,
    minHeight: VOICE_EDITOR_MAX_HEIGHT,
    paddingTop: previewSpacing.md,
    paddingBottom: previewSpacing.xs,
  },
  expandedActionRow: {
    minHeight: previewControlSizes.minimumTouch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: previewSpacing.xs,
  },
  composerAction: {
    width: previewControlSizes.minimumTouch,
    height: previewControlSizes.minimumTouch,
    borderRadius: previewControlSizes.minimumTouch / 2,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  meterBlock: { width: '100%', maxWidth: 300, alignItems: 'center', justifyContent: 'center' },
  meterBars: {
    minHeight: 40,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  meterBar: { width: 3, minHeight: 3, borderRadius: 2, opacity: 0.82 },
  actionPressed: { opacity: 0.72 },
  error: { textAlign: 'center', paddingHorizontal: previewSpacing.sm },
});
