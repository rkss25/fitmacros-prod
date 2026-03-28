import { useEffect, useId, useState } from 'react';

import { clampNumber, parseNumber, roundToStep } from '../utils';
import { formatValueWithUnit } from '../../../../lib/utils/format';
import {
  sliderCenterMarkerStyle,
  sliderInputStyle,
  sliderShellStyle,
  sliderTickItemStyle,
  sliderTickLabelStyle,
  sliderTicksStyle,
  sliderTrackBackgroundStyle,
  sliderTrackFillStyle,
  sliderTrackShellStyle,
  sliderValueInputStyle,
  sliderValueSuffixStyle,
  sliderValueWrapStyle,
} from '../styles';

export default function PrecisionSlider({ min, max, step, center, value, suffix, onChange }) {
  const controlId = `precision-slider-${useId().replace(/:/g, '')}`;
  const safeValue = clampNumber(parseNumber(value, center), min, max);
  const [draftValue, setDraftValue] = useState(String(safeValue));

  useEffect(() => {
    setDraftValue(String(safeValue));
  }, [safeValue]);

  const percentage = ((safeValue - min) / (max - min)) * 100;
  const centerPercentage = ((center - min) / (max - min)) * 100;

  function commitDraft(nextRawValue) {
    const numeric = clampNumber(roundToStep(parseNumber(nextRawValue, center), step), min, max);
    onChange(numeric);
    setDraftValue(String(numeric));
  }

  function handleDraftChange(nextRawValue) {
    const sanitized = nextRawValue.replace(/[^\\d.-]/g, '');
    setDraftValue(sanitized);
    if (!sanitized || sanitized === '-' || sanitized === '.') return;
    const numeric = Number(sanitized);
    if (Number.isFinite(numeric)) {
      onChange(clampNumber(roundToStep(numeric, step), min, max));
    }
  }

  return (
    <div style={sliderShellStyle}>
      <div style={sliderValueWrapStyle}>
        <input
          id={`${controlId}-value`}
          name={`${controlId}-value`}
          inputMode="numeric"
          value={draftValue}
          onChange={(event) => handleDraftChange(event.target.value)}
          onBlur={() => commitDraft(draftValue)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.currentTarget.blur();
            }
          }}
          style={{ ...sliderValueInputStyle, WebkitAppearance: 'none', appearance: 'none' }}
          aria-label={`Adjust ${suffix || 'value'}`}
        />
        <span style={sliderValueSuffixStyle}>{suffix}</span>
      </div>

      <div style={sliderTrackShellStyle}>
        <div style={sliderTrackBackgroundStyle} />
        <div style={{ ...sliderTrackFillStyle, width: `${percentage}%` }} />
        <div style={{ ...sliderCenterMarkerStyle, left: `${centerPercentage}%` }} />
        <input
          id={`${controlId}-range`}
          name={`${controlId}-range`}
          type="range"
          min={min}
          max={max}
          step={step}
          value={safeValue}
          onChange={(event) => onChange(parseNumber(event.target.value, center))}
          style={sliderInputStyle}
        />
      </div>

      <div style={sliderTicksStyle}>
        <div style={sliderTickItemStyle}>
          <div style={sliderTickLabelStyle}>{formatValueWithUnit(min, suffix)}</div>
        </div>
        <div style={{ ...sliderTickItemStyle, alignItems: 'center' }}>
          <div style={sliderTickLabelStyle}>{formatValueWithUnit(center, suffix)}</div>
        </div>
        <div style={{ ...sliderTickItemStyle, alignItems: 'flex-end' }}>
          <div style={sliderTickLabelStyle}>{formatValueWithUnit(max, suffix)}</div>
        </div>
      </div>
    </div>
  );
}
