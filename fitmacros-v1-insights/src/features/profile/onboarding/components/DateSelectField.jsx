import { useId } from 'react';

import {
  dateSelectControlStyle,
  dateSelectFieldStyle,
  dateSelectLabelStyle,
} from '../styles';

export default function DateSelectField({ label, value, options, onChange }) {
  const inputId = `date-select-${useId().replace(/:/g, '')}`;

  return (
    <label style={dateSelectFieldStyle}>
      <span style={dateSelectLabelStyle}>{label}</span>
      <select id={inputId} name={inputId} value={value} onChange={(event) => onChange(event.target.value)} style={dateSelectControlStyle}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
