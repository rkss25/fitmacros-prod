import QuestionFrame from '../components/QuestionFrame';
import PrecisionSlider from '../components/PrecisionSlider';
import { getMacroCopy, getMacroSliderConfig, parseNumber } from '../utils';

const CONFIG_MAP = {
  protein: { field: 'proteinG', recommendationKey: 'proteinG' },
  carbs: { field: 'carbsG', recommendationKey: 'carbsG' },
  fat: { field: 'fatG', recommendationKey: 'fatG' },
};

export default function MacroStep({ macroKey, derived, macroForm, updateMacroField }) {
  const config = CONFIG_MAP[macroKey];
  const recommendation = derived.recommendations[config.recommendationKey];
  const copy = getMacroCopy(macroKey, recommendation);
  const sliderConfig = getMacroSliderConfig(macroKey, recommendation);
  const value = parseNumber(macroForm[config.field] || sliderConfig.center, sliderConfig.center);

  return (
    <QuestionFrame title={copy.title} description={copy.description}>
      <PrecisionSlider
        min={sliderConfig.min}
        max={sliderConfig.max}
        step={sliderConfig.step}
        center={sliderConfig.center}
        value={value}
        suffix={sliderConfig.suffix}
        onChange={(nextValue) => updateMacroField(config.field, String(nextValue))}
      />
    </QuestionFrame>
  );
}
