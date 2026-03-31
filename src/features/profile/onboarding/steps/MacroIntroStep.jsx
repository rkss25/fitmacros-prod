import QuestionFrame from '../components/QuestionFrame';
import { MacroMiniStat } from '../components/StatBlocks';
import { macroIntroRailStyle } from '../styles';
import { formatValueWithUnit } from '../../../../lib/utils/format';

export default function MacroIntroStep({ derived }) {
  return (
    <QuestionFrame title="Here is a structured starting point" description="Adjust only if you want tighter control.">
      <div style={macroIntroRailStyle}>
        <MacroMiniStat label="Protein" value={formatValueWithUnit(derived.recommendations.proteinG, 'g')} />
        <MacroMiniStat label="Carbs" value={formatValueWithUnit(derived.recommendations.carbsG, 'g')} />
        <MacroMiniStat label="Fats" value={formatValueWithUnit(derived.recommendations.fatG, 'g')} />
      </div>
    </QuestionFrame>
  );
}
