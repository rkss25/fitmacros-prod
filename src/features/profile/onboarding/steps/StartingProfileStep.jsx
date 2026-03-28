import QuestionFrame from '../components/QuestionFrame';
import {
  reportCellStyle,
  reportGridStyle,
  reportLabelStyle,
  reportShellStyle,
  reportSubtitleStyle,
  reportTitleStyle,
  reportValueStyle,
} from '../styles';
import { formatValueWithUnit } from '../../../../lib/utils/format';
import { formatActivityLevelLabel, formatGoalLabel } from '../../../../lib/utils/text';

export default function StartingProfileStep({ name, infoForm, derived, macroForm, calorieTarget }) {
  const stats = [
    ['Starting weight', formatValueWithUnit(infoForm.currentWeightKg, 'kg')],
    ['Target weight', formatValueWithUnit(infoForm.targetWeightKg, 'kg')],
    ['Goal', formatGoalLabel(infoForm.goal)],
    ['Activity', formatActivityLevelLabel(infoForm.activityLevel)],
    ['BMR', formatValueWithUnit(derived.bmr, 'kcal')],
    ['TDEE', formatValueWithUnit(derived.tdee, 'kcal')],
    ['Protein', formatValueWithUnit(macroForm.proteinG, 'g')],
    ['Carbs', formatValueWithUnit(macroForm.carbsG, 'g')],
    ['Fats', formatValueWithUnit(macroForm.fatG, 'g')],
    ['Calories', formatValueWithUnit(calorieTarget, 'kcal')],
  ];

  return (
    <QuestionFrame
      eyebrow="Report"
      title="This is your starting profile"
      description="It remains available later in profile as your onboarding baseline."
    >
      <div style={reportShellStyle}>
        <div style={reportTitleStyle}>{name ? `${name}'s starting profile` : 'Starting profile'}</div>
        <div style={reportSubtitleStyle}>Saved as your immutable onboarding baseline</div>
        <div style={reportGridStyle}>
          {stats.map(([label, value]) => (
            <div key={label} style={reportCellStyle}>
              <div style={reportLabelStyle}>{label}</div>
              <div style={reportValueStyle}>{value}</div>
            </div>
          ))}
        </div>
      </div>
    </QuestionFrame>
  );
}
