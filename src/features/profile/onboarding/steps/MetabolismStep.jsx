import { Gauge, Sparkles } from 'lucide-react';

import QuestionFrame from '../components/QuestionFrame';
import { MetricOrb } from '../components/StatBlocks';
import { metricRailStyle } from '../styles';
import { formatValueWithUnit } from '../../../../lib/utils/format';

export default function MetabolismStep({ derived }) {
  return (
    <QuestionFrame title="Here is your baseline" description="A starting estimate before targets are set.">
      <div style={metricRailStyle}>
        <MetricOrb
          icon={Gauge}
          label="BMR"
          value={derived.bmr ? formatValueWithUnit(derived.bmr, 'kcal') : '—'}
          helper="Estimated burn at rest."
        />
        <MetricOrb
          icon={Sparkles}
          label="TDEE"
          value={derived.tdee ? formatValueWithUnit(derived.tdee, 'kcal') : '—'}
          helper="Estimated daily burn with activity."
        />
      </div>
    </QuestionFrame>
  );
}
