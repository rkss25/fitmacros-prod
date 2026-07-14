import QuestionFrame from '../components/QuestionFrame';
import TapFeedbackButton from '../../../../components/ui/TapFeedbackButton';
import PrecisionSlider from '../components/PrecisionSlider';
import styles from '../components/OnboardingShared.module.css';
import {
  convertHeightInputToCm,
  formatHeightFromCm,
  getHeightSliderConfig,
  getSliderConfig,
  parseNumber,
} from '../utils';

export default function SliderQuestionStep({
  title,
  helper,
  fieldKey,
  infoForm,
  updateInfoField,
  derived,
  estimatedKcal,
  calorieTarget,
  setCalorieTarget,
  heightUnit,
  updateHeightUnit,
}) {
  const isHeightStep = fieldKey === 'heightCm';
  const activeHeightUnit = heightUnit || 'cm';
  const sliderConfig = isHeightStep
    ? getHeightSliderConfig(infoForm.heightCm, activeHeightUnit)
    : getSliderConfig(fieldKey, infoForm, derived, estimatedKcal);
  const value = isHeightStep
    ? formatHeightFromCm(infoForm.heightCm, activeHeightUnit)
    : fieldKey === 'calorie-target'
      ? parseNumber(calorieTarget || sliderConfig.center, sliderConfig.center)
      : parseNumber(infoForm[fieldKey] || sliderConfig.center, sliderConfig.center);

  return (
    <QuestionFrame title={title} description={helper}>
      {isHeightStep ? (
        <div className={styles.unitToggle} role="group" aria-label="Height unit">
          {['cm', 'ft'].map((option) => (
            <TapFeedbackButton
              key={option}
              className={[styles.unitButton, activeHeightUnit === option ? styles.unitButtonActive : ''].filter(Boolean).join(' ')}
              onClick={() => updateHeightUnit(option)}
              aria-pressed={activeHeightUnit === option}
            >
              {option}
            </TapFeedbackButton>
          ))}
        </div>
      ) : null}
      <PrecisionSlider
        min={sliderConfig.min}
        max={sliderConfig.max}
        step={sliderConfig.step}
        center={sliderConfig.center}
        value={value}
        suffix={sliderConfig.suffix}
        minorStep={sliderConfig.minorStep}
        majorStep={sliderConfig.majorStep}
        pixelsPerUnit={sliderConfig.pixelsPerUnit}
        onChange={(nextValue) => {
          if (fieldKey === 'calorie-target') {
            setCalorieTarget(String(nextValue));
            return;
          }
          if (isHeightStep) {
            updateInfoField(fieldKey, convertHeightInputToCm(nextValue, activeHeightUnit));
            return;
          }
          updateInfoField(fieldKey, String(nextValue));
        }}
      />
    </QuestionFrame>
  );
}
