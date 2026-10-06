export type VoiceCaptureState = Readonly<{
  isRecording: boolean;
  durationMillis: number;
  metering?: number;
}>;

export type VoiceCaptureStartResult =
  | Readonly<{ started: true }>
  | Readonly<{ started: false; reason: 'permission-denied' | 'unavailable' }>;

export type VoiceCaptureStopResult = Readonly<{
  audioUri: string;
  durationMillis: number;
}>;
