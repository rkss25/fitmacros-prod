import QuestionFrame from '../components/QuestionFrame';
import PrecisionSlider from '../components/PrecisionSlider';
import { getSliderConfig, parseNumber } from '../utils';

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
}) {
  const sliderConfig = getSliderConfig(fieldKey, infoForm, derived, estimatedKcal);
  const value =
    fieldKey === 'calorie-target'
      ? parseNumber(calorieTarget || sliderConfig.center, sliderConfig.center)
      : parseNumber(infoForm[fieldKey] || sliderConfig.center, sliderConfig.center);

  return (
    <QuestionFrame title={title} description={helper}>
      <PrecisionSlider
        min={sliderConfig.min}
        max={sliderConfig.max}
        step={sliderConfig.step}
        center={sliderConfig.center}
        value={value}
        suffix={sliderConfig.suffix}
        onChange={(nextValue) => {
          if (fieldKey === 'calorie-target') {
            setCalorieTarget(String(nextValue));
            return;
          }
          updateInfoField(fieldKey, String(nextValue));
        }}
      />
    </QuestionFrame>
  );
}
