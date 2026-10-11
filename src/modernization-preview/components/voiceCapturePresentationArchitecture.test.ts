import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const source = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');

describe('Voice Log approved single-composer presentation', () => {
  const voice = source('src/modernization-preview/components/VoiceCaptureComposer.tsx');

  it('uses the canonical handle-only modal with no heading or X action', () => {
    expect(voice).toContain('<ModalComposerShell');
    expect(voice).toContain('title=""');
    expect(voice).toContain('showHandle');
    expect(voice).toContain('showCloseButton={false}');
    expect(voice).not.toContain('title="Voice Log"');
    expect(voice).not.toContain('previewIcons.close');
    expect(voice).not.toContain('accessibilityLabel="Close voice log"');
  });

  it('renders recorder-originating historical levels instead of a decorative sine waveform', () => {
    const provider = source('src/modernization-preview/platform/audio/voiceCaptureProvider.ts');
    const meter = source('src/modernization-preview/foundation/audioLevelHistory.ts');
    expect(provider).toContain('isMeteringEnabled: true');
    expect(provider).toContain('metering: recorderState.metering');
    expect(voice).toContain('metering={recorderState.metering}');
    expect(voice).toContain('appendAudioLevelSample(current, metering, VOICE_METER_BAR_COUNT)');
    expect(voice).toContain('lastSampleTime.current === durationMillis');
    expect(meter).toContain('normalizeAudioLevel');
    expect(meter).not.toContain('Math.sin(');
    expect(voice).not.toContain('Math.sin(');
  });

  it('keeps transcript editing in the same PreviewTextInput and requires Continue to process', () => {
    expect(voice).toContain('setText(transcript);');
    expect(voice).toContain("setPhase('ready');");
    expect(voice).toContain('onFocusChange={setTextFocused}');
    expect(voice).toContain('accessibilityLabel="Continue with reviewed voice entry"');
    expect(voice).toContain('onPress={() => void submitText(text)}');
    expect(voice).toContain('processPreviewAssistedEntry');
    expect(voice).toContain('accessibilityLabel="Cancel recording"');
    expect(voice).toContain('accessibilityLabel="Stop recording"');
    expect(voice).not.toContain('submitAfterTranscription');
    expect(voice).not.toContain('finishRecording(true)');
    expect(voice).not.toContain('Voice Log</PreviewText>');
  });

  it('renders a compact shared inset microphone instrument without the old empty flex canvas', () => {
    expect(voice).toContain("import { InsetSurface } from './AppPatterns'");
    expect(voice).toContain('<InsetSurface');
    expect(voice).toContain('styles.micHalo');
    expect(voice).toContain('styles.heroMicButton');
    expect(voice).toContain('styles.readyPrompt');
    expect(voice).toContain('Tap to speak');
    expect(voice).toContain('Describe your meal naturally');
    expect(voice).toContain('const showCompactMic = phase === \'ready\' && showExpandedEditor');
    expect(voice).toContain('minHeight={voiceModalMinHeight}');
    expect(voice).toContain('requestedVoiceModalMinHeight = Math.min(360, Math.max(300');
    expect(voice).not.toContain('contentFill');
    expect(voice).not.toContain("flex: 1,\n    justifyContent: 'flex-end'");
    expect(voice).not.toContain('Math.min(560, Math.max(440');
    expect(voice).not.toContain('voiceCanvasReview');
    expect(voice).not.toContain('styles.trailingActions');
  });

  it('does not add screen-owned keyboard or capture providers', () => {
    expect(voice).toContain('contentScrollEnabled');
    expect(voice).toContain('usePreviewOperationGuard');
    expect(voice).toContain('usePreviewAppActivity');
    expect(voice).not.toContain("from 'expo-audio'");
    expect(voice).not.toContain('keyboardComposerLift');
    expect(voice).not.toContain('viewportHeightOverride=');
    expect(voice).not.toContain('fixedTop=');
  });
});
