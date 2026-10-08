import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { processPreviewAssistedEntry, transcribePreviewVoiceRecording } from '../assisted/previewAssistedProcessing';
import { previewIcons } from '../foundation/icons';
import { resolvePreviewModalViewportGeometry } from '../foundation/modalGeometry';
import { previewControlSizes, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewViewport } from '../interaction/viewport/PreviewViewportProvider';
import { PreviewFocusVisibilityLift } from '../interaction/focus/PreviewFocusVisibilityLift';
import { usePreviewInputFocus } from '../interaction/focus/usePreviewInputFocus';
import { usePreviewAppActivity } from '../interaction/lifecycle/usePreviewAppActivity';
import { usePreviewOperationGuard } from '../interaction/lifecycle/usePreviewOperationGuard';
import type { PreviewAssistedFoodDraft } from '../state/types';
import { useVoiceCapture } from '../platform/audio/useVoiceCapture';
import { ModalComposerShell } from './Overlays';
import { PreviewText } from './PreviewText';

type VoicePhase = 'ready' | 'starting' | 'recording' | 'transcribing' | 'processing';

const VOICE_METER_BAR_COUNT = 22;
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

function normalizeMetering(value: number | undefined) {
  if (!Number.isFinite(value)) return 0.08;
  return Math.max(0.08, Math.min(1, ((value as number) + 60) / 60));
}

function VoiceMeter({
  metering,
  durationMillis,
  color,
}: {
  metering?: number;
  durationMillis: number;
  color: string;
}) {
  const level = normalizeMetering(metering);
  return (
    <View accessibilityLabel={`Listening ${formatDuration(durationMillis)}`} style={styles.meterBlock}>
      <View pointerEvents="none" style={styles.meterBars}>
        {Array.from({ length: VOICE_METER_BAR_COUNT }, (_, index) => {
          const envelope = 0.35 + Math.abs(Math.sin((index + 1) * 1.7)) * 0.65;
          const height = 4 + Math.round(30 * level * envelope);
          return <View key={index} style={[styles.meterBar, { height, backgroundColor: color }]} />;
        })}
      </View>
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
  const { focused: textFocused, setFocused: setTextFocused, onFocus: handleTextFocus, onBlur: handleTextBlur } = usePreviewInputFocus();
  const [editorExpanded, setEditorExpanded] = useState(false);
  const [textContentHeight, setTextContentHeight] = useState(VOICE_EDITOR_MIN_HEIGHT);
  const [errorMessage, setErrorMessage] = useState('');
  const startingRef = useRef(false);
  const closedRef = useRef(false);
  const inactiveHandledRef = useRef(false);
  const Mic = previewIcons.voice;
  const Close = previewIcons.close;
  const Send = previewIcons.send;
  const ExpandEditor = editorExpanded ? previewIcons.detailMinimize : previewIcons.detailMaximize;

  const stableViewportHeight = previewViewport.baseline.height;
  const requestedVoiceModalMinHeight = Math.min(560, Math.max(440, Math.round(stableViewportHeight * 0.68)));
  const voiceModalGeometry = resolvePreviewModalViewportGeometry(stableViewportHeight, requestedVoiceModalMinHeight);
  const voiceModalMinHeight = voiceModalGeometry.minHeight ?? 0;
  const voiceModalTop = Math.max(previewSpacing.lg, (stableViewportHeight - voiceModalMinHeight) / 2);
  const hasText = Boolean(text.trim());
  const showExpandedEditor = textFocused || hasText || editorExpanded;
  const showReadyMicStage = phase === 'ready' && !showExpandedEditor;
  const voiceModalViewportTop = voiceModalTop;
  const editorHeight = Math.min(
    editorExpanded ? VOICE_EDITOR_LARGE_MAX_HEIGHT : VOICE_EDITOR_MAX_HEIGHT,
    Math.max(
      editorExpanded ? VOICE_EDITOR_LARGE_MIN_HEIGHT : VOICE_EDITOR_MIN_HEIGHT,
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

  const finishRecording = async (submitAfterTranscription: boolean) => {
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

      setText(transcript);
      setTextFocused(false);
      if (submitAfterTranscription) {
        await submitText(transcript);
      } else {
        setPhase('ready');
      }
    } catch {
      await cleanupVoiceCapture();
      if (!isOperationCurrent(operationId)) return;
      setErrorMessage('Couldn’t transcribe that recording. You can try again or type your entry.');
      setPhase('ready');
    }
  };

  const micAction = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Start voice recording"
      accessibilityState={{ disabled: busy }}
      disabled={busy}
      onPress={() => void startRecording()}
      style={({ pressed }) => [
        styles.composerAction,
        { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border },
        busy && styles.actionDisabled,
        pressed && !busy && styles.actionPressed,
      ]}
    >
      <Mic size={21} color={theme.colors.neutralIcon} strokeWidth={2.1} />
    </Pressable>
  );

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
      <TextInput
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
        onFocus={handleTextFocus}
        onBlur={handleTextBlur}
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

          <View style={styles.trailingActions}>
            {micAction}
            {sendAction}
          </View>
        </View>
      ) : (
        <>
          {micAction}
          {sendAction}
        </>
      )}
    </View>
  );

  return (
    <ModalComposerShell
      title=""
      showCloseButton={false}
      showHandle
      closeLabel="Close voice log"
      maxWidth={520}
      minHeight={voiceModalMinHeight}
      contentFill
      viewportHeightOverride={stableViewportHeight}
      fixedTop={voiceModalViewportTop}
      headerDivider={false}
      footerDivider={false}
      contentGap={0}
      contentScrollEnabled={false}
      onClose={close}
    >
      <View style={styles.voiceCanvas}>
        {showReadyMicStage ? (
          <View style={styles.voiceStage}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Start voice recording"
              onPress={() => void startRecording()}
              style={({ pressed }) => [
                styles.heroMicButton,
                { backgroundColor: theme.colors.surfaceNeutral, borderColor: theme.colors.border },
                pressed && styles.heroMicPressed,
              ]}
            >
              <Mic size={42} color={theme.colors.neutralIcon} strokeWidth={1.9} />
            </Pressable>
          </View>
        ) : phase === 'recording' ? (
          <View style={styles.voiceStage}>
            <View style={[
              styles.heroMicButton,
              { backgroundColor: theme.colors.surfaceNeutral, borderColor: theme.colors.border },
            ]}>
              <Mic size={42} color={theme.colors.neutralIcon} strokeWidth={1.9} />
            </View>
            <PreviewText variant="section">Listening…</PreviewText>
            <VoiceMeter
              metering={recorderState.metering}
              durationMillis={recorderState.durationMillis}
              color={theme.colors.neutralIcon}
            />
            <PreviewText variant="caption" tone="muted" style={styles.duration}>
              {formatDuration(recorderState.durationMillis)}
            </PreviewText>
          </View>
        ) : busy ? (
          <View style={styles.voiceStage}>
            <ActivityIndicator size="small" color={theme.colors.neutralIcon} />
            <PreviewText variant="label">
              {phase === 'starting'
                ? 'Starting microphone…'
                : phase === 'transcribing'
                  ? 'Transcribing…'
                  : 'Processing, please wait…'}
            </PreviewText>
          </View>
        ) : null}

        <PreviewFocusVisibilityLift active={textFocused}>
        {phase === 'recording' ? (
          <View style={[
            styles.assistantComposer,
            styles.recordingComposer,
            { backgroundColor: theme.colors.surfaceNeutral, borderColor: theme.colors.border },
          ]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel recording"
              onPress={() => void cancelRecording()}
              style={({ pressed }) => [
                styles.recordingAction,
                { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border },
                pressed && styles.actionPressed,
              ]}
            >
              <Close size={20} color={theme.colors.neutralIcon} strokeWidth={2.2} />
            </Pressable>

            <View style={styles.recordingSpacer} />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Stop recording"
              onPress={() => void finishRecording(false)}
              style={({ pressed }) => [
                styles.recordingAction,
                { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border },
                pressed && styles.actionPressed,
              ]}
            >
              <View style={[styles.stopGlyph, { backgroundColor: theme.colors.text }]} />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Send recording"
              onPress={() => void finishRecording(true)}
              style={({ pressed }) => [
                styles.sendAction,
                { backgroundColor: theme.accent.base },
                pressed && styles.actionPressed,
              ]}
            >
              <Send size={21} color="#FFFFFF" strokeWidth={2.4} />
            </Pressable>
          </View>
        ) : (
          renderReadyComposer()
        )}
        </PreviewFocusVisibilityLift>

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
    flex: 1,
    justifyContent: 'flex-end',
    gap: previewSpacing.sm,
  },
  voiceStage: {
    flex: 1,
    minHeight: 150,
    alignItems: 'center',
    justifyContent: 'center',
    gap: previewSpacing.sm,
    paddingHorizontal: previewSpacing.md,
  },
  heroMicButton: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroMicPressed: {
    opacity: 0.72,
    transform: [{ scale: 1.04 }],
  },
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
  trailingActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: previewSpacing.xxs,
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
  recordingComposer: {
    height: VOICE_COLLAPSED_HEIGHT,
    borderRadius: VOICE_COLLAPSED_HEIGHT / 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: previewSpacing.xxs,
  },
  recordingSpacer: {
    flex: 1,
  },
  recordingAction: {
    width: previewControlSizes.minimumTouch,
    height: previewControlSizes.minimumTouch,
    borderRadius: previewControlSizes.minimumTouch / 2,
    borderWidth: StyleSheet.hairlineWidth,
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
    minHeight: 34,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  meterBar: {
    width: 3,
    minHeight: 4,
    borderRadius: 2,
    opacity: 0.82,
  },
  duration: {
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  stopGlyph: {
    width: 14,
    height: 14,
    borderRadius: 3,
  },
  actionPressed: {
    opacity: 0.72,
  },
  actionDisabled: {
    opacity: 0.36,
  },
  error: {
    textAlign: 'center',
    paddingHorizontal: previewSpacing.sm,
  },
});
