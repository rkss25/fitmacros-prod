import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';

import { processPreviewAssistedEntry } from '../assisted/previewAssistedProcessing';
import { previewIcons } from '../foundation/icons';
import { previewControlSizes, previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { PreviewAssistedFoodDraft } from '../state/types';
import { Button } from './Button';
import { ModalComposerShell } from './Overlays';
import { PreviewText } from './PreviewText';

type VoicePhase = 'starting' | 'recording' | 'processing' | 'error';

const VOICE_RECORDING_OPTIONS = {
  ...RecordingPresets.HIGH_QUALITY,
  isMeteringEnabled: true,
};

function formatDuration(durationMillis: number) {
  const totalSeconds = Math.max(0, Math.floor(durationMillis / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function VoiceCaptureComposer({
  onClose,
  onComplete,
}: {
  onClose: () => void;
  onComplete: (draft: PreviewAssistedFoodDraft) => void;
}) {
  const theme = usePreviewTheme();
  const recorder = useAudioRecorder(VOICE_RECORDING_OPTIONS);
  const recorderState = useAudioRecorderState(recorder, 100);
  const [phase, setPhase] = useState<VoicePhase>('starting');
  const [errorMessage, setErrorMessage] = useState('');
  const startingRef = useRef(false);
  const closedRef = useRef(false);
  const Mic = previewIcons.voice;

  const deactivateRecordingMode = useCallback(async () => {
    try {
      await setAudioModeAsync({ allowsRecording: false });
    } catch {
      // Best-effort cleanup; the recorder lifecycle remains owned by expo-audio.
    }
  }, []);

  const startRecording = useCallback(async () => {
    if (startingRef.current) return;
    startingRef.current = true;
    setErrorMessage('');
    setPhase('starting');

    try {
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted) {
        setErrorMessage('Microphone access is required.');
        setPhase('error');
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
        setErrorMessage('Microphone unavailable.');
        setPhase('error');
      }
    } finally {
      startingRef.current = false;
    }
  }, [deactivateRecordingMode, recorder]);

  useEffect(() => {
    closedRef.current = false;
    const startFrame = requestAnimationFrame(() => {
      void startRecording();
    });

    return () => {
      cancelAnimationFrame(startFrame);
      closedRef.current = true;
      if (recorder.isRecording) {
        void recorder.stop().catch(() => undefined);
      }
      void deactivateRecordingMode();
    };
  }, [deactivateRecordingMode, recorder, startRecording]);

  const close = () => {
    closedRef.current = true;
    if (recorder.isRecording) {
      void recorder.stop().catch(() => undefined);
    }
    void deactivateRecordingMode();
    onClose();
  };

  const stopAndProcess = async () => {
    if (phase !== 'recording') return;
    setPhase('processing');
    setErrorMessage('');

    try {
      await recorder.stop();
      await deactivateRecordingMode();

      const audioUri = recorder.uri || recorderState.url || '';
      if (!audioUri) throw new Error('Recording unavailable');

      const draft = await processPreviewAssistedEntry({
        mode: 'voice',
        audioUri,
        durationMs: recorderState.durationMillis,
      });

      if (!closedRef.current) onComplete(draft);
    } catch {
      if (!closedRef.current) {
        setErrorMessage('Couldn’t process recording.');
        setPhase('error');
      }
    }
  };

  const retry = () => {
    void startRecording();
  };

  const statusText = phase === 'starting'
    ? 'Starting microphone…'
    : phase === 'recording'
      ? 'Listening…'
      : phase === 'processing'
        ? 'Processing, please wait…'
        : errorMessage;

  const footer = phase === 'recording' ? (
    <Button fullWidth onPress={() => void stopAndProcess()}>Stop & Process</Button>
  ) : phase === 'error' ? (
    <Button fullWidth variant="secondary" onPress={retry}>Try Again</Button>
  ) : undefined;

  return (
    <ModalComposerShell
      title="Voice Log"
      closeLabel="Close voice log"
      maxWidth={520}
      onClose={close}
      footer={footer}
    >
      <View style={styles.content}>
        <PreviewText variant="detail" tone="muted" style={styles.center}>
          Describe what you ate or drank.
        </PreviewText>

        <View
          accessibilityLabel={phase === 'recording' ? 'Microphone recording' : statusText}
          style={[
            styles.micStage,
            {
              backgroundColor: theme.colors.surfaceNeutral,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Mic size={32} color={theme.colors.neutralIcon} strokeWidth={1.9} />
          {phase === 'recording' ? (
            <View style={[styles.recordingDot, { backgroundColor: theme.status.error }]} />
          ) : null}
        </View>

        <View style={styles.statusBlock}>
          {(phase === 'starting' || phase === 'processing') ? (
            <ActivityIndicator size="small" color={theme.colors.neutralIcon} />
          ) : null}
          <PreviewText
            variant="label"
            tone={phase === 'error' ? 'danger' : 'primary'}
            style={styles.center}
          >
            {statusText}
          </PreviewText>
          {phase === 'recording' ? (
            <PreviewText variant="caption" tone="muted" style={styles.timer}>
              {formatDuration(recorderState.durationMillis)}
            </PreviewText>
          ) : null}
        </View>

        {phase === 'recording' ? (
          <PreviewText variant="caption" tone="muted" style={styles.center}>
            Speak naturally. You can review the result before logging it.
          </PreviewText>
        ) : null}
      </View>
    </ModalComposerShell>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    gap: previewSpacing.md,
    paddingVertical: previewSpacing.md,
  },
  center: {
    textAlign: 'center',
  },
  micStage: {
    width: 82,
    height: 82,
    borderRadius: previewRadii.pill,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  recordingDot: {
    position: 'absolute',
    right: 8,
    top: 8,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  statusBlock: {
    minHeight: previewControlSizes.minimumTouch,
    alignItems: 'center',
    justifyContent: 'center',
    gap: previewSpacing.xxs,
  },
  timer: {
    fontVariant: ['tabular-nums'],
  },
});
