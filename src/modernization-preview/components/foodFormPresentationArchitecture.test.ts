import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(resolve(process.cwd(), 'src/modernization-preview/components', path), 'utf8');

describe('shared Preview floating-label and nutrition form presentation', () => {
  it('keeps the outlined label animation in the canonical FormControl and retains shared focus/error ownership', () => {
    const control = read('FormControl.tsx');
    for (const token of [
      'const shouldFloat = Boolean(label) && (focused || hasValue)',
      'Animated.timing(floatProgress',
      'duration: motion.reducedMotion ? 0 : 170',
      'translateY: floatProgress.interpolate',
      'scale: floatProgress.interpolate',
      'pointerEvents="none"',
      'accessibilityLabel={props.accessibilityLabel || label}',
      'onFocusChange={setFocused}',
      "'aria-errormessage'",
      'accessibilityLiveRegion="polite"',
    ]) expect(control).toContain(token);
    // The label is transparent, even when it overlaps a tinted metric card.
    // Only the input, never the floating label itself, may paint an opaque surface.
    const floatingLabel = control.split('<Animated.Text')[1]?.split('</Animated.Text>')[0];
    expect(floatingLabel).toBeDefined();
    expect(floatingLabel).not.toContain('backgroundColor:');
    expect(floatingLabel).not.toContain('paddingHorizontal');
    expect(control).toContain('centerEmptyLabel?: boolean');
    expect(control).toContain('fieldSize.height / 2');
    expect(control).toContain('function notchedOutlinePath');
    expect(control).toContain('d={notchedOutlinePath(fieldSize.width, fieldSize.height, labelWidth, compact)}');
    expect(control).toContain("borderColor: showNotch ? 'transparent'");
    expect(control).toContain('stroke={borderColor}');
    expect(control).toContain('if (finished && !shouldFloat) setNotchOpen(false)');
    expect(control).not.toContain('usePreviewInputFocus');
  });

  it('reuses the existing nutrition metric-box skeleton for editing and keeps read-only render intact', () => {
    const food = read('FoodModalContent.tsx');
    const patterns = read('AppPatterns.tsx');
    expect(food).toContain('editable?: EditableFoodNutrition');
    expect(food).toContain('<FormControl');
    expect(food).toContain('keyboardType="decimal-pad"');
    expect(food).toContain("renderEditor('calories', 'Calories')");
    expect(food).toContain("renderEditor('proteinG', 'Protein')");
    expect(food).toContain("renderEditor('carbsG', 'Carbs')");
    expect(food).toContain("renderEditor('fatG', 'Fat')");
    expect(patterns).toContain('editor?: ReactNode');
    expect(patterns).toContain('editor && styles.metricBoxEditable');
    expect(patterns).toContain('metricBoxEditorInput');
    expect(patterns).toContain('{editor ? (');
    expect(patterns).toContain('{value}');
  });

  it('keeps Manual Food and assisted draft handling on the shared composer with no duplicate editor', () => {
    const manual = read('PreviewFoodOverlays.tsx');
    for (const token of [
      'const preset = useMemo',
      'if (draft) return draft;',
      'type: \'SAVE_MANUAL_FOOD\'',
      'type: \'UPDATE_TEMPLATE\'',
      '<ModalComposerShell',
      'showCloseButton={false}',
      'size={100}',
      'label="Food Name"',
      'label="Description"',
      'label="Serving / portion"',
      '<FoodNutritionBoxes',
      'editable={{',
      'label="Full Details (Optional)"',
      'label="Save as Template"',
      'onChange={setSaveAsTemplate}',
      '>Cancel</Button>',
      '>Log</Button>',
      '<MealCategoryPicker compact onSelect={saveNew} />',
    ]) expect(manual).toContain(token);
    for (const retired of ['function NutritionEditCell(', 'styles.nutritionEditor', 'styles.nutritionEditCell']) expect(manual).not.toContain(retired);
  });
});
