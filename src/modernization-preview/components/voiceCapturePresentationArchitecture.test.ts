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
    expect(voice).toContain('onFocus={() => setTextFocused(true)}');
    expect(voice).toContain('<FormControl');
    expect(voice).toContain('centerEmptyLabel');
    expect(voice).toContain('accessibilityLabel="Continue with reviewed voice entry"');
    expect(voice).toContain('onPress={() => void submitText(text)}');
    expect(voice).toContain('processPreviewAssistedEntry');
    expect(voice).toContain("'Cancel recording' : 'Cancel voice entry'");
    expect(voice).toContain("'Stop recording' : 'Start voice recording'");
    expect(voice).toContain("phase === 'recording' ? void finishRecording() : void startRecording()");
    expect(voice).toContain("if (phase === 'recording') void cancelRecording(); else close();");
    expect(voice).not.toContain('submitAfterTranscription');
    expect(voice).not.toContain('finishRecording(true)');
    expect(voice).not.toContain('Voice Log</PreviewText>');
  });

  it('keeps a neutral, readable microphone with a breathing edge-only glow throughout all phases', () => {
    expect(voice).toContain('styles.heroMicButton');
    expect(voice).toContain('<RadialGradient id="voiceMicEdgeGlow"');
    expect(voice).toContain('styles.micEdgeGlow');
    expect(voice).toContain('<Circle cx={82} cy={82} r={82} fill="url(#voiceMicEdgeGlow)" />');
    expect(voice).toContain('backgroundColor: theme.colors.surfaceRaised');
    expect(voice).toContain('<Mic size={39} color={theme.colors.neutralIcon}');
    expect(voice).toContain('Animated.loop(Animated.sequence([');
    expect(voice).toContain('motion.reducedMotion');
    expect(voice).toContain('accessibilityState={{ disabled: !micEnabled }}');
    expect(voice).toContain("const micEnabled = phase === 'ready' || phase === 'recording'");
    expect(voice).toContain('statusTitle');
    expect(voice).toContain('statusDetail');
    expect(voice).toContain('Starting microphone…');
    expect(voice).toContain('Transcribing…');
    expect(voice).toContain('Listening…');
    expect(voice).not.toContain('<MaterialFill');
    expect(voice).not.toContain('<InsetSurface');
    expect(voice).not.toContain('showCompactMic');
    expect(voice).not.toContain('styles.micHalo');
  });

  it('holds the modal frame stable and centers the shared outlined input label', () => {
    const modal = source('src/modernization-preview/components/Overlays.tsx');
    const field = source('src/modernization-preview/components/FormControl.tsx');
    expect(voice).toContain('fixedHeight={voiceModalMinHeight}');
    expect(voice).toContain('minHeight={voiceModalMinHeight}');
    expect(modal).toContain('fixedHeight?: number');
    expect(modal).toContain('resolvedFixedHeight');
    expect(voice).toContain('label="Description"');
    expect(voice).toContain('placeholder="Describe what you ate..."');
    expect(voice).toContain('numberOfLines={editorExpanded ? 4 : 2}');
    expect(voice).toContain('styles.inlineExpandAction');
    expect(voice).toContain("'Expand writing area to four rows'");
    expect(voice).toContain("'Reduce writing area to two rows'");
    expect(voice).toContain('footer={');
    expect(voice).toContain('disabled={!canContinue}');
    expect(voice).toContain('centerEmptyLabel');
    expect(voice).toContain('<FormControl');
    expect(field).toContain('centerEmptyLabel?: boolean');
    expect(field).toContain('fieldSize.height / 2');
    expect(voice).not.toContain('sendAction');
    expect(voice).not.toContain('previewIcons.send');
    expect(voice).not.toContain('contentFill');
    expect(voice).not.toContain('voiceCanvasReview');
    expect(voice).not.toContain('VOICE_EDITOR_LARGE_MAX_HEIGHT');
    expect(voice).not.toContain('textContentHeight');
    expect(voice).not.toContain('styles.actionSlot');
    expect(voice).not.toContain('minHeight: 196');
    expect(voice).not.toContain('<View style={styles.gaugeSlot}>');
    expect(voice).toContain('styles.activitySlot');
    const descriptionFieldStart = voice.indexOf('<FormControl');
    const descriptionFieldEnd = voice.indexOf('/>', descriptionFieldStart);
    const descriptionField = voice.slice(descriptionFieldStart, descriptionFieldEnd);
    expect(descriptionField).not.toContain('backgroundColor: theme.colors.surfaceNeutral');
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
