import QuestionFrame from '../components/QuestionFrame';
import { SynthesisRow } from '../components/StatBlocks';
import { synthesisListStyle } from '../styles';
import { parseNumber } from '../utils';
import { formatValueWithUnit } from '../../../../lib/utils/format';

export default function CalorieSynthesisStep({ macroForm, estimatedKcal }) {
  const proteinKcal = parseNumber(macroForm.proteinG) * 4;
  const carbsKcal = parseNumber(macroForm.carbsG) * 4;
  const fatKcal = parseNumber(macroForm.fatG) * 9;

  return (
    <QuestionFrame
      eyebrow="Calories"
      title={`Estimated intake: ${formatValueWithUnit(estimatedKcal, 'kcal')} per day`}
      description="This keeps the math visible before you set the final calorie target."
    >
      <div style={synthesisListStyle}>
        <SynthesisRow label="Protein" value={formatValueWithUnit(proteinKcal, 'kcal')} />
        <SynthesisRow label="Carbs" value={formatValueWithUnit(carbsKcal, 'kcal')} />
        <SynthesisRow label="Fats" value={formatValueWithUnit(fatKcal, 'kcal')} />
        <SynthesisRow label="Estimated total" value={formatValueWithUnit(estimatedKcal, 'kcal')} strong />
      </div>
    </QuestionFrame>
  );
}
