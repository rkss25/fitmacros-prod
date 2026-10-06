import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';

import { processPreviewAssistedEntry, transcribePreviewVoiceRecording } from '../assisted/previewAssistedProcessing';
import { previewIcons } from '../foundation/icons';
import { previewControlSizes, previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { PreviewAssistedFoodDraft } from '../state/types';
import { ModalComposerShell } from './Overlays';
import { PreviewText } from './PreviewText';

type VoicePhase = 'ready' | 'starting' | 'recording' | 'transcribing' | 'processing';

const VOICE_RECORDING_OPTIONS = {
  ...RecordingPresets.HIGH_QUALITY,
  isMeteringEnabled: true,
};

const VOICE_METER_BAR_COUNT = 22;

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
          const height = 4 + Math.round(26 * level * envelope);
          return <View key={index} style={[styles.meterBar, { height, backgroundColor: color }]} />;
        })}
      </View>
      <PreviewText variant="caption" tone="muted" style={styles.timer}>
        Listening · {formatDuration(durationMillis)}
      </PreviewText>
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
  const { height: viewportHeight } = useWindowDimensions();
  const recorder = useAudioRecorder(VOICE_RECORDING_OPTIONS);
  const recorderState = useAudioRecorderState(recorder, 100);
  const [phase, setPhase] = useState<VoicePhase>('ready');
  const [text, setText] = useState('');
  const [textFocused, setTextFocused] = useState(false);
  const [editorExpanded, setEditorExpanded] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const startingRef = useRef(false);
  const closedRef = useRef(false);
  const Mic = previewIcons.voice;
  const Close = previewIcons.close;
  const Send = previewIcons.send;
  const ExpandEditor = editorExpanded ? previewIcons.detailMinimize : previewIcons.detailMaximize;

  const voiceModalMinHeight = Math.min(560, Math.max(440, Math.round(viewportHeight * 0.68)));
  const hasText = Boolean(text.trim());
  const showExpandedEditor = textFocused || hasText || editorExpanded;

  const deactivateRecordingMode = useCallback(async () => {
    try {
      await setAudioModeAsync({ allowsRecording: false });
    } catch {
      // Best-effort cleanup; the recorder lifecycle remains owned by expo-audio.
    }
  }, []);

  useEffect(() => () => {
    closedRef.current = true;
    if (recorder.isRecording) {
      void recorder.stop().catch(() => undefined);
    }
    void deactivateRecordingMode();
  }, [deactivateRecordingMode, recorder]);

  const startRecording = useCallback(async () => {
    if (startingRef.current || phase === 'recording' || phase === 'transcribing' || phase === 'processing') return;
    startingRef.current = true;
    setErrorMessage('');
    setPhase('starting');

    try {
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted) {
        if (!closedRef.current) {
          setErrorMessage('Microphone access is required to record. You can still type your entry.');
          setPhase('ready');
        }
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
      await recorder.prepareToRecordAsync();
      recorder.record();
      if (!closedRef.current) setPhase('recording');
    } catch {
      await deactivateRecordingMode();
      if (!closedRef.current) {
        setErrorMessage('Microphone unavailable. You can still type your entry.');
        setPhase('ready');
      }
    } finally {
      startingRef.current = false;
    }
  }, [deactivateRecordingMode, phase, recorder]);

  const close = () => {
    closedRef.current = true;
    if (recorder.isRecording) {
      void recorder.stop().catch(() => undefined);
    }
    void deactivateRecordingMode();
    onClose();
  };

  const cancelRecording = async () => {
    setErrorMessage('');
    try {
      if (recorder.isRecording) await recorder.stop();
    } catch {
      // Cancelling is intentionally best-effort; the take is discarded either way.
    }
    await deactivateRecordingMode();
    if (!closedRef.current) setPhase('ready');
  };

  const submitText = useCallback(async (value: string) => {
    const transcript = value.trim();
    if (!transcript || closedRef.current) return;

    setErrorMessage('');
    setPhase('processing');
    try {
      const draft = await processPreviewAssistedEntry({
        mode: 'voice',
        transcript,
      });
      if (!closedRef.current) onComplete(draft);
    } catch {
      if (!closedRef.current) {
        setErrorMessage('Couldn’t process this entry. Review the text and try again.');
        setPhase('ready');
      }
    }
  }, [onComplete]);

  const finishRecording = async (submitAfterTranscription: boolean) => {
    if (phase !== 'recording') return;

    const durationMs = recorderState.durationMillis;
    setErrorMessage('');
    setPhase('transcribing');

    try {
      await recorder.stop();
      await deactivateRecordingMode();

      const audioUri = recorder.uri || recorderState.url || '';
      if (!audioUri) throw new Error('Recording unavailable');

      const transcript = await transcribePreviewVoiceRecording({
        audioUri,
        durationMs,
      });
      if (closedRef.current) return;

      setText(transcript);
      setTextFocused(false);
      if (submitAfterTranscription) {
        await submitText(transcript);
      } else {
        setPhase('ready');
      }
    } catch {
      await deactivateRecordingMode();
      if (!closedRef.current) {
        setErrorMessage('Couldn’t transcribe that recording. You can try again or type your entry.');
        setPhase('ready');
      }
    }
  };

  const busy = phase === 'starting' || phase === 'transcribing' || phase === 'processing';
  const canSend = hasText && !busy;
  const statusText = phase === 'starting'
    ? 'Starting microphone…'
    : phase === 'transcribing'
      ? 'Transcribing…'
      : phase === 'processing'
        ? 'Processing, please wait…'
        : '';

  const micAction = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Start voice recording"
      onPress={() => void startRecording()}
      style={({ pressed }) => [
        styles.composerAction,
        { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border },
        pressed && styles.actionPressed,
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

  return (
    <ModalComposerShell
      title=""
      showCloseButton={false}
      showHandle
      closeLabel="Close voice log"
      maxWidth={520}
      minHeight={voiceModalMinHeight}
      contentFill
      headerDivider={false}
      footerDivider={false}
      contentGap={0}
      preserveTopOnResize
      onClose={close}
    >
      <View style={styles.voiceCanvas}>
        {phase === 'recording' ? (
          <View style={[
            styles.assistantComposer,
            styles.recordingComposer,
            { backgroundColor: theme.colors.surfaceNeutral, borderColor: theme.colors.border },
          ]}>
            <View style={styles.recordingRow}>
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

              <VoiceMeter
                metering={recorderState.metering}
                durationMillis={recorderState.durationMillis}
                color={theme.colors.neutralIcon}
              />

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
          </View>
        ) : busy ? (
          <View style={[
            styles.assistantComposer,
            styles.processingComposer,
            { backgroundColor: theme.colors.surfaceNeutral, borderColor: theme.colors.border },
          ]}>
            <ActivityIndicator size="small" color={theme.colors.neutralIcon} />
            <PreviewText variant="label">{statusText}</PreviewText>
          </View>
        ) : (
          <View style={[
            styles.assistantComposer,
            showExpandedEditor ? styles.expandedComposer : styles.collapsedComposer,
            editorExpanded && styles.largeComposer,
            { backgroundColor: theme.colors.surfaceNeutral, borderColor: theme.colors.border },
          ]}>
            <TextInput
              value={text}
              onChangeText={(value) => {
                setText(value);
                if (errorMessage) setErrorMessage('');
              }}
              onFocus={() => setTextFocused(true)}
              onBlur={() => setTextFocused(false)}
              accessibilityLabel="Voice or text food entry"
              placeholder="Type here"
              placeholderTextColor={theme.colors.textSoft}
              multiline
              maxLength={1200}
              textAlignVertical={showExpandedEditor ? 'top' : 'center'}
              style={[
                styles.textInput,
                showExpandedEditor ? styles.expandedTextInput : styles.collapsedTextInput,
                editorExpanded && styles.largeTextInput,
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
    flex: 1,
    minHeight: 360,
    justifyContent: 'flex-end',
    gap: previewSpacing.sm,
  },
  assistantComposer: {
    width: '100%',
    borderWidth: StyleSheet.hairlineWidth,
  },
  collapsedComposer: {
    minHeight: 58,
    borderRadius: previewRadii.pill,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: previewSpacing.xxs,
    paddingLeft: previewSpacing.md,
    paddingRight: 5,
    paddingVertical: 5,
  },
  expandedComposer: {
    minHeight: 154,
    borderRadius: previewRadii.lg,
    padding: previewSpacing.sm,
    gap: previewSpacing.xs,
  },
  largeComposer: {
    minHeight: 284,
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
    minHeight: previewControlSizes.minimumTouch,
    maxHeight: 64,
    paddingTop: 11,
    paddingBottom: 10,
    textAlignVertical: 'center',
  },
  expandedTextInput: {
    minHeight: 84,
    maxHeight: 112,
    paddingVertical: previewSpacing.xs,
  },
  largeTextInput: {
    flex: 1,
    minHeight: 190,
    maxHeight: 220,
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
    borderRadius: previewRadii.pill,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  sendAction: {
    width: previewControlSizes.minimumTouch,
    height: previewControlSizes.minimumTouch,
    borderRadius: previewRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  recordingComposer: {
    minHeight: 72,
    borderRadius: previewRadii.pill,
    padding: 6,
  },
  recordingRow: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: previewSpacing.xs,
  },
  recordingAction: {
    width: previewControlSizes.minimumTouch,
    height: previewControlSizes.minimumTouch,
    borderRadius: previewRadii.pill,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  meterBlock: {
    flex: 1,
    minWidth: 76,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  meterBars: {
    minHeight: 30,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  meterBar: {
    width: 3,
    minHeight: 4,
    borderRadius: 2,
    opacity: 0.82,
  },
  timer: {
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  stopGlyph: {
    width: 14,
    height: 14,
    borderRadius: 3,
  },
  processingComposer: {
    minHeight: 96,
    borderRadius: previewRadii.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: previewSpacing.xs,
    paddingHorizontal: previewSpacing.md,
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
