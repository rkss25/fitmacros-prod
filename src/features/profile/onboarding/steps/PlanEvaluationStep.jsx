import QuestionFrame from '../components/QuestionFrame';
import { EvalStat } from '../components/StatBlocks';
import { cautionCopyStyle, evaluationShellStyle, evaluationStatsStyle } from '../styles';
import { formatValueWithUnit } from '../../../../lib/utils/format';
import { toTitleCase } from '../../../../lib/utils/text';

export default function PlanEvaluationStep({ evaluation, derived, calorieTarget }) {
  return (
    <QuestionFrame title={evaluation.summary} description={evaluation.detail}>
      <div style={evaluationShellStyle}>
        <div style={evaluationStatsStyle}>
          <EvalStat label="Daily burn" value={formatValueWithUnit(derived.tdee, 'kcal')} />
          <EvalStat label="Chosen intake" value={formatValueWithUnit(calorieTarget, 'kcal')} />
          <EvalStat label="Plan alignment" value={toTitleCase(evaluation.alignment)} />
        </div>
        {evaluation.caution ? <div style={cautionCopyStyle}>{evaluation.caution}</div> : null}
      </div>
    </QuestionFrame>
  );
}
