import type { PreviewAssistedFoodDraft } from '../state/types';

type PreviewAssistedInput =
  | { mode: 'photo'; photoUri: string }
  | { mode: 'barcode'; barcode: string }
  | { mode: 'voice'; transcript: string; audioUri?: string; durationMs?: number };

type PreviewVoiceRecordingInput = {
  audioUri: string;
  durationMs?: number;
};

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Preview-only local transcript seam.
 * A real production speech-to-text provider is intentionally not connected here.
 */
export async function transcribePreviewVoiceRecording(input: PreviewVoiceRecordingInput): Promise<string> {
  if (!input.audioUri) throw new Error('Recording unavailable');
  await wait(650);
  return 'Turkey sandwich with lettuce and tomato on whole-grain bread';
}

/**
 * Preview-only assisted-entry simulator.
 * It mirrors the production scanner/assistant handoff shape without importing Firebase/auth
 * or sending captured user media outside the isolated Modernization Preview.
 */
export async function processPreviewAssistedEntry(input: PreviewAssistedInput): Promise<PreviewAssistedFoodDraft> {
  await wait(input.mode === 'photo' ? 2350 : input.mode === 'barcode' ? 1650 : 900);

  if (input.mode === 'photo') {
    return {
      name: 'Chicken & Rice Bowl',
      description: 'Grilled chicken, brown rice and broccoli',
      details: 'Estimated from the visible chicken, rice and broccoli portions. Review serving size and preparation if oils, sauces or extras were used.',
      serving: '1 bowl',
      calories: 520,
      proteinG: 42,
      carbsG: 55,
      fatG: 14,
      photoAttached: true,
      photoUri: input.photoUri,
      photoKind: 'captured',
    };
  }

  if (input.mode === 'barcode') {
    return {
      name: 'Protein Yogurt',
      description: 'High-protein vanilla yogurt',
      details: `Barcode ${input.barcode}. Nutrition is shown for one container serving. Confirm the serving size against the package if it contains multiple servings.`,
      serving: '1 cup',
      calories: 160,
      proteinG: 20,
      carbsG: 12,
      fatG: 3,
      photoAttached: true,
      photoKind: 'barcode',
      barcode: input.barcode,
    };
  }

  const assistantText = input.transcript.trim();
  if (!assistantText) throw new Error('Assistant text is required');

  return {
    name: 'Turkey Sandwich',
    description: 'Turkey, lettuce and tomato on whole-grain bread',
    details: `Preview assistant result for: “${assistantText}”. Review the identified food, serving and nutrition before logging.`,
    serving: '1 sandwich',
    calories: 430,
    proteinG: 30,
    carbsG: 46,
    fatG: 12,
    photoAttached: false,
  };
}
