import QuestionFrame from '../components/QuestionFrame';
import TapFeedbackButton from '../../../../components/ui/TapFeedbackButton';
import PrecisionSlider from '../components/PrecisionSlider';
import styles from '../components/OnboardingShared.module.css';
import {
  convertWeightInputToKg,
  formatWeightFromKg,
  getWeightSliderConfig,
} from '../utils';

export default function WeightStep({
  title,
  helper,
  fieldKey,
  unitKey,
  infoForm,
  updateInfoField,
  weightUnits,
  updateWeightUnit,
}) {
  const unit = weightUnits[unitKey] || 'kg';
  const sliderConfig = getWeightSliderConfig(infoForm[fieldKey], unit);
  const value = infoForm[fieldKey] ? formatWeightFromKg(infoForm[fieldKey], unit) : sliderConfig.center;

  return (
    <QuestionFrame title={title} description={helper}>
      <div className={styles.unitToggle} role="group" aria-label="Weight unit">
        {['kg', 'lb'].map((option) => (
          <TapFeedbackButton
            key={option}
            className={[styles.unitButton, unit === option ? styles.unitButtonActive : ''].filter(Boolean).join(' ')}
            onClick={() => updateWeightUnit(unitKey, option)}
            aria-pressed={unit === option}
          >
            {option}
          </TapFeedbackButton>
        ))}
      </div>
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
        onChange={(nextValue) => updateInfoField(fieldKey, convertWeightInputToKg(nextValue, unit))}
      />
    </QuestionFrame>
  );
}
