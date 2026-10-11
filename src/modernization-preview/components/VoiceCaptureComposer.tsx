import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { processPreviewAssistedEntry, transcribePreviewVoiceRecording } from '../assisted/previewAssistedProcessing';
import { previewIcons } from '../foundation/icons';
import { InsetSurface } from './AppPatterns';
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
import { ModalComposerShell } from './Overlays';
import { PreviewText } from './PreviewText';
import { PreviewTextInput } from './PreviewTextInput';

type VoicePhase = 'ready' | 'starting' | 'recording' | 'transcribing' | 'processing';

const VOICE_METER_BAR_COUNT = 28;
const VOICE_COLLAPSED_HEIGHT = 56;
const VOICE_EDITOR_MIN_HEIGHT = 42;
const VOICE_EDITOR_MAX_HEIGHT = 126;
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
  const Send = previewIcons.send;
  const ExpandEditor = editorExpanded ? previewIcons.detailMinimize : previewIcons.detailMaximize;

  const stableViewportHeight = previewViewport.baseline.height;
  const requestedVoiceModalMinHeight = Math.min(360, Math.max(300, Math.round(stableViewportHeight * 0.38)));
  const voiceModalGeometry = resolvePreviewModalViewportGeometry(stableViewportHeight, requestedVoiceModalMinHeight);
  const voiceModalMinHeight = voiceModalGeometry.minHeight ?? 0;
  const hasText = Boolean(text.trim());
  const showExpandedEditor = textFocused || hasText || editorExpanded;
  const showCompactMic = phase === 'ready' && showExpandedEditor;
  const editorHeight = Math.min(
    editorExpanded ? VOICE_EDITOR_LARGE_MAX_HEIGHT : VOICE_EDITOR_MAX_HEIGHT,
    Math.max(
      editorExpanded ? VOICE_EDITOR_LARGE_MIN_HEIGHT : VOICE_EDITOR_MAX_HEIGHT,
      textContentHeight,
    ),
  );
  const busy = phase === 'starting' || phase === 'transcribing' || phase === 'processing';
  const canSend = hasText && !busy;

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

  const sendAction = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Send voice or text entry"
      accessibilityState={{ disabled: !canSend }}
      disabled={!canSend}
      onPress={() => void submitText(text)}
      style={({ pressed }) => [
        styles.sendAction,
        { backgroundColor: theme.accent.base },
        !canSend && styles.actionDisabled,
        pressed && canSend && styles.actionPressed,
      ]}
    >
      <Send size={21} color="#FFFFFF" strokeWidth={2.4} />
    </Pressable>
  );

  const renderReadyComposer = () => (
    <View style={[
      styles.assistantComposer,
      showExpandedEditor ? styles.expandedComposer : styles.collapsedComposer,
      { backgroundColor: theme.colors.surfaceNeutral, borderColor: theme.colors.border },
    ]}>
      <PreviewTextInput
        value={text}
        editable={!busy}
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
        onFocusChange={setTextFocused}
        accessibilityLabel="Voice or text food entry"
        placeholder="Type here"
        placeholderTextColor={theme.colors.textSoft}
        multiline
        maxLength={1200}
        scrollEnabled={editorExpanded || textContentHeight > VOICE_EDITOR_MAX_HEIGHT}
        textAlignVertical={showExpandedEditor ? 'top' : 'center'}
        style={[
          styles.textInput,
          showExpandedEditor ? styles.expandedTextInput : styles.collapsedTextInput,
          showExpandedEditor && { height: editorHeight },
          { color: theme.colors.text },
        ]}
      />

      {showExpandedEditor ? (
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
      ) : sendAction}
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
      headerDivider={false}
      footerDivider={false}
      contentGap={0}
      contentScrollEnabled
      onClose={close}
    >
      <View style={styles.voiceCanvas}>
        <InsetSurface
          style={[
            styles.voiceStage,
            showCompactMic && styles.voiceStageCompact,
            busy && styles.voiceStageBusy,
            { borderColor: theme.colors.border },
          ]}
        >
          {busy ? (
            <View style={styles.busyStatus}>
              <ActivityIndicator size="small" color={theme.colors.neutralIcon} />
              <PreviewText variant="label">
                {phase === 'starting'
                  ? 'Starting microphone…'
                  : phase === 'transcribing'
                    ? 'Transcribing…'
                    : 'Processing, please wait…'}
              </PreviewText>
            </View>
          ) : (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Start voice recording"
                accessibilityState={{ disabled: phase !== 'ready' }}
                disabled={phase !== 'ready'}
                onPress={() => void startRecording()}
                style={({ pressed }) => [
                  styles.micHalo,
                  showCompactMic && styles.micHaloCompact,
                  { borderColor: theme.colors.border },
                  pressed && phase === 'ready' && styles.heroMicPressed,
                ]}
              >
                <View style={[
                  styles.heroMicButton,
                  showCompactMic && styles.heroMicButtonCompact,
                  { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.borderStrong },
                ]}>
                  <Mic size={showCompactMic ? 29 : 40} color={theme.colors.neutralIcon} strokeWidth={1.9} />
                </View>
              </Pressable>

              {phase === 'recording' ? (
                <View style={styles.recordingFeedback}>
                  <View style={styles.listeningLine}>
                    <View style={[styles.recordingDot, { backgroundColor: theme.status.error }]} />
                    <PreviewText variant="label">Listening…</PreviewText>
                    <PreviewText variant="caption" tone="muted" style={styles.duration}>
                      {formatDuration(recorderState.durationMillis)}
                    </PreviewText>
                  </View>
                  <VoiceMeter
                    metering={recorderState.metering}
                    durationMillis={recorderState.durationMillis}
                    color={theme.colors.neutralIcon}
                  />
                </View>
              ) : showExpandedEditor ? (
                <PreviewText variant="caption" tone="muted">Tap to record again</PreviewText>
              ) : (
                <View style={styles.readyPrompt}>
                  <PreviewText variant="label" style={styles.readyTitle}>Tap to speak</PreviewText>
                  <PreviewText variant="caption" tone="muted" style={styles.readySubtitle}>
                    Describe your meal naturally
                  </PreviewText>
                </View>
              )}
            </>
          )}
        </InsetSurface>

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
        ) : (
          <>
            {renderReadyComposer()}
            {showExpandedEditor && phase === 'ready' ? (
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
          </>
        )}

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
  voiceCanvas: {
    gap: previewSpacing.sm,
  },
  voiceStage: {
    minHeight: 234,
    width: '100%',
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: previewSpacing.md,
    paddingVertical: previewSpacing.lg,
    gap: previewSpacing.sm,
  },
  voiceStageCompact: {
    minHeight: 128,
    paddingVertical: previewSpacing.sm,
    gap: previewSpacing.xs,
  },
  voiceStageBusy: { minHeight: 144 },
  busyStatus: { alignItems: 'center', justifyContent: 'center', gap: previewSpacing.sm, minHeight: 100 },
  micHalo: {
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micHaloCompact: { width: 88, height: 88, borderRadius: 44 },
  heroMicButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroMicButtonCompact: { width: 70, height: 70, borderRadius: 35 },
  heroMicPressed: { transform: [{ scale: 1.035 }] },
  readyPrompt: { alignItems: 'center', gap: previewSpacing.xxs },
  readyTitle: { fontSize: 16, lineHeight: 20, textAlign: 'center' },
  readySubtitle: { textAlign: 'center', lineHeight: 18 },
  recordingFeedback: { alignItems: 'center', width: '100%', gap: previewSpacing.xs },
  listeningLine: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs },
  recordingDot: { width: 8, height: 8, borderRadius: 4 },
  reviewActions: { flexDirection: 'row', gap: previewSpacing.xs },
  recordingActions: { flexDirection: 'row', gap: previewSpacing.xs },
  voiceActionButton: { flex: 1 },
  assistantComposer: {
    width: '100%',
    borderWidth: StyleSheet.hairlineWidth,
  },
  collapsedComposer: {
    height: VOICE_COLLAPSED_HEIGHT,
    borderRadius: VOICE_COLLAPSED_HEIGHT / 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: previewSpacing.xxs,
    paddingLeft: previewSpacing.md,
    paddingRight: 6,
    paddingVertical: 6,
  },
  expandedComposer: {
    borderRadius: 20,
    paddingHorizontal: previewSpacing.sm,
    paddingTop: previewSpacing.xs,
    paddingBottom: 6,
    gap: 6,
  },
  textInput: {
    minWidth: 0,
    paddingHorizontal: 0,
    fontSize: 16,
    lineHeight: 21,
    outlineStyle: 'none',
  } as any,
  collapsedTextInput: {
    flex: 1,
    height: previewControlSizes.minimumTouch,
    paddingVertical: 0,
    textAlignVertical: 'center',
  },
  expandedTextInput: {
    minHeight: VOICE_EDITOR_MIN_HEIGHT,
    paddingTop: 4,
    paddingBottom: 2,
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
  sendAction: {
    width: previewControlSizes.minimumTouch,
    height: previewControlSizes.minimumTouch,
    borderRadius: previewControlSizes.minimumTouch / 2,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  meterBlock: {
    width: '100%',
    maxWidth: 300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meterBars: {
    minHeight: 40,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  meterBar: {
    width: 3,
    minHeight: 3,
    borderRadius: 2,
    opacity: 0.82,
  },
  duration: {
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  actionPressed: { opacity: 0.72 },
  actionDisabled: { opacity: 0.36 },
  error: {
    textAlign: 'center',
    paddingHorizontal: previewSpacing.sm,
  },
});
