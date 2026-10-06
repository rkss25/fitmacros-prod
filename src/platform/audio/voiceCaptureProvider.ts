import { useCallback } from 'react';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';

import type {
  VoiceCaptureStartResult,
  VoiceCaptureState,
  VoiceCaptureStopResult,
} from './voiceCapture.contract';

const VOICE_RECORDING_OPTIONS = {
  ...RecordingPresets.HIGH_QUALITY,
  isMeteringEnabled: true,
};

async function deactivateRecordingMode() {
  try {
    await setAudioModeAsync({ allowsRecording: false });
  } catch {
    // Best-effort cleanup. Presentation must never own provider teardown details.
  }
}

export function useVoiceCaptureProvider(pollingIntervalMs = 100) {
  const recorder = useAudioRecorder(VOICE_RECORDING_OPTIONS);
  const recorderState = useAudioRecorderState(recorder, pollingIntervalMs);

  const start = useCallback(async (): Promise<VoiceCaptureStartResult> => {
    try {
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted) {
        return Object.freeze({ started: false, reason: 'permission-denied' });
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
      await recorder.prepareToRecordAsync();
      recorder.record();
      return Object.freeze({ started: true });
    } catch {
      await deactivateRecordingMode();
      return Object.freeze({ started: false, reason: 'unavailable' });
    }
  }, [recorder]);

  const stop = useCallback(async (): Promise<VoiceCaptureStopResult> => {
    const durationMillis = recorderState.durationMillis;
    await recorder.stop();
    await deactivateRecordingMode();
    return Object.freeze({
      audioUri: recorder.uri || recorderState.url || '',
      durationMillis,
    });
  }, [recorder, recorderState.durationMillis, recorderState.url]);

  const cancel = useCallback(async () => {
    try {
      if (recorder.isRecording) await recorder.stop();
    } catch {
      // Cancelling discards the take even when the provider stop path is already settled.
    }
    await deactivateRecordingMode();
  }, [recorder]);

  const cleanup = useCallback(async () => {
    try {
      if (recorder.isRecording) await recorder.stop();
    } catch {
      // Unmount/close cleanup is intentionally best effort.
    }
    await deactivateRecordingMode();
  }, [recorder]);

  const state: VoiceCaptureState = {
    isRecording: Boolean(recorder.isRecording),
    durationMillis: recorderState.durationMillis,
    metering: recorderState.metering,
  };

  return {
    state,
    start,
    stop,
    cancel,
    cleanup,
  } as const;
}
